#!/usr/bin/env python3
"""Gera ilustrações SVG esquemáticas e amigáveis para o catálogo de peças.

As imagens são vetoriais, leves, funcionam offline e servem como pista visual
imediata para iniciantes — sem pretensão de escala ou desenho técnico.
Execute a partir da raiz do repositório:

    python3 tools/generate_part_illustrations.py
"""

from __future__ import annotations

import json
import math
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PARTS_DIR = ROOT / "content/vehicles/gol-1995-cli-16/parts"
OUT_DIR = ROOT / "apps/web/public/part-illustrations"

INK = "#0b1015"
STEEL = "#92a5b5"
STEEL_DARK = "#516374"
STEEL_LIGHT = "#d6e2eb"
RED = "#d93a2f"
RED_DARK = "#8f221c"
AMBER = "#f0b35a"
AMBER_DARK = "#a36d25"
BLUE = "#69b6e6"
GREEN = "#6ee7a8"
COPPER = "#c98b53"
RUBBER = "#2b323a"
GLASS = "#8ec7e3"

SYSTEM_LABELS = {
    "engine": "Motor AP-1600",
    "cooling": "Arrefecimento",
    "ignition": "Ignição e injeção",
    "fuel-exhaust": "Alimentação e escape",
    "transmission": "Transmissão",
    "wheels": "Rodas e pneus",
    "suspension": "Suspensão e direção",
    "brakes": "Freios",
    "body": "Carroceria",
    "lubrication": "Lubrificação",
    "electrical": "Elétrica e carga",
    "lighting": "Iluminação",
    "instrumentation": "Painel",
    "hvac": "Ventilação e aquecimento",
    "wipers": "Limpadores e lavador",
    "cabin": "Cabine e segurança",
    "comfort": "Conforto e áudio",
}


def f(value: float) -> str:
    return f"{value:.1f}".rstrip("0").rstrip(".")


def path(d: str, fill: str = "none", stroke: str = STEEL, sw: float = 5, extra: str = "") -> str:
    return (
        f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" '
        f'stroke-linecap="round" stroke-linejoin="round" {extra}/>'
    )


def rect(x, y, w, h, rx=8, fill=STEEL_DARK, stroke=INK, sw=4, extra="") -> str:
    return (
        f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(rx)}" '
        f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'
    )


def circle(cx, cy, r, fill=STEEL_DARK, stroke=INK, sw=4, extra="") -> str:
    return (
        f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{fill}" '
        f'stroke="{stroke}" stroke-width="{sw}" {extra}/>'
    )


def ellipse(cx, cy, rx, ry, fill=STEEL_DARK, stroke=INK, sw=4, extra="") -> str:
    return (
        f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}" '
        f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'
    )


def line(x1, y1, x2, y2, stroke=STEEL, sw=5, extra="") -> str:
    return (
        f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" '
        f'stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" {extra}/>'
    )


def text(x, y, value, fill=STEEL_LIGHT, size=14, anchor="middle", weight=700, extra="") -> str:
    return (
        f'<text x="{f(x)}" y="{f(y)}" fill="{fill}" font-size="{size}" '
        f'font-family="Arial, Helvetica, sans-serif" font-weight="{weight}" '
        f'text-anchor="{anchor}" {extra}>{value}</text>'
    )


def bolt(x, y, r=13, fill=STEEL_LIGHT) -> str:
    pts = []
    for i in range(6):
        a = math.pi / 3 * i + math.pi / 6
        pts.append(f"{f(x + math.cos(a) * r)},{f(y + math.sin(a) * r)}")
    return (
        f'<polygon points="{" ".join(pts)}" fill="{fill}" stroke="{INK}" stroke-width="3"/>'
        + circle(x, y, r * 0.42, STEEL_DARK, INK, 2)
    )


def arrow(x1, y1, x2, y2, stroke=AMBER, sw=4) -> str:
    ang = math.atan2(y2 - y1, x2 - x1)
    h = 12
    p1 = (x2 - h * math.cos(ang - 0.5), y2 - h * math.sin(ang - 0.5))
    p2 = (x2 - h * math.cos(ang + 0.5), y2 - h * math.sin(ang + 0.5))
    return (
        line(x1, y1, x2, y2, stroke, sw)
        + f'<polygon points="{f(x2)},{f(y2)} {f(p1[0])},{f(p1[1])} {f(p2[0])},{f(p2[1])}" fill="{stroke}"/>'
    )


def coil_spring(cx, top_y, bottom_y, width=74, turns=5, stroke=STEEL_LIGHT, sw=6) -> str:
    pts = []
    steps = turns * 2
    for i in range(steps + 1):
        y = top_y + (bottom_y - top_y) * i / steps
        x = cx + (width / 2 if i % 2 else -width / 2)
        pts.append((x, y))
    d = "M" + " L".join(f"{f(x)},{f(y)}" for x, y in pts)
    return path(d, stroke=stroke, sw=sw)


def gear_shape(cx, cy, outer, inner, teeth, fill=STEEL, stroke=INK) -> str:
    pts = []
    for i in range(teeth * 2):
        a = math.pi * i / teeth
        r = outer if i % 2 == 0 else inner
        pts.append(f"{f(cx + math.cos(a) * r)},{f(cy + math.sin(a) * r)}")
    return f'<polygon points="{" ".join(pts)}" fill="{fill}" stroke="{stroke}" stroke-width="4"/>'


# ---------------------------------------------------------------------------
# Motivos ilustrados (coordenadas locais ~ -220..220 x -125..125)


def m_engine_block():
    return (
        rect(-190, -60, 380, 150, 18, STEEL_DARK, INK, 5)
        + rect(-170, -105, 340, 55, 14, STEEL, INK, 5)
        + "".join(
            ellipse(-125 + i * 83, -76, 30, 18, INK, STEEL_LIGHT, 4) for i in range(4)
        )
        + "".join(
            rect(-160 + i * 82, -42, 12, 110, 6, STEEL_DARK, INK, 3) for i in range(5)
        )
        + circle(-130, 56, 13, INK, STEEL_LIGHT, 3)
        + circle(130, 56, 13, INK, STEEL_LIGHT, 3)
        + text(0, 102, "base de todos os sistemas do motor", AMBER, 15, weight=600)
    )


def m_cylinder_head():
    return (
        path("M-190 20 Q-190 -70 -110 -82 L120 -82 Q190 -72 190 12 L190 56 L-190 56 Z", STEEL, INK, 5)
        + "".join(
            path(
                f"M{-160 + i * 82} -28 Q{-135 + i * 82} -66 {-110 + i * 82} -28 Q{-135 + i * 82} 2 {-160 + i * 82} -28 Z",
                INK,
                STEEL_LIGHT,
                4,
            )
            for i in range(4)
        )
        + "".join(
            line(-150 + i * 82, -60, -150 + i * 82, 36, STEEL_LIGHT, 5) for i in range(4)
        )
        + line(-190, 38, 190, 38, INK, 4)
        + circle(-110, 8, 9, AMBER, INK, 3)
        + circle(110, 8, 9, BLUE, INK, 3)
        + text(-130, 92, "admissão", BLUE, 14, weight=600)
        + text(130, 92, "escape", RED, 14, weight=600)
    )


def m_head_gasket(inner=False):
    holes = "".join(
        circle(-120 + i * 80, 8, 29, INK, STEEL_LIGHT, 5) for i in range(4)
    )
    return (
        rect(-210, -95, 420, 195, 28, "#2e3b48", INK, 5)
        + rect(-190, -75, 380, 155, 20, "#24303b", STEEL_LIGHT, 4)
        + holes
        + "".join(circle(-180 + i * 120, -68, 8, AMBER, INK, 2) for i in range(4))
        + "".join(circle(-180 + i * 120, 68, 8, AMBER, INK, 2) for i in range(4))
        + (text(0, 120, "veda a junção e mantém compressão, água e óleo separados", STEEL_LIGHT, 13, weight=600) if inner else "")
    )


def m_head_bolts():
    coords = [(-160, -55), (-160, 55), (0, -55), (0, 55), (160, -55), (160, 55), (80, 0)]
    return (
        text(0, -108, "10 parafusos — aperto em etapas e ordem do manual", AMBER, 15, weight=700)
        + "".join(
            line(x, y - 28, x, y - 10, STEEL_LIGHT, 8) + bolt(x, y + 12, 20)
            for x, y in coords
        )
    )


def m_valve_cover():
    return (
        path("M-200 10 Q-195 -68 -95 -78 L120 -78 Q205 -65 205 12 L190 70 L-190 70 Z", RED, INK, 5)
        + path("M-150 -35 H150", stroke=RED_DARK, sw=8)
        + circle(-120, -46, 25, AMBER, INK, 4)
        + circle(-120, -46, 10, AMBER_DARK, INK, 2)
        + rect(-70, -66, 145, 26, 12, INK, STEEL_DARK, 3)
        + "".join(bolt(-160 + i * 85, 56, 12) for i in range(5))
        + text(0, 106, "tampa que protege o comando e segura o óleo", STEEL_LIGHT, 14, weight=600)
    )


def m_valve_cover_gasket():
    return (
        path("M-205 20 Q-200 -65 -100 -80 L110 -80 Q205 -65 205 20 L185 70 L-185 70 Z", "#5b463f", INK, 6)
        + path("M-172 15 Q-165 -45 -90 -55 L100 -55 Q172 -45 172 15 L158 47 L-158 47 Z", INK, "#3b2b27", 5)
        + "".join(circle(-170 + i * 85, 58, 8, AMBER, INK, 2) for i in range(5))
    )


def m_camshaft():
    return (
        line(-205, 12, 205, -12, STEEL_LIGHT, 13)
        + "".join(
            ellipse(-145 + i * 80, 6 - i * 4, 28, 42, AMBER if i % 2 == 0 else RED, INK, 4, f'transform="rotate({-8 + (i % 2) * 28} {-145 + i * 80} {6 - i * 4})"')
            for i in range(4)
        )
        + circle(-205, 28, 16, STEEL_DARK, INK, 4)
        + circle(205, -28, 16, STEEL_DARK, INK, 4)
        + text(0, 112, "os lobos empurram as válvulas no ritmo certo", STEEL_LIGHT, 14, weight=600)
    )


def m_valves():
    return "".join(
        (
            (line(-135 + i * 90, -95, -135 + i * 90, 35, STEEL_LIGHT, 8)
             + ellipse(-135 + i * 90, 55, 32, 13, BLUE if i % 2 == 0 else RED, INK, 4)
             + coil_spring(-135 + i * 90, -76, -2, 36, 4, STEEL_DARK, 4))
        )
        for i in range(4)
    )


def m_timing_belt():
    return (
        path("M-145 -55 Q-15 -120 120 -58 Q180 0 110 64 Q-20 120 -150 60 Q-200 0 -145 -55 Z", "none", INK, 26)
        + path("M-145 -55 Q-15 -120 120 -58 Q180 0 110 64 Q-20 120 -150 60 Q-200 0 -145 -55 Z", "none", RUBBER, 16)
        + "".join(
            circle(-150 + i * 55, -72 + abs(i - 2) * 18, 5, AMBER, INK, 1) for i in range(6)
        )
        + circle(-115, 0, 56, STEEL_DARK, INK, 5)
        + circle(-115, 0, 22, INK, STEEL_LIGHT, 4)
        + circle(105, -34, 44, STEEL_DARK, INK, 5)
        + circle(105, -34, 17, INK, STEEL_LIGHT, 4)
        + arrow(0, 112, 75, 112, AMBER, 5)
        + text(-10, 122, "sincronismo", AMBER, 14, weight=700)
    )


def m_timing_tensioner():
    return (
        circle(-30, -10, 68, STEEL_DARK, INK, 5)
        + circle(-30, -10, 26, STEEL_LIGHT, INK, 4)
        + circle(-30, -10, 9, INK, STEEL_LIGHT, 3)
        + path("M15 38 L120 95 L155 60 L55 10 Z", STEEL, INK, 4)
        + bolt(130, 72, 18)
        + arrow(-120, -100, -80, -70, AMBER, 4)
        + text(40, 122, "mantém a correia na tensão certa", STEEL_LIGHT, 14, weight=600)
    )


def m_crankshaft():
    xs = [-160, -80, 0, 80, 160]
    return (
        line(-220, 0, 220, 0, STEEL_LIGHT, 12, 'stroke-dasharray="1 0"')
        + "".join(
            (
                rect(xs[i] - 28, -68 if i % 2 == 0 else -38, 56, 76, 24, RED if i % 2 == 0 else STEEL, INK, 4)
                + line(xs[i], (-68 if i % 2 == 0 else -38), xs[i], (72 if i % 2 == 0 else 42), STEEL_LIGHT, 5)
            )
            for i in range(5)
        )
        + ellipse(-222, 0, 18, 28, STEEL_DARK, INK, 4)
        + ellipse(222, 0, 18, 28, STEEL_DARK, INK, 4)
        + arrow(-100, 112, 100, 112, AMBER, 5)
        + text(0, 132, "sobe e desce dos pistões vira giro", AMBER, 14, weight=700)
    )


def m_piston():
    return (
        rect(-88, -115, 176, 190, 26, STEEL_LIGHT, INK, 5)
        + "".join(rect(-80, -86 + i * 24, 160, 9, 4, STEEL_DARK, INK, 2) for i in range(3))
        + circle(0, 38, 26, STEEL_DARK, INK, 4)
        + circle(0, 38, 11, INK, STEEL_LIGHT, 3)
        + path("M-60 -115 Q0 -140 60 -115", stroke=STEEL_LIGHT, sw=6)
        + arrow(-150, -50, -150, 55, RED, 5)
        + arrow(150, -50, 150, 55, RED, 5)
        + text(0, 124, "recebe a explosão e empurra a biela", STEEL_LIGHT, 14, weight=600)
    )


def m_connecting_rod():
    return (
        path("M-28 -102 L28 -102 L15 86 L-15 86 Z", STEEL_LIGHT, INK, 5)
        + circle(0, -100, 42, STEEL_DARK, INK, 5)
        + circle(0, -100, 20, INK, STEEL_LIGHT, 4)
        + circle(0, 92, 58, STEEL_DARK, INK, 5)
        + circle(0, 92, 31, INK, STEEL_LIGHT, 4)
        + line(-32, 102, 32, 102, STEEL_LIGHT, 5)
        + path("M-18 -50 L18 -50 M-12 0 L12 0 M-10 42 L10 42", stroke=STEEL_DARK, sw=5)
    )


def m_intake_manifold():
    return (
        "".join(
            path(f"M{-160 + i * 74} -52 Q{-160 + i * 74} 18 -80 + i * 55 62 L-20 + i * 14 62", stroke=STEEL_LIGHT, sw=16)
            for i in range(4)
        )
        + rect(-210, -88, 420, 48, 18, STEEL, INK, 5)
        + circle(-105, 104, 34, STEEL_DARK, INK, 5)
        + circle(-105, 104, 17, INK, STEEL_LIGHT, 4)
        + text(32, 122, "distribui ar e combustível aos cilindros", STEEL_LIGHT, 14, weight=600)
    )


def m_throttle_body():
    return (
        circle(-20, 0, 108, STEEL, INK, 6)
        + circle(-20, 0, 78, INK, STEEL_LIGHT, 5)
        + ellipse(-20, 0, 68, 24, STEEL_DARK, AMBER, 4)
        + line(-20, -78, -20, 78, STEEL_LIGHT, 7)
        + rect(105, -56, 80, 72, 14, AMBER, INK, 4)
        + line(145, -56, 145, -92, INK, 9)
        + circle(145, -98, 11, STEEL_LIGHT, INK, 3)
        + rect(96, 36, 96, 48, 14, STEEL_DARK, INK, 4)
        + arrow(-118, 112, 70, 112, BLUE, 4)
        + text(48, 132, "borboleta controla o ar que entra", BLUE, 14, weight=700)
    )


