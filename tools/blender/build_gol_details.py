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
