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
    "wiper_rubber": material("Palheta do limpador", "#111214", 0.02, 0.82),
    "wiper_arm": material("Braço do limpador", "#202327", 0.45, 0.42),
    "seat_fabric": material("Tecido dos bancos", "#3d3c39", 0.0, 0.92),
    "seat_insert": material("Tecido central dos bancos", "#55514a", 0.0, 0.94),
    "interior_plastic": material("Plástico interno", "#25272a", 0.06, 0.62),
    "dash_soft": material("Painel emborrachado", "#2e3033", 0.04, 0.78),
    "steering": material("Volante", "#191b1e", 0.14, 0.55),
    "gauge_face": material("Mostradores", "#0c0e10", 0.1, 0.3),
    "gauge_ring": material("Aros dos mostradores", "#9aa2aa", 0.8, 0.25),
    "carpet": material("Carpete interno", "#242629", 0.0, 0.95),
    "chrome": material("Emblema cromado", "#c3c9cf", 0.92, 0.18),
    "emblem_dark": material("Fundo do emblema", "#15171a", 0.35, 0.3),
    "mudflap": material("Para-barro de borracha", "#111315", 0.0, 0.88),
    "belt": material("Cinto de segurança", "#1b1d20", 0.05, 0.82),
    "speaker": material("Grade de alto-falante", "#18191b", 0.1, 0.62),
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

def cyl_detail(name, center, radius, depth, mat, axis="Y", vertices=32, bevel=0.004):
    direction = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[axis]
    rot = Vector((0, 0, 1)).rotation_difference(direction).to_euler()
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=radius,
        depth=depth,
        location=Vector(center),
        rotation=rot,
    )
    obj = bpy.context.object
    obj.name = name
    return finish(obj, mat, bevel)


def torus_detail(name, center, major, minor, mat, rotation=(0.0, 0.0, 0.0)):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=40,
        minor_segments=10,
        location=Vector(center),
        rotation=rotation,
        major_radius=major,
        minor_radius=minor,
    )
    obj = bpy.context.object
    obj.name = name
    return finish(obj, mat, 0)


def rod_detail(name, a, b, radius, mat):
    a_v, b_v = Vector(a), Vector(b)
    direction = b_v - a_v
    length = direction.length
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=16,
        radius=radius,
        depth=length,
        location=(a_v + b_v) / 2,
    )
    obj = bpy.context.object
    obj.name = name
    obj.rotation_euler = Vector((0, 0, 1)).rotation_difference(direction.normalized()).to_euler()
    return finish(obj, mat, 0)


# Interior visível pelos vidros: painel, volante, bancos, console e forrações.
# Coordenadas normalizadas (frente -X, altura Y, largura Z); motorista em +Z.
box("interior-carpete", (0.3, 0.335, 0.0), (2.15, 0.018, 1.18), M["carpet"], 0.004)
# Painel e console central
box("interior-painel", (-0.61, 0.84, 0.0), (0.25, 0.23, 1.24), M["dash_soft"], 0.035)
box("interior-painel-superior", (-0.6, 0.958, 0.0), (0.22, 0.035, 1.22), M["dash_soft"], 0.016)
box("interior-painel-inferior", (-0.52, 0.64, 0.0), (0.12, 0.24, 1.2), M["interior_plastic"], 0.02)
box("interior-console-central", (-0.22, 0.52, 0.0), (0.7, 0.21, 0.24), M["interior_plastic"], 0.03)
box("interior-console-tampa", (-0.2, 0.625, 0.0), (0.58, 0.018, 0.2), M["dash_soft"], 0.012)
box("interior-cluster-capa", (-0.49, 0.975, 0.34), (0.17, 0.11, 0.34), M["dash_soft"], 0.035)
box("interior-cluster-mostradores", (-0.4, 0.975, 0.34), (0.014, 0.082, 0.27), M["gauge_face"], 0.02)
for dz in (-0.065, 0.07):
    torus_detail(
        "interior-cluster-aro",
        (-0.392, 0.975, 0.34 + dz),
        0.045,
        0.0045,
        M["gauge_ring"],
        (0.0, math.pi / 2, 0.0),
    )