def m_exhaust_manifold():
    return (
        "".join(
            path(f"M{-160 + i * 74} -62 Q{-160 + i * 74} 22 -88 72 L30 72", stroke=STEEL, sw=16)
            for i in range(4)
        )
        + rect(-210, -96, 420, 40, 16, STEEL_DARK, INK, 5)
        + circle(80, 70, 30, RED_DARK, INK, 5)
        + text(50, 122, "gases quentes seguem para o escape", RED, 14, weight=700)
    )


def m_engine_mount():
    return (
        rect(-145, -62, 290, 130, 24, RUBBER, INK, 5)
        + rect(-180, -84, 100, 32, 12, STEEL_LIGHT, INK, 4)
        + rect(80, -84, 100, 32, 12, STEEL_LIGHT, INK, 4)
        + rect(-70, -104, 140, 40, 14, STEEL_LIGHT, INK, 4)
        + bolt(0, -84, 16)
        + "".join(line(-120 + i * 60, -35, -120 + i * 60, 35, STEEL_DARK, 5) for i in range(5))
        + text(0, 112, "absorve vibrações entre motor e carroceria", STEEL_LIGHT, 13, weight=600)
    )


def m_flywheel():
    return (
        circle(0, -4, 114, STEEL_DARK, INK, 6)
        + circle(0, -4, 88, STEEL_LIGHT, INK, 5)
        + circle(0, -4, 42, STEEL_DARK, INK, 4)
        + circle(0, -4, 17, INK, AMBER, 4)
        + "".join(
            circle(math.cos(a) * 124, -4 + math.sin(a) * 124, 10, AMBER, INK, 2)
            for a in [i * math.pi / 12 for i in range(24)]
        )
    )


def m_radiator():
    return (
        rect(-180, -88, 360, 176, 20, STEEL_DARK, INK, 5)
        + "".join(
            line(-160 + i * 16, -68, -160 + i * 16, 68, STEEL if i % 2 == 0 else STEEL_LIGHT, 4)
            for i in range(21)
        )
        + rect(-204, -98, 34, 196, 14, STEEL_LIGHT, INK, 4)
        + rect(170, -98, 34, 196, 14, STEEL_LIGHT, INK, 4)
        + path("M-186 -98 Q-140 -136 -76 -112", stroke=RED, sw=13)
        + path("M186 98 Q140 136 76 112", stroke=RED, sw=13)
        + text(0, 126, "o ar leva embora o calor da água", AMBER, 14, weight=700)
    )


def m_radiator_fan():
    return (
        circle(0, -2, 126, RUBBER, INK, 5)
        + circle(0, -2, 104, INK, STEEL_DARK, 5)
        + "".join(
            f'<path d="M0 -2 Q45 -50 16 -104 Q74 -94 42 -2 Z" fill="{STEEL}" stroke="{INK}" stroke-width="4" transform="rotate({i * 72} 0 -2)"/>'
            for i in range(5)
        )
        + circle(0, -2, 26, AMBER, INK, 4)
        + arrow(-160, 102, -90, 44, BLUE, 4)
        + arrow(160, 102, 90, 44, BLUE, 4)
    )


def m_thermostat():
    return (
        path("M-170 30 Q-170 -65 0 -76 Q170 -65 170 30 L120 72 L-120 72 Z", STEEL, INK, 5)
        + circle(0, -20, 65, STEEL_DARK, INK, 5)
        + circle(0, -20, 35, STEEL_LIGHT, INK, 4)
        + coil_spring(0, -20, 68, 38, 5, AMBER, 5)
        + path("M-140 48 L140 48", stroke=BLUE, sw=8)
        + text(0, 110, "abre a passagem quando o motor esquenta", BLUE, 14, weight=600)
    )


def m_radiator_hoses():
    return (
        path("M-180 10 Q-80 -80 10 6 Q82 78 170 -4", stroke=RUBBER, sw=30)
        + path("M-180 10 Q-80 -80 10 6 Q82 78 170 -4", stroke=STEEL, sw=5, extra='stroke-dasharray="2 20"')
        + path("M-170 78 Q-30 128 56 66 Q120 20 188 66", stroke=RUBBER, sw=24)
        + "".join(
            rect(x, y, 22, 34, 5, AMBER, INK, 3, f'transform="rotate({rot} {x + 11} {y + 17})"')
            for x, y, rot in [(-165, -12, 15), (150, -14, 15), (-158, 60, -18), (168, 46, 22)]
        )
    )


def m_coolant_reservoir():
    return (
        rect(-150, -92, 300, 200, 32, "#aebfc9", INK, 5, 'fill-opacity="0.86"')
        + rect(-118, -20, 236, 96, 18, BLUE, INK, 3, 'fill-opacity="0.55"')
        + circle(0, -98, 34, AMBER, INK, 4)
        + circle(0, -98, 12, AMBER_DARK, INK, 2)
        + line(-118, -26, 118, -26, RED, 4)
        + line(-118, 76, 118, 76, BLUE, 4)
        + text(-130, -44, "MAX", RED, 13, "start", 800)
        + text(-130, 58, "MIN", BLUE, 13, "start", 800)
    )


def m_radiator_cap():
    return (
        circle(0, 0, 108, STEEL, INK, 5)
        + circle(0, 0, 86, STEEL_DARK, INK, 4)
        + "".join(
            f'<path d="M{-22} -84 L22 -84 L14 -58 L-14 -58 Z" fill="{STEEL_LIGHT}" stroke="{INK}" stroke-width="3" transform="rotate({i * 45} 0 0)"/>'
            for i in range(8)
        )
        + circle(0, 0, 44, AMBER, INK, 4)
        + circle(0, 0, 27, AMBER_DARK, INK, 3)
        + coil_spring(0, 48, 104, 34, 4, BLUE, 5)
        + path("M-112 -46 Q-132 -76 -104 -100", stroke=BLUE, sw=6)
        + path("M112 -46 Q132 -76 104 -100", stroke=BLUE, sw=6)
        + text(0, 132, "mantém o sistema sob pressão", AMBER, 14, weight=700)
    )


def m_fan_switch():
    return (
        path("M-58 30 L-58 -38 L58 -38 L58 30 L36 58 L-36 58 Z", STEEL, INK, 5)
        + rect(-72, -78, 144, 42, 12, STEEL_DARK, INK, 4)
        + rect(-94, -126, 52, 48, 10, AMBER, INK, 4)
        + rect(42, -126, 52, 48, 10, STEEL_LIGHT, INK, 4)
        + line(-68, -102, -32, -102, INK, 6)
        + coil_spring(0, 58, 128, 44, 5, STEEL_LIGHT, 5)
        + circle(0, 6, 22, BLUE, INK, 3)
        + path("M-132 112 Q-104 88 -80 112 Q-56 136 -28 112", stroke=RED, sw=6)
        + text(0, 148, "liga a ventoinha pelo calor da água", AMBER, 13, weight=600)
    )


def m_coolant_temp_sensor():
    return (
        path("M-34 36 L-34 98 Q0 132 34 98 L34 36 Z", COPPER, INK, 5)
        + path("M-50 36 L-50 -28 L50 -28 L50 36 Z", STEEL, INK, 5)
        + rect(-34, -98, 68, 74, 14, STEEL_DARK, INK, 4)
        + rect(-16, -128, 32, 32, 6, AMBER, INK, 3)
        + line(-34, 8, 34, 8, STEEL_LIGHT, 6)
        + line(-34, 22, 34, 22, STEEL_LIGHT, 6)
        + path("M78 -70 Q112 -22 78 28", stroke=BLUE, sw=6)
        + circle(78, -70, 10, BLUE, INK, 3)
        + circle(78, 28, 10, BLUE, INK, 3)
        + text(0, 158, "envia a temperatura para o painel e a injeção", AMBER, 13, weight=600)
    )


def m_air_filter():
    return (
        circle(0, 0, 120, STEEL_DARK, INK, 5)
        + circle(0, 0, 106, "#c9b48f", INK, 4)
        + "".join(
            line(
                86 * math.cos(i * math.pi / 24),
                86 * math.sin(i * math.pi / 24),
                112 * math.cos(i * math.pi / 24),
                112 * math.sin(i * math.pi / 24),
                AMBER_DARK if i % 2 else INK,
                5,
            )
            for i in range(48)
        )
        + circle(0, 0, 58, STEEL, INK, 4)
        + circle(0, 0, 26, AMBER, INK, 3)
        + text(0, 142, "o papel retém a poeira e deixa o ar passar", AMBER, 13, weight=600)
    )


def m_crankshaft_seals():
    return (
        circle(-62, -4, 82, RUBBER, INK, 5)
        + circle(-62, -4, 58, INK, STEEL_DARK, 4)
        + circle(-62, -4, 38, STEEL, INK, 3)
        + circle(72, 12, 56, RUBBER, INK, 5)
        + circle(72, 12, 36, INK, STEEL_DARK, 4)
        + circle(72, 12, 20, STEEL, INK, 3)
        + path("M-140 110 Q-90 140 -36 108", stroke=COPPER, sw=7)
        + text(0, 146, "vedam as duas pontas do virabrequim", AMBER, 13, weight=600)
    )


def m_valve_stem_seals():
    return (
        "".join(
            line(-96 + i * 64, -100, -96 + i * 64, 42, STEEL, 12)
            + path(
                f"M{-124 + i * 64} 42 Q{-96 + i * 64} 78 {-68 + i * 64} 42 Z",
                STEEL_DARK,
                INK,
                4,
            )
            + rect(-118 + i * 64, -78, 44, 20, 6, RED, INK, 3)
            for i in range(4)
        )
        + text(0, 122, "impedem que o óleo desça pela haste", AMBER, 14, weight=600)
    )


def m_piston_rings():
    return (
        rect(-86, -120, 172, 196, 24, STEEL, INK, 5)
        + "".join(rect(-96, -94 + i * 34, 192, 14, 4, AMBER, INK, 3) for i in range(3))
        + circle(0, 20, 28, INK, STEEL_LIGHT, 5)
        + rect(-18, 20, 36, 120, 10, STEEL_DARK, INK, 4)
        + circle(-18, 94, 14, AMBER, INK, 3)
        + circle(18, 94, 14, AMBER, INK, 3)
        + text(0, 160, "vedam a compressão e raspam o óleo", AMBER, 13, weight=600)
    )


def m_crankshaft_pulley():
    return (
        circle(0, 0, 112, STEEL_DARK, INK, 5)
        + "".join(circle(0, 0, 92 - i * 12, "none", STEEL, 3) for i in range(4))
        + circle(0, 0, 34, STEEL_LIGHT, INK, 4)
        + bolt(0, 0, 22, AMBER)
        + path("M-150 72 Q0 156 150 72", stroke=RUBBER, sw=22)
        + path("M-150 72 Q0 156 150 72", stroke=STEEL, sw=4, extra='stroke-dasharray="3 18"')
        + text(0, 146, "transmite o giro para as correias", AMBER, 13, weight=600)
    )


def m_dipstick_tube():
    return (
        path("M-28 -92 L-28 24 Q-28 96 0 128 Q28 96 28 24 L28 -92", stroke=STEEL, sw=18)
        + circle(-28, -106, 26, AMBER, INK, 4)
        + path("M-28 -106 L-28 -36 L10 36", stroke=STEEL_LIGHT, sw=6)
        + path("M-62 96 Q-36 126 -8 106", stroke=COPPER, sw=8)
        + text(0, 152, "guia a vareta até o cárter", AMBER, 13, weight=600)
    )


def m_water_pump():
    return (
        circle(0, 10, 105, STEEL, INK, 5)
        + circle(0, 10, 62, STEEL_DARK, INK, 4)
        + "".join(
            f'<path d="M0 10 Q24 -22 12 -58 Q42 -34 20 8 Z" fill="{STEEL_LIGHT}" stroke="{INK}" stroke-width="3" transform="rotate({i * 60} 0 10)"/>'
            for i in range(6)
        )
        + circle(-70, -78, 46, STEEL_DARK, INK, 4)
        + circle(-70, -78, 19, AMBER, INK, 3)
        + text(0, 122, "faz a água circular pelo motor", BLUE, 14, weight=600)
    )


def m_tfi_module():
    return (
        rect(-120, -80, 240, 150, 22, STEEL_DARK, INK, 5)
        + rect(-80, -48, 160, 86, 14, STEEL, INK, 4)
        + "".join(bolt(-70 + i * 70, 42, 12) for i in range(3))
        + path("M-150 78 H-110 M110 78 H150", stroke=AMBER, sw=8)
        + path("M-100 -104 H100", stroke=BLUE, sw=6)
        + text(0, 128, "comanda a hora da faísca", AMBER, 13, weight=600)
    )


def m_distributor_cap():
    return (
        path("M-120 30 Q-110 -90 0 -100 Q110 -90 120 30 L90 82 L-90 82 Z", STEEL_DARK, INK, 5)
        + circle(0, -10, 56, STEEL, INK, 4)
        + "".join(circle(92 * math.cos(a), -10 + 92 * math.sin(a), 12, AMBER, INK, 3) for a in [i * math.pi / 4 for i in range(8)])
        + text(0, 118, "distribui a alta tensão aos cabos", AMBER, 13, weight=600)
    )


def m_distributor_rotor():
    return (
        circle(0, 0, 76, STEEL_DARK, INK, 5)
        + circle(0, 0, 26, AMBER, INK, 4)
        + path("M12 -18 L130 -56 L130 -26 L20 14 Z", STEEL_LIGHT, INK, 4)
        + circle(126, -42, 12, AMBER, INK, 3)
        + text(0, 122, "gira levando a faísca a cada cilindro", AMBER, 13, weight=600)
    )


def m_cfi_injector():
    return (
        path("M-46 -110 L46 -110 L64 -70 L36 -20 L36 60 L-36 60 L-36 -20 L-64 -70 Z", STEEL, INK, 5)
        + rect(-28, 60, 56, 42, 10, STEEL_DARK, INK, 4)
        + circle(0, 122, 18, AMBER, INK, 3)
        + "".join(path(f"M-70 {86+i*20} Q-96 {80+i*20} -122 {86+i*20}", stroke=BLUE, sw=4) for i in range(3))
        + text(0, 160, "borrifa combustível no corpo CFI", AMBER, 13, weight=600)
    )


def m_tps_sensor():
    return (
        circle(0, 0, 88, STEEL_DARK, INK, 5)
        + circle(0, 0, 46, STEEL_LIGHT, INK, 4)
        + circle(0, 0, 18, AMBER, INK, 3)
        + rect(76, -34, 82, 68, 12, BLUE, INK, 4)
        + line(107, 0, 146, 0, INK, 5)
        + path("M-134 -36 A140 140 0 0 1 -70 -122", stroke=AMBER, sw=7)
        + text(0, 136, "mede o quanto a borboleta abriu", AMBER, 13, weight=600)
    )


def m_iac_actuator():
    return (
        rect(-70, -100, 140, 92, 18, STEEL_DARK, INK, 5)
        + rect(-50, -80, 100, 54, 10, BLUE, INK, 3)
        + path("M-40 34 Q-36 100 0 126 Q36 100 40 34 Z", STEEL, INK, 5)
        + circle(0, 34, 30, AMBER, INK, 4)
        + "".join(line(-16 + i * 16, 12, -16 + i * 16, 56, INK, 4) for i in range(3))
        + text(0, 154, "controla o ar da marcha lenta", AMBER, 13, weight=600)
    )


