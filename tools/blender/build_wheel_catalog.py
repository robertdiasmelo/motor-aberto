"""Motor Aberto — peças do catálogo de rodas do Gol G2/AB9 (próprio, CC BY-SA 4.0).

Gera `apps/web/public/models/vehicles/gol-1995-cli-16/wheel-catalog.glb` com
nós `part.wheels.*` independentes para a prévia 3D da ficha:
- part.wheels.tire: pneu 175/70 R13 com carcaça toroidal, banda de rodagem em
  blocos, ombros, frisos de flanco e talões;
- part.wheels.rim: roda de aço 13" 4×100 com aro, disco estampado, cubo,
  furos de respiro, sede das porcas, válvula e peso de balanceamento;
- part.wheels.wheel-nut: conjunto de 4 porcas sextavadas com flange e capa.

Coordenadas no referencial do viewer: eixo da roda em Z, face externa +Z.

Uso (Blender 4.3 headless):
  blender --background --factory-startup --python tools/blender/build_wheel_catalog.py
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

PARTS: dict[str, list[bpy.types.Object]] = {}
CURRENT_PART = "part.wheels.tire"


def set_part(name: str):
    global CURRENT_PART
    CURRENT_PART = name
    PARTS.setdefault(name, [])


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
    "tread": material("Banda de rodagem", "#141618", 0.02, 0.94),
    "sidewall": material("Flanco do pneu", "#1b1e21", 0.02, 0.88),
    "rim": material("Aro usinado", "#5d6974", 0.88, 0.24),
    "hub": material("Cubo central", "#343b43", 0.84, 0.3),
    "recess": material("Sede da porca", "#0b0c0e", 0.3, 0.62),
    "lug": material("Porca de roda", "#c0c5c9", 0.9, 0.22),
    "valve": material("Válvula do pneu", "#141517", 0.06, 0.8),
    "weight": material("Peso de balanceamento", "#7c848b", 0.84, 0.34),
}


def finish(obj, mat, bevel=0.0, segments=None, smooth=True):
    if mat is not None:
        obj.data.materials.append(mat)
    if bevel > 0:
        if segments is None:
            # Aro/cubo e bordas de pneu (peças-herói das rodas) usam 3
            # segmentos; micro-arestas (blocos de banda, porcas) 1–2.
            segments = 3 if bevel >= 0.004 else 2 if bevel >= 0.0018 else 1
        mod = obj.modifiers.new("Arestas", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.use_clamp_overlap = True
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
        mod = obj.modifiers.new("Normais ponderadas", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
        mod.weight = 50
        bpy.context.view_layer.objects.active = obj
        try:
            bpy.ops.object.modifier_apply(modifier=mod.name)
        except RuntimeError:
            obj.modifiers.remove(mod)
    PARTS[CURRENT_PART].append(obj)
    return obj


def mesh_obj(name, verts, faces, mat, bevel=0.0, segments=2):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.validate()
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)
    return finish(obj, mat, bevel, segments)


def box(name, center, size, mat, bevel=0.0015, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(center))
    obj = bpy.context.object
    obj.name = name
    obj.scale = Vector(size)
    if rot:
        obj.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, mat, bevel)


def cyl(name, center, radius, depth, mat, axis="Z", vertices=32, bevel=0.002, radius2=None):
    direction = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[axis]
    rot = Vector((0, 0, 1)).rotation_difference(direction).to_euler()
    if radius2 is not None and radius2 != radius:
        bpy.ops.mesh.primitive_cone_add(
            vertices=vertices,
            radius1=radius,
            radius2=radius2,
            depth=depth,
            location=Vector(center),
            rotation=rot,
        )
    else:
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


def torus(name, center, major, minor, mat, segments=64, minor_segments=10):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=segments,
        minor_segments=minor_segments,
        location=Vector(center),
        major_radius=major,
        minor_radius=minor,
    )
    obj = bpy.context.object
    obj.name = name
    return finish(obj, mat, 0)


def rod(name, a, b, radius, mat, vertices=24, bevel=0.001):
    a_v, b_v = Vector(a), Vector(b)
    d = b_v - a_v
    obj = cyl(name, tuple((a_v + b_v) / 2), radius, d.length, mat, "Z", vertices, bevel)
    obj.rotation_euler = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler()
    return obj


def sphere(name, center, radius, mat, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=24, ring_count=12, radius=radius, location=Vector(center)
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = Vector(scale)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, mat, 0)


def lathe(name, profile, mat, segments=64, bevel=0.0015):
    n = len(profile)
    verts = []
    faces = []
    for i in range(segments):
        a = math.tau * i / segments
        ca, sa = math.cos(a), math.sin(a)
        for r, z in profile:
            verts.append((ca * r, sa * r, z))
    for i in range(segments):
        ni = (i + 1) % segments
        for j in range(n):
            nj = (j + 1) % n
            faces.append((i * n + j, ni * n + j, ni * n + nj, i * n + nj))
    return mesh_obj(name, verts, faces, mat, bevel)


def hollow_disc(name, center, r_outer, r_inner, depth, mat, segments=64, bevel=0.0015):
    n = segments
    half = depth / 2.0
    verts = []
    faces = []
    for sign in (-1, 1):
        for r in (r_outer, r_inner):
            for i in range(n):
                a = math.tau * i / n
                verts.append((center[0] + math.cos(a) * r, center[1] + math.sin(a) * r, center[2] + sign * half))

    def idx(sign_idx, ring, i):
        return sign_idx * (2 * n) + ring * n + (i % n)

    for i in range(n):
        j = (i + 1) % n
        faces.append((idx(0, 0, i), idx(0, 0, j), idx(0, 1, j), idx(0, 1, i)))
        faces.append((idx(1, 0, i), idx(1, 1, i), idx(1, 1, j), idx(1, 0, j)))
        faces.append((idx(0, 0, i), idx(1, 0, i), idx(1, 0, j), idx(0, 0, j)))
        faces.append((idx(0, 1, i), idx(0, 1, j), idx(1, 1, j), idx(1, 1, i)))
    return mesh_obj(name, verts, faces, mat, bevel)


# ---------------------------------------------------------------- PNEU 175/70 R13
set_part("part.wheels.tire")
profile = [
    (0.166, -0.060),
    (0.176, -0.077),
    (0.204, -0.086),
    (0.238, -0.084),
    (0.266, -0.072),
    (0.280, -0.054),
    (0.286, -0.034),
    (0.288, 0.000),
    (0.286, 0.034),
    (0.280, 0.054),
    (0.266, 0.072),
    (0.238, 0.084),
    (0.204, 0.086),
    (0.176, 0.077),
    (0.166, 0.060),
    (0.150, 0.056),
    (0.150, -0.056),
]
lathe("pneu-carcaca", profile, M["sidewall"], 64, 0.0)

for row, z_row in enumerate((-0.039, 0.039)):
    for i in range(44):
        a = (i + (0.5 if row else 0.0)) * math.tau / 44
        box(
            f"pneu-banda-{row}-{i}",
            (math.cos(a) * 0.2835, math.sin(a) * 0.2835, z_row),
            (0.012, 0.040, 0.074),
            M["tread"],
            0.002,
            (0, 0, a),
        )
for row, z_row in enumerate((-0.072, 0.072)):
    for i in range(36):
        a = (i + (0.5 if row else 0.0)) * math.tau / 36
        box(
            f"pneu-ombro-{row}-{i}",
            (math.cos(a) * 0.263, math.sin(a) * 0.263, z_row),
            (0.017, 0.039, 0.024),
            M["tread"],
            0.0018,
            (0, 0, a),
        )
for side in (-1, 1):
    for idx, (radius, minor) in enumerate(((0.214, 0.0032), (0.239, 0.0024))):
        torus(f"pneu-flanco-friso-{side}-{idx}", (0, 0, side * 0.084), radius, minor, M["sidewall"])
    torus(f"pneu-talao-{side}", (0, 0, side * 0.059), 0.158, 0.0032, M["sidewall"])

# ---------------------------------------------------------------- RODA DE AÇO 13" 4×100
set_part("part.wheels.rim")
hollow_disc("roda-aro-cilindro", (0, 0, 0), 0.165, 0.153, 0.124, M["rim"], 64, 0.004)
hollow_disc("roda-aro-borda-frontal", (0, 0, 0.059), 0.166, 0.151, 0.008, M["rim"], 64, 0.0035)
hollow_disc("roda-aro-borda-traseira", (0, 0, -0.059), 0.166, 0.151, 0.008, M["rim"], 64, 0.0035)
torus("roda-aro-lip-frontal", (0, 0, 0.064), 0.160, 0.0045, M["rim"])
torus("roda-aro-lip-traseiro", (0, 0, -0.064), 0.160, 0.0045, M["rim"])
hollow_disc("roda-aro-disco", (0, 0, 0.018), 0.153, 0.056, 0.012, M["rim"], 64, 0.0035)
torus("roda-aro-disco-ressalto", (0, 0, 0.026), 0.087, 0.004, M["rim"])
cyl("roda-aro-cubo", (0, 0, 0.031), 0.071, 0.024, M["hub"], "Z", 48, 0.005)
torus("roda-aro-cubo-aro", (0, 0, 0.043), 0.065, 0.0032, M["rim"])
cyl("roda-aro-furo-central", (0, 0, 0.0435), 0.025, 0.006, M["recess"], "Z", 32, 0.0)
for idx, angle in enumerate((math.pi / 4, 3 * math.pi / 4, 5 * math.pi / 4, 7 * math.pi / 4)):
    lx, ly = math.cos(angle) * 0.050, math.sin(angle) * 0.050
    cyl(f"roda-aro-sede-porca-{idx}", (lx, ly, 0.0435), 0.0115, 0.006, M["recess"], "Z", 24, 0.0)
for idx in range(8):
    angle = idx * math.tau / 8 + math.pi / 8
    vx, vy = math.cos(angle) * 0.108, math.sin(angle) * 0.108
    cyl(f"roda-aro-respiro-{idx}", (vx, vy, 0.0245), 0.0115, 0.005, M["recess"], "Z", 24, 0.0)
valve_a = 2.42
rod(
    "roda-aro-valvula",
    (math.cos(valve_a) * 0.150, math.sin(valve_a) * 0.150, 0.018),
    (math.cos(valve_a) * 0.160, math.sin(valve_a) * 0.160, 0.056),
    0.0048,
    M["valve"],
)
cyl(
    "roda-aro-valvula-tampa",
    (math.cos(valve_a) * 0.160, math.sin(valve_a) * 0.160, 0.057),
    0.0065,
    0.008,
    M["recess"],
    "Z",
    16,
    0.001,
)
weight_a = 0.35
box(
    "roda-aro-peso",
    (math.cos(weight_a) * 0.159, math.sin(weight_a) * 0.159, 0.050),
    (0.010, 0.032, 0.016),
    M["weight"],
    0.002,
    (0, 0, weight_a),
)

# ---------------------------------------------------------------- PORCAS DE RODA (4×)
set_part("part.wheels.wheel-nut")
for idx, angle in enumerate((math.pi / 4, 3 * math.pi / 4, 5 * math.pi / 4, 7 * math.pi / 4)):
    nx, ny = math.cos(angle) * 0.050, math.sin(angle) * 0.050
    cyl(f"porca-{idx}-flange", (nx, ny, -0.005), 0.0145, 0.007, M["lug"], "Z", 28, 0.003)
    cyl(f"porca-{idx}-corpo", (nx, ny, 0.006), 0.0105, 0.016, M["lug"], "Z", 6, 0.003)
    cyl(f"porca-{idx}-capa", (nx, ny, 0.016), 0.0092, 0.006, M["lug"], "Z", 12, 0.0025, radius2=0.0065)
    sphere(f"porca-{idx}-domo", (nx, ny, 0.019), 0.0062, M["lug"], (1, 1, 0.55))
    cyl(f"porca-{idx}-sede", (nx, ny, 0.007), 0.0075, 0.004, M["recess"], "Z", 16, 0.0)

# ---------------------------------------------------------------- EXPORTAÇÃO
TO_BLENDER = Matrix.Rotation(math.pi / 2, 4, "X")
exported = []
for part_name, objects in PARTS.items():
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    joined = bpy.context.object
    joined.name = part_name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    joined.data.transform(TO_BLENDER)
    joined.location = (0, 0, 0)
    exported.append(joined)

bpy.ops.object.select_all(action="DESELECT")
for obj in exported:
    obj.select_set(True)
bpy.context.view_layer.objects.active = exported[0]
bpy.ops.export_scene.gltf(
    filepath=str(OUT / "wheel-catalog.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
)
print(f"[WHEEL-CATALOG] exportado {OUT / 'wheel-catalog.glb'}")
