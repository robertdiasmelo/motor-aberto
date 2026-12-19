"""Motor Aberto — peças de catálogo sem malha no carro (próprio, CC BY-SA 4.0).

Gera `apps/web/public/models/vehicles/gol-1995-cli-16/catalog-parts.glb` com
nós `part.*` independentes para a prévia 3D da ficha:
- Elétrica: alternador, motor de partida (grupo system.electrical);
- Iluminação: faróis, lanternas, luz da placa e interruptor de freio;
- Painel: painel de instrumentos, chave de ignição e cabo do velocímetro;
- HVAC: núcleo do aquecedor, ventoinha/soprador e comandos;
- Limpadores: palhetas do limpador, motor do limpador e bomba do lavador.

Coordenadas locais: frente/lente em +Z (para a câmera da prévia), largura em X,
altura em Y. Os grupos são exportados como `system.<id>` com filhos `part.*`.

Uso (Blender 4.3 headless):
  blender --background --factory-startup --python tools/blender/build_catalog_parts.py
"""

from __future__ import annotations

import math
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from mathutils.geometry import tessellate_polygon

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "apps" / "web" / "public" / "models" / "vehicles" / "gol-1995-cli-16"
OUT.mkdir(parents=True, exist_ok=True)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

PARTS: dict[str, list[bpy.types.Object]] = {}
CURRENT_PART = ""
SYSTEM_OF_PART: dict[str, str] = {}


def set_part(part_id: str, system_id: str):
    global CURRENT_PART
    CURRENT_PART = part_id
    SYSTEM_OF_PART[part_id] = system_id
    PARTS.setdefault(part_id, [])


def rgb(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    vals = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in vals) + (1.0,)