def m_fuel_pump_relay():
    return (
        rect(-105, -76, 210, 136, 16, AMBER, INK, 5)
        + rect(-84, -54, 168, 88, 10, STEEL_DARK, INK, 4)
        + "".join(rect(-62 + i * 42, 66, 18, 34, 5, STEEL_LIGHT, INK, 3) for i in range(4))
        + coil_spring(0, -40, 22, 66, 4, STEEL_LIGHT, 5)
        + text(0, 134, "alimenta a bomba quando solicitado", AMBER, 13, weight=600)
    )


def m_rear_muffler():
    return (
        rect(-150, -44, 300, 104, 28, STEEL, INK, 5)
        + rect(-120, -64, 240, 16, 8, STEEL_LIGHT, INK, 4)
        + "".join(line(-110 + i * 34, -30, -110 + i * 34, 40, STEEL_DARK, 5) for i in range(7))
        + path("M-150 12 H-210", stroke=STEEL_DARK, sw=24)
        + path("M150 12 H210", stroke=STEEL_DARK, sw=24)
        + text(0, 110, "reduz o ruído antes da saída", AMBER, 13, weight=600)
    )


def m_exhaust_pipes():
    return (
        path("M-190 36 H-70 Q-20 36 0 4 Q22 -30 74 -30 H186", stroke=STEEL, sw=24)
        + path("M-190 36 H-70 Q-20 36 0 4 Q22 -30 74 -30 H186", stroke=STEEL_LIGHT, sw=5, extra='stroke-dasharray="6 16"')
        + rect(-96, -12, 96, 96, 24, STEEL_DARK, INK, 5)
        + path("M-96 44 H0", stroke=AMBER, sw=4)
        + text(0, 132, "levam os gases até o silencioso", AMBER, 13, weight=600)
    )


def m_purge_valve():
    return (
        rect(-80, -62, 160, 96, 20, BLUE, INK, 5)
        + rect(-50, -44, 100, 58, 12, STEEL_DARK, INK, 4)
        + path("M-80 -14 H-146", stroke=STEEL_LIGHT, sw=20)
        + path("M80 -14 H146", stroke=STEEL_LIGHT, sw=20)
        + circle(0, 82, 24, AMBER, INK, 4)
        + text(0, 142, "libera vapores do canister na hora certa", AMBER, 13, weight=600)
    )


def m_ecu():
    return (
        rect(-170, -80, 340, 155, 16, STEEL_DARK, INK, 5)
        + rect(-140, -52, 160, 92, 10, "#1f3a45", INK, 3)
        + "".join(line(-126 + i * 22, -24, -126 + i * 22, 22, AMBER, 4) for i in range(6))
        + rect(45, -54, 95, 30, 6, STEEL, INK, 3)
        + "".join(rect(55 + i * 15, -20, 7, 32, 2, AMBER, INK, 2) for i in range(5))
        + path("M-190 58 Q-110 106 -20 66 Q70 20 145 68 Q190 92 214 54", stroke=BLUE, sw=5)
        + circle(-140, 88, 8, GREEN, INK, 2)
        + circle(-110, 88, 8, AMBER, INK, 2)
    )


def m_distributor():
    return (
        ellipse(-72, 100, 116, 26, STEEL_DARK, INK, 5)
        + rect(-136, 30, 128, 72, 20, STEEL, INK, 5)
        + ellipse(10, 8, 112, 94, STEEL_DARK, INK, 5)
        + "".join(
            (
                circle(10 + math.cos(a) * 78, 8 + math.sin(a) * 62, 16, AMBER, INK, 4)
                + path(
                    f"M{10 + math.cos(a) * 78} {8 + math.sin(a) * 62} Q{140 + math.cos(a) * 70} {math.sin(a) * 105} {190 + math.cos(a) * 30} {math.sin(a) * 104}",
                    stroke=RED,
                    sw=8,
                )
            )
            for a in [math.pi * 0.25, math.pi * 0.75, math.pi * 1.25, math.pi * 1.75]
        )
        + line(10, 8, 56, -32, AMBER, 8)
        + circle(10, 8, 18, AMBER, INK, 4)
    )


def m_coil():
    return (
        rect(-70, -106, 140, 196, 28, STEEL_DARK, INK, 5)
        + "".join(rect(-48, -68 + i * 24, 96, 10, 4, COPPER, INK, 2) for i in range(7))
        + rect(-28, -132, 56, 34, 12, RUBBER, INK, 4)
        + bolt(-42, 88, 13)
        + bolt(42, 88, 13)
        + path("M110 -40 Q150 -80 170 -20", stroke=AMBER, sw=6)
        + text(0, 126, "transforma 12 V em faísca forte", AMBER, 14, weight=700)
    )


def m_spark_plug():
    return (
        rect(-36, -124, 72, 62, 10, STEEL_LIGHT, INK, 5)
        + rect(-46, -70, 92, 24, 6, STEEL_DARK, INK, 4)
        + rect(-30, -46, 60, 98, 12, "#c7d2da", INK, 5)
        + path("M-20 54 L20 54 L20 96 L4 96", stroke=INK, sw=13)
        + path("M0 66 L0 82", stroke=AMBER, sw=5)
        + path("M-50 78 L-14 82 L-30 108 L10 90 M10 90 L-12 116", stroke=AMBER, sw=5)
        + text(0, 132, "a centelha que acende a mistura", AMBER, 14, weight=700)
    )


def m_spark_plug_wires():
    return (
        rect(-204, 62, 408, 42, 16, STEEL_DARK, INK, 4)
        + "".join(
            path(
                f"M{-130 + i * 86} 64 Q{-160 + i * 86} -40 {-80 + i * 54} -82 Q{-30 + i * 46} -110 {-20 + i * 42} -92",
                stroke=RED,
                sw=13,
            )
            for i in range(4)
        )
        + "".join(circle(-20 + i * 42, -88, 15, AMBER, INK, 4) for i in range(4))
        + "".join(rect(-145 + i * 86, 44, 30, 28, 7, RUBBER, INK, 3) for i in range(4))
    )


def m_lambda_sensor():
    return (
        path("M-10 108 L24 108 L38 -16 L8 -16 Z", STEEL, INK, 5)
        + path("M8 -16 L-6 -116 L14 -116 L38 -16 Z", STEEL_DARK, INK, 4)
        + "".join(rect(-18, -116 + i * 19, 38, 10, 4, STEEL_LIGHT, INK, 2) for i in range(4))
        + path("M20 -48 Q94 -70 108 -6 Q122 52 196 18", stroke=BLUE, sw=8)
        + rect(184, 2, 38, 30, 8, AMBER, INK, 4)
        + text(0, 132, "mede o oxigênio no escape", BLUE, 14, weight=600)
    )


def m_map_sensor():
    return (
        rect(-128, -70, 240, 140, 28, STEEL_DARK, INK, 5)
        + circle(-70, 0, 42, STEEL, INK, 4)
        + circle(-70, 0, 16, INK, STEEL_LIGHT, 3)
        + rect(42, -44, 92, 88, 18, STEEL, INK, 4)
        + "".join(rect(66 + i * 18, -26, 8, 52, 2, AMBER, INK, 2) for i in range(3))
        + path("M-128 0 Q-190 -24 -214 10", stroke=RUBBER, sw=18)
        + text(0, 112, "sente a pressão do ar na admissão", BLUE, 14, weight=600)
    )


def m_relay():
    return (
        rect(-138, -82, 276, 170, 26, STEEL_DARK, INK, 5)
        + rect(-102, -52, 204, 92, 14, STEEL, INK, 4)
        + "".join(rect(-78 + i * 34, -30, 14, 42, 4, AMBER, INK, 2) for i in range(5))
        + "".join(rect(-90 + i * 45, 66, 16, 38, 4, STEEL_LIGHT, INK, 3) for i in range(5))
        + path("M-72 -82 Q0 -130 72 -82", stroke=BLUE, sw=6)
    )


def m_fuel_pump():
    return (
        rect(-132, -62, 220, 132, 28, STEEL_DARK, INK, 5)
        + ellipse(82, 4, 60, 62, STEEL, INK, 5)
        + circle(82, 4, 20, AMBER, INK, 4)
        + circle(-88, -62, 24, AMBER, INK, 4)
        + line(-88, -86, -88, -118, RUBBER, 12)
        + text(0, 112, "leva combustível pressurizado ao motor", AMBER, 14, weight=600)
    )


def m_fuel_filter():
    return (
        rect(-62, -112, 124, 216, 34, STEEL_LIGHT, INK, 5)
        + rect(-62, -36, 124, 20, 6, AMBER, INK, 3)
        + circle(0, -118, 22, STEEL_DARK, INK, 4)
        + circle(0, 108, 22, STEEL_DARK, INK, 4)
        + arrow(-160, -72, -68, -72, AMBER, 4)
        + arrow(68, 72, 160, 72, AMBER, 4)
        + text(0, 140, "retém impurezas antes do motor", STEEL_LIGHT, 13, weight=600)
    )


def m_tank():
    return (
        path("M-200 36 L-200 -38 Q-180 -86 -100 -74 L60 -74 Q180 -78 200 10 L200 62 Q170 96 90 80 L-130 80 Q-200 78 -200 36 Z", STEEL_DARK, INK, 5)
        + path("M-150 -50 Q-40 -62 120 -42", stroke=STEEL, sw=12)
        + rect(-30, -98, 72, 32, 10, AMBER, INK, 4)
        + circle(-130, 32, 22, INK, STEEL_LIGHT, 4)
        + path("M150 -48 Q188 -100 220 -80", stroke=RUBBER, sw=18)
        + text(0, 116, "guarda o combustível com segurança", AMBER, 14, weight=600)
    )


def m_canister():
    return (
        rect(-92, -118, 184, 232, 42, RUBBER, INK, 5)
        + "".join(rect(-66, -84 + i * 28, 132, 11, 5, STEEL_DARK, INK, 2) for i in range(6))
        + circle(-54, 116, 17, AMBER, INK, 4)
        + circle(48, 116, 17, BLUE, INK, 4)
        + path("M-54 134 Q-120 130 -146 82", stroke=AMBER, sw=8)
        + path("M48 134 Q108 128 146 80", stroke=BLUE, sw=8)
        + text(0, 150, "guarda vapores para não poluir", GREEN, 13, weight=600)
    )


def m_catalyst():
    return (
        rect(-190, -66, 380, 132, 40, STEEL, INK, 5)
        + rect(-120, -44, 240, 88, 18, INK, STEEL_LIGHT, 4)
        + "".join(
            f'<polygon points="{-94 + i * 20},-28 {-86 + i * 20},-28 {-80 + i * 20},28 {-88 + i * 20},28" fill="{AMBER}" opacity="0.9"/>'
            for i in range(10)
        )
        + path("M-230 76 L-150 76 L-120 44 M230 76 L150 76 L120 44", stroke=RED, sw=8)
        + text(0, 110, "transforma gases nocivos em menos poluentes", GREEN, 14, weight=600)
    )


def m_fuel_lines():
    return (
        path("M-220 36 Q-120 -84 -10 -12 Q86 52 132 -36 Q178 -116 224 -36", stroke=RUBBER, sw=18)
        + path("M-218 -52 Q-90 20 10 56 Q120 98 218 22", stroke=AMBER, sw=14)
        + "".join(
            circle(x, y, 18, STEEL_DARK, INK, 4) + circle(x, y, 7, AMBER, INK, 2)
            for x, y in [(-210, 32), (210, -34), (-206, -50), (210, 20)]
        )
        + text(0, 126, "linhas de ida e retorno do combustível", AMBER, 14, weight=600)
    )


def m_oil_pressure_switch():
    return (
        bolt(0, 74, 30)
        + rect(-48, -36, 96, 100, 24, STEEL_DARK, INK, 5)
        + rect(-28, -76, 56, 48, 14, STEEL, INK, 4)
        + path("M40 -30 Q120 -50 150 -8", stroke=BLUE, sw=8)
        + rect(136, -24, 40, 32, 8, AMBER, INK, 4)
        + text(0, 128, "avisa no painel se faltar pressão de óleo", RED, 13, weight=600)
    )


def m_crankcase():
    return (
        path("M-196 30 L-178 -78 L178 -78 L196 30 Q176 96 96 86 L-96 86 Q-176 96 -196 30 Z", STEEL_DARK, INK, 5)
        + "".join(rect(-150 + i * 58, -54, 18, 98, 7, STEEL, INK, 3) for i in range(6))
        + circle(0, 88, 24, AMBER, INK, 4)
        + circle(0, 88, 10, INK, STEEL_LIGHT, 3)
        + text(0, 128, "reservatório de óleo na base do motor", AMBER, 14, weight=600)
    )


def m_crankcase_plug():
    return (
        rect(-70, 54, 140, 30, 10, AMBER, INK, 4)
        + bolt(0, 34, 44, AMBER)
        + rect(-26, 64, 52, 22, 5, STEEL_LIGHT, INK, 3)
        + circle(0, 96, 54, STEEL_DARK, INK, 5, 'fill-opacity="0.7"')
        + circle(0, 96, 34, INK, AMBER, 4)
        + text(0, -62, "bujão de dreno", STEEL_LIGHT, 20, weight=800)
    )


def m_oil_pump():
    return (
        circle(-38, -8, 84, STEEL_DARK, INK, 5)
        + gear_shape(-38, -8, 58, 42, 14, AMBER)
        + circle(62, -8, 54, STEEL_DARK, INK, 5)
        + gear_shape(62, -8, 38, 26, 10, STEEL_LIGHT)
        + circle(-38, -8, 16, INK, STEEL_LIGHT, 3)
        + circle(62, -8, 12, INK, STEEL_LIGHT, 3)
        + text(0, 112, "pressuriza o óleo para todo o motor", AMBER, 14, weight=600)
    )


def m_oil_filter():
    return (
        rect(-84, -112, 168, 206, 30, STEEL_LIGHT, INK, 5)
        + "".join(rect(-78 + i * 26, 40, 14, 48, 5, STEEL_DARK, INK, 2) for i in range(6))
        + circle(0, -112, 26, AMBER, INK, 4)
        + circle(0, 94, 20, STEEL_DARK, INK, 3)
        + text(0, 140, "filtra impurezas do óleo", AMBER, 14, weight=600)
    )


def m_dipstick():
    return (
        circle(0, -112, 44, AMBER, INK, 5)
        + circle(0, -112, 18, INK, STEEL_LIGHT, 3)
        + rect(-12, -70, 24, 192, 10, STEEL_LIGHT, INK, 4)
        + rect(-30, 72, 60, 14, 6, INK, AMBER, 3)
        + rect(-26, 98, 52, 12, 5, INK, RED, 3)
        + text(0, 140, "mostra o nível de óleo no cárter", AMBER, 14, weight=600)
    )


def m_oil_anything_fallback():
    return m_oil_filter()


def m_alternator():
    return (
        rect(-110, -72, 220, 144, 50, STEEL_LIGHT, INK, 5)
        + "".join(rect(-80 + i * 26, -62, 10, 42, 4, STEEL_DARK, INK, 2) for i in range(7))
        + circle(-120, 0, 68, STEEL_DARK, INK, 5)
        + circle(-120, 0, 30, AMBER, INK, 4)
        + circle(-120, 0, 11, INK, STEEL_LIGHT, 3)
        + circle(78, -50, 15, RED, INK, 3)
        + circle(78, 50, 15, STEEL_DARK, INK, 3)
        + path("M150 -40 Q200 -20 206 20", stroke=AMBER, sw=8)
        + text(0, 112, "recarrega a bateria com o motor ligado", AMBER, 14, weight=600)
    )