box("interior-difusor-ar-central", (-0.485, 0.88, 0.0), (0.018, 0.055, 0.16), M["gauge_face"], 0.006)
box("interior-difusor-ar-lado", (-0.485, 0.88, -0.52), (0.018, 0.055, 0.15), M["gauge_face"], 0.006)
# Volante (motorista em +Z) inclinado, com cubo e raios
STEER_CENTER = (-0.34, 0.925, 0.35)
STEER_TILT = -0.22
torus_detail(
    "interior-volante-aro",
    STEER_CENTER,
    0.175,
    0.019,
    M["steering"],
    (0.0, math.pi / 2, STEER_TILT),
)
cyl_detail("interior-volante-cubo", STEER_CENTER, 0.048, 0.055, M["steering"], "X", 32, 0.008)
for dz, dy in ((0.0, 0.13), (0.085, -0.095), (-0.085, -0.095)):
    box(
        "interior-volante-raio",
        (STEER_CENTER[0] - 0.01, STEER_CENTER[1] + dy * 0.55, STEER_CENTER[2] + dz * 0.55),
        (0.032, 0.028, 0.032 if abs(dz) < 0.01 else 0.15),
        M["steering"],
        0.008,
        (0.0, 0.0, 0.0 if abs(dz) < 0.01 else (0.72 if dz > 0 else -0.72)),
    )
rod_detail(
    "interior-coluna-direcao",
    (-0.57, 0.82, 0.35),
    (STEER_CENTER[0] - 0.03, STEER_CENTER[1] - 0.01, STEER_CENTER[2]),
    0.024,
    M["interior_plastic"],
)
rod_detail(
    "interior-alavanca-seta",
    (-0.5, 0.88, 0.37),
    (-0.43, 0.94, 0.42),
    0.008,
    M["steering"],
)
# Bancos dianteiros esportivos simples (motorista +Z, passageiro -Z)
for side in (1, -1):
    z = side * 0.34
    box(f"interior-banco-dianteiro-{side}-trilho", (0.02, 0.405, z), (0.5, 0.035, 0.34), M["interior_plastic"], 0.012)
    box(f"interior-banco-dianteiro-{side}-assento", (0.04, 0.515, z), (0.5, 0.16, 0.43), M["seat_fabric"], 0.05)
    box(f"interior-banco-dianteiro-{side}-assento-centro", (0.04, 0.598, z), (0.33, 0.014, 0.24), M["seat_insert"], 0.006)
    for dz in (-0.2, 0.2):
        box(
            f"interior-banco-dianteiro-{side}-lateral-assento",
            (0.04, 0.565, z + dz),
            (0.46, 0.07, 0.045),
            M["seat_fabric"],
            0.018,
        )
    box(
        f"interior-banco-dianteiro-{side}-encosto",
        (0.24, 0.85, z),
        (0.135, 0.58, 0.43),
        M["seat_fabric"],
        0.045,
        (0.0, 0.165, 0.0),
    )
    box(
        f"interior-banco-dianteiro-{side}-encosto-centro",
        (0.17, 0.86, z),
        (0.018, 0.35, 0.24),
        M["seat_insert"],
        0.006,
        (0.0, 0.165, 0.0),
    )
    box(
        f"interior-banco-dianteiro-{side}-headrest",
        (0.325, 1.205, z),
        (0.11, 0.21, 0.24),
        M["seat_fabric"],
        0.04,
        (0.0, 0.165, 0.0),
    )
    for dz in (-0.19, 0.19):
        box(
            f"interior-banco-dianteiro-{side}-lateral-encosto",
            (0.245, 0.85, z + dz),
            (0.14, 0.48, 0.04),
            M["seat_fabric"],
            0.016,
            (0.0, 0.165, 0.0),
        )
# Banco traseiro (assento e encosto)
box("interior-banco-traseiro-assento", (0.86, 0.525, 0.0), (0.47, 0.16, 1.08), M["seat_fabric"], 0.045)
box("interior-banco-traseiro-centro", (0.86, 0.608, 0.0), (0.34, 0.014, 0.78), M["seat_insert"], 0.006)
box(
    "interior-banco-traseiro-encosto",
    (1.11, 0.86, 0.0),
    (0.135, 0.55, 1.06),
    M["seat_fabric"],
    0.04,
    (0.0, 0.16, 0.0),
)
for z in (-0.32, 0.32):
    box(
        f"interior-banco-traseiro-headrest-{z}",
        (1.19, 1.19, z),
        (0.1, 0.19, 0.24),
        M["seat_fabric"],
        0.035,
        (0.0, 0.16, 0.0),
    )
