#!/usr/bin/env python3
"""Extrai o índice Nível 3 (busca por OEM/descrição) do catálogo Gol/Saveiro G2 2008.

Fonte: `manual/catalogo_pecas_vw_gol_saveiro_1994_2002.pdf` (local, ignorado pelo
Git). O PDF, desenhos e pranchas não são redistribuídos; o JSON gerado contém
apenas fatos de referência (página, grupo, número OEM, denominação e aplicações)
para consulta sob demanda no modo Oficina.

Uso (na raiz do repositório):
    pdftotext -layout manual/catalogo_pecas_vw_gol_saveiro_1994_2002.pdf /tmp/catalog.txt
    python3 tools/extract_oem_catalog.py /tmp/catalog.txt
"""

from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = ROOT / "tools/content-coverage/data/catalog-gol-g2-2008.json"
OUT = ROOT / "apps/web/public/catalog/gol-g2-2008-oem.json"

EMPTY_LINE = re.compile(r"^\s*$")
CODE_LINE = re.compile(r"^\s*(\d{3}-\d{2})(?:\s|$)")
REF_HEADER = ("REF.", "NÚMERO DA PEÇA")


def clean_application(lines: list[str]) -> str:
    cleaned = []
    for line in lines:
        text = re.sub(r"\s+", " ", line).strip()
        if not text:
            continue
        if any(skip in text for skip in ("Catálogo", "classicomaniacos", "Pág.", "Gol/Saveiro")):
            continue
        cleaned.append(text)
    return " ; ".join(cleaned)


def parse_entry_line(line: str) -> tuple[str | None, str, str] | None:
    lead = len(line) - len(line.lstrip(" "))
    if lead > 8:
        return None
    stripped = line.strip()
    parts = re.split(r"\s{2,}", stripped)
    ref: str | None = None
    number = ""
    description = ""
    if len(parts) >= 2 and re.fullmatch(r"\(?\d+[A-Z]?\)?", parts[0]) and len(parts[0]) <= 5:
        ref, number, description = parts[0], parts[1], " ".join(parts[2:])
    elif len(parts) >= 2:
        number, description = parts[0], " ".join(parts[1:])
    else:
        return None
    if not number or len(number) > 36 or "/" not in number:
        return None
    if not re.search(r"\d", number) or not re.match(r"^[A-Z0-9]", number):
        return None
    if number.startswith(("P/", "OBS", "NOTA")):
        return None
    return ref, number, description.strip()


def extract(text: str) -> dict:
    snapshot = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    group_meta = {
        group["code"]: {"systemId": group["systemId"], "header": group["header"]}
        for group in snapshot["groups"]
    }
    prefix_system = {}
    for group in snapshot["groups"]:
        prefix_system.setdefault(group["code"].split("-")[0], group["systemId"])
    known_codes = set(group_meta)
    pages = text.split("\f")
    entries: list[list[object]] = []
    current: list[object] | None = None
    app_lines: list[str] = []
    groups_seen: Counter[str] = Counter()
    discovered_groups: dict[str, dict[str, str]] = {}
    hits505 = 0
    unknown_code = 0

    def flush() -> None:
        nonlocal current, app_lines, hits505
        if current is None:
            return
        apps = clean_application(app_lines)
        current.append(apps)
        entries.append(current)
        if re.search(r"\b505\b", apps):
            hits505 += 1
        current = None
        app_lines = []

    for page_index, page in enumerate(pages):
        lines = page.splitlines()
        if not any(all(token in line for token in REF_HEADER) for line in lines):
            flush()
            continue
        group_code: str | None = None
        group_header = ""
        for line in lines[:35]:
            match = CODE_LINE.match(line)
            if match and (match.group(1) in known_codes or match.group(1)[:3].isdigit()):
                group_code = match.group(1)
                group_header = line[match.end():].strip()
                break
        if group_code is None:
            for line in lines:
                match = CODE_LINE.match(line)
                if match:
                    group_code = match.group(1)
                    group_header = line[match.end():].strip()
                    break
        if group_code is not None and group_code not in group_meta and group_code not in discovered_groups:
            discovered_groups[group_code] = {
                "systemId": prefix_system.get(group_code.split("-")[0], "insumos"),
                "header": group_header or group_code,
            }
        if group_code is None:
            unknown_code += 1
        for line in lines:
            if EMPTY_LINE.match(line):
                continue
            if any(skip in line for skip in ("REF.", "Catálogo", "classicomaniacos", "Gol/Saveiro", "Pág.")):
                continue
            parsed = parse_entry_line(line)
            if parsed is not None:
                flush()
                _ref, number, description = parsed
                current = [page_index + 1, group_code or "", number, description]
                groups_seen[group_code or ""] += 1
                continue
            lead = len(line) - len(line.lstrip(" "))
            if current is not None and lead >= 16:
                app_lines.append(line)
        flush()

    all_group_meta = {**group_meta, **discovered_groups}
    used_groups = {code: all_group_meta[code] for code in sorted(groups_seen) if code in all_group_meta}
    output = {
        "schemaVersion": 1,
        "sourceId": "catalogo-pecas-gol-saveiro-2008",
        "sourceTitle": snapshot["sourceTitle"],
        "generatedAt": "2026-12-19",
        "extraction": {
            "tool": "pdftotext -layout + tools/extract_oem_catalog.py",
            "note": "Índice de fatos para consulta Nível 3 (página, grupo, OEM, denominação e aplicações). Sem desenhos/pranchas; contagens aproximadas por variações de layout. Conferir aplicação/ano e peça física.",
        },
        "entryCount": len(entries),
        "hits505Count": hits505,
        "groups": used_groups,
        "entries": entries,
    }
    return output


def main() -> None:
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/cat-full.txt")
    if not source.exists():
        raise SystemExit(f"Texto do catálogo não encontrado: {source}. Rode pdftotext -layout antes.")
    data = extract(source.read_text(encoding="utf-8", errors="ignore"))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    size_kb = OUT.stat().st_size / 1024
    print(
        f"{data['entryCount']} entradas · {len(data['groups'])} grupos · "
        f"{data['hits505Count']} citam 505 · {size_kb:.1f} KB -> {OUT.relative_to(ROOT)}"
    )


if __name__ == "__main__":
    main()