def m_battery():
    return (
        rect(-150, -74, 300, 168, 22, RUBBER, INK, 5)
        + rect(-128, -94, 70, 28, 10, STEEL_LIGHT, INK, 4)
        + rect(58, -94, 70, 28, 10, STEEL_LIGHT, INK, 4)
        + text(-93, -108, "+", RED, 26, weight=900)
        + text(93, -108, "−", STEEL_LIGHT, 28, weight=900)
        + rect(-98, 4, 196, 52, 12, STEEL_DARK, INK, 3)
        + path("M-76 32 L-30 32 L-10 12 L20 48 L44 28 L78 28", stroke=AMBER, sw=5)
        + text(0, 118, "guarda energia para ligar o carro", AMBER, 14, weight=600)
    )


def m_starter_motor():
    return (
        rect(-170, -56, 250, 118, 32, STEEL_DARK, INK, 5)
        + circle(104, 0, 60, STEEL, INK, 5)
        + gear_shape(158, 0, 42, 28, 12, AMBER)
        + rect(-128, -88, 132, 38, 14, STEEL_LIGHT, INK, 4)
        + circle(-150, -66, 13, RED, INK, 3)
        + circle(-64, -66, 13, STEEL_DARK, INK, 3)
        + text(0, 112, "gira o motor para ele pegar", AMBER, 14, weight=700)
    )


def m_fuse_box():
    return (
        rect(-178, -88, 356, 186, 26, RUBBER, INK, 5)
        + rect(-148, -58, 296, 122, 16, STEEL_DARK, INK, 4)
        + "".join(
            rect(-130 + i * 46, -38, 28, 48, 7, ["#d94b3c", "#4a8fc9", "#e4b946", "#64b36f"][i % 4], INK, 3)
            for i in range(6)
        )
        + "".join(
            rect(-130 + i * 58, 28, 42, 34, 6, AMBER if i % 2 == 0 else STEEL_LIGHT, INK, 3)
            for i in range(5)
        )
        + text(0, 122, "protege os circuitos elétricos", AMBER, 14, weight=600)
    )


def m_ground_cables():
    return (
        path("M-200 -40 Q-100 -112 -10 -32 Q60 36 140 -12", stroke=RUBBER, sw=22)
        + circle(-208, -40, 26, STEEL_DARK, INK, 4)
        + circle(-208, -40, 13, INK, AMBER, 3)
        + circle(148, -14, 26, STEEL_DARK, INK, 4)
        + circle(148, -14, 13, INK, AMBER, 3)
        + path("M-50 102 L0 62 L50 102 M0 62 L0 124", stroke=BLUE, sw=9)
        + text(0, 152, "levam energia e criam o terra comum", BLUE, 13, weight=600)
    )


def m_disc_brake():
    return (
        circle(-30, -2, 108, STEEL_DARK, INK, 5)
        + circle(-30, -2, 78, STEEL_LIGHT, INK, 4)
        + "".join(circle(-30 + math.cos(a) * 54, -2 + math.sin(a) * 54, 8, INK, STEEL_DARK, 2) for a in [i * math.pi / 5 for i in range(10)])
        + path("M74 -98 L176 -76 Q196 0 176 74 L74 96 Z", RED, INK, 5)
        + rect(56, -44, 50, 84, 14, AMBER, INK, 4)
        + text(-20, 130, "o disco gira; as pastilhas encostam para frear", RED, 13, weight=600)
    )


def m_brake_pads():
    return (
        rect(-190, -96, 160, 192, 22, STEEL_DARK, INK, 5)
        + rect(-162, -72, 104, 144, 14, AMBER, INK, 4)
        + rect(30, -96, 160, 192, 22, STEEL_DARK, INK, 5)
        + rect(58, -72, 104, 144, 14, AMBER, INK, 4)
        + path("M-138 -40 H-82 M-138 0 H-82 M-138 40 H-82", stroke=INK, sw=4)
        + path("M82 -40 H138 M82 0 H138 M82 40 H138", stroke=INK, sw=4)
        + text(0, 128, "duas pastilhas abraçam o disco", RED, 14, weight=600)
    )


def m_rear_drum():
    return (
        circle(0, -4, 116, STEEL_DARK, INK, 5)
        + circle(0, -4, 82, STEEL_LIGHT, INK, 4)
        + circle(0, -4, 34, STEEL_DARK, INK, 4)
        + "".join(circle(math.cos(a) * 60, -4 + math.sin(a) * 60, 11, INK, AMBER, 3) for a in [i * math.pi / 3 for i in range(6)])
        + "".join(rect(math.cos(a) * 106, -4 + math.sin(a) * 106, 16, 16, 4, STEEL_DARK, INK, 2) for a in [i * math.pi / 2 for i in range(4)])
    )


def m_brake_shoe():
    return (
        path("M-160 20 Q-120 -100 20 -104 Q120 -100 154 14", stroke=STEEL_LIGHT, sw=32)
        + path("M-150 20 Q-112 -86 20 -90 Q110 -86 144 10", stroke=AMBER, sw=18)
        + circle(-150, 30, 20, STEEL_DARK, INK, 4)
        + circle(148, 26, 20, STEEL_DARK, INK, 4)
        + path("M-44 36 H44", stroke=STEEL_DARK, sw=11)
        + text(0, 96, "a lona pressiona por dentro do tambor", RED, 14, weight=600)
    )


def m_master_cylinder():
    return (
        rect(-160, -22, 250, 72, 22, STEEL_LIGHT, INK, 5)
        + rect(-130, -70, 100, 52, 14, "#c6d4dc", INK, 4)
        + rect(-140, -52, 120, 34, 10, AMBER, INK, 3)
        + circle(-88, -78, 16, RUBBER, INK, 3)
        + path("M86 -22 L174 -58 M86 50 L174 82", stroke=STEEL_DARK, sw=8)
        + circle(88, 14, 28, STEEL_DARK, INK, 4)
        + text(0, 114, "transforma o pé no pedal em pressão", RED, 14, weight=600)
    )


def m_brake_booster():
    return (
        circle(-42, 0, 102, RUBBER, INK, 5)
        + circle(-42, 0, 58, STEEL_DARK, INK, 4)
        + rect(42, -36, 138, 72, 20, STEEL_LIGHT, INK, 4)
        + circle(64, 0, 17, AMBER, INK, 3)
        + path("M-124 -70 Q-180 -112 -210 -68", stroke=STEEL_DARK, sw=14)
        + text(0, 122, "usa o vácuo do motor para ajudar o pé", RED, 14, weight=600)
    )


def m_brake_lines():
    return (
        path("M-218 -44 Q-100 -92 0 -20 Q80 42 140 -26 Q184 -76 218 -36", stroke=STEEL_LIGHT, sw=10)
        + path("M-212 56 Q-86 106 4 48 Q90 -2 164 58 Q196 82 218 58", stroke=AMBER, sw=9)
        + "".join(circle(x, y, 15, STEEL_DARK, INK, 4) for x, y in [(-216, -44), (216, -36), (-210, 56), (218, 58)])
        + text(0, 126, "levam a pressão até cada roda", RED, 14, weight=600)
    )


def m_wheel_cylinder():
    return (
        rect(-108, -56, 216, 112, 22, STEEL_DARK, INK, 5)
        + rect(-78, -32, 156, 64, 16, STEEL_LIGHT, INK, 4)
        + rect(-142, -28, 38, 56, 12, RUBBER, INK, 4)
        + rect(104, -28, 38, 56, 12, RUBBER, INK, 4)
        + circle(-22, 0, 15, STEEL_DARK, INK, 3)
        + circle(22, 0, 15, STEEL_DARK, INK, 3)
        + text(0, 112, "empurra as lonas para fora", RED, 14, weight=600)
    )


def m_front_seats():
    return (
        "".join(
            (
                rect(x - 86, -20, 172, 92, 36, "#8a7b6d", INK, 5)
                + rect(x - 62, -132, 124, 138, 38, "#8a7b6d", INK, 5)
                + rect(x - 44, -36, 88, 60, 22, "#a79686", INK, 3)
                + rect(x - 46, -164, 92, 54, 24, "#8a7b6d", INK, 5)
                + rect(x - 88, 74, 176, 18, 8, RUBBER, INK, 3)
            )
            for x in (-98, 98)
        )
    )


def m_rear_seat():
    return (
        rect(-200, -10, 400, 94, 30, "#8a7b6d", INK, 5)
        + rect(-170, -112, 340, 118, 32, "#8a7b6d", INK, 5)
        + rect(-140, -42, 280, 68, 22, "#a79686", INK, 3)
        + rect(-132, -146, 78, 46, 20, "#8a7b6d", INK, 4)
        + rect(54, -146, 78, 46, 20, "#8a7b6d", INK, 4)
        + path("M-140 26 H140", stroke=INK, sw=4)
    )


def m_seat_belts():
    return (
        path("M-140 -112 L40 82", stroke=RUBBER, sw=28)
        + path("M-140 -112 L40 82", stroke=STEEL_LIGHT, sw=5, extra='stroke-dasharray="3 18"')
        + rect(-62, 58, 132, 54, 14, STEEL_LIGHT, INK, 4)
        + rect(-18, 68, 44, 32, 8, RED, INK, 3)
        + circle(-140, -112, 18, STEEL_DARK, INK, 4)
        + path("M104 82 Q160 18 98 -104", stroke=RUBBER, sw=22)
        + text(0, 128, "mantém você firme no banco", RED, 14, weight=700)
    )


def m_steering_wheel():
    return (
        circle(0, 0, 114, "none", RUBBER, 30)
        + circle(0, 0, 114, "none", STEEL_LIGHT, 5)
        + circle(0, 0, 42, STEEL_DARK, INK, 5)
        + circle(0, 0, 18, AMBER, INK, 3)
        + path("M0 -40 L0 -88 M36 16 L88 34 M-36 16 L-88 34", stroke=STEEL_LIGHT, sw=18)
        + text(0, 128, "você gira aqui para as rodas esterçarem", STEEL_LIGHT, 13, weight=600)
    )


def m_interior_trim():
    return (
        rect(-200, 52, 400, 42, 12, "#2e353d", INK, 4)
        + path("M-198 48 Q-198 -76 -76 -88 L54 -88 Q186 -80 198 44 Z", RUBBER, INK, 5)
        + rect(-128, -54, 138, 48, 10, "#1d3b40", INK, 3)
        + path("M-96 -30 L-22 -30", stroke=AMBER, sw=4)
        + path("M-118 14 Q0 -16 132 18", stroke=STEEL_DARK, sw=5)
        + "".join(circle(-80 + i * 80, 78, 7, STEEL, INK, 2) for i in range(3))
        + text(0, 124, "acabamento, painel, console e forrações", STEEL_LIGHT, 13, weight=600)
    )


def m_door_locks():
    return (
        rect(-160, -92, 180, 184, 20, STEEL_DARK, INK, 5)
        + circle(-70, -10, 54, STEEL_LIGHT, INK, 4)
        + rect(-84, -36, 28, 52, 8, INK, STEEL_DARK, 3)
        + path("M-20 -10 H40", stroke=AMBER, sw=14)
        + rect(52, -66, 110, 64, 16, STEEL, INK, 4)
        + path("M74 -66 Q80 10 150 -2", stroke=INK, sw=14)
        + text(0, 124, "tranca e destranca as portas", STEEL_LIGHT, 13, weight=600)
    )


def m_window_regulators():
    return (
        gear_shape(-100, 16, 74, 52, 16, STEEL_LIGHT)
        + circle(-100, 16, 26, STEEL_DARK, INK, 4)
        + path("M-52 16 L138 -76 L178 -20 L-8 76 Z", stroke=STEEL, sw=12)
        + path("M-12 -68 L148 64", stroke=AMBER, sw=12)
        + rect(124, -108, 28, 170, 10, RUBBER, INK, 4)
        + circle(-142, 16, 20, AMBER, INK, 4)
        + text(0, 126, "sobe e desce o vidro da porta", STEEL_LIGHT, 13, weight=600)
    )


def m_exterior_mirrors():
    return (
        path("M-180 34 Q-190 -44 -86 -66 Q68 -94 150 -34 Q196 6 152 62 Q44 108 -86 82 Q-158 68 -180 34 Z", RED, INK, 5)
        + path("M-142 20 Q-132 -32 -64 -42 Q42 -58 112 -20 Q144 6 116 42 Q42 68 -58 54 Q-122 46 -142 20 Z", GLASS, INK, 4)
        + path("M-180 34 L-224 68 L-190 82 L-150 48 Z", STEEL_DARK, INK, 4)
        + path("M-100 76 L-72 76", stroke=RED_DARK, sw=8)
    )


def m_radio():
    return (
        rect(-188, -92, 376, 184, 22, RUBBER, INK, 5)
        + rect(-148, -54, 150, 64, 10, "#26464c", INK, 4)
        + text(-74, -14, "FM 98.5", GREEN, 22, "middle", 800)
        + circle(-118, 58, 24, STEEL_DARK, INK, 4)
        + circle(152, 58, 24, STEEL_DARK, INK, 4)
        + "".join(rect(-54 + i * 52, 40, 38, 24, 6, AMBER if i % 2 == 0 else STEEL_LIGHT, INK, 3) for i in range(4))
        + circle(-120, 58, 9, AMBER, INK, 2)
        + circle(152, 58, 9, AMBER, INK, 2)
        + text(0, 130, "recebe rádio e manda o som aos alto-falantes", STEEL_LIGHT, 13, weight=600)
    )


def m_speakers():
    return (
        circle(-96, 0, 96, RUBBER, INK, 5)
        + circle(-96, 0, 67, STEEL_DARK, INK, 4)
        + circle(-96, 0, 30, STEEL_LIGHT, INK, 4)
        + circle(-96, 0, 10, INK, AMBER, 3)
        + circle(96, 0, 96, RUBBER, INK, 5)
        + circle(96, 0, 67, STEEL_DARK, INK, 4)
        + circle(96, 0, 30, STEEL_LIGHT, INK, 4)
        + circle(96, 0, 10, INK, AMBER, 3)
        + path("M-186 -88 Q-96 -124 -6 -88 M6 88 Q96 124 186 88", stroke=BLUE, sw=5)
    )


def m_headlights():
    return (
        rect(-206, -76, 182, 152, 30, STEEL_LIGHT, INK, 5)
        + rect(-206, 0, 182, 76, 0, "#d7b15a", INK, 3)
        + ellipse(-116, -12, 58, 42, GLASS, INK, 4)
        + circle(-116, -12, 22, "#fff5cf", AMBER, 4)
        + rect(24, -76, 182, 152, 30, STEEL_LIGHT, INK, 5)
        + rect(24, 0, 182, 76, 0, "#d7b15a", INK, 3)
        + ellipse(114, -12, 58, 42, GLASS, INK, 4)
        + circle(114, -12, 22, "#fff5cf", AMBER, 4)
        + text(0, 124, "iluminam o caminho à noite", AMBER, 14, weight=600)
    )