# Console: alavanca de câmbio, freio de mão e botões
rod_detail("interior-alavanca-cambio", (-0.06, 0.62, 0.02), (-0.14, 0.80, 0.02), 0.009, M["interior_plastic"])
box("interior-manopla-cambio", (-0.14, 0.805, 0.02), (0.055, 0.05, 0.05), M["steering"], 0.02)
rod_detail("interior-freio-mao", (0.28, 0.62, 0.08), (0.08, 0.66, 0.06), 0.011, M["interior_plastic"])
# Forrações de porta, descansa-braço e maçanetas internas
for side in (1, -1):
    box(
        f"interior-forracao-porta-{side}",
        (0.18, 0.76, side * 0.655),
        (1.1, 0.28, 0.035),
        M["dash_soft"],
        0.025,
    )
    box(
        f"interior-descansa-braco-{side}",
        (0.1, 0.685, side * 0.625),
        (0.4, 0.055, 0.075),
        M["interior_plastic"],
        0.018,
    )
    box(
        f"interior-maçaneta-{side}",
        (-0.15, 0.84, side * 0.63),
        (0.12, 0.025, 0.022),
        M["gauge_ring"],
        0.008,
    )
# Rádio no console central, alto-falantes nas portas e cintos dianteiros.
box("interior-radio-moldura", (-0.473, 0.815, 0.0), (0.016, 0.075, 0.25), M["gauge_face"], 0.008)
box("interior-radio-visor", (-0.463, 0.83, 0.0), (0.006, 0.022, 0.14), M["interior_plastic"], 0.002)
for dz in (-0.09, 0.09):
    cyl_detail("interior-radio-botao", (-0.461, 0.812, dz), 0.013, 0.018, M["gauge_ring"], "X", 20, 0.003)
for dz in (-0.03, 0.03):
    cyl_detail("interior-radio-tecla", (-0.461, 0.792, dz), 0.008, 0.01, M["interior_plastic"], "X", 16, 0.002)
for side in (-1, 1):
    torus_detail(
        f"interior-alto-falante-{side}",
        (-0.12, 0.68, side * 0.634),
        0.058,
        0.008,
        M["speaker"],
        (0.0, math.pi / 2, 0.0),
    )
    box(
        f"interior-cinto-ombro-{side}",
        (0.165, 0.93, side * 0.245),
        (0.012, 0.52, 0.032),
        M["belt"],
        0.004,
        (0.0, 0.18, side * 0.16),
    )
    box(
        f"interior-cinto-fivela-{side}",
        (0.075, 0.63, side * 0.265),
        (0.045, 0.06, 0.028),
        M["interior_plastic"],
        0.008,
    )
    rod_detail(
        f"interior-cinto-fixo-{side}",
        (0.36, 1.12, side * 0.62),
        (0.19, 1.12, side * 0.36),
        0.011,
        M["belt"],
    )
# Retrovisor interno, quebra-sol e bandeja traseira
box("interior-retrovisor", (-0.34, 1.305, 0.0), (0.025, 0.065, 0.19), M["interior_plastic"], 0.015)
box("interior-retrovisor-face", (-0.322, 1.305, 0.0), (0.008, 0.052, 0.165), M["gauge_ring"], 0.006)
box("interior-bandeja-traseira", (1.38, 0.973, 0.0), (0.46, 0.026, 1.16), M["carpet"], 0.012)

# Maçanetas externas das portas (2 portas) com base escura.
for side in (-1, 1):
    box(
        f"macaneta-porta-{'zmais' if side > 0 else 'zmenos'}-base",
        (0.46, 0.815, side * 0.786),
        (0.19, 0.052, 0.012),
        M["emblem_dark"],
        0.008,
    )
    box(
        f"macaneta-porta-{'zmais' if side > 0 else 'zmenos'}",
        (0.46, 0.822, side * 0.796),
        (0.155, 0.03, 0.022),
        M["interior_plastic"],
        0.011,
    )
    cyl_detail(
        f"macaneta-porta-{'zmais' if side > 0 else 'zmenos'}-cambao",
        (0.535, 0.822, side * 0.801),
        0.017,
        0.012,
        M["emblem_dark"],
        "Z",
        20,
        0.004,
    )

