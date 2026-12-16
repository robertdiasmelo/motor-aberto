"""Motor Aberto — detalhes externos do Gol G2/AB9 (próprio, CC BY-SA 4.0).

Gera `apps/web/public/models/vehicles/gol-1995-cli-16/gol-details.glb` com
acabamentos que complementam o GLB licenciado: faixas protetoras laterais
pretas, placas dianteira/traseira com identificação fictícia "GOL 1995" e
pequenos acabamentos. As coordenadas já estão normalizadas no referencial do
carro no viewer: frente −X, solo em Y=0, lado +Z e comprimento 3,807 m.

Uso (Blender 4.3 headless):
  blender --background --factory-startup --python tools/blender/build_gol_details.py
"""

from __future__ import annotations

import math
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "apps" / "web" / "public" / "models" / "vehicles" / "gol-1995-cli-16"
OUT.mkdir(parents=True, exist_ok=True)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)


def rgb(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    vals = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in vals) + (1.0,)


def material(name: str, color: str, metal=0.0, rough=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgb(color)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    m.diffuse_color = rgb(color)
    return m


M = {
    "trim": material("Faixa protetora preta", "#121417", 0.04, 0.46),
    "plate_frame": material("Moldura de placa", "#2a2d31", 0.35, 0.42),
    "plate": material("Placa cinza", "#d9d8d2", 0.08, 0.44),
    "plate_band": material("Faixa da placa", "#25406b", 0.12, 0.42),
    "plate_text": material("Caracteres da placa", "#15171a", 0.02, 0.5),
}


def finish(obj, mat, bevel=0.0, segments=2, smooth=True):
    if mat is not None:
        obj.data.materials.append(mat)
    if bevel > 0:
        mod = obj.modifiers.new("Arestas", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
        mod = obj.modifiers.new("Normais ponderadas", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
        mod.weight = 40
        bpy.context.view_layer.objects.active = obj
        try:
            bpy.ops.object.modifier_apply(modifier=mod.name)
        except RuntimeError:
            obj.modifiers.remove(mod)
    return obj


def box(name, center, size, mat, bevel=0.004, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(center))
    obj = bpy.context.object
    obj.name = name
    obj.scale = Vector(size)
    if rot:
        obj.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, mat, bevel)


def text3d(name, body, size, center, mat, rot=(0.0, -math.pi / 2, 0.0)):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.size = size
    curve.extrude = 0.0006
    curve.bevel_depth = 0.0002
    curve.bevel_resolution = 1
    curve.resolution_u = 3
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(center)
    obj.rotation_euler = rot
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.object
    obj.select_set(False)
    return finish(obj, mat, 0)


# Faixas protetoras laterais em três segmentos por lado (para-choque dianteiro,
# porta e costado traseiro), na altura da linha média das portas.
STRIP_Y = 0.635
SEGMENTS = [
    ("dianteira", -0.805, -0.555, 0.779, 0.018),
    ("porta", -0.520, 0.735, 0.768, 0.020),
    ("traseira", 0.765, 0.985, 0.774, 0.020),
]
for side in (-1, 1):
    for label, x0, x1, zc, thick in SEGMENTS:
        length = x1 - x0
        box(
            f"faixa-lateral-{label}-{'zmais' if side > 0 else 'zmenos'}",
            ((x0 + x1) / 2, STRIP_Y, side * zc),
            (length, 0.038, thick),
            M["trim"],
            0.0055,
        )

# Placa dianteira (fictícia, identificação do projeto — não é placa real)
FRONT_X = -1.897
box("placa-dianteira-moldura", (FRONT_X, 0.505, 0.0), (0.010, 0.150, 0.424), M["plate_frame"], 0.004)
box("placa-dianteira-fundo", (FRONT_X - 0.004, 0.505, 0.0), (0.008, 0.132, 0.402), M["plate"], 0.003)
box("placa-dianteira-faixa", (FRONT_X - 0.0065, 0.560, 0.0), (0.006, 0.022, 0.398), M["plate_band"], 0.0015)
text3d(
    "placa-dianteira-texto",
    "GOL 1995",
    0.040,
    (FRONT_X - 0.0092, 0.493, 0.0),
    M["plate_text"],
    (0.0, -math.pi / 2, 0.0),
)

# Placa traseira
REAR_X = 1.897
box("placa-traseira-moldura", (REAR_X, 0.545, 0.0), (0.010, 0.150, 0.424), M["plate_frame"], 0.004)
box("placa-traseira-fundo", (REAR_X + 0.004, 0.545, 0.0), (0.008, 0.132, 0.402), M["plate"], 0.003)
box("placa-traseira-faixa", (REAR_X + 0.0065, 0.600, 0.0), (0.006, 0.022, 0.398), M["plate_band"], 0.0015)
text3d(
    "placa-traseira-texto",
    "GOL 1995",
    0.040,
    (REAR_X + 0.0092, 0.533, 0.0),
    M["plate_text"],
    (0.0, math.pi / 2, 0.0),
)

# Converte do referencial Y-up do viewer para Blender Z-up antes do glTF.
TO_BLENDER = Matrix.Rotation(math.pi / 2, 4, "X")
bpy.context.view_layer.update()
for obj in list(bpy.context.scene.objects):
    if obj.type == "MESH":
        obj.data.transform(TO_BLENDER @ obj.matrix_world)
        obj.location = (0, 0, 0)
        obj.rotation_euler = (0, 0, 0)
        obj.scale = (1, 1, 1)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(
    filepath=str(OUT / "gol-details.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
)
print(f"[GOL-DETAILS] exportado para {OUT / 'gol-details.glb'}")