def m_taillights():
    return (
        rect(-154, -118, 136, 222, 26, RUBBER, INK, 5)
        + rect(-134, -98, 96, 84, 14, RED, INK, 4)
        + rect(-134, -2, 96, 40, 8, AMBER, INK, 4)
        + rect(-134, 48, 96, 34, 8, STEEL_LIGHT, INK, 4)
        + rect(18, -118, 136, 222, 26, RUBBER, INK, 5)
        + rect(38, -98, 96, 84, 14, RED, INK, 4)
        + rect(38, -2, 96, 40, 8, AMBER, INK, 4)
        + rect(38, 48, 96, 34, 8, STEEL_LIGHT, INK, 4)
        + text(0, 130, "freio, seta e luz de posição", RED, 14, weight=600)
    )


def m_plate_light():
    return (
        rect(-154, -108, 190, 42, 12, RUBBER, INK, 4)
        + circle(-60, -82, 12, AMBER, INK, 3)
        + path("M-96 -68 L-102 18 M-30 -68 L-24 18", stroke=AMBER, sw=4, extra='stroke-dasharray="6 6"')
        + rect(-144, 24, 288, 68, 10, STEEL_LIGHT, INK, 4)
        + path("M-124 58 H124", stroke=STEEL_DARK, sw=12, extra='stroke-dasharray="18 9"')
        + text(0, 124, "ilumina a placa à noite", AMBER, 14, weight=600)
    )


def m_brake_switch():
    return (
        rect(-166, -98, 150, 190, 20, STEEL_DARK, INK, 5)
        + rect(-140, -54, 96, 110, 16, STEEL, INK, 4)
        + path("M-100 -54 L-100 -118 M-80 -54 L-80 -118", stroke=STEEL_LIGHT, sw=7)
        + rect(-28, -24, 84, 48, 12, AMBER, INK, 4)
        + line(56, 0, 130, 0, STEEL_LIGHT, 8)
        + path("M130 0 Q190 0 204 54", stroke=BLUE, sw=8)
        + text(0, 126, "avisa o carro que você pisou no freio", RED, 14, weight=600)
    )



def m_cluster():
    return (
        rect(-196, -94, 392, 176, 32, RUBBER, INK, 5)
        + circle(-90, -6, 70, STEEL_DARK, INK, 5)
        + circle(-90, -6, 52, INK, STEEL_LIGHT, 4)
        + path("M-90 -6 L-56 -34", stroke=AMBER, sw=6)
        + circle(-90, -6, 8, AMBER, INK, 2)
        + circle(90, -6, 70, STEEL_DARK, INK, 5)
        + circle(90, -6, 52, INK, STEEL_LIGHT, 4)
        + path("M90 -6 L118 -30", stroke=RED, sw=6)
        + circle(90, -6, 8, RED, INK, 2)
        + "".join(circle(-120 + i * 80, -82, 5, [GREEN, AMBER, RED, BLUE][i], INK, 1) for i in range(4))
        + text(0, 116, "velocidade, rotação, temperatura e combustível", STEEL_LIGHT, 13, weight=600)
    )


def m_speedometer_cable():
    return (
        path("M-206 -22 Q-112 -86 -30 -20 Q38 36 114 -18 Q168 -56 206 -18", stroke=RUBBER, sw=20)
        + path("M-206 -22 Q-112 -86 -30 -20 Q38 36 114 -18 Q168 -56 206 -18", stroke=STEEL_LIGHT, sw=4, extra='stroke-dasharray="4 16"')
        + rect(-224, -58, 36, 72, 10, STEEL_DARK, INK, 4)
        + rect(188, -54, 36, 72, 10, STEEL_DARK, INK, 4)
        + rect(-218, -42, 16, 40, 4, AMBER, INK, 2)
        + rect(202, -38, 16, 40, 4, AMBER, INK, 2)
        + text(0, 104, "leva a rotação do câmbio até o velocímetro", STEEL_LIGHT, 13, weight=600)
    )


def m_ignition_switch():
    return (
        circle(-60, 0, 104, STEEL_DARK, INK, 5)
        + circle(-60, 0, 74, STEEL_LIGHT, INK, 4)
        + circle(-60, 0, 34, INK, STEEL_DARK, 4)
        + rect(-72, -12, 24, 54, 8, AMBER, INK, 4)
        + rect(-82, 34, 44, 42, 12, RED, INK, 4)
        + path("M98 -10 Q152 -42 190 0 Q214 30 186 64", stroke=BLUE, sw=8)
        + rect(154, 54, 58, 38, 9, STEEL_DARK, INK, 3)
        + text(-60, 132, "liga a energia e dá a partida", AMBER, 14, weight=600)
    )

def m_heater_core():
    return (
        rect(-150, -84, 300, 168, 22, STEEL_DARK, INK, 5)
        + "".join(line(-120 + i * 20, -66, -120 + i * 20, 66, RED_DARK if i % 2 else AMBER, 4) for i in range(13))
        + line(-188, -52, -208, -86, RUBBER, 15)
        + line(-188, 52, -208, 86, RUBBER, 15)
        + path("M-120 -104 Q0 -128 120 -104", stroke=RED, sw=6)
        + text(0, 122, "aquece o ar que vai para a cabine", RED, 14, weight=600)
    )


def m_blower_motor():
    return (
        circle(0, -10, 118, RUBBER, INK, 5)
        + circle(0, -10, 86, INK, STEEL_DARK, 4)
        + "".join(
            f'<path d="M0 -10 Q34 -54 12 -90 Q56 -74 34 -10 Z" fill="{STEEL}" stroke="{INK}" stroke-width="4" transform="rotate({i * 72} 0 -10)"/>'
            for i in range(5)
        )
        + circle(0, -10, 26, AMBER, INK, 4)
        + rect(100, -46, 106, 72, 30, STEEL_DARK, INK, 4)
        + rect(-132, 78, 264, 26, 12, STEEL, INK, 3)
    )


def m_hvac_controls():
    return (
        rect(-190, -98, 380, 190, 22, RUBBER, INK, 5)
        + "".join(
            (
                line(-144, -52 + i * 48, 142, -52 + i * 48, STEEL_DARK, 10)
                + rect(-40 + i * 70, -68 + i * 48, 52, 28, 8, AMBER, INK, 3)
            )
            for i in range(3)
        )
        + circle(-118, 100, 22, STEEL_DARK, INK, 4)
        + circle(118, 100, 22, STEEL_DARK, INK, 4)
        + text(0, 140, "ventilação, temperatura e saída de ar", STEEL_LIGHT, 13, weight=600)
    )


def m_wiper_blades():
    return (
        path("M-210 82 Q-204 -92 -22 -90 Q144 -90 206 70", stroke=BLUE, sw=5, extra='stroke-dasharray="8 10" opacity="0.65"')
        + path("M-152 36 Q-42 -74 76 -38 Q146 -18 168 62", stroke=AMBER, sw=12)
        + rect(-108, -54, 250, 26, 13, RUBBER, INK, 5, 'transform="rotate(-15 -108 -54)"')
        + path("M-152 36 L-90 -6 L56 20 L168 62", stroke=STEEL_LIGHT, sw=11)
        + circle(-152, 36, 18, STEEL_DARK, INK, 4)
        + text(0, 130, "varrem a água e limpam a visão", BLUE, 14, weight=600)
    )


def m_wiper_motor():
    return (
        rect(-112, -52, 205, 116, 38, STEEL_DARK, INK, 5)
        + circle(112, 6, 70, STEEL, INK, 5)
        + gear_shape(112, 6, 54, 38, 16, STEEL_LIGHT)
        + circle(112, 6, 20, AMBER, INK, 4)
        + path("M112 6 L188 6 L198 -36", stroke=STEEL_LIGHT, sw=12)
        + circle(198, -40, 13, STEEL_DARK, INK, 3)
        + path("M-140 -70 Q-80 -108 -18 -76", stroke=BLUE, sw=7)
    )


def m_washer_pump():
    return (
        rect(-150, -70, 196, 136, 32, STEEL_DARK, INK, 5)
        + circle(78, 0, 62, STEEL, INK, 5)
        + circle(78, 0, 22, AMBER, INK, 4)
        + rect(-176, -30, 34, 60, 10, RUBBER, INK, 4)
        + line(-10, -70, -10, -118, BLUE, 9)
        + text(0, 122, "leva o líquido do lavador aos bicos", BLUE, 14, weight=600)
    )


def m_washer_reservoir():
    return (
        rect(-130, -94, 260, 198, 32, "#b9cbd4", INK, 5, 'fill-opacity="0.76"')
        + rect(-100, -18, 200, 92, 16, BLUE, INK, 3, 'fill-opacity="0.66"')
        + circle(0, -102, 30, AMBER, INK, 4)
        + path("M60 108 Q120 130 176 62", stroke=BLUE, sw=9)
        + circle(48, 8, 12, GREEN, INK, 2)
        + circle(78, -14, 8, AMBER, INK, 2)
        + circle(34, -24, 9, BLUE, INK, 2)
    )


def m_shell():
    return (
        path("M-206 52 L-198 -10 L-118 -36 L-56 -112 L82 -118 L192 -46 L206 38 L182 82 L54 90 L-42 68 L-160 80 Z", RED, INK, 5)
        + path("M-58 -86 L70 -90 L164 -36 L64 -22 Z", GLASS, INK, 4)
        + path("M-122 -24 L-34 -26 L-34 48 L-136 54 Z", GLASS, INK, 4)
        + circle(-120, 78, 42, RUBBER, INK, 5)
        + circle(-120, 78, 19, STEEL_LIGHT, INK, 4)
        + circle(132, 78, 42, RUBBER, INK, 5)
        + circle(132, 78, 19, STEEL_LIGHT, INK, 4)
        + path("M-34 66 L64 60", stroke=RED_DARK, sw=5)
    )


def m_bumpers():
    return (
        path("M-212 -54 Q-176 -94 -76 -78 L178 -72 Q210 -64 214 -30 L208 8 L-188 22 Q-222 -6 -212 -54 Z", STEEL_DARK, INK, 5)
        + path("M-180 -18 L188 -38", stroke=STEEL_LIGHT, sw=8)
        + rect(-196, 24, 74, 30, 10, RED, INK, 4)
        + rect(122, 10, 84, 32, 10, RED, INK, 4)
        + text(0, 118, "amortecem pequenos impactos nas pontas", STEEL_LIGHT, 13, weight=600)
    )


def m_floor_pan():
    return (
        path("M-210 44 L-180 -60 L110 -86 L214 -30 L188 68 L-98 100 Z", STEEL, INK, 5)
        + path("M-56 -62 L-22 70 L34 64 L6 -66 Z", STEEL_DARK, INK, 4)
        + "".join(line(-170 + i * 44, -30 + i * 5, -120 + i * 40, 76 - i * 5, STEEL_DARK, 4) for i in range(5))
        + "".join(line(102 + i * 20, -50, 76 + i * 20, 68, STEEL_DARK, 4) for i in range(4))
        + text(0, 132, "base estampada que sustenta o carro", STEEL_LIGHT, 13, weight=600)
    )


def m_doors_hatch():
    return (
        path("M-190 70 L-182 -64 L-38 -82 L-38 82 Z", RED, INK, 5)
        + path("M-154 -28 L-74 -38 L-74 38 L-158 44 Z", GLASS, INK, 4)
        + path("M14 80 L44 -86 L150 -42 L190 46 L154 82 Z", RED, INK, 5)
        + path("M68 -40 L134 -16 L152 28 L86 38 Z", GLASS, INK, 4)
        + circle(-172, 54, 16, STEEL_DARK, INK, 4)
        + circle(166, 52, 16, STEEL_DARK, INK, 4)
    )


def m_clutch_disc():
    return (
        circle(0, 0, 116, STEEL_LIGHT, INK, 5)
        + circle(0, 0, 78, "#5c5148", INK, 4)
        + circle(0, 0, 34, STEEL_DARK, INK, 4)
        + "".join(rect(-7, -34, 14, 20, 4, AMBER, INK, 2, f'transform="rotate({i * 45} 0 0)"') for i in range(8))
        + "".join(circle(math.cos(a) * 58, math.sin(a) * 58, 10, STEEL_DARK, INK, 3) for a in [i * math.pi / 4 for i in range(8)])
    )


def m_clutch_pressure_plate():
    return (
        circle(0, 0, 116, STEEL_DARK, INK, 5)
        + circle(0, 0, 84, STEEL, INK, 4)
        + "".join(
            path(
                f"M0 0 L{math.cos(a) * 84} {math.sin(a) * 84}",
                stroke=STEEL_LIGHT,
                sw=12,
            )
            for a in [i * math.pi / 5 for i in range(10)]
        )
        + circle(0, 0, 24, AMBER, INK, 4)
        + "".join(circle(math.cos(a) * 100, math.sin(a) * 100, 8, STEEL_LIGHT, INK, 2) for a in [i * math.pi / 4 for i in range(8)])
    )


def m_gearbox():
    return (
        path("M-204 28 L-150 -72 L18 -88 L62 -38 L190 -56 L204 32 L150 88 L20 70 L-38 98 Z", STEEL_DARK, INK, 5)
        + circle(-78, 14, 62, STEEL, INK, 4)
        + circle(-78, 14, 26, STEEL_DARK, INK, 3)
        + circle(110, 0, 54, STEEL, INK, 4)
        + circle(110, 0, 22, AMBER, INK, 3)
        + path("M-10 78 L42 128 L76 102", stroke=STEEL_LIGHT, sw=12)
        + circle(76, 100, 18, AMBER, INK, 4)
    )


def m_differential():
    return (
        gear_shape(0, 0, 112, 94, 26, STEEL_DARK)
        + circle(0, 0, 70, STEEL, INK, 4)
        + "".join(
            gear_shape(math.cos(a) * 34, math.sin(a) * 34, 27, 19, 8, STEEL_LIGHT)
            for a in [0, math.pi / 2, math.pi, math.pi * 1.5]
        )
        + circle(0, 0, 13, AMBER, INK, 3)
    )


def m_half_shafts():
    return (
        line(-204, 0, 204, 0, STEEL_LIGHT, 18)
        + circle(-72, 0, 37, STEEL_DARK, INK, 4)
        + circle(72, 0, 37, STEEL_DARK, INK, 4)
        + "".join(
            path(f"M{x - 26} -28 Q{x - 60} 0 {x - 26} 28", stroke=RUBBER, sw=15)
            for x in (-122, 122)
        )
        + circle(-196, 0, 34, STEEL_DARK, INK, 4)
        + circle(196, 0, 34, STEEL_DARK, INK, 4)
        + circle(-196, 0, 13, AMBER, INK, 3)
        + circle(196, 0, 13, AMBER, INK, 3)
    )


def m_shift_linkage():
    return (
        circle(0, -68, 36, RUBBER, INK, 5)
        + line(0, -34, 0, 76, STEEL_LIGHT, 12)
        + path("M0 76 Q14 112 -42 118 L-148 118", stroke=STEEL, sw=11)
        + path("M0 40 Q78 30 136 74 L182 92", stroke=AMBER, sw=8)
        + circle(182, 92, 18, STEEL_DARK, INK, 4)
        + circle(0, 76, 26, STEEL_DARK, INK, 4)
    )


def m_tire():
    return (
        circle(0, 0, 112, RUBBER, INK, 6)
        + circle(0, 0, 76, STEEL_DARK, INK, 5)
        + circle(0, 0, 42, STEEL, INK, 4)
        + circle(0, 0, 15, INK, AMBER, 3)
        + "".join(
            line(math.cos(a) * 92, math.sin(a) * 92, math.cos(a) * 108, math.sin(a) * 108, STEEL_DARK, 6)
            for a in [i * math.pi / 8 for i in range(16)]
        )
    )