# Emblemas cromados (traseiro e dianteiro) e para-barros nas quatro rodas.
torus_detail(
    "emblema-dianteiro-aro",
    (-1.866, 0.705, 0.0),
    0.047,
    0.006,
    M["chrome"],
    (0.0, math.pi / 2, 0.0),
)
cyl_detail("emblema-dianteiro-fundo", (-1.862, 0.705, 0.0), 0.04, 0.01, M["emblem_dark"], "X", 32, 0.003)
cyl_detail("emblema-dianteiro-centro", (-1.868, 0.705, 0.0), 0.014, 0.01, M["chrome"], "X", 24, 0.003)
torus_detail(
    "emblema-traseiro-aro",
    (1.862, 0.8, 0.0),
    0.044,
    0.0055,
    M["chrome"],
    (0.0, math.pi / 2, 0.0),
)
cyl_detail("emblema-traseiro-fundo", (1.858, 0.8, 0.0), 0.037, 0.01, M["emblem_dark"], "X", 32, 0.003)

for label, x in (("dianteiro", -0.835), ("traseiro", 1.635)):
    for side in (-1, 1):
        box(
            f"para-barro-{label}-{'zmais' if side > 0 else 'zmenos'}",
            (x, 0.265, side * 0.705),
            (0.02, 0.25, 0.18),
            M["mudflap"],
            0.008,
        )

# Limpadores de para-brisa (palhetas e braços) e lavador no capô.
# O para-brisa vai de (-0,95, 0,95) a (-0,32, 1,38) no referencial normalizado;
# o ângulo da inclinação em relação ao plano X-Y é ~0,599 rad.
GLASS_ANGLE = 0.599
GLASS_NORMAL = (-math.sin(GLASS_ANGLE), math.cos(GLASS_ANGLE), 0.0)


def glass_point(x: float, z: float, offset: float = 0.0) -> tuple[float, float, float]:
    y = 0.95 + (x + 0.95) * math.tan(GLASS_ANGLE)
    return (
        x + GLASS_NORMAL[0] * offset,
        y + GLASS_NORMAL[1] * offset,
        z,
    )





LEFT_BLADE_CENTER = glass_point(-0.865, -0.32, 0.014)
RIGHT_BLADE_CENTER = glass_point(-0.858, 0.27, 0.014)
box(
    "limpador-dianteiro-esquerdo-palheta",
    LEFT_BLADE_CENTER,
    (0.034, 0.016, 0.44),
    M["wiper_rubber"],
    0.004,
    (0.0, 0.0, GLASS_ANGLE),
)
box(
    "limpador-dianteiro-direito-palheta",
    RIGHT_BLADE_CENTER,
    (0.034, 0.016, 0.42),
    M["wiper_rubber"],
    0.004,
    (0.0, 0.0, GLASS_ANGLE),
)
for label, pivot_z, blade_center in (
    ("esquerdo", -0.02, LEFT_BLADE_CENTER),
    ("direito", 0.16, RIGHT_BLADE_CENTER),
):
    pivot = glass_point(-0.925, pivot_z, 0.012)
    rod_detail(
        f"limpador-dianteiro-{label}-braco",
        pivot,
        (blade_center[0], blade_center[1] + 0.004, blade_center[2] + (-0.07 if label == "esquerdo" else 0.06)),
        0.008,
        M["wiper_arm"],
    )
    box(
        f"limpador-dianteiro-{label}-pivo",
        pivot,
        (0.032, 0.026, 0.045),
        M["wiper_arm"],
        0.006,
        (0.0, 0.0, GLASS_ANGLE),
    )

for side in (-1, 1):
    box(
        f"lavador-capo-{'zmais' if side > 0 else 'zmenos'}",
        glass_point(-0.945, side * 0.36, 0.008),
        (0.032, 0.014, 0.024),
        M["wiper_arm"],
        0.004,
        (0.0, 0.0, GLASS_ANGLE),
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
