"""Motor Aberto — acabamento detalhado das rodas do Gol G2/AB9 (próprio, CC BY-SA 4.0).

Gera `apps/web/public/models/vehicles/gol-1995-cli-16/gol-wheels.glb` com
detalhes que complementam as rodas do GLB licenciado sem substituir o desenho
original: banda de rodagem em blocos, ombros/ressaltos de flanco, aro do aro
(limpeza do talão), tampa central, porcas hexagonais 4×100 e hastes de válvula.
As coordenadas já estão normalizadas no referencial do carro no viewer:
frente −X, solo em Y=0, largura Z.

Uso (Blender 4.3 headless):
  blender --background --factory-startup --python tools/blender/build_gol_wheels.py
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
    "tread": material("Banda de rodagem", "#111315", 0.02, 0.93),
    "sidewall": material("Flanco do pneu", "#181a1c", 0.02, 0.86),
    "alloy_lip": material("Aro usinado", "#4d555e", 0.86, 0.28),
    "lug": material("Porca de roda", "#9aa1a8", 0.88, 0.26),
    "recess": material("Sede da porca", "#0c0d0f", 0.35, 0.58),
    "hub": material("Cubo central", "#2d333a", 0.82, 0.3),
    "valve": material("Válvula do pneu", "#121314", 0.05, 0.82),
}


def finish(obj, mat, bevel=0.0, segments=1, smooth=True):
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


def box(name, center, size, mat, bevel=0.0015, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(center))
    obj = bpy.context.object
    obj.name = name
    obj.scale = Vector(size)
    if rot:
        obj.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, mat, bevel)


def cyl_detail(name, center, radius, depth, mat, axis="Z", vertices=32, bevel=0.002):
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


def torus_detail(name, center, major, minor, mat):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=48,
        minor_segments=8,
        location=Vector(center),
        major_radius=major,
        minor_radius=minor,
    )
    obj = bpy.context.object
    obj.name = name
    return finish(obj, mat, 0)


def rod_detail(name, a, b, radius, mat):
    a_v, b_v = Vector(a), Vector(b)
    direction = b_v - a_v
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=12,
        radius=radius,
        depth=direction.length,
        location=(a_v + b_v) / 2,
    )
    obj = bpy.context.object
    obj.name = name
    obj.rotation_euler = Vector((0, 0, 1)).rotation_difference(direction.normalized()).to_euler()
    return finish(obj, mat, 0)


# Centros reais das rodas no GLB licenciado (referencial normalizado do viewer).
WHEEL_Y = 0.286
AXLES = (("dianteiro", -1.171), ("traseiro", 1.334))
OUTER_FACE = 0.770
RIM_FACE = 0.764
TREAD_RADIUS = 0.287
TREAD_BLOCKS = 44
LUG_RADIUS = 0.056
LUG_ANGLES = (math.pi / 4, (3 * math.pi) / 4, (5 * math.pi) / 4, (7 * math.pi) / 4)

for axle_label, x in AXLES:
    for side in (-1, 1):
        corner = f"{axle_label}-{'zmais' if side > 0 else 'zmenos'}"
        face_z = side * OUTER_FACE
        rim_z = side * RIM_FACE

        # Banda de rodagem: blocos em todo o perímetro do pneu, com sulcos
        # transversais entre eles. Ficam sobre o pneu liso do modelo base.
        tread_center_z = side * 0.669
        for index in range(TREAD_BLOCKS):
            angle = (index / TREAD_BLOCKS) * math.tau
            radial_x = math.cos(angle)
            radial_y = math.sin(angle)
            # Alterna uma leve meia-espessura para marcar as fileiras de blocos.
            half_tangent = 0.0125 if index % 2 == 0 else 0.0105
            box(
                f"roda-{corner}-banda-{index}",
                (
                    x + radial_x * TREAD_RADIUS,
                    WHEEL_Y + radial_y * TREAD_RADIUS,
                    tread_center_z,
                ),
                (0.0125, half_tangent * 2, 0.166),
                M["tread"],
                0.0016,
                (0.0, 0.0, angle),
            )
        # Blocos de ombro externo, mais estreitos, que aparecem na silhueta
        # lateral e quebram a leitura de "cilindro liso".
        shoulder_radius = 0.283
        shoulder_z = side * 0.742
        for index in range(TREAD_BLOCKS):
            angle = ((index + 0.5) / TREAD_BLOCKS) * math.tau
            radial_x = math.cos(angle)
            radial_y = math.sin(angle)
            box(
                f"roda-{corner}-ombro-{index}",
                (
                    x + radial_x * shoulder_radius,
                    WHEEL_Y + radial_y * shoulder_radius,
                    shoulder_z,
                ),
                (0.014, 0.018, 0.034),
                M["sidewall"],
                0.0014,
                (0.0, 0.0, angle),
            )

        # Flanco: dois ressaltos concêntricos finos, como frisos do pneu.
        torus_detail(
            f"roda-{corner}-flanco-aro-interno",
            (x, WHEEL_Y, face_z - side * 0.002),
            0.236,
            0.0042,
            M["sidewall"],
        )
        torus_detail(
            f"roda-{corner}-flanco-aro-medio",
            (x, WHEEL_Y, face_z - side * 0.003),
            0.255,
            0.0028,
            M["sidewall"],
        )

        # Aro do talão (limpeza do aro) e tampa central.
        torus_detail(
            f"roda-{corner}-aro-talão",
            (x, WHEEL_Y, rim_z + side * 0.003),
            0.205,
            0.0048,
            M["alloy_lip"],
        )
        torus_detail(
            f"roda-{corner}-cubo-anel",
            (x, WHEEL_Y, rim_z + side * 0.004),
            0.0215,
            0.0024,
            M["alloy_lip"],
        )
        cyl_detail(
            f"roda-{corner}-cubo-centro",
            (x, WHEEL_Y, rim_z + side * 0.0035),
            0.011,
            0.006,
            M["hub"],
            "Z",
            20,
            0.0015,
        )

        # Porcas hexagonais 4×100 em volta do cubo, com sede escura.
        for index, angle in enumerate(LUG_ANGLES):
            lx = x + math.cos(angle) * LUG_RADIUS
            ly = WHEEL_Y + math.sin(angle) * LUG_RADIUS
            cyl_detail(
                f"roda-{corner}-porca-sede-{index}",
                (lx, ly, rim_z + side * 0.0015),
                0.0112,
                0.004,
                M["recess"],
                "Z",
                24,
                0.001,
            )
            cyl_detail(
                f"roda-{corner}-porca-{index}",
                (lx, ly, rim_z + side * 0.0075),
                0.0082,
                0.012,
                M["lug"],
                "Z",
                6,
                0.0012,
            )

        # Haste da válvula junto ao aro.
        valve_angle = 0.62
        valve_x = x + math.cos(valve_angle) * 0.197
        valve_y = WHEEL_Y + math.sin(valve_angle) * 0.197
        rod_detail(
            f"roda-{corner}-valvula",
            (
                valve_x - math.cos(valve_angle) * 0.004,
                valve_y - math.sin(valve_angle) * 0.004,
                rim_z + side * 0.001,
            ),
            (
                valve_x + math.cos(valve_angle) * 0.016,
                valve_y + math.sin(valve_angle) * 0.016,
                rim_z + side * 0.008,
            ),
            0.0038,
            M["valve"],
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
    filepath=str(OUT / "gol-wheels.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
)
print(f"[GOL-WHEELS] exportado para {OUT / 'gol-wheels.glb'}")