def m_rim():
    return (
        circle(0, 0, 112, STEEL_DARK, INK, 6)
        + circle(0, 0, 82, STEEL_LIGHT, INK, 5)
        + circle(0, 0, 32, STEEL_DARK, INK, 4)
        + "".join(circle(math.cos(a) * 57, math.sin(a) * 57, 16, INK, STEEL, 4) for a in [i * math.pi / 4 for i in range(8)])
        + "".join(circle(math.cos(a) * 42, math.sin(a) * 42, 7, AMBER, INK, 2) for a in [i * math.pi / 2 + 0.5 for i in range(4)])
        + circle(0, 0, 12, AMBER, INK, 3)
    )


def m_wheel_nut():
    return (
        bolt(0, -4, 66, STEEL_LIGHT)
        + circle(0, -4, 26, STEEL_DARK, INK, 4)
        + circle(0, -4, 12, INK, AMBER, 3)
        + circle(0, 96, 48, STEEL_DARK, INK, 5, 'fill-opacity="0.55"')
        + circle(0, 96, 30, STEEL, INK, 4)
        + text(0, 146, "fixa a roda ao cubo", STEEL_LIGHT, 13, weight=600)
    )


def m_front_strut():
    return (
        circle(0, -118, 32, STEEL_DARK, INK, 5)
        + circle(0, -118, 13, AMBER, INK, 3)
        + line(0, -90, 0, 118, STEEL_LIGHT, 17)
        + coil_spring(0, -64, 80, 102, 6, STEEL, 6)
        + rect(-26, 54, 52, 74, 16, RUBBER, INK, 4)
        + circle(0, 130, 22, STEEL_DARK, INK, 4)
    )


def m_front_spring():
    return (
        coil_spring(0, -104, 104, 128, 7, STEEL_LIGHT, 10)
        + ellipse(0, -106, 66, 16, STEEL_DARK, INK, 4)
        + ellipse(0, 106, 66, 16, STEEL_DARK, INK, 4)
        + text(0, 140, "sustenta o peso e absorve buracos", STEEL_LIGHT, 13, weight=600)
    )


def m_rear_beam():
    return (
        path("M-190 44 L190 44", stroke=STEEL_LIGHT, sw=18)
        + path("M-190 44 L-160 -56 L-110 -56 L-122 44 M190 44 L160 -56 L110 -56 L122 44", stroke=STEEL_DARK, sw=18)
        + circle(-146, 78, 34, RUBBER, INK, 5)
        + circle(146, 78, 34, RUBBER, INK, 5)
        + circle(-146, 78, 14, STEEL_LIGHT, INK, 3)
        + circle(146, 78, 14, STEEL_LIGHT, INK, 3)
        + coil_spring(0, 8, 92, 68, 4, AMBER, 6)
    )


def m_rear_shock():
    return (
        circle(0, -114, 26, STEEL_DARK, INK, 5)
        + circle(0, -114, 11, AMBER, INK, 3)
        + line(0, -88, 0, 54, STEEL_LIGHT, 22)
        + rect(-34, -10, 68, 96, 22, RUBBER, INK, 5)
        + line(0, 86, 0, 116, STEEL_LIGHT, 12)
        + circle(0, 124, 24, STEEL_DARK, INK, 5)
        + circle(0, 124, 10, AMBER, INK, 3)
    )


def m_steering_rack():
    return (
        path("M-196 0 H-76 L-34 -36 H34 L76 0 H196", stroke=STEEL_LIGHT, sw=18)
        + rect(-58, -54, 116, 108, 30, STEEL_DARK, INK, 5)
        + path("M-68 -44 Q-98 -10 -68 42 M68 -44 Q98 -10 68 42", stroke=RUBBER, sw=18)
        + path("M-30 -54 L-30 -112", stroke=STEEL_LIGHT, sw=13)
        + circle(-30, -118, 23, STEEL, INK, 4)
        + circle(-30, -118, 9, AMBER, INK, 3)
    )


def m_tie_rod_ends():
    return (
        line(-160, 0, 160, 0, STEEL_LIGHT, 12)
        + circle(-162, 0, 54, STEEL_DARK, INK, 5)
        + circle(-162, 0, 26, STEEL_LIGHT, INK, 4)
        + circle(-162, 0, 10, AMBER, INK, 2)
        + circle(162, 0, 54, STEEL_DARK, INK, 5)
        + circle(162, 0, 26, STEEL_LIGHT, INK, 4)
        + circle(162, 0, 10, AMBER, INK, 2)
        + circle(0, 0, 24, STEEL_DARK, INK, 4)
    )


def m_steering_column():
    return (
        path("M-160 52 L-60 24 L120 12", stroke=STEEL_LIGHT, sw=16)
        + circle(-172, 58, 58, "none", RUBBER, 20)
        + circle(-172, 58, 58, "none", STEEL_LIGHT, 4)
        + circle(-172, 58, 22, STEEL_DARK, INK, 4)
        + rect(-102, 14, 74, 48, 12, STEEL_DARK, INK, 4)
        + path("M-66 14 L-30 -10", stroke=AMBER, sw=8)
        + circle(120, 12, 25, STEEL_DARK, INK, 4)
        + path("M126 22 L178 62 L150 100", stroke=STEEL, sw=12)
        + circle(178, 62, 18, AMBER, INK, 4)
    )


def m_control_arm():
    return (
        path("M-180 -40 Q-40 -86 170 -38 Q188 0 168 38 Q-30 72 -182 34 Q-202 0 -180 -40 Z", STEEL, INK, 5)
        + circle(-176, -38, 26, STEEL_DARK, INK, 4)
        + circle(-176, 34, 26, STEEL_DARK, INK, 4)
        + circle(168, -36, 26, STEEL_DARK, INK, 4)
        + circle(168, 38, 26, STEEL_DARK, INK, 4)
        + circle(170, 0, 38, STEEL_LIGHT, INK, 5)
        + circle(170, 0, 16, AMBER, INK, 3)
        + path("M-130 -14 Q-10 -34 110 -10", stroke=STEEL_DARK, sw=8)
    )


def m_front_caliper():
    return (
        path("M-170 -62 Q0 -118 170 -62 L168 62 Q0 118 -170 62 Q-150 0 -170 -62 Z", STEEL_DARK, INK, 5)
        + circle(0, 0, 116, STEEL, INK, 5)
        + circle(0, 0, 82, STEEL_LIGHT, INK, 4)
        + circle(0, 0, 34, INK, STEEL_DARK, 4)
        + rect(-188, -28, 48, 56, 10, AMBER, INK, 4)
        + circle(138, -14, 16, BLUE, INK, 3)
        + text(0, 132, "aperta as pastilhas contra o disco", AMBER, 13, weight=600)
    )


def m_flexible_hoses():
    return (
        path("M-190 -18 C-110 -120 16 80 190 -26", stroke=RUBBER, sw=26)
        + path("M-176 -38 C-104 -128 18 58 178 -40", stroke=STEEL, sw=5, extra='stroke-dasharray="10 14"')
        + rect(-212, -64, 58, 46, 12, STEEL_LIGHT, INK, 4)
        + rect(154, -68, 58, 46, 12, STEEL_LIGHT, INK, 4)
        + path("M-206 -42 H-172 M172 -46 H206", stroke=STEEL_DARK, sw=10)
        + circle(0, 118, 82, "none", STEEL_DARK, 4, 'stroke-dasharray="5 16"')
        + text(0, 144, "levam a pressão até as rodas", AMBER, 13, weight=600)
    )


def m_parking_brake_cable():
    return (
        path("M-210 22 H-50 Q0 22 30 -28 Q58 -74 120 -74 H190", stroke=STEEL_LIGHT, sw=8)
        + path("M-190 16 H-72", stroke=RUBBER, sw=22)
        + rect(-166, -24, 100, 70, 14, STEEL_DARK, INK, 4)
        + circle(-116, 12, 16, AMBER, INK, 3)
        + rect(108, -100, 86, 56, 14, STEEL_DARK, INK, 4)
        + circle(150, -72, 14, AMBER, INK, 3)
        + path("M112 -44 L60 4", stroke=STEEL_LIGHT, sw=8)
        + text(0, 138, "aciona as lonas traseiras", AMBER, 13, weight=600)
    )


def m_ball_joints():
    return (
        path("M-150 48 L-74 -36 L74 -36 L150 48", stroke=STEEL_DARK, sw=18)
        + circle(0, -34, 56, STEEL_LIGHT, INK, 5)
        + circle(0, -34, 28, STEEL, INK, 4)
        + path("M-68 -4 Q0 42 68 -4", stroke=RUBBER, sw=22)
        + path("M-42 20 Q0 58 42 20", stroke=RUBBER, sw=16)
        + line(0, -92, 0, -140, STEEL_LIGHT, 12)
        + bolt(0, -148, 16)
        + text(0, 142, "permite esterçar e absorver o movimento", AMBER, 13, weight=600)
    )


def m_rear_springs():
    return (
        coil_spring(0, -92, 84, 104, 7, STEEL_LIGHT, 12)
        + ellipse(0, -98, 68, 18, STEEL_DARK, INK, 4)
        + ellipse(0, 92, 68, 18, STEEL_DARK, INK, 4)
        + rect(-22, -118, 44, 16, 6, AMBER, INK, 3)
        + text(0, 142, "sustenta o eixo traseiro", AMBER, 13, weight=600)
    )


def m_stabilizer_bars():
    return (
        path("M-196 0 H-90 Q0 42 90 0 H196", stroke=STEEL_LIGHT, sw=16)
        + path("M-90 22 L-108 88 M90 22 L108 88", stroke=STEEL_DARK, sw=10)
        + circle(-108, 98, 20, RUBBER, INK, 4)
        + circle(108, 98, 20, RUBBER, INK, 4)
        + rect(-78, -20, 42, 46, 10, RUBBER, INK, 4)
        + rect(36, -20, 42, 46, 10, RUBBER, INK, 4)
        + text(0, 146, "reduz a rolagem nas curvas", AMBER, 13, weight=600)
    )


def m_power_steering():
    return (
        circle(0, 0, 76, STEEL_DARK, INK, 5)
        + circle(0, 0, 44, STEEL_LIGHT, INK, 4)
        + gear_shape(0, 0, 66, 54, 12, STEEL, INK)
        + circle(0, 0, 14, AMBER, INK, 3)
        + path("M76 12 Q146 12 176 -48", stroke=RUBBER, sw=20)
        + path("M-76 12 Q-142 12 -176 58", stroke=RUBBER, sw=20)
        + rect(160, -80, 46, 38, 10, STEEL_LIGHT, INK, 4)
        + rect(-180, 46, 46, 38, 10, STEEL_LIGHT, INK, 4)
        + text(0, 142, "pressuriza o fluido da direção", AMBER, 13, weight=600)
    )


def m_clutch_release_bearing():
    return (
        circle(0, -8, 106, STEEL_DARK, INK, 6)
        + circle(0, -8, 74, STEEL_LIGHT, INK, 5)
        + circle(0, -8, 42, INK, STEEL_DARK, 4)
        + "".join(circle(60 * math.cos(a), -8 + 60 * math.sin(a), 11, AMBER, INK, 3) for a in [i * math.pi / 3 for i in range(6)])
        + path("M-146 -10 L-96 -10 L-60 -52", stroke=STEEL_LIGHT, sw=14)
        + circle(-154, -10, 20, STEEL, INK, 4)
        + arrow(120, -84, 78, -46, AMBER, 6)
        + text(0, 138, "empurra o platô para soltar o disco", AMBER, 13, weight=600)
    )


def m_clutch_cable():
    return (
        path("M-196 28 C-120 -76 8 92 160 -18", stroke=RUBBER, sw=24)
        + path("M-186 28 C-114 -64 6 78 148 -18", stroke=STEEL_LIGHT, sw=6, extra='stroke-dasharray="10 12"')
        + rect(-222, -10, 62, 58, 14, STEEL_DARK, INK, 5)
        + circle(-190, 19, 13, AMBER, INK, 3)
        + rect(144, -46, 62, 58, 14, STEEL_DARK, INK, 5)
        + path("M174 -46 L174 -92", stroke=STEEL_LIGHT, sw=10)
        + circle(174, -100, 18, STEEL, INK, 4)
        + text(0, 140, "leva o movimento do pedal ao garfo", AMBER, 13, weight=600)
    )


def m_wheel_bearings():
    return (
        circle(0, 0, 112, STEEL_DARK, INK, 6)
        + circle(0, 0, 82, STEEL_LIGHT, INK, 5)
        + circle(0, 0, 44, INK, STEEL_DARK, 4)
        + "".join(circle(63 * math.cos(a), 63 * math.sin(a), 13, AMBER, INK, 3) for a in [i * math.pi / 4 for i in range(8)])
        + "".join(bolt(136 * math.cos(a), 136 * math.sin(a), 13) for a in [i * math.pi / 2 + 0.78 for i in range(4)])
        + circle(0, 0, 20, STEEL, INK, 4)
        + text(0, 176, "faz a roda girar leve e sem folga", AMBER, 13, weight=600)
    )


def m_wheel_caps():
    return (
        circle(0, -4, 112, STEEL_LIGHT, INK, 6)
        + circle(0, -4, 84, STEEL, INK, 5)
        + circle(0, -4, 44, STEEL_DARK, INK, 5)
        + circle(0, -4, 20, AMBER, INK, 4)
        + path("M-104 54 Q0 112 104 54", stroke=STEEL_DARK, sw=16)
        + "".join(path(f"M{x} {-94 + abs(x)*0.16:.0f} l{10 if x < 0 else -10} 18", stroke=AMBER, sw=5) for x in [-64, 0, 64])
        + text(0, 152, "cobre as porcas e dá acabamento à roda", AMBER, 13, weight=600)
    )


def m_poly_v_belt():
    return (
        path("M-188 -54 Q0 -114 188 -54 L188 42 Q0 102 -188 42 Z", stroke=RUBBER, sw=18)
        + path("M-188 -54 Q0 -114 188 -54 L188 42 Q0 102 -188 42 Z", stroke=STEEL, sw=4, extra='stroke-dasharray="8 14"')
        + circle(-188, -6, 58, STEEL_DARK, INK, 5)
        + circle(-188, -6, 20, STEEL_LIGHT, INK, 4)
        + circle(0, -28, 76, STEEL_DARK, INK, 5)
        + circle(0, -28, 26, STEEL_LIGHT, INK, 4)
        + circle(172, -18, 50, STEEL_DARK, INK, 5)
        + circle(172, -18, 17, STEEL_LIGHT, INK, 4)
        + text(-188, 80, "virabrequim", STEEL_LIGHT, 12, weight=600)
        + text(0, 84, "alternador", AMBER, 12, weight=600)
        + text(172, 62, "bomba d'água", BLUE, 12, weight=600)
        + text(0, 132, "leva o giro do motor aos acessórios", AMBER, 13, weight=600)
    )


def m_starter_solenoid():
    return (
        rect(-170, -46, 190, 112, 24, STEEL, INK, 5)
        + rect(-188, 14, 44, 28, 8, STEEL_DARK, INK, 4)
        + circle(-30, 10, 46, STEEL_DARK, INK, 5)
        + circle(-30, 10, 18, STEEL_LIGHT, INK, 3)
        + rect(20, -92, 62, 46, 12, COPPER, INK, 5)
        + bolt(28, -69, 10)
        + bolt(74, -69, 10)
        + line(28, -46, 28, -18, AMBER, 6)
        + line(74, -46, 74, -18, RED, 6)
        + path("M82 -18 Q132 -18 132 28", stroke=STEEL_LIGHT, sw=8)
        + circle(132, 34, 16, STEEL_DARK, INK, 4)
        + text(84, 112, "relé forte que empurra o pinhão e liga o arranque", STEEL_LIGHT, 13, weight=600)
    )


