"""Recomprime texturas de um GLB sem alterar geometria nem materiais.

- Deduplica imagens visualmente idênticas (mesmo tamanho e diferença média < 0,5).
- Converte imagens opacas para JPEG quando o resultado fica menor que o PNG
  original (mapas lineares pequenos, como metallicRoughness, permanecem PNG).
- Reescreve o buffer binário (buffer 0) respeitando EXT_meshopt_compression
  (blocos comprimidos referenciados via extensão) e buffers de fallback.

Uso:
  python3 tools/optimize_glb_textures.py <arquivo.glb> [--quality 86]
Requer Pillow (`python3 -m pip install pillow`).
"""

from __future__ import annotations

import io
import json
import struct
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageStat


def load_glb(path: Path) -> tuple[dict, bytes]:
    data = path.read_bytes()
    magic, version, _length = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF" or version != 2:
        raise SystemExit(f"{path} não é um GLB 2.0 válido")
    offset = 12
    json_chunk = b""
    bin_chunk = b""
    while offset < len(data):
        chunk_len, chunk_type = struct.unpack_from("<I4s", data, offset)
        payload = data[offset + 8 : offset + 8 + chunk_len]
        if chunk_type == b"JSON":
            json_chunk = payload
        elif chunk_type == b"BIN\x00":
            bin_chunk = payload
        offset += 8 + chunk_len
    return json.loads(json_chunk.decode("utf-8")), bin_chunk