def material(name: str, color: str, metal=0.0, rough=0.5, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgb(color)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            pass
        try:
            m.blend_method = "BLEND"
        except Exception:
            pass
    rgba = rgb(color)
    m.diffuse_color = (rgba[0], rgba[1], rgba[2], alpha)
    return m


M = {
    "steel": material("Aço usinado", "#b0b8c0", 0.88, 0.26),
    "steel_dark": material("Aço forjado escuro", "#3d464e", 0.64, 0.46),
    "alu": material("Alumínio fundido", "#858d91", 0.74, 0.42),
    "alu_light": material("Alumínio usinado", "#b3b7b8", 0.88, 0.24),
    "zinc": material("Parafusos zincados", "#bdc2c5", 0.86, 0.3),
    "copper": material("Cobre/latão", "#b27a43", 0.84, 0.3),
    "plastic": material("Plástico preto", "#141618", 0.03, 0.58),
    "plastic_satin": material("Plástico semibrilho", "#1a1d20", 0.04, 0.44),
    "plastic_gray": material("Plástico cinza", "#56616b", 0.06, 0.5),
    "rubber": material("Borracha", "#121314", 0.0, 0.88),
    "cable_red": material("Cabo vermelho", "#a8271d", 0.02, 0.5),
    "cable_black": material("Cabo preto", "#131517", 0.02, 0.58),
    "label_white": material("Etiqueta branca", "#d8d7d0", 0.04, 0.5),
    "lens_clear": material("Lente translúcida", "#cfe0e8", 0.02, 0.06, alpha=0.34),
    "lens_red": material("Lente vermelha", "#b3261e", 0.04, 0.12),
    "lens_amber": material("Lente âmbar", "#d9861f", 0.04, 0.14),
    "reflector": material("Refletor cromado", "#d7dde2", 0.96, 0.1),
    "bulb": material("Bulbo de lâmpada", "#e6edf1", 0.02, 0.12),
    "gauge_face": material("Fundo do mostrador", "#111416", 0.06, 0.55),
    "needle": material("Ponteiro laranja", "#e0552e", 0.1, 0.35),
    "tick": material("Marcações do mostrador", "#e4e6e8", 0.15, 0.4),
    "dash_plastic": material("Moldura de painel", "#1b1e21", 0.04, 0.5),
    "fan_plastic": material("Plástico de ventoinha", "#59636d", 0.08, 0.5),
    "foam": material("Espuma de vedação", "#161719", 0.01, 0.95),
    "spring": material("Mola de aço", "#7a8186", 0.82, 0.3),
    "ceramic": material("Cerâmica de vela", "#d7d3c6", 0.04, 0.34),
    "paint_red": material("Pintura vermelha do Gol", "#b3261e", 0.28, 0.26),
    "glass_tint": material("Vidro fumê", "#16242c", 0.15, 0.06, alpha=0.52),
    "mirror_glass": material("Espelho retrovisor", "#b9cbd7", 0.95, 0.04),
    "radio_display": material("Display do rádio", "#2b4f58", 0.12, 0.22),
    "speaker_cone": material("Cone do alto-falante", "#34373b", 0.18, 0.7),
    "speaker_surround": material("Borda do alto-falante", "#181a1c", 0.02, 0.6),
    "chrome": material("Cromado", "#d7dde2", 0.95, 0.12),
    "seat_belt": material("Cinto de segurança", "#303338", 0.02, 0.84),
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
    PARTS[CURRENT_PART].append(obj)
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


def torus(name, center, major, minor, mat, axis="Z", segments=36, minor_segments=8):
    direction = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[axis]
    rot = Vector((0, 0, 1)).rotation_difference(direction).to_euler()
    bpy.ops.mesh.primitive_torus_add(
        major_segments=segments,
        minor_segments=minor_segments,
        location=Vector(center),
        rotation=rot,
        major_radius=major,
        minor_radius=minor,
    )
    obj = bpy.context.object
    obj.name = name
    return finish(obj, mat, 0)


def rod(name, a, b, radius, mat, vertices=20, bevel=0.001):
    av, bv = Vector(a), Vector(b)
    d = bv - av
    obj = cyl(name, tuple((av + bv) / 2), radius, d.length, mat, "Z", vertices, bevel)
    obj.rotation_euler = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler()
    return obj


def sphere(name, center, radius, mat, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=radius, location=Vector(center))
    obj = bpy.context.object
    obj.name = name
    obj.scale = Vector(scale)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, mat, 0)


def tube(name, points, radius, mat, closed=False, poly=True, resolution=8, bevel_res=2):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = resolution
    curve.bevel_depth = radius
    curve.bevel_resolution = bevel_res
    if poly:
        spline = curve.splines.new("POLY")
        spline.points.add(len(points) - 1)
        for p, co in zip(spline.points, points):
            p.co = (*co, 1)
    else:
        spline = curve.splines.new("BEZIER")
        spline.bezier_points.add(len(points) - 1)
        for p, co in zip(spline.bezier_points, points):
            p.co = Vector(co)
            p.handle_left_type = "AUTO"
            p.handle_right_type = "AUTO"
    spline.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.object
    obj.select_set(False)
    return finish(obj, mat, 0)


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


def prism_xy(name, profile, z_center, depth, mat, bevel=0.004):
    n = len(profile)
    verts = [(x, y, z_center - depth / 2) for x, y in profile] + [
        (x, y, z_center + depth / 2) for x, y in profile
    ]
    tris = tessellate_polygon([[Vector((x, y, 0.0)) for x, y in profile]])
    faces = []
    for a, b, c in tris:
        faces.append((a, c, b))
        faces.append((n + a, n + b, n + c))
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    return mesh_obj(name, verts, faces, mat, bevel)


def bolt(name, center, radius=0.0045, length=0.012, mat=None, axis="Z"):
    mat = mat or M["zinc"]
    direction = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[axis]
    c = Vector(center)
    cyl(name + "-haste", tuple(c), radius * 0.6, length, mat, axis, 12, 0.0004)
    cyl(name + "-arruela", tuple(c + direction * (length * 0.42)), radius * 1.35, radius * 0.35, mat, axis, 18, 0.0005)
    cyl(
        name + "-cabeca",
        tuple(c + direction * (length * 0.45 + radius * 0.6)),
        radius,
        radius * 1.1,
        mat,
        axis,
        6,
        0.0008,
    )


def bolts_ring(name, center, axis, radius, count, br=0.0045, length=0.014, mat=None, start=0.0):
    for i in range(count):
        a = start + i * math.tau / count
        if axis == "X":
            p = (center[0], center[1] + math.cos(a) * radius, center[2] + math.sin(a) * radius)
            bolt(f"{name}-{i}", p, br, length, mat, "X")
        elif axis == "Y":
            p = (center[0] + math.cos(a) * radius, center[1], center[2] + math.sin(a) * radius)
            bolt(f"{name}-{i}", p, br, length, mat, "Y")
        else:
            p = (center[0] + math.cos(a) * radius, center[1] + math.sin(a) * radius, center[2])
            bolt(f"{name}-{i}", p, br, length, mat, "Z")


# ================================================================ ELÉTRICA
def build_alternator():
    set_part("part.ignition.alternator", "electrical")
    cyl("alt-carcaca", (0, 0, 0), 0.058, 0.105, M["alu"], "X", 48, 0.004)
    for i in range(14):
        a = i * math.tau / 14
        box("alt-nervura", (0, math.cos(a) * 0.061, math.sin(a) * 0.061), (0.09, 0.010, 0.012), M["alu_light"], 0.002, (a, 0, 0))
    cyl("alt-tampa-frente", (-0.058, 0, 0), 0.062, 0.018, M["alu_light"], "X", 48, 0.003)
    bolts_ring("alt-parafuso-frente", (-0.067, 0, 0), "X", 0.050, 4, 0.0045, 0.014, M["zinc"], 0.4)
    cyl("alt-tampa-traseira", (0.058, 0, 0), 0.058, 0.020, M["alu"], "X", 48, 0.003)
    cyl("alt-capa-traseira", (0.079, 0, 0), 0.047, 0.024, M["plastic_satin"], "X", 40, 0.005)
    for i in range(6):
        a = i * math.tau / 6 + 0.2
        box(f"alt-respiro-{i}", (0.092, math.cos(a) * 0.028, math.sin(a) * 0.028), (0.003, 0.007, 0.017), M["plastic"], 0.001, (a, 0, 0))
    cyl("alt-terminal-b", (0.095, 0.027, 0.018), 0.006, 0.022, M["copper"], "X", 16, 0.001)
    cyl("alt-terminal-b-porca", (0.108, 0.027, 0.018), 0.009, 0.008, M["zinc"], "X", 6, 0.001)
    box("alt-etiqueta", (0.093, -0.018, -0.028), (0.002, 0.028, 0.018), M["label_white"], 0.0005)
    box("alt-conector", (0.080, -0.028, 0.010), (0.022, 0.022, 0.030), M["plastic_satin"], 0.004)
    for i, dz in enumerate((-0.007, 0.007)):
        cyl(f"alt-conector-pino-{i}", (0.094, -0.028, 0.010 + dz), 0.003, 0.014, M["copper"], "X", 10, 0.0006)
    tube("alt-chicote-vermelho", [(0.094, -0.028, 0.017), (0.115, -0.040, 0.030), (0.12, -0.055, 0.055)], 0.004, M["cable_red"])
    tube("alt-chicote-preto", [(0.094, -0.028, 0.003), (0.11, -0.046, 0.006), (0.105, -0.062, 0.01)], 0.004, M["cable_black"])
    # eixo, ventoinha e polia
    cyl("alt-eixo", (-0.094, 0, 0), 0.011, 0.06, M["steel"], "X", 24, 0.001)
    for i in range(7):
        a = i * math.tau / 7
        box(f"alt-ventoinha-{i}", (-0.097, math.cos(a) * 0.035, math.sin(a) * 0.035), (0.015, 0.038, 0.019), M["steel_dark"], 0.002, (a, 0, 0))
    cyl("alt-polia", (-0.118, 0, 0), 0.047, 0.035, M["steel"], "X", 40, 0.004)
    for i, x in enumerate((-0.128, -0.118, -0.108)):
        torus(f"alt-polia-canal-{i}", (x, 0, 0), 0.042, 0.0042, M["plastic_satin"], "X", 36, 8)
    cyl("alt-porca", (-0.142, 0, 0), 0.014, 0.012, M["zinc"], "X", 6, 0.002)
    # pés de fixação
    box("alt-suporte-a", (0, 0.060, 0.016), (0.105, 0.020, 0.032), M["steel_dark"], 0.006)
    bolt("alt-suporte-a-parafuso", (0.032, 0.072, 0.016), 0.006, 0.018, M["zinc"], "Y")
    box("alt-suporte-b", (0, -0.055, -0.024), (0.085, 0.02, 0.03), M["steel_dark"], 0.006)
    bolt("alt-suporte-b-parafuso", (-0.03, -0.064, -0.024), 0.006, 0.018, M["zinc"], "Y")


def build_starter():
    set_part("part.electrical.starter-motor", "electrical")
    cyl("partida-carcaca", (0, 0, 0), 0.052, 0.155, M["steel_dark"], "X", 40, 0.006)
    for i, x in enumerate((-0.045, 0.030)):
        torus(f"partida-cinta-{i}", (x, 0, 0), 0.054, 0.004, M["steel"], "X", 36, 8)
    cyl("partida-tampa-traseira", (0.087, 0, 0), 0.050, 0.022, M["steel"], "X", 36, 0.004)
    for i, (dy, dz) in enumerate(((0.041, 0.012), (-0.041, -0.012))):
        cyl(f"partida-tirante-{i}", (0, dy, dz), 0.0035, 0.19, M["zinc"], "X", 10, 0.0008)
    cyl("partida-nariz", (-0.096, 0, 0), 0.048, 0.035, M["alu"], "X", 32, 0.003, radius2=0.032)
    cyl("partida-nariz-bocal", (-0.126, 0, 0), 0.030, 0.026, M["alu_light"], "X", 28, 0.003)
    cyl("partida-flange", (-0.076, 0, 0), 0.065, 0.009, M["steel"], "X", 32, 0.002)
    bolts_ring("partida-flange-parafuso", (-0.067, 0, 0), "X", 0.055, 2, 0.005, 0.012, M["zinc"], 0.8)
    cyl("partida-pinhao", (-0.151, 0, 0), 0.019, 0.030, M["steel"], "X", 28, 0.003)
    for i in range(11):
        a = i * math.tau / 11
        box(f"partida-pinhao-dente-{i}", (-0.151, math.cos(a) * 0.021, math.sin(a) * 0.021), (0.028, 0.006, 0.008), M["steel"], 0.0015, (a, 0, 0))
    # solenoide
    cyl("partida-solenoide", (0.012, 0.073, 0), 0.029, 0.105, M["steel_dark"], "X", 32, 0.005)
    cyl("partida-solenoide-tampa", (-0.046, 0.073, 0), 0.031, 0.014, M["plastic_satin"], "X", 28, 0.003)
    cyl("partida-solenoide-traseira", (0.069, 0.073, 0), 0.027, 0.014, M["plastic"], "X", 24, 0.003)
    cyl("partida-terminal-bateria", (-0.006, 0.112, 0), 0.007, 0.022, M["copper"], "Y", 16, 0.0015)
    cyl("partida-terminal-bateria-porca", (-0.006, 0.127, 0), 0.009, 0.007, M["zinc"], "Y", 6, 0.001)
    cyl("partida-terminal-motor", (0.033, 0.109, 0), 0.006, 0.02, M["copper"], "Y", 16, 0.001)
    cyl("partida-terminal-motor-porca", (0.033, 0.122, 0), 0.008, 0.006, M["zinc"], "Y", 6, 0.001)
    box("partida-conector-s", (0.030, 0.091, -0.030), (0.024, 0.014, 0.014), M["plastic"], 0.003)
    cyl("partida-conector-s-pino", (0.030, 0.091, -0.039), 0.0035, 0.014, M["copper"], "Z", 10, 0.0006)
    tube("partida-chicote-s", [(0.030, 0.091, -0.038), (0.035, 0.075, -0.058), (0.05, 0.06, -0.075)], 0.0045, M["cable_black"])
    tube("partida-chicote-motor", [(0.033, 0.112, 0), (0.055, 0.095, -0.02), (0.07, 0.06, -0.045)], 0.005, M["cable_red"])
    box("partida-suporte", (0.0, 0.078, 0.026), (0.065, 0.018, 0.03), M["steel_dark"], 0.005)
    bolt("partida-suporte-parafuso", (0.02, 0.09, 0.026), 0.005, 0.016, M["zinc"], "Y")


# ================================================================ ILUMINAÇÃO
def build_headlights():
    set_part("part.lighting.headlights", "lighting")
    for side in (-1, 1):
        cx = side * 0.160
        tag = "esq" if side < 0 else "dir"
        box(f"farol-{tag}-carcaca", (cx, 0, -0.020), (0.245, 0.145, 0.075), M["plastic_satin"], 0.020)
        box(f"farol-{tag}-moldura-sup", (cx, 0.079, 0.036), (0.255, 0.018, 0.022), M["plastic_satin"], 0.006)
        box(f"farol-{tag}-moldura-inf", (cx, -0.079, 0.036), (0.255, 0.018, 0.022), M["plastic_satin"], 0.006)
        box(f"farol-{tag}-moldura-esq", (cx - 0.121, 0, 0.036), (0.018, 0.145, 0.022), M["plastic_satin"], 0.006)
        box(f"farol-{tag}-moldura-dir", (cx + 0.121, 0, 0.036), (0.018, 0.145, 0.022), M["plastic_satin"], 0.006)
        cyl(f"farol-{tag}-refletor", (cx, 0.005, 0.007), 0.051, 0.018, M["reflector"], "Z", 36, 0.003)
        torus(f"farol-{tag}-refletor-aro", (cx, 0.005, 0.019), 0.051, 0.004, M["steel"], "Z", 32, 8)
        cyl(f"farol-{tag}-lampada", (cx, 0.005, 0.023), 0.013, 0.032, M["bulb"], "Z", 20, 0.004)
        sphere(f"farol-{tag}-lampada-topo", (cx, 0.005, 0.040), 0.009, M["bulb"], (1, 1, 0.8))
        cyl(f"farol-{tag}-soquete", (cx, 0.005, -0.064), 0.022, 0.030, M["plastic_satin"], "Z", 24, 0.004)
        box(f"farol-{tag}-conector", (cx, -0.014, -0.084), (0.032, 0.026, 0.018), M["plastic"], 0.003)
        for i, dx in enumerate((-0.010, 0.0, 0.010)):
            cyl(f"farol-{tag}-pino-{i}", (cx + dx, -0.014, -0.095), 0.0028, 0.012, M["copper"], "Z", 8, 0.0005)
        tube(f"farol-{tag}-chicote", [(cx, -0.014, -0.094), (cx + 0.02, -0.035, -0.102), (cx + 0.045, -0.045, -0.085)], 0.0045, M["cable_black"])
        box(f"farol-{tag}-lente", (cx, 0, 0.052), (0.224, 0.118, 0.016), M["lens_clear"], 0.008)
        for i, y in enumerate((-0.042, -0.014, 0.014, 0.042)):
            box(f"farol-{tag}-prisma-{i}", (cx, y, 0.061), (0.210, 0.006, 0.004), M["lens_clear"], 0.0015)
        box(f"farol-{tag}-seta", (cx + side * 0.102, -0.036, 0.046), (0.026, 0.048, 0.014), M["lens_amber"], 0.006)
        for dy in (-0.052, 0.052):
            box(f"farol-{tag}-aba", (cx + side * 0.062, dy, -0.012), (0.034, 0.026, 0.030), M["steel_dark"], 0.004)
            bolt(f"farol-{tag}-aba-parafuso", (cx + side * 0.062, dy, 0.004), 0.0045, 0.012, M["zinc"], "Z")


def build_taillights():
    set_part("part.lighting.taillights", "lighting")
    for side in (-1, 1):
        cx = side * 0.155
        tag = "esq" if side < 0 else "dir"
        box(f"lanterna-{tag}-carcaca", (cx, 0, -0.014), (0.138, 0.285, 0.052), M["plastic_satin"], 0.018)
        box(f"lanterna-{tag}-moldura-sup", (cx, 0.148, 0.014), (0.142, 0.016, 0.022), M["plastic"], 0.004)
        box(f"lanterna-{tag}-moldura-inf", (cx, -0.148, 0.014), (0.142, 0.016, 0.022), M["plastic"], 0.004)
        for i, y in enumerate((0.098, 0.060, 0.022)):
            box(f"lanterna-{tag}-lente-vermelha-{i}", (cx, y, 0.022), (0.112, 0.032, 0.016), M["lens_red"], 0.006)
        box(f"lanterna-{tag}-lente-ambar", (cx, -0.020, 0.022), (0.112, 0.042, 0.016), M["lens_amber"], 0.006)
        box(f"lanterna-{tag}-lente-vermelha-baixa", (cx, -0.068, 0.022), (0.112, 0.036, 0.016), M["lens_red"], 0.006)
        box(f"lanterna-{tag}-lente-re", (cx - side * 0.018, -0.112, 0.022), (0.062, 0.048, 0.016), M["lens_clear"], 0.006)
        box(f"lanterna-{tag}-lente-vermelha-canto", (cx + side * 0.040, -0.112, 0.022), (0.028, 0.048, 0.015), M["lens_red"], 0.005)
        for i, y in enumerate((0.098, -0.020, -0.112)):
            cyl(f"lanterna-{tag}-soquete-{i}", (cx, y, -0.044), 0.020, 0.028, M["plastic_satin"], "Z", 22, 0.004)
            cyl(f"lanterna-{tag}-contato-{i}", (cx, y, -0.060), 0.011, 0.010, M["copper"], "Z", 14, 0.0015)
        box(f"lanterna-{tag}-conector", (cx, -0.025, -0.050), (0.060, 0.024, 0.018), M["plastic"], 0.004)
        tube(f"lanterna-{tag}-chicote-a", [(cx - 0.01, -0.025, -0.058), (cx - 0.03, -0.06, -0.07), (cx - 0.05, -0.08, -0.065)], 0.0045, M["cable_black"])
        tube(f"lanterna-{tag}-chicote-b", [(cx + 0.01, -0.025, -0.058), (cx + 0.03, -0.05, -0.068), (cx + 0.05, -0.06, -0.08)], 0.0045, M["cable_red"])
        for dy in (-0.132, 0.132):
            box(f"lanterna-{tag}-aba", (cx, dy, -0.042), (0.045, 0.018, 0.02), M["steel_dark"], 0.003)


def build_license_light():
    set_part("part.lighting.license-plate-light", "lighting")
    box("luz-placa-carcaca", (0, 0, 0), (0.115, 0.050, 0.036), M["plastic_satin"], 0.012)
    box("luz-placa-refletor-placa", (0, 0, 0.012), (0.094, 0.038, 0.008), M["reflector"], 0.004)
    cyl("luz-placa-refletor", (0, 0, 0.018), 0.021, 0.014, M["reflector"], "Z", 24, 0.003)
    sphere("luz-placa-lampada", (0, 0, 0.030), 0.012, M["bulb"], (1.4, 1.0, 0.8))
    box("luz-placa-lente", (0, 0, 0.038), (0.102, 0.032, 0.010), M["lens_clear"], 0.006)
    for i, y in enumerate((-0.008, 0.008)):
        box(f"luz-placa-lente-friso-{i}", (0, y, 0.044), (0.090, 0.003, 0.003), M["lens_clear"], 0.001)
    box("luz-placa-suporte", (0, 0.030, 0.002), (0.060, 0.022, 0.032), M["steel_dark"], 0.004)
    bolt("luz-placa-suporte-parafuso", (0.048, 0.030, 0.002), 0.0045, 0.014, M["zinc"], "Z")
    box("luz-placa-aba", (0.056, -0.012, 0), (0.03, 0.03, 0.009), M["steel"], 0.003)
    cyl("luz-placa-soquete", (0, 0, -0.029), 0.015, 0.020, M["plastic"], "Z", 20, 0.003)
    box("luz-placa-conector", (0.030, 0, -0.024), (0.02, 0.018, 0.014), M["plastic"], 0.003)
    for i, dy in enumerate((-0.005, 0.005)):
        cyl(f"luz-placa-pino-{i}", (0.042, dy, -0.024), 0.0025, 0.012, M["copper"], "X", 8, 0.0005)
    tube("luz-placa-chicote-a", [(0.042, -0.005, -0.024), (0.064, -0.012, -0.03), (0.08, -0.02, -0.02)], 0.0038, M["cable_red"])
    tube("luz-placa-chicote-b", [(0.042, 0.005, -0.024), (0.064, 0.012, -0.028), (0.078, 0.022, -0.015)], 0.0038, M["cable_black"])


def build_brake_switch():
    set_part("part.lighting.brake-light-switch", "lighting")
    cyl("interruptor-freio-corpo", (0, 0, 0), 0.013, 0.060, M["steel"], "X", 24, 0.002)
    for i, x in enumerate((-0.022, -0.014, -0.006)):
        torus(f"interruptor-freio-filete-{i}", (x, 0, 0), 0.0135, 0.002, M["steel_dark"], "X", 20, 6)
    cyl("interruptor-freio-porca-a", (-0.028, 0, 0), 0.020, 0.011, M["zinc"], "X", 6, 0.002)
    cyl("interruptor-freio-porca-b", (-0.013, 0, 0), 0.019, 0.010, M["zinc"], "X", 6, 0.002)
    cyl("interruptor-freio-carcaca-plastico", (0.040, 0, 0), 0.016, 0.048, M["plastic_satin"], "X", 24, 0.003)
    box("interruptor-freio-trava", (0.044, 0, 0.014), (0.022, 0.012, 0.016), M["plastic"], 0.003)
    cyl("interruptor-freio-borracha", (0.058, 0, 0), 0.011, 0.014, M["rubber"], "X", 18, 0.003)
    cyl("interruptor-freio-haste", (0.073, 0, 0), 0.006, 0.032, M["plastic_gray"], "X", 16, 0.0015)
    box("interruptor-freio-suporte", (0.010, -0.022, -0.006), (0.022, 0.030, 0.035), M["steel_dark"], 0.004)
    bolt("interruptor-freio-suporte-parafuso", (0.010, -0.038, -0.006), 0.004, 0.012, M["zinc"], "Y")
    box("interruptor-freio-conector", (0.018, 0.018, 0.008), (0.024, 0.016, 0.020), M["plastic"], 0.004)
    for i, dx in enumerate((-0.006, 0.006)):
        cyl(f"interruptor-freio-pino-{i}", (0.018 + dx, 0.028, 0.008), 0.003, 0.012, M["copper"], "Y", 10, 0.0005)
    tube("interruptor-freio-chicote-a", [(0.012, 0.028, 0.008), (0.0, 0.042, 0.0), (-0.015, 0.052, -0.02)], 0.004, M["cable_red"])
    tube("interruptor-freio-chicote-b", [(0.024, 0.028, 0.008), (0.035, 0.044, 0.0), (0.04, 0.055, -0.025)], 0.004, M["cable_black"])


# ================================================================ PAINEL
def build_cluster():
    set_part("part.instrumentation.cluster", "instrumentation")
    box("painel-carcaca", (0, 0, -0.015), (0.44, 0.19, 0.03), M["dash_plastic"], 0.020)
    box("painel-moldura-sup", (0, 0.088, 0.012), (0.44, 0.018, 0.026), M["dash_plastic"], 0.006)
    box("painel-moldura-inf", (0, -0.088, 0.012), (0.44, 0.018, 0.026), M["dash_plastic"], 0.006)
    box("painel-moldura-esq", (-0.211, 0, 0.012), (0.018, 0.165, 0.026), M["dash_plastic"], 0.006)
    box("painel-moldura-dir", (0.211, 0, 0.012), (0.018, 0.165, 0.026), M["dash_plastic"], 0.006)
    box("painel-fundo", (0, 0, 0.004), (0.405, 0.15, 0.010), M["gauge_face"], 0.012)
    for gname, gx, needle_angle in (("veloc", -0.105, -0.75), ("giro", 0.105, 1.45)):
        gy = 0.018
        cyl(f"{gname}-mostrador", (gx, gy, 0.016), 0.058, 0.012, M["gauge_face"], "Z", 40, 0.002)
        torus(f"{gname}-aro", (gx, gy, 0.023), 0.058, 0.004, M["steel"], "Z", 40, 8)
        torus(f"{gname}-aro-interno", (gx, gy, 0.0225), 0.052, 0.0018, M["steel_dark"], "Z", 36, 6)
        for i in range(12):
            a = i * math.tau / 12
            r = 0.045
            box(
                f"{gname}-marca-{i}",
                (gx + math.cos(a) * r, gy + math.sin(a) * r, 0.0245),
                (0.009 if i % 3 == 0 else 0.006, 0.0028, 0.0025),
                M["tick"],
                0.0005,
                (0, 0, a),
            )
        na = needle_angle
        box(
            f"{gname}-ponteiro",
            (gx + math.cos(na) * 0.020, gy + math.sin(na) * 0.020, 0.026),
            (0.040, 0.006, 0.003),
            M["needle"],
            0.001,
            (0, 0, na),
        )
        cyl(f"{gname}-cubo", (gx, gy, 0.026), 0.009, 0.008, M["steel_dark"], "Z", 20, 0.002)
    # hodômetro no velocímetro
    box("veloc-hodometro", (-0.105, -0.025, 0.0255), (0.055, 0.018, 0.004), M["label_white"], 0.002)
    for i in range(5):
        box(f"veloc-digito-{i}", (-0.105 - 0.022 + i * 0.011, -0.025, 0.028), (0.005, 0.013, 0.002), M["dash_plastic"], 0.0005)
    # pequenos instrumentos (combustível e temperatura)
    for gname, gx, na in (("combustivel", -0.175, 0.8), ("temperatura", 0.175, 2.35)):
        gy = -0.066
        cyl(f"{gname}-mostrador", (gx, gy, 0.015), 0.021, 0.010, M["gauge_face"], "Z", 26, 0.002)
        torus(f"{gname}-aro", (gx, gy, 0.021), 0.021, 0.003, M["steel"], "Z", 28, 6)
        for i in range(5):
            a = -2.3 + i * 1.15
            box(
                f"{gname}-marca-{i}",
                (gx + math.cos(a) * 0.015, gy + math.sin(a) * 0.015, 0.0215),
                (0.004, 0.002, 0.002),
                M["tick"],
                0.0004,
                (0, 0, a),
            )
        box(
            f"{gname}-ponteiro",
            (gx + math.cos(na) * 0.008, gy + math.sin(na) * 0.008, 0.0225),
            (0.016, 0.0035, 0.0025),
            M["needle"],
            0.0005,
            (0, 0, na),
        )
    for label, x, mat in (("seta-esq", -0.047, M["lens_amber"]), ("seta-dir", 0.047, M["lens_amber"])):
        box(f"painel-{label}", (x, 0.075, 0.026), (0.020, 0.014, 0.003), mat, 0.002)
    for i, x in enumerate((-0.006, 0.006)):
        box(f"painel-luz-{i}", (x, 0.072, 0.026), (0.008, 0.012, 0.003), M["lens_red" if i == 0 else "lens_amber"], 0.0015)
    # chicote e conectores no verso
    box("painel-conector", (0, 0, -0.038), (0.085, 0.036, 0.022), M["plastic_satin"], 0.006)
    for row in range(2):
        for i in range(6):
            box(f"painel-pino-{row}-{i}", (-0.030 + i * 0.012, -0.009 + row * 0.018, -0.050), (0.006, 0.008, 0.004), M["copper"], 0.001)
    for i, (dx, mat) in enumerate(((-0.02, M["cable_black"]), (0.0, M["cable_red"]), (0.02, M["cable_black"]))):
        tube(f"painel-chicote-{i}", [(dx, -0.018, -0.050), (dx - 0.02, -0.045, -0.065), (dx - 0.04, -0.06, -0.07)], 0.006, mat)
    for x in (-0.20, 0.20):
        for y in (-0.075, 0.075):
            bolt(f"painel-fixacao-{x}-{y}", (x, y, 0.02), 0.005, 0.014, M["zinc"], "Z")


def build_ignition_switch():
    set_part("part.instrumentation.ignition-switch", "instrumentation")
    cyl("chave-carcaca", (0, 0, -0.015), 0.052, 0.080, M["steel_dark"], "Z", 40, 0.006)
    cyl("chave-corpo-aluminio", (0, 0, 0.018), 0.048, 0.025, M["alu"], "Z", 40, 0.004)
    torus("chave-cinta", (0, 0, -0.032), 0.053, 0.005, M["steel"], "Z", 36, 8)
    box("chave-suporte", (-0.062, -0.015, -0.010), (0.060, 0.030, 0.05), M["steel_dark"], 0.006)
    bolt("chave-suporte-parafuso", (-0.062, -0.015, 0.016), 0.005, 0.014, M["zinc"], "Z")
    torus("chave-bisel", (0, 0, 0.040), 0.030, 0.005, M["steel"], "Z", 36, 8)
    cyl("chave-miolo", (0, 0, 0.044), 0.026, 0.020, M["plastic_satin"], "Z", 32, 0.004)
    box("chave-fenda", (0, 0, 0.055), (0.004, 0.022, 0.003), M["plastic"], 0.001)
    box("chave-lamina", (0.004, 0.003, 0.063), (0.032, 0.012, 0.003), M["steel"], 0.001, (0, 0, 0.15))
    box("chave-lamina-entalhe-a", (0.016, -0.003, 0.063), (0.006, 0.003, 0.004), M["steel_dark"], 0.0005)
    box("chave-lamina-entalhe-b", (0.022, -0.004, 0.063), (0.005, 0.003, 0.004), M["steel_dark"], 0.0005)
    box("chave-cabeca", (0.020, 0.008, 0.081), (0.048, 0.034, 0.016), M["plastic"], 0.009, (0, 0, 0.15))
    torus("chave-cabeca-aro", (0.050, 0.014, 0.081), 0.009, 0.0025, M["zinc"], "Z", 20, 6)
    # interruptor elétrico e conector
    cyl("chave-interruptor", (0, 0, -0.063), 0.045, 0.028, M["plastic"], "Z", 32, 0.005)
    box("chave-conector", (0, -0.056, -0.066), (0.075, 0.026, 0.020), M["plastic_satin"], 0.004)
    for i, dx in enumerate((-0.030, -0.015, 0.0, 0.015, 0.030)):
        box(f"chave-pino-{i}", (dx, -0.074, -0.066), (0.007, 0.012, 0.004), M["copper"], 0.001)
    for i, (dx, mat) in enumerate(((-0.022, M["cable_red"]), (0.0, M["cable_black"]), (0.022, M["cable_black"]))):
        tube(f"chave-chicote-{i}", [(dx, -0.076, -0.066), (dx + 0.02, -0.105, -0.075), (dx + 0.05, -0.12, -0.06)], 0.005, mat)


def build_speedometer_cable():
    set_part("part.instrumentation.speedometer-cable", "instrumentation")
    pts = []
    end_dir = None
    for i in range(181):
        t = i / 180
        angle = t * math.tau * 2.15
        radius = 0.070 + 0.036 * t
        pts.append((math.cos(angle) * radius, math.sin(angle) * radius, 0.0))
    end_dir = (math.cos(math.tau * 2.15), math.sin(math.tau * 2.15), 0.0)
    start_dir = (1.0, 0.0, 0.0)
    path = [(0.155, 0.0, 0.0)] + pts + [(pts[-1][0] + end_dir[0] * 0.085, pts[-1][1] + end_dir[1] * 0.085, 0.0)]
    tube("velocimetro-cabo", path, 0.0075, M["plastic_satin"], poly=True)
    rod("velocimetro-ferrules-ferramenta", (0.118, 0, 0), (0.168, 0, 0), 0.012, M["zinc"], 16, 0.002)
    torus("velocimetro-porca-a", (0.126, 0, 0), 0.013, 0.004, M["steel"], "X", 20, 6)
    rod("velocimetro-ponta-a", (0.168, 0, 0), (0.195, 0, 0), 0.0035, M["steel"], 8, 0.0006)
    end_base = pts[-1]
    e_outer = (end_base[0] + end_dir[0] * 0.070, end_base[1] + end_dir[1] * 0.070, 0.0)
    e_tip = (end_base[0] + end_dir[0] * 0.060, end_base[1] + end_dir[1] * 0.060, 0.0)
    e_in = (end_base[0] + end_dir[0] * 0.030, end_base[1] + end_dir[1] * 0.030, 0.0)
    e_out = (end_base[0] + end_dir[0] * 0.082, end_base[1] + end_dir[1] * 0.082, 0.0)
    rod("velocimetro-ferrules-b", e_in, e_out, 0.012, M["zinc"], 16, 0.002)
    torus("velocimetro-porca-b", e_in, 0.013, 0.004, M["steel"], "Z", 20, 6).rotation_euler = Vector((0, 0, 1)).rotation_difference(Vector(end_dir).normalized()).to_euler()
    rod("velocimetro-ponta-b", e_out, (e_out[0] + end_dir[0] * 0.026, e_out[1] + end_dir[1] * 0.026, 0.0), 0.0035, M["steel"], 8, 0.0006)
    # presilhas/abraçadeiras no cabo
    for i, t in enumerate((0.12, 0.45, 0.78)):
        idx = int(t * 180)
        x, y, z = pts[idx]
        angle = t * math.tau * 2.15
        box(f"velocimetro-presilha-{i}", (x, y, 0.0), (0.020, 0.007, 0.018), M["plastic_gray"], 0.003, (0, 0, angle + math.pi / 2))


# ================================================================ HVAC
def build_heater_core():
    set_part("part.hvac.heater-core", "hvac")
    box("aquecedor-nucleo", (0, 0, 0), (0.280, 0.140, 0.038), M["alu"], 0.010)
    for i in range(18):
        x = -0.124 + i * 0.0146
        box(f"aquecedor-aleta-{i}", (x, 0, 0.021), (0.004, 0.128, 0.012), M["alu_light"], 0.0008)
    for i in range(5):
        y = -0.050 + i * 0.025
        box(f"aquecedor-tubo-{i}", (0, y, 0.010), (0.262, 0.006, 0.010), M["steel"], 0.001)
    box("aquecedor-tanque-esq", (-0.156, 0, 0), (0.040, 0.155, 0.050), M["plastic_satin"], 0.012)
    box("aquecedor-tanque-dir", (0.156, 0, 0), (0.040, 0.155, 0.050), M["plastic_satin"], 0.012)
    for i, y in enumerate((0.045, -0.035)):
        rod(f"aquecedor-tubulacao-{i}", (0.168, y, 0), (0.212, y + 0.012, 0.025), 0.012, M["copper"], 16, 0.002)
        cyl(f"aquecedor-mangueira-{i}", (0.228, y + 0.016, 0.044), 0.014, 0.028, M["rubber"], "Z", 16, 0.003)
        box(f"aquecedor-abracadeira-{i}", (0.228, y + 0.016, 0.040), (0.032, 0.032, 0.006), M["zinc"], 0.002)
        torus(f"aquecedor-vedacao-bocal-{i}", (0.176, y, -0.004), 0.014, 0.003, M["rubber"], "Z", 18, 6)
    for y in (0.084, -0.084):
        box("aquecedor-moldura", (0, y, -0.004), (0.330, 0.022, 0.042), M["steel_dark"], 0.005)
        for x in (-0.13, 0.13):
            bolt(f"aquecedor-moldura-parafuso-{x}", (x, y, -0.025), 0.0055, 0.014, M["zinc"], "Z")
    for x in (-0.172, 0.172):
        box(f"aquecedor-espuma-{x}", (x, 0, -0.008), (0.014, 0.165, 0.044), M["foam"], 0.006)


def build_blower_motor():
    set_part("part.hvac.blower-motor", "hvac")
    cyl("soprador-motor", (0.050, 0, 0), 0.043, 0.115, M["steel_dark"], "X", 40, 0.005)
    cyl("soprador-motor-tampa", (0.106, 0, 0), 0.040, 0.020, M["alu"], "X", 32, 0.004)
    cyl("soprador-motor-fundo", (-0.008, 0, 0), 0.046, 0.018, M["steel"], "X", 32, 0.004)
    torus("soprador-motor-cinta", (0.050, 0, 0), 0.045, 0.004, M["steel"], "X", 36, 8)
    box("soprador-conector", (0.055, 0.048, 0), (0.030, 0.022, 0.028), M["plastic_satin"], 0.004)
    for i, dz in enumerate((-0.007, 0.007)):
        cyl(f"soprador-conector-pino-{i}", (0.055, 0.060, dz), 0.003, 0.012, M["copper"], "Y", 10, 0.0005)
    tube("soprador-chicote-vermelho", [(0.055, 0.062, 0.007), (0.075, 0.075, 0.02), (0.10, 0.08, 0.03)], 0.004, M["cable_red"])
    tube("soprador-chicote-preto", [(0.055, 0.062, -0.007), (0.075, 0.075, -0.01), (0.098, 0.09, -0.02)], 0.004, M["cable_black"])
    box("soprador-suporte", (0.0, -0.050, 0), (0.10, 0.018, 0.06), M["steel_dark"], 0.004)
    for i, x in enumerate((-0.032, 0.0, 0.032)):
        box(f"soprador-suporte-parafuso-{i}", (x, -0.060, 0), (0.018, 0.016, 0.022), M["steel"], 0.003)
        bolt(f"soprador-suporte-fixacao-{i}", (x, -0.068, 0), 0.0045, 0.012, M["zinc"], "Y")
    # roda de gaiola (squirrel cage) à esquerda
    cyl("soprador-cubo", (-0.056, 0, 0), 0.027, 0.030, M["plastic_satin"], "X", 28, 0.004)
    torus("soprador-aro-a", (-0.093, 0, 0), 0.076, 0.0045, M["fan_plastic"], "X", 48, 8)
    torus("soprador-aro-b", (-0.017, 0, 0), 0.076, 0.0045, M["fan_plastic"], "X", 48, 8)
    cyl("soprador-eixo", (-0.026, 0, 0), 0.010, 0.040, M["steel"], "X", 20, 0.001)
    for i in range(36):
        a = i * math.tau / 36
        box(
            f"soprador-pa-{i}",
            (-0.056, math.cos(a) * 0.056, math.sin(a) * 0.056),
            (0.062, 0.004, 0.017),
            M["fan_plastic"],
            0.0012,
            (a, 0, 0),
        )


def build_hvac_controls():
    set_part("part.hvac.controls", "hvac")
    box("controles-carcaca", (0, 0, -0.010), (0.300, 0.110, 0.045), M["plastic_satin"], 0.014)
    box("controles-moldura", (0, 0, 0.014), (0.290, 0.100, 0.014), M["dash_plastic"], 0.010)
    box("controles-painel", (0, 0.008, 0.021), (0.265, 0.075, 0.008), M["gauge_face"], 0.006)
    for idx, x in enumerate((-0.085, 0.0, 0.085)):
        cyl(f"controles-botao-{idx}", (x, 0.010, 0.038), 0.030, 0.024, M["plastic"], "Z", 32, 0.004)
        torus(f"controles-botao-aro-{idx}", (x, 0.010, 0.044), 0.031, 0.003, M["zinc"], "Z", 32, 6)
        for j in range(12):
            a = j * math.tau / 12
            box(
                f"controles-botao-ressalto-{idx}-{j}",
                (x + math.cos(a) * 0.030, 0.010 + math.sin(a) * 0.030, 0.039),
                (0.005, 0.004, 0.016),
                M["plastic"],
                0.001,
                (0, 0, a),
            )
        box(f"controles-botao-ponteiro-{idx}", (x, 0.028, 0.052), (0.004, 0.017, 0.004), M["label_white"], 0.001)
        for j in range(5):
            a = math.pi * 0.15 + j * math.pi * 0.175
            box(
                f"controles-botao-marca-{idx}-{j}",
                (x + math.cos(a) * 0.038, 0.010 + math.sin(a) * 0.038, 0.027),
                (0.004, 0.002, 0.002),
                M["tick"],
                0.0005,
                (0, 0, a),
            )
    for idx, x in enumerate((-0.088, -0.030, 0.030, 0.088)):
        box(f"controles-tecla-{idx}", (x, -0.036, 0.032), (0.044, 0.014, 0.010), M["plastic"], 0.004)
        box(f"controles-tecla-icone-{idx}", (x, -0.036, 0.038), (0.018, 0.005, 0.002), M["tick"], 0.0008)
    box("controles-conector", (0, 0, -0.038), (0.110, 0.032, 0.020), M["plastic_satin"], 0.005)
    for row in range(2):
        for i in range(6):
            box(f"controles-pino-{row}-{i}", (-0.03 + i * 0.012, -0.007 + row * 0.014, -0.050), (0.006, 0.007, 0.004), M["copper"], 0.001)
    for i, (dx, mat) in enumerate(((-0.025, M["cable_red"]), (0.0, M["cable_black"]), (0.025, M["cable_black"]))):
        tube(f"controles-chicote-{i}", [(dx, -0.015, -0.050), (dx + 0.015, -0.045, -0.065), (dx + 0.035, -0.06, -0.07)], 0.005, mat)
    for x in (-0.132, 0.132):
        for y in (-0.042, 0.042):
            bolt(f"controles-fixacao-{x}-{y}", (x, y, 0.025), 0.004, 0.010, M["zinc"], "Z")


# ================================================================ LIMPADORES
def build_wiper_blades():
    set_part("part.wipers.wiper-blades", "wipers")
    cyl("palheta-pivo-base", (-0.205, -0.065, -0.004), 0.028, 0.032, M["steel_dark"], "Z", 28, 0.004)
    torus("palheta-pivo-aro", (-0.205, -0.065, 0.014), 0.023, 0.0045, M["zinc"], "Z", 24, 6)
    cyl("palheta-pivo-porca", (-0.205, -0.065, 0.020), 0.012, 0.009, M["zinc"], "Z", 6, 0.0015)
    box("palheta-pivo-suporte", (-0.205, -0.095, -0.002), (0.070, 0.040, 0.014), M["steel_dark"], 0.004)
    bolt("palheta-pivo-fixacao", (-0.225, -0.114, 0.006), 0.0045, 0.010, M["zinc"], "Z")
    tube(
        "palheta-braco",
        [(-0.205, -0.065, 0.008), (-0.155, 0.002, 0.011), (-0.095, 0.052, 0.012), (-0.035, 0.078, 0.012)],
        0.0095,
        M["steel"],
        poly=False,
    )
    box("palheta-braco-reforco", (-0.135, 0.016, 0.006), (0.060, 0.014, 0.007), M["steel_dark"], 0.002, (0, 0, 0.72))
    sphere("palheta-junta", (-0.032, 0.078, 0.012), 0.014, M["steel_dark"])
    cyl("palheta-junta-pino", (-0.032, 0.078, 0.024), 0.006, 0.022, M["zinc"], "Z", 6, 0.001)
    box("palheta-suporte-central", (0.170, 0.055, 0.020), (0.390, 0.010, 0.010), M["steel"], 0.002)
    box("palheta-borracha", (0.165, 0.016, 0.020), (0.400, 0.018, 0.017), M["rubber"], 0.006)
    box("palheta-borracha-fio", (0.165, 0.004, 0.020), (0.405, 0.006, 0.008), M["rubber"], 0.002)
    box("palheta-spoiler", (0.150, 0.070, 0.018), (0.270, 0.014, 0.022), M["plastic_satin"], 0.005)
    for i, x in enumerate((0.0, 0.082, 0.165, 0.248, 0.330)):
        box(f"palheta-garra-{i}", (x, 0.036, 0.020), (0.015, 0.032, 0.012), M["steel_dark"], 0.002)
        box(f"palheta-grampo-{i}", (x, 0.011, 0.020), (0.022, 0.016, 0.020), M["steel"], 0.003)
    for i, x in enumerate((-0.040, 0.370)):
        box(f"palheta-tampa-{i}", (x, 0.018, 0.020), (0.018, 0.024, 0.020), M["plastic"], 0.004)
    tube("palheta-mola", [(-0.075, 0.005, 0.008), (-0.040, 0.048, 0.010), (-0.020, 0.070, 0.010)], 0.0035, M["spring"], poly=False)


def build_wiper_motor():
    set_part("part.wipers.wiper-motor", "wipers")
    cyl("motor-limpador-corpo", (-0.058, 0, 0), 0.035, 0.105, M["steel_dark"], "X", 36, 0.005)
    cyl("motor-limpador-tampa", (-0.116, 0, 0), 0.032, 0.020, M["alu"], "X", 32, 0.004)
    torus("motor-limpador-cinta", (-0.058, 0, 0), 0.037, 0.004, M["steel"], "X", 30, 8)
    box("motor-limpador-conector", (-0.075, 0.032, 0), (0.028, 0.020, 0.026), M["plastic_satin"], 0.004)
    for i, dz in enumerate((-0.006, 0.006)):
        cyl(f"motor-limpador-pino-{i}", (-0.075, 0.043, dz), 0.003, 0.012, M["copper"], "Y", 10, 0.0005)
    tube("motor-limpador-chicote-a", [(-0.075, 0.043, 0.006), (-0.09, 0.06, 0.02), (-0.11, 0.07, 0.035)], 0.004, M["cable_black"])
    tube("motor-limpador-chicote-b", [(-0.075, 0.043, -0.006), (-0.09, 0.065, -0.012), (-0.105, 0.085, -0.02)], 0.004, M["cable_black"])
    box("motor-limpador-carcaca", (0.032, 0, 0), (0.110, 0.100, 0.070), M["alu"], 0.018)
    box("motor-limpador-carcaca-aba", (0.032, 0.052, 0.005), (0.080, 0.020, 0.050), M["alu"], 0.006)
    cyl("motor-limpador-tampa-lateral", (0.040, 0, 0.037), 0.044, 0.012, M["alu_light"], "Z", 36, 0.004)
    torus("motor-limpador-tampa-aro", (0.040, 0, 0.041), 0.042, 0.0035, M["steel_dark"], "Z", 32, 6)
    bolts_ring("motor-limpador-parafuso", (0.040, 0, 0.040), "Z", 0.048, 4, 0.004, 0.010, M["zinc"], 0.4)
    cyl("motor-limpador-eixo", (0.048, 0.010, 0.052), 0.012, 0.036, M["steel"], "Z", 24, 0.002)
    cyl("motor-limpador-eixo-porca", (0.048, 0.010, 0.070), 0.010, 0.008, M["zinc"], "Z", 6, 0.0015)
    box("motor-limpador-biela", (0.094, 0.035, 0.074), (0.070, 0.014, 0.008), M["steel_dark"], 0.003, (0, 0, 0.60))
    sphere("motor-limpador-rotula", (0.124, 0.055, 0.076), 0.012, M["plastic"])
    for i, x in enumerate((0.0, 0.062)):
        box(f"motor-limpador-montagem-{i}", (x, -0.052, 0.005), (0.045, 0.018, 0.042), M["steel_dark"], 0.004)
        torus(f"motor-limpador-coxim-{i}", (x, -0.062, 0.005), 0.013, 0.007, M["rubber"], "Y", 20, 8)


def build_washer_pump():
    set_part("part.wipers.washer-pump", "wipers")
    cyl("lavador-bomba-motor", (0, 0, 0), 0.026, 0.065, M["steel_dark"], "X", 32, 0.004)
    torus("lavador-bomba-cinta", (-0.010, 0, 0), 0.028, 0.004, M["steel"], "X", 28, 8)
    cyl("lavador-bomba-tampa", (-0.041, 0, 0), 0.024, 0.022, M["plastic"], "X", 28, 0.003)
    cyl("lavador-bomba-corpo", (0.037, 0, 0), 0.024, 0.030, M["plastic_gray"], "X", 28, 0.004)
    torus("lavador-bomba-vedacao", (0.020, 0, 0), 0.028, 0.0045, M["rubber"], "X", 28, 8)
    cyl("lavador-bomba-bocal-entrada", (0.045, 0.027, 0), 0.007, 0.024, M["plastic_satin"], "Y", 14, 0.002)
    cyl("lavador-bomba-bocal-saida", (0.045, 0, 0.026), 0.006, 0.022, M["plastic_satin"], "Z", 14, 0.002)
    box("lavador-bomba-conector", (-0.020, 0.026, 0.006), (0.024, 0.018, 0.020), M["plastic_satin"], 0.004)
    for i, dx in enumerate((-0.006, 0.006)):
        cyl(f"lavador-bomba-pino-{i}", (-0.020 + dx, 0.038, 0.006), 0.0028, 0.012, M["copper"], "Y", 8, 0.0005)
    tube("lavador-bomba-chicote-a", [(-0.026, 0.038, 0.006), (-0.045, 0.055, 0.012), (-0.06, 0.06, 0.03)], 0.004, M["cable_black"])
    tube("lavador-bomba-chicote-b", [(-0.014, 0.038, 0.006), (-0.02, 0.058, 0.012), (-0.015, 0.07, 0.03)], 0.004, M["cable_red"])
    box("lavador-bomba-suporte", (0.0, -0.032, 0.0), (0.070, 0.016, 0.042), M["steel_dark"], 0.004)
    bolt("lavador-bomba-suporte-parafuso", (0.025, -0.042, 0.0), 0.004, 0.012, M["zinc"], "Y")


# ================================================================ CABINE / CONFORTO / CARROCERIA
def build_seat_belts():
    set_part("part.cabin.seat-belts", "cabin")
    for side, cx in ((-1, -0.20), (1, 0.20)):
        tag = "esq" if side < 0 else "dir"
        box(f"cinto-{tag}-retrator", (cx + side * 0.125, 0.180, 0.0), (0.075, 0.095, 0.045), M["plastic_satin"], 0.012)
        cyl(f"cinto-{tag}-retrator-tampa", (cx + side * 0.125, 0.180, 0.026), 0.034, 0.010, M["plastic_gray"], "Z", 24, 0.003)
        torus(f"cinto-{tag}-retrator-aro", (cx + side * 0.125, 0.180, 0.032), 0.034, 0.004, M["steel"], "Z", 24, 6)
        bolt(f"cinto-{tag}-retrator-parafuso", (cx + side * 0.125, 0.180, 0.036), 0.006, 0.010, M["zinc"], "Z")
        box(f"cinto-{tag}-regulador", (cx + side * 0.125, 0.245, -0.004), (0.060, 0.035, 0.030), M["steel_dark"], 0.006)
        bolt(f"cinto-{tag}-regulador-parafuso", (cx + side * 0.125, 0.245, 0.014), 0.005, 0.010, M["zinc"], "Z")
        sx, sy = cx + side * 0.115, 0.215
        ex, ey = cx - side * 0.035, -0.115
        dx, dy = ex - sx, ey - sy
        angle = math.atan2(dy, dx)
        length = math.hypot(dx, dy)
        box(
            f"cinto-{tag}-faixa-ombro",
            ((sx + ex) / 2, (sy + ey) / 2, 0.008),
            (length, 0.044, 0.006),
            M["seat_belt"],
            0.003,
            (0, 0, angle),
        )
        lx, ly = cx + side * 0.135, -0.150
        ldx, ldy = lx - ex, ly - ey
        langle = math.atan2(ldy, ldx)
        llen = math.hypot(ldx, ldy)
        box(
            f"cinto-{tag}-faixa-colo",
            ((ex + lx) / 2, (ey + ly) / 2, 0.008),
            (llen, 0.046, 0.006),
            M["seat_belt"],
            0.003,
            (0, 0, langle),
        )
        box(f"cinto-{tag}-ancora-interna", (cx - side * 0.020, -0.130, -0.006), (0.055, 0.040, 0.018), M["steel_dark"], 0.005)
        bolt(f"cinto-{tag}-ancora-interna-parafuso", (cx - side * 0.020, -0.130, 0.006), 0.005, 0.010, M["zinc"], "Z")
        rod(
            f"cinto-{tag}-fecho-haste",
            (cx - side * 0.025, -0.125, 0.010),
            (cx - side * 0.032, -0.075, 0.024),
            0.008,
            M["steel"],
            12,
        )
        box(f"cinto-{tag}-fecho-caixa", (cx - side * 0.032, -0.062, 0.026), (0.046, 0.034, 0.024), M["plastic"], 0.006)
        box(f"cinto-{tag}-fecho-botao", (cx - side * 0.032, -0.054, 0.040), (0.020, 0.018, 0.006), M["lens_red"], 0.003)
        box(f"cinto-{tag}-lingua", (cx - side * 0.055, -0.085, 0.026), (0.034, 0.016, 0.004), M["chrome"], 0.002, (0, 0, angle))
        box(f"cinto-{tag}-lingua-furo", (cx - side * 0.060, -0.085, 0.029), (0.010, 0.008, 0.002), M["plastic"], 0.0005, (0, 0, angle))
        box(f"cinto-{tag}-ancora-externa", (cx + side * 0.140, -0.158, -0.006), (0.060, 0.042, 0.018), M["steel_dark"], 0.005)
        bolt(f"cinto-{tag}-ancora-externa-parafuso", (cx + side * 0.140, -0.158, 0.006), 0.005, 0.010, M["zinc"], "Z")
        cyl(
            f"cinto-{tag}-pretensionador",
            (cx + side * 0.145, -0.158, 0.010),
            0.024,
            0.055,
            M["steel_dark"],
            "X",
            24,
            0.004,
        )
        tube(
            f"cinto-{tag}-chicote",
            [(cx + side * 0.145, -0.140, 0.012), (cx + side * 0.170, -0.100, 0.020), (cx + side * 0.185, -0.060, 0.015)],
            0.004,
            M["cable_black"],
        )


def build_radio():
    set_part("part.comfort.radio", "comfort")
    box("radio-carcaca", (0, 0, -0.006), (0.176, 0.048, 0.105), M["steel_dark"], 0.006)
    for i in range(6):
        box(f"radio-nervura-{i}", (-0.065 + i * 0.026, 0.028, -0.025), (0.012, 0.008, 0.070), M["steel_dark"], 0.002)
    box("radio-moldura", (0, 0, 0.054), (0.184, 0.054, 0.014), M["plastic_satin"], 0.006)
    box("radio-painel", (0, 0, 0.061), (0.168, 0.042, 0.008), M["plastic"], 0.004)
    box("radio-display", (-0.036, 0.009, 0.066), (0.082, 0.017, 0.003), M["radio_display"], 0.002)
    for i in range(4):
        box(f"radio-display-traco-{i}", (-0.065 + i * 0.018, 0.009, 0.068), (0.010, 0.008, 0.001), M["lens_clear"], 0.0005)
    for i in range(4):
        box(f"radio-tecla-{i}", (-0.068 + i * 0.022, -0.011, 0.066), (0.016, 0.010, 0.004), M["plastic_gray"], 0.002)
    box("radio-cd", (-0.030, -0.018, 0.0655), (0.090, 0.002, 0.002), M["plastic"], 0.0005)
    cyl("radio-knob-volume", (0.056, 0.006, 0.070), 0.012, 0.014, M["plastic_gray"], "Z", 24, 0.003)
    torus("radio-knob-volume-aro", (0.056, 0.006, 0.069), 0.012, 0.002, M["zinc"], "Z", 24, 6)
    for i in range(10):
        a = i * math.tau / 10
        box(
            f"radio-knob-ressalto-{i}",
            (0.056 + math.cos(a) * 0.012, 0.006 + math.sin(a) * 0.012, 0.072),
            (0.004, 0.004, 0.010),
            M["plastic_gray"],
            0.0008,
            (0, 0, a),
        )
    for i in range(3):
        box(f"radio-botao-dir-{i}", (0.020 + i * 0.024, -0.013, 0.066), (0.018, 0.008, 0.004), M["plastic_satin"], 0.0015)
    box("radio-etiqueta", (0.056, 0.023, 0.062), (0.022, 0.004, 0.001), M["label_white"], 0.0005)
    box("radio-conector-a", (-0.040, -0.002, -0.064), (0.045, 0.028, 0.018), M["plastic"], 0.004)
    box("radio-conector-b", (0.025, -0.002, -0.064), (0.045, 0.028, 0.018), M["plastic"], 0.004)
    for row, y in enumerate((-0.008, 0.004, 0.014)):
        for i in range(4):
            box(f"radio-pino-a-{row}-{i}", (-0.052 + i * 0.008, y, -0.074), (0.004, 0.005, 0.004), M["copper"], 0.0005)
            box(f"radio-pino-b-{row}-{i}", (0.013 + i * 0.008, y, -0.074), (0.004, 0.005, 0.004), M["copper"], 0.0005)
    for i, (dx, mat) in enumerate(((-0.03, M["cable_red"]), (-0.01, M["cable_black"]), (0.02, M["cable_black"]), (0.04, M["lens_amber"]))):
        tube(f"radio-chicote-{i}", [(dx, -0.01, -0.078), (dx + 0.015, -0.035, -0.09), (dx + 0.03, -0.05, -0.075)], 0.004, mat)
    for x in (-0.086, 0.086):
        box(f"radio-trilho-{x}", (x, 0, 0.008), (0.004, 0.040, 0.070), M["steel"], 0.001)
        bolt(f"radio-trilho-parafuso-{x}", (x, 0.020, 0.040), 0.0035, 0.008, M["zinc"], "Z")


def build_speakers():
    set_part("part.comfort.speakers", "comfort")
    for idx, cx in enumerate((-0.128, 0.128)):
        cyl(f"alto-falante-{idx}-cesto", (cx, 0, -0.018), 0.070, 0.030, M["steel_dark"], "Z", 40, 0.004)
        cyl(f"alto-falante-{idx}-ima", (cx, 0, -0.052), 0.034, 0.032, M["steel_dark"], "Z", 32, 0.004)
        torus(f"alto-falante-{idx}-aro", (cx, 0, 0.004), 0.071, 0.009, M["plastic_gray"], "Z", 48, 8)
        cyl(f"alto-falante-{idx}-cone", (cx, 0, -0.006), 0.030, 0.025, M["speaker_cone"], "Z", 40, 0.002, radius2=0.062)
        torus(f"alto-falante-{idx}-borda", (cx, 0, 0.007), 0.060, 0.007, M["speaker_surround"], "Z", 48, 8)
        sphere(f"alto-falante-{idx}-capa", (cx, 0, -0.001), 0.022, M["plastic"], (1, 1, 0.45))
        for k in range(4):
            a = math.pi / 4 + k * math.pi / 2
            box(
                f"alto-falante-{idx}-aba-{k}",
                (cx + math.cos(a) * 0.078, math.sin(a) * 0.078, -0.002),
                (0.030, 0.022, 0.006),
                M["steel_dark"],
                0.002,
                (0, 0, a),
            )
            bolt(
                f"alto-falante-{idx}-parafuso-{k}",
                (cx + math.cos(a) * 0.087, math.sin(a) * 0.087, -0.001),
                0.004,
                0.010,
                M["zinc"],
                "Z",
            )
        box(f"alto-falante-{idx}-terminal-a", (cx - 0.012, -0.075, -0.022), (0.010, 0.012, 0.005), M["copper"], 0.001)
        box(f"alto-falante-{idx}-terminal-b", (cx + 0.012, -0.075, -0.022), (0.010, 0.012, 0.005), M["copper"], 0.001)
        tube(f"alto-falante-{idx}-cabo-vermelho", [(cx - 0.012, -0.08, -0.022), (cx - 0.03, -0.095, -0.035), (cx - 0.045, -0.10, -0.02)], 0.0035, M["cable_red"])
        tube(f"alto-falante-{idx}-cabo-preto", [(cx + 0.012, -0.08, -0.022), (cx + 0.025, -0.095, -0.035), (cx + 0.04, -0.105, -0.02)], 0.0035, M["cable_black"])


def build_exterior_mirrors():
    set_part("part.comfort.exterior-mirrors", "comfort")
    for side, cx in ((-1, -0.18), (1, 0.18)):
        tag = "esq" if side < 0 else "dir"
        box(f"retrovisor-{tag}-carcaca", (cx, 0, 0), (0.128, 0.085, 0.050), M["plastic_satin"], 0.022)
        box(f"retrovisor-{tag}-aro", (cx, 0, 0.024), (0.112, 0.070, 0.006), M["plastic"], 0.009)
        box(f"retrovisor-{tag}-vidro", (cx, 0, 0.028), (0.102, 0.061, 0.004), M["mirror_glass"], 0.007)
        box(f"retrovisor-{tag}-borracha", (cx - side * 0.10, -0.073, -0.002), (0.056, 0.032, 0.006), M["rubber"], 0.004)
        rod(
            f"retrovisor-{tag}-braco",
            (cx - side * 0.052, -0.038, -0.005),
            (cx - side * 0.095, -0.068, -0.010),
            0.012,
            M["plastic_satin"],
            12,
        )
        box(f"retrovisor-{tag}-base", (cx - side * 0.10, -0.073, -0.012), (0.050, 0.028, 0.016), M["plastic_satin"], 0.006)
        bolt(f"retrovisor-{tag}-parafuso", (cx - side * 0.10, -0.062, 0.0), 0.004, 0.008, M["zinc"], "Z")
        rod(
            f"retrovisor-{tag}-alavanca",
            (cx + side * 0.016, -0.048, -0.008),
            (cx + side * 0.030, -0.075, -0.018),
            0.005,
            M["plastic_gray"],
            8,
        )
        sphere(f"retrovisor-{tag}-pomo", (cx + side * 0.030, -0.075, -0.018), 0.007, M["plastic"])


def build_door_locks():
    set_part("part.comfort.door-locks", "comfort")
    box("fechadura-placa", (-0.018, 0, -0.012), (0.130, 0.130, 0.012), M["steel_dark"], 0.006)
    box("fechadura-corpo", (0, 0, 0.004), (0.085, 0.090, 0.030), M["steel"], 0.008)
    cyl("fechadura-garfo-pivo", (-0.038, -0.010, 0.022), 0.022, 0.018, M["steel"], "Z", 24, 0.003)
    box("fechadura-garfo-a", (-0.060, -0.024, 0.026), (0.048, 0.014, 0.010), M["steel"], 0.003, (0, 0, -0.5))
    box("fechadura-garfo-b", (-0.060, 0.004, 0.026), (0.048, 0.014, 0.010), M["steel"], 0.003, (0, 0, 0.5))
    rod("fechadura-aro", (-0.080, -0.032, 0.032), (-0.080, 0.012, 0.032), 0.006, M["zinc"], 12, 0.001)
    box("fechadura-atuador", (0.032, 0.048, 0.014), (0.052, 0.044, 0.026), M["plastic_satin"], 0.008)
    cyl("fechadura-atuador-motor", (0.012, 0.048, 0.014), 0.020, 0.030, M["plastic"], "X", 24, 0.003)
    box("fechadura-conector", (0.032, 0.074, 0.018), (0.030, 0.014, 0.020), M["plastic"], 0.003)
    for i, dx in enumerate((-0.006, 0.006)):
        box(f"fechadura-pino-{i}", (0.032 + dx, 0.082, 0.018), (0.005, 0.006, 0.004), M["copper"], 0.0005)
    rod("fechadura-alavanca-externa", (0.008, -0.044, 0.030), (0.074, -0.070, 0.020), 0.005, M["steel"], 10)
    rod("fechadura-haste-trava", (0.032, 0.060, 0.020), (0.032, 0.094, 0.016), 0.004, M["steel"], 10)
    sphere("fechadura-pomo-trava", (0.032, 0.101, 0.016), 0.010, M["plastic_gray"])
    box("fechadura-trava-crianca", (0.064, 0.034, 0.022), (0.030, 0.012, 0.012), M["zinc"], 0.003)
    torus("fechadura-mola", (0.006, 0.022, 0.024), 0.018, 0.0035, M["spring"], "Z", 24, 6)
    for i, (dx, dy) in enumerate(((-0.060, -0.045), (-0.060, 0.045), (0.050, -0.045))):
        bolt(f"fechadura-parafuso-{i}", (dx, dy, 0.004), 0.0045, 0.010, M["zinc"], "Z")
    tube("fechadura-chicote-vermelho", [(0.032, 0.082, 0.018), (0.045, 0.105, 0.030), (0.062, 0.115, 0.050)], 0.0035, M["cable_red"])
    tube("fechadura-chicote-preto", [(0.042, 0.082, 0.018), (0.060, 0.102, 0.026), (0.08, 0.108, 0.045)], 0.0035, M["cable_black"])


def build_window_regulators():
    set_part("part.comfort.window-regulators", "comfort")
    box("regulador-vidro", (0.065, 0.040, 0.0), (0.250, 0.340, 0.006), M["glass_tint"], 0.008)
    box("regulador-vidro-canal", (0.065, -0.135, 0.006), (0.260, 0.016, 0.014), M["steel_dark"], 0.003)
    box("regulador-trilho", (-0.080, 0.0, -0.002), (0.026, 0.400, 0.018), M["steel"], 0.004)
    box("regulador-trilho-canal", (-0.066, 0.0, 0.006), (0.012, 0.380, 0.012), M["steel_dark"], 0.002)
    rod("regulador-braco-a", (-0.080, -0.130, 0.012), (0.020, 0.120, 0.018), 0.010, M["steel"], 12)
    rod("regulador-braco-b", (-0.080, 0.020, 0.016), (0.100, 0.140, 0.020), 0.007, M["steel_dark"], 12)
    cyl("regulador-carcaca", (-0.080, -0.130, 0.018), 0.045, 0.028, M["alu"], "Z", 32, 0.004)
    torus("regulador-carcaca-aro", (-0.080, -0.130, 0.032), 0.040, 0.004, M["steel_dark"], "Z", 28, 6)
    for i in range(10):
        a = math.pi + i * math.pi / 10
        box(
            f"regulador-dente-{i}",
            (-0.080 + math.cos(a) * 0.052, -0.130 + math.sin(a) * 0.052, 0.020),
            (0.010, 0.010, 0.018),
            M["steel"],
            0.0015,
            (0, 0, a),
        )
    bolts_ring("regulador-carcaca-parafuso", (-0.080, -0.130, 0.032), "Z", 0.042, 3, 0.0035, 0.008, M["zinc"], 0.3)
    cyl("regulador-eixo-manivela", (-0.080, -0.130, 0.040), 0.012, 0.045, M["steel"], "Z", 20, 0.002)
    box("regulador-manivela", (-0.048, -0.116, 0.064), (0.070, 0.016, 0.014), M["steel_dark"], 0.004, (0, 0, 0.42))
    cyl("regulador-manopla", (-0.018, -0.102, 0.073), 0.016, 0.020, M["plastic_satin"], "Z", 24, 0.004)
    torus("regulador-mola", (-0.080, -0.130, 0.037), 0.024, 0.004, M["spring"], "Z", 24, 6)
    box("regulador-suporte-sup", (-0.080, 0.140, -0.006), (0.060, 0.025, 0.018), M["steel_dark"], 0.004)
    box("regulador-suporte-inf", (-0.080, -0.175, -0.006), (0.060, 0.025, 0.018), M["steel_dark"], 0.004)
    bolt("regulador-suporte-sup-parafuso", (-0.080, 0.140, 0.004), 0.0045, 0.010, M["zinc"], "Z")
    bolt("regulador-suporte-inf-parafuso", (-0.080, -0.175, 0.004), 0.0045, 0.010, M["zinc"], "Z")
    box("regulador-grampo-vidro", (0.020, -0.130, 0.012), (0.090, 0.028, 0.018), M["steel_dark"], 0.004)
    bolt("regulador-grampo-parafuso-a", (0.0, -0.130, 0.022), 0.0035, 0.008, M["zinc"], "Z")
    bolt("regulador-grampo-parafuso-b", (0.045, -0.130, 0.022), 0.0035, 0.008, M["zinc"], "Z")


def build_body_shell():
    set_part("part.body.shell", "body")
    profile = [
        (-1.88, 0.34), (-1.90, 0.50), (-1.84, 0.70), (-1.68, 0.82), (-1.38, 0.88), (-0.82, 0.90),
        (1.14, 0.90), (1.50, 0.88), (1.72, 0.82), (1.85, 0.68), (1.89, 0.50), (1.88, 0.34),
        (1.689, 0.31),
    ]
    for i in range(1, 16):
        a = 0.06 + (math.pi - 0.12) * i / 16
        profile.append((1.325 + math.cos(a) * 0.365, 0.288 + math.sin(a) * 0.365))
    profile.append((-0.779, 0.31))
    for i in range(1, 16):
        a = 0.06 + (math.pi - 0.12) * i / 16
        profile.append((-1.143 + math.cos(a) * 0.365, 0.288 + math.sin(a) * 0.365))
    prism_xy("carroceria-corpo-inferior", profile, 0.0, 1.56, M["paint_red"], 0.008)
    # teto e colunas
    box("carroceria-teto", (0.20, 1.385, 0.0), (1.78, 0.055, 1.28), M["paint_red"], 0.040)
    for side in (-1, 1):
        rod("carroceria-pilar-a", (-0.85, 0.90, side * 0.70), (-0.70, 1.36, side * 0.60), 0.033, M["paint_red"], 16)
        box(f"carroceria-pilar-b-{side}", (0.27, 1.13, side * 0.70), (0.075, 0.46, 0.055), M["paint_red"], 0.015)
        rod("carroceria-pilar-c", (1.10, 1.36, side * 0.60), (1.48, 0.88, side * 0.72), 0.040, M["paint_red"], 16)
        glass_front = [(-0.72, 0.94), (0.19, 0.94), (0.20, 1.31), (-0.61, 1.29)]
        glass_rear = [(0.33, 0.94), (1.20, 0.94), (1.05, 1.32), (0.34, 1.32)]
        prism_xy(f"carroceria-vidro-lat-{side}-diant", glass_front, side * 0.722, 0.016, M["glass_tint"], 0.004)
        prism_xy(f"carroceria-vidro-lat-{side}-tras", glass_rear, side * 0.722, 0.016, M["glass_tint"], 0.004)
        box(f"carroceria-friso-lateral-{side}", (-0.10, 0.62, side * 0.786), (2.90, 0.035, 0.020), M["plastic_satin"], 0.008)
        box(f"carroceria-limiar-{side}", (0.10, 0.35, side * 0.784), (2.35, 0.055, 0.022), M["plastic_satin"], 0.008)
        for x in (-0.68, 0.52):
            box(f"carroceria-fresta-porta-{side}-{x}", (x, 0.66, side * 0.791), (0.008, 0.46, 0.010), M["plastic"], 0.002)
        box(f"carroceria-macaneta-{side}", (0.35, 0.81, side * 0.795), (0.115, 0.024, 0.014), M["plastic_satin"], 0.006)
        box(f"carroceria-macaneta-base-{side}", (0.35, 0.81, side * 0.787), (0.135, 0.038, 0.010), M["plastic"], 0.004)
    # para-brisa e vidro traseiro
    box("carroceria-para-brisa", (-0.775, 1.13, 0.0), (0.485, 0.020, 1.24), M["glass_tint"], 0.010, (0, 0, 1.256))
    box("carroceria-vidro-traseiro", (1.30, 1.13, 0.0), (0.630, 0.020, 1.22), M["glass_tint"], 0.010, (0, 0, -0.855))
    # recortes de faróis/lanternas e grade
    for side in (-1, 1):
        box(f"carroceria-recorte-farol-{side}", (-1.896, 0.72, side * 0.50), (0.014, 0.105, 0.28), M["plastic"], 0.004)
        box(f"carroceria-recorte-lanterna-{side}", (1.896, 0.73, side * 0.52), (0.014, 0.145, 0.24), M["plastic"], 0.004)
    box("carroceria-grade", (-1.896, 0.57, 0.0), (0.014, 0.060, 0.44), M["plastic"], 0.004)
    for i in range(3):
        box(f"carroceria-grade-lamina-{i}", (-1.904, 0.55 + i * 0.020, 0.0), (0.010, 0.008, 0.42), M["plastic_gray"], 0.002)
    # tampa de combustível rente à lateral (z = 0,78)
    cyl("carroceria-tampa-combustivel", (1.50, 0.72, 0.776), 0.045, 0.010, M["paint_red"], "Z", 28, 0.003)
    torus("carroceria-tampa-combustivel-aro", (1.50, 0.72, 0.776), 0.045, 0.004, M["steel_dark"], "Z", 28, 6)


def build_bumpers():
    set_part("part.body.bumpers", "body")
    for label, yc, front in (("dianteiro", 0.22, True), ("traseiro", -0.18, False)):
        box(f"para-choque-{label}-centro", (0, yc, 0.020), (1.12, 0.170, 0.140), M["plastic_satin"], 0.045)
        for side in (-1, 1):
            box(
                f"para-choque-{label}-ponta-{side}",
                (side * 0.610, yc, -0.005),
                (0.300, 0.166, 0.135),
                M["plastic_satin"],
                0.045,
                (0, side * 0.48, 0),
            )
            box(f"para-choque-{label}-suporte-{side}", (side * 0.42, yc, -0.095), (0.090, 0.070, 0.030), M["steel_dark"], 0.006)
            bolt(f"para-choque-{label}-parafuso-{side}", (side * 0.42, yc, -0.078), 0.0055, 0.012, M["zinc"], "Z")
        box(f"para-choque-{label}-faixa", (0, yc, 0.093), (0.900, 0.030, 0.018), M["plastic_gray"], 0.006)
        if front:
            box(f"para-choque-{label}-grade", (0, yc - 0.020, 0.092), (0.560, 0.066, 0.014), M["plastic"], 0.004)
            for i in range(3):
                box(f"para-choque-{label}-grade-lamina-{i}", (0, yc - 0.040 + i * 0.020, 0.102), (0.540, 0.006, 0.008), M["plastic_gray"], 0.002)
            box(f"para-choque-{label}-reboque", (-0.33, yc - 0.025, 0.098), (0.085, 0.050, 0.012), M["plastic_satin"], 0.003)
        else:
            box(f"para-choque-{label}-placa", (0, yc - 0.018, 0.094), (0.420, 0.112, 0.014), M["plastic"], 0.006)
            box(f"para-choque-{label}-placa-luz", (0, yc + 0.022, 0.101), (0.300, 0.016, 0.010), M["lens_clear"], 0.003)
            for side in (-1, 1):
                box(f"para-choque-{label}-refletor-{side}", (side * 0.52, yc - 0.010, 0.092), (0.075, 0.034, 0.012), M["lens_red"], 0.004)


def build_doors_hatch():
    set_part("part.body.doors-hatch", "body")
    for side, cx in ((-1, -0.49), (1, 0.49)):
        tag = "esq" if side < 0 else "dir"
        box(f"porta-{tag}-painel", (cx, -0.180, 0.0), (0.860, 0.540, 0.055), M["paint_red"], 0.035)
        box(f"porta-{tag}-cinta", (cx, 0.090, 0.0), (0.860, 0.032, 0.048), M["paint_red"], 0.014)
        box(f"porta-{tag}-moldura-sup", (cx, 0.385, 0.0), (0.800, 0.050, 0.048), M["paint_red"], 0.016)
        box(f"porta-{tag}-moldura-a", (cx - side * 0.375, 0.245, 0.0), (0.055, 0.280, 0.048), M["paint_red"], 0.016)
        box(f"porta-{tag}-moldura-b", (cx + side * 0.355, 0.245, 0.0), (0.070, 0.280, 0.048), M["paint_red"], 0.016)
        box(f"porta-{tag}-vidro", (cx + 0.010, 0.242, 0.002), (0.690, 0.245, 0.012), M["glass_tint"], 0.012)
        box(f"porta-{tag}-faixa", (cx, -0.060, 0.034), (0.800, 0.032, 0.014), M["plastic_satin"], 0.005)
        box(f"porta-{tag}-macaneta-base", (cx + side * 0.00, 0.030, 0.035), (0.135, 0.038, 0.012), M["plastic"], 0.004)
        box(f"porta-{tag}-macaneta", (cx + side * 0.00, 0.030, 0.043), (0.115, 0.024, 0.010), M["plastic_satin"], 0.005)
        cyl(f"porta-{tag}-fechadura", (cx - side * 0.31, 0.040, 0.034), 0.012, 0.010, M["chrome"], "Z", 20, 0.002)
        for y in (-0.10, 0.28):
            box(f"porta-{tag}-dobradica-{y}", (cx - side * 0.425, y, -0.004), (0.032, 0.050, 0.024), M["steel_dark"], 0.004)
        box(f"porta-{tag}-borracha", (cx - side * 0.425, 0.000, 0.006), (0.020, 0.820, 0.026), M["rubber"], 0.006)
    # tampa traseira (hatch)
    box("tampa-traseira-painel", (0, 0.780, 0.0), (1.060, 0.600, 0.060), M["paint_red"], 0.035)
    box("tampa-traseira-vidro", (0, 0.840, 0.036), (0.850, 0.340, 0.020), M["glass_tint"], 0.018)
    box("tampa-traseira-spoiler", (0, 1.095, 0.020), (1.000, 0.045, 0.075), M["paint_red"], 0.018)
    box("tampa-traseira-moldura-inf", (0, 0.520, 0.034), (0.760, 0.040, 0.014), M["paint_red"], 0.006)
    box("tampa-traseira-placa", (0, 0.590, 0.055), (0.400, 0.110, 0.012), M["plastic"], 0.006)
    box("tampa-traseira-placa-luz", (0, 0.650, 0.062), (0.280, 0.016, 0.010), M["lens_clear"], 0.003)
    box("tampa-traseira-emblema", (0, 0.720, 0.034), (0.065, 0.065, 0.008), M["chrome"], 0.004)
    for side in (-1, 1):
        cyl(f"tampa-traseira-dobradica-{side}", (side * 0.36, 1.090, 0.020), 0.014, 0.080, M["steel_dark"], "X", 16, 0.002)
        rod(f"tampa-traseira-barra-{side}", (side * 0.46, 0.54, -0.015), (side * 0.42, 0.96, -0.010), 0.006, M["steel"], 12)
        box(f"tampa-traseira-macaneta-lado-{side}", (side * 0.49, 0.66, 0.035), (0.025, 0.055, 0.014), M["plastic_satin"], 0.003)


build_alternator()
build_starter()
build_headlights()
build_taillights()
build_license_light()
build_brake_switch()
build_cluster()
build_ignition_switch()
build_speedometer_cable()
build_heater_core()
build_blower_motor()
build_hvac_controls()
build_wiper_blades()
build_wiper_motor()
build_washer_pump()
build_seat_belts()
build_radio()
build_speakers()
build_exterior_mirrors()
build_door_locks()
build_window_regulators()
build_body_shell()
build_bumpers()
build_doors_hatch()

# ================================================================ EXPORTAÇÃO
TO_BLENDER = Matrix.Rotation(math.pi / 2, 4, "X")
exported = []
groups: dict[str, list[bpy.types.Object]] = {}

for part_id, objects in PARTS.items():
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    joined = bpy.context.object
    joined.name = part_id
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    joined.data.transform(TO_BLENDER)
    joined.location = (0, 0, 0)
    exported.append(joined)
    groups.setdefault(SYSTEM_OF_PART[part_id], []).append(joined)

# agrupa cada sistema em um Empty `system.<id>` (não é carregado pelo carro;
# serve para o manifesto e organização da prévia)
for system_id, children in groups.items():
    parent = bpy.data.objects.new(f"system.{system_id}", None)
    bpy.context.collection.objects.link(parent)
    exported.append(parent)
    for child in children:
        child.parent = parent

bpy.ops.object.select_all(action="DESELECT")
for obj in exported:
    obj.select_set(True)
bpy.context.view_layer.objects.active = exported[0]
bpy.ops.export_scene.gltf(
    filepath=str(OUT / "catalog-parts.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
)
print(f"[CATALOG-PARTS] exportado {OUT / 'catalog-parts.glb'}")