def m_horn():
    return (
        ellipse(-18, 4, 96, 96, STEEL_DARK, INK, 6)
        + circle(-18, 4, 62, STEEL, INK, 5)
        + circle(-18, 4, 26, STEEL_DARK, INK, 4)
        + path("M78 -82 Q166 -30 78 92 Z", STEEL_LIGHT, INK, 5)
        + path("M92 -44 Q132 0 92 52", stroke=AMBER, sw=5, extra='stroke-dasharray="6 10"')
        + rect(-152, -24, 34, 34, 8, COPPER, INK, 4)
        + line(-152, -7, -132, -7, STEEL_LIGHT, 6)
        + text(-72, 130, "aviso sonoro acionado pelo volante", AMBER, 13, weight=600)
    )


def m_side_markers():
    return (
        ellipse(0, 0, 118, 66, AMBER, INK, 6)
        + ellipse(0, 0, 78, 40, "#ffd58a", INK, 4)
        + ellipse(-14, -10, 28, 15, "#fff4d0", INK, 2)
        + rect(-150, -26, 34, 52, 10, STEEL_DARK, INK, 4)
        + line(-150, 0, -128, 0, STEEL_LIGHT, 6)
        + "".join(arrow(72 + i * 22, -58 + i * 22, 118 + i * 22, -86 + i * 22, AMBER, 4) for i in range(3))
        + text(0, 126, "repete a seta na lateral do carro", STEEL_LIGHT, 13, weight=600)
    )


def m_interior_light():
    return (
        rect(-136, -42, 250, 84, 16, STEEL_DARK, INK, 5)
        + rect(-112, -26, 202, 52, 10, "#f4e3b0", INK, 4)
        + ellipse(40, 0, 64, 24, "#fff6d6", INK, 3)
        + rect(-190, 22, 34, 54, 8, STEEL, INK, 4)
        + circle(-173, 48, 9, AMBER, INK, 2)
        + path("M24 62 v42", stroke=STEEL_LIGHT, sw=6)
        + circle(24, 112, 15, STEEL_DARK, INK, 4)
        + text(44, 146, "acende ao abrir a porta ou pelo comando manual", AMBER, 13, weight=600)
    )


def m_combination_switch():
    return (
        circle(-124, 0, 92, STEEL_DARK, INK, 6)
        + circle(-124, 0, 58, STEEL, INK, 4)
        + rect(-90, -16, 240, 32, 14, STEEL_DARK, INK, 5)
        + rect(126, -42, 38, 84, 10, STEEL_LIGHT, INK, 4)
        + arrow(-122, -108, -122, -152, AMBER, 5)
        + arrow(-60, -78, -20, -118, AMBER, 5)
        + circle(42, -58, 17, BLUE, INK, 3)
        + text(-120, 116, "seta", AMBER, 12, weight=600)
        + text(44, -92, "farol", BLUE, 12, weight=600)
        + text(86, 116, "lampejo/buzina", STEEL_LIGHT, 12, weight=600)
    )


def m_fog_lights():
    return (
        circle(-70, 6, 82, STEEL_DARK, INK, 6)
        + circle(-70, 6, 58, STEEL, INK, 5)
        + circle(-70, 6, 30, "#fff2b0", INK, 4)
        + path("M10 -24 L196 42 L196 102 L10 36 Z", "#ffe08a", AMBER, 3, extra='opacity="0.35"')
        + "".join(line(28 + i * 42, -66 - (i % 2) * 18, 128 + i * 44, -58 - (i % 2) * 12, STEEL_LIGHT, 5) for i in range(3))
        + text(18, 142, "feixe baixo para neblina/chuva forte (se equipado)", AMBER, 13, weight=600)
    )


def m_third_brake_light():
    return (
        rect(-166, -36, 332, 72, 18, "#5d1512", INK, 5)
        + rect(-142, -20, 284, 40, 12, RED, INK, 4)
        + "".join(rect(-126 + i * 42, -8, 24, 16, 4, "#ff8a6e", INK, 2) for i in range(6))
        + text(0, 92, "STOP", RED, 30, weight=800, extra='letter-spacing="4"')
        + text(0, 132, "luz extra de freio em posição elevada (se equipada)", STEEL_LIGHT, 13, weight=600)
    )


def m_fuel_sender():
    return (
        path("M-176 8 Q-176 98 -60 98 L118 98 Q188 90 188 8 Z", STEEL_DARK, INK, 5)
        + path("M-118 78 Q-10 78 140 78", stroke=BLUE, sw=10)
        + rect(-34, -102, 120, 34, 10, STEEL, INK, 5)
        + line(26, -68, 26, 38, STEEL_LIGHT, 8)
        + circle(26, 48, 22, AMBER, INK, 4)
        + path("M26 48 Q92 30 128 64", stroke=STEEL_LIGHT, sw=8)
        + circle(138, 74, 34, STEEL_LIGHT, INK, 5)
        + circle(138, 74, 12, STEEL, INK, 3)
        + line(62, -68, 96, -28, COPPER, 5)
        + rect(84, -38, 34, 24, 6, COPPER, INK, 3)
        + text(0, 142, "flutuador que mede o nível de combustível no tanque", AMBER, 13, weight=600)
    )


def m_blower_resistor():
    return (
        rect(-150, -52, 300, 104, 16, STEEL_DARK, INK, 5)
        + "".join(rect(-112 + i * 62, -28, 38, 56, 8, COPPER, INK, 4) for i in range(4))
        + path("M-134 -28 Q-134 -54 -108 -54 M-72 -28 Q-72 -54 -46 -54 M-10 -28 Q-10 -54 16 -54 M52 -28 Q52 -54 78 -54", stroke=STEEL_LIGHT, sw=5)
        + rect(-186, -20, 40, 40, 8, STEEL, INK, 4)
        + circle(-166, 0, 8, AMBER, INK, 2)
        + text(0, -76, "1 · 2 · 3", STEEL_LIGHT, 16, weight=700)
        + text(0, 118, "limita a corrente do soprador nas velocidades baixas", AMBER, 13, weight=600)
    )


def m_heater_valve():
    return (
        circle(-34, 0, 84, STEEL_DARK, INK, 6)
        + circle(-34, 0, 44, COPPER, INK, 4)
        + rect(-84, -18, 44, 36, 8, STEEL, INK, 4)
        + rect(26, -18, 44, 36, 8, STEEL, INK, 4)
        + line(-42, 0, 58, 0, STEEL_LIGHT, 6, extra='stroke-dasharray="8 10"')
        + circle(-34, -72, 20, STEEL, INK, 4)
        + line(-34, -72, 22, -112, AMBER, 7)
        + circle(30, -116, 14, AMBER, INK, 3)
        + arrow(82, -64, 152, -64, BLUE, 5)
        + arrow(152, 64, 82, 64, RED, 5)
        + text(0, 126, "abre ou fecha a água quente para o aquecedor", AMBER, 13, weight=600)
    )


def m_wiper_arms():
    return (
        path("M-196 -58 Q0 -118 196 -58", stroke=BLUE, sw=5, extra='stroke-dasharray="8 12" opacity="0.7"')
        + circle(-118, 28, 28, STEEL_DARK, INK, 5)
        + circle(-118, 28, 10, STEEL_LIGHT, INK, 3)
        + path("M-118 28 L-34 -64", stroke=STEEL_LIGHT, sw=8)
        + path("M-10 -92 L118 -14", stroke=STEEL_LIGHT, sw=12)
        + path("M44 -54 L162 22", stroke=STEEL_LIGHT, sw=12)
        + circle(62, 82, 28, STEEL_DARK, INK, 5)
        + circle(62, 82, 10, STEEL_LIGHT, INK, 3)
        + path("M62 82 L28 14", stroke=STEEL_LIGHT, sw=8)
        + path("M18 -22 L126 36", stroke=STEEL_LIGHT, sw=12)
        + text(0, 142, "seguram as palhetas e mantêm a pressão no vidro", AMBER, 13, weight=600)
    )


def m_wiper_timer():
    return (
        rect(-128, -58, 170, 116, 16, STEEL_DARK, INK, 5)
        + rect(-104, -36, 122, 72, 10, BLUE, INK, 4, extra='opacity="0.4"')
        + bolt(-96, 0, 12)
        + bolt(-30, 0, 12)
        + circle(112, -8, 58, STEEL, INK, 5)
        + line(112, -8, 112, -44, INK, 5)
        + line(112, -8, 142, 8, INK, 5)
        + circle(112, -8, 8, AMBER, INK, 3)
        + path("M52 76 Q112 108 172 76", stroke=AMBER, sw=5, extra='stroke-dasharray="8 10"')
        + text(0, 144, "comanda velocidades, intermitente e retorno", STEEL_LIGHT, 13, weight=600)
    )


def m_rear_wiper():
    return (
        rect(-156, -92, 312, 184, 26, GLASS, INK, 5, extra='opacity="0.55"')
        + path("M-110 -68 Q0 -104 110 -68", stroke=STEEL_LIGHT, sw=4, extra='stroke-dasharray="8 10" opacity="0.5"')
        + circle(-86, 48, 30, STEEL_DARK, INK, 5)
        + circle(-86, 48, 11, STEEL_LIGHT, INK, 3)
        + path("M-86 48 L10 -38", stroke=STEEL_LIGHT, sw=8)
        + path("M30 -55 L116 34", stroke=STEEL_LIGHT, sw=13)
        + path("M18 66 Q88 102 154 52", stroke=AMBER, sw=5, extra='stroke-dasharray="8 10"')
        + text(0, 132, "limpador/lavador do vidro traseiro (se equipado)", AMBER, 13, weight=600)
    )


def m_trunk_lock():
    return (
        rect(-190, -50, 170, 100, 18, STEEL_DARK, INK, 5)
        + circle(-105, 0, 30, STEEL, INK, 4)
        + path("M-125 0 H-85", stroke=INK, sw=6)
        + path("M-105 -30 V-8", stroke=INK, sw=6)
        + path("M-20 0 H28 Q72 0 72 42 Q72 78 34 78", stroke=STEEL_LIGHT, sw=10)
        + rect(26, 52, 32, 26, 6, STEEL_DARK, INK, 4)
        + circle(110, -34, 18, AMBER, INK, 4)
        + line(110, -34, 146, -62, AMBER, 6)
        + text(24, 130, "tranca a tampa traseira e libera com a chave", AMBER, 13, weight=600)
    )


def m_antenna():
    return (
        path("M-136 106 Q-96 50 -88 -96", stroke=STEEL_LIGHT, sw=8)
        + circle(-134, 106, 18, STEEL_DARK, INK, 4)
        + path("M-134 112 Q-82 150 -26 108 Q24 68 86 86", stroke=RUBBER, sw=8)
        + rect(84, 64, 96, 48, 12, STEEL_DARK, INK, 5)
        + circle(112, 88, 12, AMBER, INK, 3)
        + "".join(path(f"M{ -46 + i * 34} {-104 + i * 8} q18 -18 0 -36", stroke=BLUE, sw=5) for i in range(3))
        + text(0, 152, "capta o sinal de rádio e leva o cabo até o aparelho", AMBER, 13, weight=600)
    )


def m_hood():
    return (
        path("M-190 -24 Q0 -104 190 -24 L172 46 Q0 104 -172 46 Z", STEEL_DARK, INK, 6)
        + path("M-150 -18 Q0 -82 150 -18", stroke=STEEL_LIGHT, sw=4, extra='stroke-dasharray="10 12"')
        + rect(-76, -14, 152, 36, 10, STEEL, INK, 4)
        + circle(-196, 44, 20, STEEL, INK, 4)
        + circle(196, 44, 20, STEEL, INK, 4)
        + rect(-34, 54, 68, 24, 8, COPPER, INK, 4)
        + text(0, 128, "cobre o motor, abre para manutenção e trava fechado", AMBER, 13, weight=600)
    )


def m_grille():
    return (
        rect(-176, -58, 352, 116, 24, STEEL_DARK, INK, 5)
        + "".join(rect(-138 + i * 46, -38, 12, 76, 4, INK, STEEL_LIGHT, 2) for i in range(7))
        + circle(0, 8, 38, STEEL_LIGHT, INK, 5)
        + path("M-20 6 L-8 -16 L2 4 L14 -14 L26 8", stroke=STEEL_DARK, sw=5)
        + circle(-160, 0, 10, AMBER, INK, 2)
        + circle(160, 0, 10, RED, INK, 2)
        + text(0, 132, "deixa o ar entrar para o radiador e traz o emblema/frisos", AMBER, 13, weight=600)
    )


def m_front_fenders():
    return (
        path("M-190 -54 Q-96 -96 8 -76 L8 94 L-178 94 L-178 -22 Q-178 -42 -190 -54 Z", STEEL_DARK, INK, 6)
        + path("M-152 94 A82 82 0 0 1 12 94", stroke=INK, sw=14, fill=INK)
        + path("M-146 88 A72 72 0 0 1 6 88", stroke=STEEL_LIGHT, sw=4)
        + path("M190 -54 Q96 -96 -8 -76 L-8 94 L178 94 L178 -22 Q178 -42 190 -54 Z", STEEL, INK, 6)
        + path("M152 94 A82 82 0 0 1 -12 94", stroke=INK, sw=14, fill=INK)
        + path("M146 88 A72 72 0 0 1 -6 88", stroke=STEEL_LIGHT, sw=4)
        + circle(130, 42, 6, AMBER, INK, 2)
        + circle(-130, 42, 6, AMBER, INK, 2)
        + text(0, 140, "cobrem as rodas dianteiras e protegem contra lama/pedras", AMBER, 13, weight=600)
    )


def m_sun_visors():
    return (
        rect(-190, -76, 180, 104, 16, STEEL_DARK, INK, 5)
        + rect(-172, -58, 144, 68, 10, STEEL_LIGHT, INK, 4, extra='opacity="0.85"')
        + circle(-112, -92, 12, STEEL, INK, 3)
        + rect(20, -68, 166, 92, 14, STEEL_DARK, INK, 5)
        + rect(34, -54, 138, 64, 10, "#cfe6f4", INK, 4)
        + line(100, -48, 72, 4, STEEL_LIGHT, 4)
        + line(100, -48, 128, 4, STEEL_LIGHT, 4)
        + circle(103, -64, 16, STEEL, INK, 3)
        + text(0, 126, "bloqueiam o sol e mostram o trânsito atrás", AMBER, 13, weight=600)
    )


def m_headliner():
    return (
        path("M-190 -56 Q0 -106 190 -56 L190 34 Q0 92 -190 34 Z", STEEL_DARK, INK, 6)
        + path("M-156 -34 Q0 -76 156 -34 L156 20 Q0 64 -156 20 Z", "#3d4751", STEEL_LIGHT, 4)
        + path("M-140 -10 Q0 -46 140 -10", stroke=STEEL_LIGHT, sw=3, extra='stroke-dasharray="8 12" opacity="0.7"')
        + "".join(circle(-130 + i * 52, 42, 5, AMBER, INK, 2) for i in range(6))
        + path("M-164 -46 q-18 -16 -4 -30 M164 -46 q18 -16 4 -30", stroke=AMBER, sw=4)
        + text(0, 128, "reveste o teto interno e reduz ruído/calor", AMBER, 13, weight=600)
    )