def write_glb(path: Path, gltf: dict, bin_chunk: bytes) -> None:
    json_bytes = json.dumps(gltf, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    json_bytes += b" " * ((4 - len(json_bytes) % 4) % 4)
    bin_bytes = bin_chunk + b"\x00" * ((4 - len(bin_chunk) % 4) % 4)
    total = 12 + 8 + len(json_bytes) + 8 + len(bin_bytes)
    with path.open("wb") as handle:
        handle.write(struct.pack("<4sII", b"glTF", 2, total))
        handle.write(struct.pack("<I4s", len(json_bytes), b"JSON"))
        handle.write(json_bytes)
        handle.write(struct.pack("<I4s", len(bin_bytes), b"BIN\x00"))
        handle.write(bin_bytes)


def are_duplicates(a: Image.Image, b: Image.Image) -> bool:
    if a.size != b.size or a.mode != b.mode:
        return False
    diff = ImageChops.difference(a.convert("RGB"), b.convert("RGB"))
    return max(ImageStat.Stat(diff).mean) < 0.5


def optimize(path: Path, quality: int) -> None:
    gltf, bin_chunk = load_glb(path)
    images = gltf.get("images", [])
    views = gltf.get("bufferViews", [])
    if not images or not views:
        print(f"{path}: sem imagens para otimizar")
        return

    def view_buffer(view: dict) -> int:
        return view.get("buffer", 0)

    original_views = {}
    for index, view in enumerate(views):
        if view_buffer(view) == 0:
            start = view.get("byteOffset", 0)
            original_views[index] = bin_chunk[start : start + view["byteLength"]]

    image_view_ids = {image["bufferView"] for image in images if "bufferView" in image}
    for view_id in image_view_ids:
        if view_id not in original_views:
            raise SystemExit(f"{path}: imagem em buffer externo não suportado")
    decoded = [Image.open(io.BytesIO(original_views[image["bufferView"]])) for image in images]

    canonical: list[int] = []
    unique_indexes: list[int] = []
    for index, image in enumerate(decoded):
        match = next(
            (kept for kept in unique_indexes if are_duplicates(image, decoded[kept])),
            None,
        )
        if match is None:
            unique_indexes.append(index)
            match = index
        canonical.append(match)

    # Nova imagem: bytes + view base (sem offset/byteLength).
    converted: dict[int, tuple[bytes, bool, dict]] = {}
    saved_total = 0
    for kept in unique_indexes:
        source = decoded[kept]
        original_raw = original_views[images[kept]["bufferView"]]
        original_meta = views[images[kept]["bufferView"]]
        has_alpha = source.mode == "RGBA" and source.getextrema()[3][0] < 255
        blob = original_raw
        if not has_alpha:
            buffer = io.BytesIO()
            source.convert("RGB").save(
                buffer, format="JPEG", quality=quality, optimize=True, progressive=True
            )
            if buffer.tell() < len(original_raw):
                blob = buffer.getvalue()
        saved_total += len(original_raw) - len(blob)
        meta = {key: value for key, value in original_meta.items() if key not in ("byteOffset", "byteLength")}
        meta["buffer"] = 0
        meta["byteLength"] = len(blob)
        converted[kept] = (blob, blob.startswith(b"\xff\xd8"), meta)

    # Coleta blocos EXT_meshopt_compression que apontam para o buffer 0.
    meshopt_blocks: list[dict] = []

    def collect_meshopt(node: object) -> None:
        if isinstance(node, dict):
            if (
                "byteOffset" in node
                and "byteLength" in node
                and node.get("buffer", 0) == 0
                and "mode" in node
                and "count" in node
                and node not in views
            ):
                meshopt_blocks.append(node)
            for value in node.values():
                collect_meshopt(value)
        elif isinstance(node, list):
            for value in node:
                collect_meshopt(value)

    collect_meshopt(gltf)

    # Monta o novo buffer 0: views diretas preservadas -> imagens -> blocos meshopt.
    output = bytearray()
    view_offsets: dict[int, int] = {}

    def append_blob(blob: bytes) -> tuple[int, int]:
        while len(output) % 4:
            output.append(0)
        offset = len(output)
        output.extend(blob)
        return offset, len(blob)

    for index, view in enumerate(views):
        if index in image_view_ids or view_buffer(view) != 0:
            continue
        offset, length = append_blob(original_views[index])
        view_offsets[index] = offset
        view["byteOffset"] = offset
        view["byteLength"] = length

    new_image_views: list[dict] = []
    unique_view_local: dict[int, int] = {}
    for kept in unique_indexes:
        blob, is_jpeg, meta = converted[kept]
        offset, length = append_blob(blob)
        meta["byteOffset"] = offset
        meta["byteLength"] = length
        unique_view_local[kept] = len(new_image_views)
        new_image_views.append(meta)

    for block in meshopt_blocks:
        source = bin_chunk[block["byteOffset"] : block["byteOffset"] + block["byteLength"]]
        offset, length = append_blob(source)
        block["byteOffset"] = offset
        block["byteLength"] = length

    # Remonta bufferViews: preservadas (mesma ordem) + imagens novas.
    preserved_old = [index for index, _ in enumerate(views) if index not in image_view_ids]
    view_remap = {old: new for new, old in enumerate(preserved_old)}
    rebuilt_views = [views[old] for old in preserved_old]
    new_base = len(rebuilt_views)
    rebuilt_views.extend(new_image_views)

    for index, image_meta in enumerate(images):
        kept = canonical[index]
        image_meta["bufferView"] = new_base + unique_view_local[kept]
        image_meta["mimeType"] = "image/jpeg" if converted[kept][1] else "image/png"

    def remap_view(old: int) -> int:
        return view_remap[old]

    for accessor in gltf.get("accessors", []):
        if "bufferView" in accessor:
            accessor["bufferView"] = remap_view(accessor["bufferView"])
        sparse = accessor.get("sparse")
        if sparse:
            sparse["indices"]["bufferView"] = remap_view(sparse["indices"]["bufferView"])
            sparse["values"]["bufferView"] = remap_view(sparse["values"]["bufferView"])
    for mesh in gltf.get("meshes", []):
        for primitive in mesh.get("primitives", []):
            for target in primitive.get("targets", []):
                for key, value in list(target.items()):
                    if key.endswith("bufferView") and value in view_remap:
                        target[key] = remap_view(value)

    gltf["bufferViews"] = rebuilt_views
    gltf["buffers"][0]["byteLength"] = len(output)
    write_glb(path, gltf, bytes(output))
    print(
        f"{path}: {len(images)} imagens ({len(unique_indexes)} únicas), "
        f"economia ~{saved_total / 1024:.0f} KB de textura"
    )


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit("Uso: python3 tools/optimize_glb_textures.py <arquivo.glb> [--quality 86]")
    quality = 86
    if "--quality" in sys.argv:
        quality = int(sys.argv[sys.argv.index("--quality") + 1])
    optimize(Path(sys.argv[1]), quality)