def m_door_trims():
    return (
        rect(-150, -92, 300, 184, 24, STEEL_DARK, INK, 6)
        + rect(-126, -64, 252, 76, 14, STEEL_LIGHT, INK, 4, extra='opacity="0.75"')
        + rect(-128, 26, 256, 46, 12, INK, STEEL, 4)
        + rect(-86, 40, 72, 16, 6, STEEL, INK, 3)
        + circle(92, -24, 24, INK, STEEL, 4)
        + circle(92, -24, 8, AMBER, INK, 2)
        + rect(42, 36, 64, 22, 8, COPPER, INK, 3)
        + "".join(circle(-120 + i * 60, 96, 5, AMBER, INK, 2) for i in range(5))
        + text(0, 134, "cobre máquina/fios e traz bolso, alto-falante e maçaneta", AMBER, 13, weight=600)
    )


def m_center_console():
    return (
        path("M-110 -78 L110 -78 L150 86 Q0 116 -150 86 Z", STEEL_DARK, INK, 6)
        + rect(-78, -62, 156, 50, 12, STEEL, INK, 4)
        + rect(-24, -42, 48, 22, 6, COPPER, INK, 3)
        + line(0, -56, 0, -76, STEEL_LIGHT, 8)
        + circle(0, -82, 13, AMBER, INK, 3)
        + path("M52 -40 L86 42", stroke=STEEL_LIGHT, sw=8)
        + circle(88, 48, 10, STEEL, INK, 3)
        + rect(-126, 34, 56, 34, 10, INK, STEEL_LIGHT, 3)
        + text(0, 138, "organiza o túnel central entre os bancos dianteiros", AMBER, 13, weight=600)
    )


def fallback(part):
    return (
        gear_shape(0, 0, 82, 62, 12, STEEL_DARK)
        + circle(0, 0, 26, AMBER, INK, 4)
        + text(0, 118, "peça do sistema " + SYSTEM_LABELS.get(part["systemId"], part["systemId"]), STEEL_LIGHT, 13, weight=600)
    )


MOTIFS = {
    "part.engine.block": m_engine_block,
    "part.engine.cylinder-head": m_cylinder_head,
    "part.engine.head-gasket": m_head_gasket,
    "part.engine.head-bolts": m_head_bolts,
    "part.engine.valve-cover": m_valve_cover,
    "part.engine.valve-cover-gasket": m_valve_cover_gasket,
    "part.engine.camshaft": m_camshaft,
    "part.engine.valves": m_valves,
    "part.engine.timing-belt": m_timing_belt,
    "part.engine.timing-tensioner": m_timing_tensioner,
    "part.engine.crankshaft": m_crankshaft,
    "part.engine.piston": m_piston,
    "part.engine.connecting-rod": m_connecting_rod,
    "part.engine.intake-manifold": m_intake_manifold,
    "part.engine.throttle-body": m_throttle_body,
    "part.engine.exhaust-manifold": m_exhaust_manifold,
    "part.engine.engine-mount": m_engine_mount,
    "part.engine.flywheel": m_flywheel,
    "part.engine.air-filter": m_air_filter,
    "part.engine.crankshaft-seals": m_crankshaft_seals,
    "part.engine.valve-stem-seals": m_valve_stem_seals,
    "part.engine.piston-rings": m_piston_rings,
    "part.engine.crankshaft-pulley": m_crankshaft_pulley,
    "part.lubrication.dipstick-tube": m_dipstick_tube,
    "part.cooling.radiator": m_radiator,
    "part.cooling.radiator-fan": m_radiator_fan,
    "part.cooling.thermostat": m_thermostat,
    "part.cooling.radiator-hoses": m_radiator_hoses,
    "part.cooling.coolant-reservoir": m_coolant_reservoir,
    "part.cooling.radiator-cap": m_radiator_cap,
    "part.cooling.fan-switch": m_fan_switch,
    "part.cooling.coolant-temp-sensor": m_coolant_temp_sensor,
    "part.engine.water-pump": m_water_pump,
    "part.ignition.control-unit": m_ecu,
    "part.ignition.distributor": m_distributor,
    "part.ignition.coil": m_coil,
    "part.ignition.spark-plug": m_spark_plug,
    "part.ignition.spark-plug-wires": m_spark_plug_wires,
    "part.ignition.lambda-sensor": m_lambda_sensor,
    "part.ignition.map-sensor": m_map_sensor,
    "part.ignition.eec-relay": m_relay,
    "part.ignition.tfi-module": m_tfi_module,
    "part.ignition.distributor-cap": m_distributor_cap,
    "part.ignition.distributor-rotor": m_distributor_rotor,
    "part.ignition.cfi-injector": m_cfi_injector,
    "part.ignition.tps-sensor": m_tps_sensor,
    "part.ignition.iac-actuator": m_iac_actuator,
    "part.ignition.fuel-pump-relay": m_fuel_pump_relay,
    "part.fuel-exhaust.rear-muffler": m_rear_muffler,
    "part.fuel-exhaust.exhaust-pipes": m_exhaust_pipes,
    "part.fuel-exhaust.purge-valve": m_purge_valve,
    "part.instrumentation.cluster": m_cluster,
    "part.instrumentation.speedometer-cable": m_speedometer_cable,
    "part.instrumentation.ignition-switch": m_ignition_switch,
    "part.fuel-exhaust.fuel-pump": m_fuel_pump,
    "part.fuel-exhaust.fuel-filter": m_fuel_filter,
    "part.fuel-exhaust.tank": m_tank,
    "part.fuel-exhaust.canister": m_canister,
    "part.fuel-exhaust.catalyst": m_catalyst,
    "part.fuel-exhaust.fuel-lines": m_fuel_lines,
    "part.lubrication.oil-pressure-switch": m_oil_pressure_switch,
    "part.engine.crankcase": m_crankcase,
    "part.engine.crankcase-plug": m_crankcase_plug,
    "part.engine.crankcase-gasket": m_head_gasket,
    "part.engine.oil-pump": m_oil_pump,
    "part.engine.oil-filter": m_oil_filter,
    "part.engine.dipstick": m_dipstick,
    "part.ignition.alternator": m_alternator,
    "part.electrical.battery": m_battery,
    "part.electrical.starter-motor": m_starter_motor,
    "part.electrical.fuse-box": m_fuse_box,
    "part.electrical.ground-cables": m_ground_cables,
    "part.brakes.front-disc": m_disc_brake,
    "part.brakes.front-pad": m_brake_pads,
    "part.brakes.rear-drum": m_rear_drum,
    "part.brakes.rear-shoe": m_brake_shoe,
    "part.brakes.master-cylinder": m_master_cylinder,
    "part.brakes.brake-booster": m_brake_booster,
    "part.brakes.brake-lines": m_brake_lines,
    "part.brakes.rear-wheel-cylinder": m_wheel_cylinder,
    "part.cabin.front-seats": m_front_seats,
    "part.cabin.rear-seat": m_rear_seat,
    "part.cabin.seat-belts": m_seat_belts,
    "part.cabin.steering-wheel": m_steering_wheel,
    "part.cabin.interior-trim": m_interior_trim,
    "part.comfort.door-locks": m_door_locks,
    "part.comfort.window-regulators": m_window_regulators,
    "part.comfort.exterior-mirrors": m_exterior_mirrors,
    "part.comfort.radio": m_radio,
    "part.comfort.speakers": m_speakers,
    "part.cooling.regulating-valve": m_thermostat,
    "part.ignition.distributor-pickup": m_distributor,
    "part.fuel-exhaust.fuel-pressure-regulator": m_fuel_pump,
    "part.comfort.rear-speakers": m_speakers,
    "part.engine.bearings": m_crankshaft_pulley,
    "part.lubrication.oil-relief-valve": m_oil_pump,
    "part.transmission.internal-gears": m_gearbox,
    "part.wheels.balance-geometry": m_rim,
    "part.suspension.shock-internals": m_front_strut,
    "part.suspension.geometry": m_control_arm,
    "part.brakes.master-servo-internals": m_master_cylinder,
    "part.brakes.rear-shoe-adjust": m_brake_shoe,
    "part.lighting.headlight-reflector": m_headlights,
    "part.instrumentation.odometer": m_cluster,
    "part.wipers.motor-internals": m_wiper_motor,
    "part.body.side-rear-panels": m_shell,
    "part.body.roof": m_shell,
    "part.cabin.seat-internals": m_front_seats,
    "part.body.hood": m_hood,
    "part.body.grille": m_grille,
    "part.body.front-fenders": m_front_fenders,
    "part.cabin.sun-visors-mirror": m_sun_visors,
    "part.cabin.headliner": m_headliner,
    "part.cabin.door-trims": m_door_trims,
    "part.cabin.center-console": m_center_console,
    "part.hvac.blower-resistor": m_blower_resistor,
    "part.hvac.heater-valve": m_heater_valve,
    "part.wipers.wiper-arms": m_wiper_arms,
    "part.wipers.wiper-timer": m_wiper_timer,
    "part.wipers.rear-wiper": m_rear_wiper,
    "part.comfort.trunk-lock": m_trunk_lock,
    "part.comfort.antenna": m_antenna,
    "part.lighting.headlights": m_headlights,
    "part.lighting.taillights": m_taillights,
    "part.lighting.license-plate-light": m_plate_light,
    "part.lighting.brake-light-switch": m_brake_switch,
    "part.hvac.heater-core": m_heater_core,
    "part.hvac.blower-motor": m_blower_motor,
    "part.hvac.controls": m_hvac_controls,
    "part.wipers.wiper-blades": m_wiper_blades,
    "part.wipers.wiper-motor": m_wiper_motor,
    "part.wipers.washer-pump": m_washer_pump,
    "part.wipers.washer-reservoir": m_washer_reservoir,
    "part.body.shell": m_shell,
    "part.body.bumpers": m_bumpers,
    "part.body.floor-pan": m_floor_pan,
    "part.body.doors-hatch": m_doors_hatch,
    "part.transmission.clutch-disc": m_clutch_disc,
    "part.transmission.clutch-pressure-plate": m_clutch_pressure_plate,
    "part.transmission.gearbox": m_gearbox,
    "part.transmission.differential": m_differential,
    "part.transmission.half-shafts": m_half_shafts,
    "part.transmission.shift-linkage": m_shift_linkage,
    "part.wheels.tire": m_tire,
    "part.wheels.rim": m_rim,
    "part.wheels.wheel-nut": m_wheel_nut,
    "part.transmission.clutch-release-bearing": m_clutch_release_bearing,
    "part.transmission.clutch-cable": m_clutch_cable,
    "part.wheels.wheel-bearings": m_wheel_bearings,
    "part.wheels.wheel-caps": m_wheel_caps,
    "part.suspension.front-strut": m_front_strut,
    "part.suspension.front-spring": m_front_spring,
    "part.suspension.rear-beam": m_rear_beam,
    "part.suspension.rear-shock": m_rear_shock,
    "part.suspension.steering-rack": m_steering_rack,
    "part.suspension.tie-rod-ends": m_tie_rod_ends,
    "part.suspension.steering-column": m_steering_column,
    "part.suspension.front-control-arm": m_control_arm,
    "part.brakes.front-caliper": m_front_caliper,
    "part.brakes.flexible-hoses": m_flexible_hoses,
    "part.brakes.parking-brake-cable": m_parking_brake_cable,
    "part.suspension.ball-joints": m_ball_joints,
    "part.suspension.rear-springs": m_rear_springs,
    "part.suspension.stabilizer-bars": m_stabilizer_bars,
    "part.suspension.power-steering": m_power_steering,
    "part.electrical.poly-v-belt": m_poly_v_belt,
    "part.electrical.starter-solenoid": m_starter_solenoid,
    "part.electrical.horn": m_horn,
    "part.lighting.side-markers": m_side_markers,
    "part.lighting.interior-light": m_interior_light,
    "part.lighting.combination-switch": m_combination_switch,
    "part.lighting.fog-lights": m_fog_lights,
    "part.lighting.third-brake-light": m_third_brake_light,
    "part.instrumentation.fuel-sender": m_fuel_sender,
}


def wrap_title(name: str) -> list[str]:
    lines = textwrap.wrap(name, width=34, break_long_words=False)
    return lines[:2] if len(lines) > 2 else lines


def render_svg(part: dict) -> str:
    name = part["name"]
    system = SYSTEM_LABELS.get(part["systemId"], "Sistema")
    lines = wrap_title(name)
    if len(lines) == 1:
        title_svg = text(44, 86, lines[0], "#f7f1e7", 30, "start", 800)
        header_h = 96
    else:
        title_svg = (
            text(44, 76, lines[0], "#f7f1e7", 27, "start", 800)
            + text(44, 104, lines[1], "#f7f1e7", 27, "start", 800)
        )
        header_h = 112
    art_top = header_h + 18
    art_center_y = art_top + (486 - art_top) / 2 - 12
    motif = MOTIFS.get(part["id"], lambda: fallback(part))
    inner = motif()
    if part["id"] == "part.engine.head-gasket":
        inner += text(0, 130, "veda a junção entre bloco e cabeçote", STEEL_LIGHT, 13, weight=600)
    if part["id"] == "part.engine.crankcase-gasket":
        inner += text(0, 130, "veda o cárter para o óleo não vazar", STEEL_LIGHT, 13, weight=600)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" role="img" aria-labelledby="t d">
<title id="t">{name} — ilustração esquemática</title>
<desc id="d">Ilustração educativa e simplificada de {name}, do sistema {system}, para o Motor Aberto.</desc>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#121a22"/>
    <stop offset="1" stop-color="#0b1015"/>
  </linearGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#35536b" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#35536b" stop-opacity="0"/>
  </radialGradient>
  <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
    <path d="M32 0H0V32" fill="none" stroke="#24303a" stroke-width="1"/>
  </pattern>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity="0.45"/>
  </filter>
  <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0b1015" stop-opacity="0"/>
    <stop offset="1" stop-color="#0b1015" stop-opacity="0.85"/>
  </linearGradient>
</defs>
<rect width="800" height="500" fill="url(#bg)"/>
<rect width="800" height="500" fill="url(#grid)" opacity="0.45"/>
<circle cx="400" cy="{f(art_center_y)}" r="238" fill="url(#glow)"/>
<text x="44" y="42" fill="{AMBER}" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" letter-spacing="2.2">{system.upper()}</text>
{title_svg}
<line x1="44" y1="{header_h + 6}" x2="132" y2="{header_h + 6}" stroke="{RED}" stroke-width="5" stroke-linecap="round"/>
<g transform="translate(400 {f(art_center_y)})" filter="url(#shadow)">{inner}</g>
<rect y="452" width="800" height="48" fill="url(#fade)"/>
<text x="44" y="480" fill="#8fa1b1" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="600">Motor Aberto · ilustração esquemática, sem escala</text>
<circle cx="756" cy="474" r="7" fill="{RED}"/>
</svg>
'''


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    parts: list[dict] = []
    for file in sorted(PARTS_DIR.glob("*.json")):
        parts.extend(json.loads(file.read_text(encoding="utf-8")))
    missing = [part["id"] for part in parts if part["id"] not in MOTIFS]
    if missing:
        raise SystemExit(f"Sem motivo de ilustração para: {missing}")
    existing = {path.name for path in OUT_DIR.glob("*.svg")}
    written = set()
    for part in parts:
        filename = f"{part['id']}.svg"
        (OUT_DIR / filename).write_text(render_svg(part), encoding="utf-8")
        written.add(filename)
    for stale in existing - written:
        (OUT_DIR / stale).unlink()
    print(f"{len(written)} ilustrações geradas em {OUT_DIR}")


if __name__ == "__main__":
    main()
