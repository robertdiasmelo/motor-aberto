"""Motor Aberto — gera o motor VW AP-1600 em GLB com 25 nós `partId`.

Uso (Blender 4.3+):
  blender --background --factory-startup --python tools/blender/build_ap1600.py

O modelo é procedural, porém usa proporções reais do AP (bore 81 mm, spacing
91 mm, curso 77,4 mm), bevels, furos booleanos, molas, correia dentada e
materiais PBR. Cada peça é exportada com origem própria; `ap1600-manifest.json`
guarda as posições/explosões/rótulos usados pelo viewer.
"""

from __future__ import annotations

import json
import math
import os
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

U = 2.6  # escala de visualização (1 unidade real -> 2,6 no viewer)
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "apps" / "web" / "public" / "models" / "vehicles" / "gol-1995-cli-16"
OUT.mkdir(parents=True, exist_ok=True)
MANIFEST_OUT = ROOT / "apps" / "web" / "src" / "viewer" / "ap1600-manifest.json"

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

PARTS: list[dict] = []
CURRENT: list[bpy.types.Object] = []


def rgb(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    vals = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in vals) + (1.0,)


def material(name: str, color: str, metal=0.0, rough=0.5, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgb(color)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Coat Roughness"].default_value = 0.18
    m.diffuse_color = rgb(color)
    return m


M = {
    "iron": material("Ferro fundido — bloco/coletor", "#5f676f", 0.42, 0.62),
    "iron_dark": material("Ferro fundido escuro", "#424950", 0.38, 0.68),
    "alu": material("Alumínio fundido", "#8c96a0", 0.44, 0.52),
    "alu_light": material("Alumínio usinado", "#b0bac3", 0.48, 0.42),
    "steel": material("Aço usinado", "#a8b1ba", 0.6, 0.32),
    "steel_dark": material("Aço estampado", "#65717b", 0.5, 0.48),
    "zinc": material("Parafusos zincados", "#c7cfd6", 0.62, 0.3),
    "black": material("Plástico/baquelite preto", "#191b1f", 0.05, 0.55),
    "rubber": material("Borracha", "#17191c", 0.0, 0.86),
    "gasket": material("Junta de fibra", "#4c3b30", 0.04, 0.9),
    "copper": material("Cobre/latão", "#b37f49", 0.55, 0.36),
    "belt": material("Correia de borracha", "#181b1f", 0.02, 0.82),
    "yellow": material("Manopla amarela", "#e6a92c", 0.08, 0.46),
    "filter": material("Filtro branco", "#d7d9d4", 0.12, 0.46),
    "filter_band": material("Faixa do filtro", "#2e5d85", 0.22, 0.46),
    "ceramic": material("Cerâmica de vela", "#e1ddd2", 0.06, 0.36),
    "red": material("Cabo/vedação vermelha", "#b52820", 0.03, 0.42),
    "blue": material("Mangueira/vedação azul", "#2c6597", 0.1, 0.54),
    "orange": material("Conector laranja", "#b9652a", 0.1, 0.52),
    "spring": material("Molas de aço", "#afb8c0", 0.55, 0.3),
    "exhaust": material("Coletor de escape fundido", "#70675f", 0.38, 0.66),
    "plastic_gloss": material("Plástico preto semibrilho", "#24282d", 0.02, 0.52),
    "alu_dark": material("Alumínio fundido escuro", "#6f7880", 0.38, 0.58),
}


def finish(obj, mat=None, bevel=0.0, segments=None, smooth=True):
    if mat is not None:
        obj.data.materials.append(mat)
    if bevel > 0:
        if segments is None:
            # Micro-arestas (parafusos, frisos, rebites) usam 1 segmento;
            # arestas médias 2; peças-herói (bevel largo) 3 segmentos para o
            # realce de aresta sobreviver à simplificação do gltfpack.
            segments = 3 if bevel >= 0.0045 else 2 if bevel >= 0.0018 else 1
        mod = obj.modifiers.new("Arestas de fundição/usinagem", "BEVEL")
        mod.width = bevel * U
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
    CURRENT.append(obj)
    return obj


def box(name, center, size, mat, bevel=0.002, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(center) * U)
    obj = bpy.context.object
    obj.name = name
    obj.scale = Vector(size) * U
    if rot:
        obj.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, mat, bevel)


def cyl(name, center, radius, depth, mat, axis="Y", vertices=48, bevel=0.0008, radius2=None):
    direction = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[axis]
    rot = Vector((0, 0, 1)).rotation_difference(direction).to_euler()
    if radius2 is not None and radius2 != radius:
        bpy.ops.mesh.primitive_cone_add(
            vertices=vertices,
            radius1=radius * U,
            radius2=radius2 * U,
            depth=depth * U,
            location=Vector(center) * U,
            rotation=rot,
        )
    else:
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=vertices,
            radius=radius * U,
            depth=depth * U,
            location=Vector(center) * U,
            rotation=rot,
        )
    obj = bpy.context.object
    obj.name = name
    return finish(obj, mat, bevel)


def rod(name, a, b, radius, mat, vertices=24, bevel=0.0005):
    a, b = Vector(a), Vector(b)
    d = b - a
    obj = cyl(name, (a + b) / 2, radius, d.length, mat, "Y", vertices, bevel)
    obj.rotation_euler = Vector((0, 1, 0)).rotation_difference(d.normalized()).to_euler()
    return obj


def torus(name, center, major, minor, mat, axis="Y", segments=64, minor_segments=12):
    direction = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[axis]
    rot = Vector((0, 0, 1)).rotation_difference(direction).to_euler()
    bpy.ops.mesh.primitive_torus_add(
        major_segments=segments,
        minor_segments=minor_segments,
        location=Vector(center) * U,
        rotation=rot,
        major_radius=major * U,
        minor_radius=minor * U,
    )
    obj = bpy.context.object
    obj.name = name
    return finish(obj, mat, 0)


def sphere(name, center, radius, mat, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=radius * U, location=Vector(center) * U)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, mat, 0)


def lathe_y(name, profile, mat, center=(0, 0, 0), segments=64, cap=True, bevel=0.0, bevel_segments=None):
    verts = []
    faces = []
    for r, y in profile:
        for i in range(segments):
            a = i * 2 * math.pi / segments
            verts.append((r * math.cos(a) * U, y * U, r * math.sin(a) * U))
    rows = len(profile)
    for j in range(rows - 1):
        for i in range(segments):
            ni = (i + 1) % segments
            a, b = j * segments + i, j * segments + ni
            faces.append((a, b, b + segments, a + segments))
    if cap:
        faces.append(tuple(reversed(range(segments))))
        faces.append(tuple((rows - 1) * segments + i for i in range(segments)))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(center) * U
    return finish(obj, mat, bevel, bevel_segments)


def recalc_normals(obj):
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)


def mesh_object(name, verts, faces, mat, bevel=0.0, smooth=True):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(v[0] * U, v[1] * U, v[2] * U) for v in verts], [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    recalc_normals(obj)
    return finish(obj, mat, bevel, smooth=smooth)


def rounded_rect_points(x_half, z_half, corner, steps=4):
    corner = min(corner, x_half * 0.85, z_half * 0.85)
    pts = []
    for cx, cz, start in (
        (x_half - corner, z_half - corner, 0.0),
        (-(x_half - corner), z_half - corner, 90.0),
        (-(x_half - corner), -(z_half - corner), 180.0),
        (x_half - corner, -(z_half - corner), 270.0),
    ):
        for i in range(steps + 1):
            a = math.radians(start + 90.0 * i / steps)
            pts.append((cx + corner * math.cos(a), cz + corner * math.sin(a)))
    return pts


def rounded_prism_y(
    name,
    cx,
    cz,
    x_half,
    z_half,
    y0,
    y1,
    mat,
    corner=0.03,
    steps=4,
    bevel=0.0,
):
    pts = rounded_rect_points(x_half, z_half, corner, steps)
    n = len(pts)
    verts = [(cx + x, y0, cz + z) for x, z in pts] + [(cx + x, y1, cz + z) for x, z in pts]
    faces = [tuple(reversed(range(n))), tuple(range(n, n * 2))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    return mesh_object(name, verts, faces, mat, bevel)


def rounded_prism_x(
    name,
    cx,
    cy,
    cz,
    x_half,
    y_half,
    z_half,
    mat,
    corner=0.03,
    steps=4,
    bevel=0.0,
):
    pts = rounded_rect_points(y_half, z_half, corner, steps)
    n = len(pts)
    verts = [(cx - x_half, cy + y, cz + z) for y, z in pts] + [
        (cx + x_half, cy + y, cz + z) for y, z in pts
    ]
    faces = [tuple(range(n)), tuple(reversed(range(n, n * 2)))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    return mesh_object(name, verts, faces, mat, bevel)


def rounded_tray_section(z_top, z_bot, y_top, y_bot, corner=0.026, steps=3):
    r = min(corner, (y_top - y_bot) * 0.42, z_bot * 0.45, z_top * 0.45)
    pts = []
    for cz_sign, cy, start in (
        (1, y_top - r, 0.0),
        (-1, y_top - r, 90.0),
        (-1, y_bot + r, 180.0),
        (1, y_bot + r, 270.0),
    ):
        half = z_top if cy > (y_top + y_bot) / 2 else z_bot
        cx = cz_sign * (half - r)
        for i in range(steps + 1):
            a = math.radians(start + 90.0 * i / steps)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def loft_x(name, stations, mat, bevel=0.0):
    verts = []
    count = len(stations[0][1])
    for x, section in stations:
        for z, y in section:
            verts.append((x, y, z))
    faces = []
    for s in range(len(stations) - 1):
        base = s * count
        next_base = (s + 1) * count
        for i in range(count):
            j = (i + 1) % count
            faces.append((base + i, base + j, next_base + j, next_base + i))
    faces.append(tuple(reversed(range(count))))
    last = (len(stations) - 1) * count
    faces.append(tuple(range(last, last + count)))
    return mesh_object(name, verts, faces, mat, bevel)


def tube(name, points, radius, mat, closed=False, poly=False):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 8
    curve.bevel_depth = radius * U
    curve.bevel_resolution = 2
    if poly:
        spline = curve.splines.new("POLY")
        spline.points.add(len(points) - 1)
        for p, co in zip(spline.points, points):
            p.co = (*[v * U for v in co], 1)
    else:
        spline = curve.splines.new("BEZIER")
        spline.bezier_points.add(len(points) - 1)
        for p, co in zip(spline.bezier_points, points):
            p.co = Vector(co) * U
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


def helix(name, center, radius, pitch, turns, wire, mat, axis="Y", phase=0.0):
    steps = max(24, int(turns * 14))
    points = []
    for i in range(steps + 1):
        t = i / steps
        a = phase + t * turns * 2 * math.pi
        h = (t * turns * pitch) - turns * pitch / 2
        if axis == "Y":
            points.append((center[0] + radius * math.cos(a), center[1] + h, center[2] + radius * math.sin(a)))
        elif axis == "X":
            points.append((center[0] + h, center[1] + radius * math.cos(a), center[2] + radius * math.sin(a)))
        else:
            points.append((center[0] + radius * math.cos(a), center[1] + radius * math.sin(a), center[2] + h))
    return tube(name, points, wire, mat, poly=True)


def boolean(obj, cutter, operation="DIFFERENCE"):
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new("Usinagem booleana", "BOOLEAN")
    mod.operation = operation
    mod.solver = "EXACT"
    mod.object = cutter
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter, do_unlink=True)
    if cutter in CURRENT:
        CURRENT.remove(cutter)
    return obj


def bolt(name, center, radius=0.006, length=0.025, mat=None, axis="Y", head=True, thread=False):
    mat = mat or M["zinc"]
    direction = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[axis]
    c = Vector(center)
    cyl(name + "-shaft", c, radius * 0.62, length, mat, axis, 24, 0.0004)
    if thread:
        helix(name + "-thread", c, radius * 0.63, radius * 0.42, max(2, int(length / (radius * 0.42))), radius * 0.10, mat, axis)
    if head:
        hc = c + direction * (length * 0.45)
        cyl(name + "-washer", hc, radius * 1.25, radius * 0.35, mat, axis, 32, 0.0003)
        cyl(name + "-hex", hc + direction * radius * 0.7, radius, radius * 1.05, mat, axis, 6, 0.0006)
    return None


def register(part_id: str, origin, explode, label=None):
    global CURRENT
    objects = CURRENT
    CURRENT = []
    if not objects:
        raise RuntimeError(f"Peça vazia: {part_id}")
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = part_id
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    obj.data.transform(Matrix.Translation(-Vector(origin) * U))
    obj.location = (0, 0, 0)
    PARTS.append({"id": part_id, "origin": origin, "explode": explode, "label": label})
    return obj


def bolt_circle(name, center, radius, count, bolt_radius=0.004, length=0.016, axis="Y", mat=None):
    for i in range(count):
        a = i * 2 * math.pi / count
        if axis == "Y":
            p = (center[0] + radius * math.cos(a), center[1], center[2] + radius * math.sin(a))
        elif axis == "X":
            p = (center[0], center[1] + radius * math.cos(a), center[2] + radius * math.sin(a))
        else:
            p = (center[0] + radius * math.cos(a), center[1] + radius * math.sin(a), center[2])
        bolt(f"{name}-{i}", p, bolt_radius, length, mat, axis, thread=False)


def stud_nut(name, center, radius=0.005, length=0.026, mat=None, axis="Z", nut_mat=None):
    mat = mat or M["zinc"]
    bolt(name + "-stud", center, radius, length, mat, axis, head=False)
    direction = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[axis]
    c = Vector(center) + direction * (length * 0.35)
    cyl(name + "-washer", c, radius * 1.35, radius * 0.32, nut_mat or mat, axis, 24, 0.0004)
    cyl(name + "-nut", c + direction * radius * 0.7, radius, radius * 1.05, nut_mat or mat, axis, 6, 0.0007)


def port_flange(name, x, y, z, side, stud_y=0.027):
    box(name + "-flange", (x, y, z), (0.058, 0.058, 0.006), M["alu_light"], 0.002)
    cyl(name + "-gasket", (x, y, z + side * 0.004), 0.025, 0.003, M["gasket"], "Z", 32, 0.0006)
    cyl(name + "-port", (x, y, z + side * 0.006), 0.019, 0.002, M["iron_dark"], "Z", 32, 0)
    for dy in (-stud_y, stud_y):
        stud_nut(name + "-stud", (x, y + dy, z + side * 0.010), 0.0048, 0.024, axis="Z")


def text3d(name, body, size, center, mat, rot=(-math.pi / 2, 0.0, 0.0), extrude=0.0025, bevel=0.0008):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.size = size * U
    curve.extrude = extrude * U
    curve.bevel_depth = bevel * U
    curve.bevel_resolution = 1
    curve.resolution_u = 4
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(center) * U
    obj.rotation_euler = rot
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.object
    obj.select_set(False)
    return finish(obj, mat, 0)


def direction_vector(direction):
    if isinstance(direction, str):
        return {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[direction]
    return Vector(direction)


def torus_dir(name, center, major, minor, mat, direction=(0, 1, 0), segments=48, minor_segments=8):
    rot = Vector((0, 0, 1)).rotation_difference(direction_vector(direction).normalized()).to_euler()
    bpy.ops.mesh.primitive_torus_add(
        major_segments=segments,
        minor_segments=minor_segments,
        location=Vector(center) * U,
        rotation=rot,
        major_radius=major * U,
        minor_radius=minor * U,
    )
    obj = bpy.context.object
    obj.name = name
    return finish(obj, mat, 0)


def clamp_band(name, center, direction, radius, width=0.0065, mat=None):
    mat = mat or M["steel"]
    d = direction_vector(direction).normalized()
    band = cyl(name + "-banda", center, radius * 1.14, width, mat, "Z", 32, 0.0007)
    band.rotation_euler = Vector((0, 0, 1)).rotation_difference(d).to_euler()
    up = Vector((0, 1, 0)) if abs(d.y) < 0.85 else Vector((1, 0, 0))
    side = d.cross(up).normalized()
    pos = Vector(center) + side * (radius * 1.24)
    bolt = cyl(name + "-parafuso", pos, radius * 0.30, width * 1.25, mat, "Z", 12, 0.0004)
    bolt.rotation_euler = Vector((0, 0, 1)).rotation_difference(side).to_euler()
    return band


def hose(name, points, radius, mat=None, clamp_start=True, clamp_end=True, width=None):
    mat = mat or M["rubber"]
    tube(name, points, radius, mat)
    pts = [Vector(p) for p in points]
    if len(pts) < 2:
        return
    band_width = width or max(0.004, radius * 0.6)
    if clamp_start:
        direction = pts[1] - pts[0]
        if direction.length > 1e-6:
            pos = pts[0] + direction.normalized() * max(radius * 0.8, 0.008)
            clamp_band(f"{name}-abracadeira-inicio", pos, direction, radius, band_width)
    if clamp_end:
        direction = pts[-1] - pts[-2]
        if direction.length > 1e-6:
            pos = pts[-1] - direction.normalized() * max(radius * 0.8, 0.008)
            clamp_band(f"{name}-abracadeira-fim", pos, direction, radius, band_width)


def convex_hull_2d(points):
    unique = sorted(set((round(x, 6), round(y, 6)) for x, y in points))
    if len(unique) <= 2:
        return [Vector(p) for p in unique]

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower = []
    for p in unique:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    upper = []
    for p in reversed(unique):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    hull = lower[:-1] + upper[:-1]
    return [Vector((x, y)) for x, y in hull]


def accessory_belt_path(circles, samples=48):
    points = []
    for cy, cz, radius in circles:
        for i in range(samples):
            a = i * 2 * math.pi / samples
            points.append((cy + radius * math.cos(a), cz + radius * math.sin(a)))
    return convex_hull_2d(points)


BORE_X = [-0.1365, -0.0455, 0.0455, 0.1365]
HEAD_BOLTS = [(x, z) for x in [-0.18, -0.09, 0.0, 0.09, 0.18] for z in [-0.105, 0.105]]


def build_block():
    block = rounded_prism_y(
        "bloco-fundido",
        0,
        0,
        0.275,
        0.150,
        0.0,
        0.235,
        M["iron"],
        corner=0.022,
        steps=5,
        bevel=0.0045,
    )
    for x in BORE_X:
        cutter = cyl("corte-cilindro", (x, 0.17, 0), 0.0405, 0.20, None, "Y", 64, 0)
        boolean(block, cutter)
    cutter = box("corte-carter", (0, -0.015, 0), (0.48, 0.16, 0.23), None, 0)
    boolean(block, cutter)
    rounded_prism_y(
        "deck-superior",
        0,
        0,
        0.281,
        0.155,
        0.226,
        0.236,
        M["steel_dark"],
        corner=0.022,
        steps=5,
        bevel=0.0045,
    )
    rounded_prism_y(
        "bloco-flange-base",
        0,
        0,
        0.281,
        0.155,
        -0.004,
        0.006,
        M["iron"],
        corner=0.022,
        steps=5,
        bevel=0.0045,
    )
    for side in (-1, 1):
        box(
            "bloco-saia-fundida",
            (0, 0.044, side * 0.151),
            (0.485, 0.068, 0.010),
            M["iron"],
            0.005,
        )
        for x in (-0.245, -0.12, 0.0, 0.12, 0.245):
            box(
                "bloco-nervura-saia",
                (x, 0.044, side * 0.155),
                (0.012, 0.060, 0.006),
                M["iron_dark"],
                0.002,
            )
        for x in (-0.225, -0.075, 0.085, 0.225):
            cyl(
                "bloco-saia-parafuso",
                (x, 0.074, side * 0.157),
                0.006,
                0.006,
                M["zinc"],
                "Z",
                12,
                0.0005,
            )
    for x in BORE_X:
        torus("anel-deck", (x, 0.2365, 0), 0.0435, 0.0012, M["steel"], "Y")
        for z in [-0.078, 0.078]:
            for dx in [-0.045, 0.045]:
                cyl("furo-cabecote", (x + dx, 0.236, z), 0.0042, 0.002, M["black"], "Y", 16, 0)
    for side in [-1, 1]:
        z = side * 0.153
        for x in [-0.22, -0.11, 0.0, 0.11, 0.22]:
            box("nervura-lateral", (x, 0.13, z), (0.014, 0.17, 0.012), M["iron"], 0.002)
        box("nervura-longitudinal", (0, 0.085, z), (0.49, 0.012, 0.012), M["iron"], 0.002)
        for x in [-0.17, 0.0, 0.17]:
            cyl("selo-bloco", (x, 0.125, z + side * 0.003), 0.024, 0.008, M["steel_dark"], "Z", 40, 0.001)
            torus("selo-rebaixo", (x, 0.125, z + side * 0.007), 0.024, 0.0012, M["iron_dark"], "Z")
        for x in [-0.2, 0.2]:
            box("suporte-motor", (x, 0.045, side * 0.165), (0.07, 0.07, 0.035), M["iron"], 0.005)
            cyl("furo-suporte", (x, 0.045, side * 0.183), 0.009, 0.006, M["black"], "Z", 24, 0)
    for x in [-0.18, -0.09, 0.0, 0.09, 0.18]:
        box("mancal", (x, -0.02, 0), (0.045, 0.05, 0.23), M["iron_dark"], 0.004)
        for z in [-0.09, 0.09]:
            bolt("mancal-parafuso", (x, -0.047, z), 0.008, 0.022, M["zinc"], "Y", thread=False)
    rounded_prism_x(
        "cobertura-distribuicao",
        -0.280,
        0.132,
        0.0,
        0.008,
        0.114,
        0.142,
        M["iron_dark"],
        corner=0.022,
        steps=4,
        bevel=0.0045,
    )
    rounded_prism_x(
        "cobertura-distribuicao-painel",
        -0.288,
        0.128,
        0.0,
        0.0035,
        0.078,
        0.098,
        M["iron_dark"],
        corner=0.018,
        steps=4,
        bevel=0.0025,
    )
    for z in (-0.078, -0.026, 0.026, 0.078):
        box(
            "cobertura-distribuicao-nervura",
            (-0.2905, 0.200, z),
            (0.004, 0.040, 0.009),
            M["iron_dark"],
            0.0015,
        )
    cyl("furo-comando-auxiliar", (-0.294, 0.10, 0.095), 0.018, 0.010, M["steel_dark"], "X", 32, 0.001)
    cyl("furo-virabrequim", (-0.294, 0.035, 0), 0.018, 0.010, M["steel_dark"], "X", 32, 0.001)
    box("flange-traseira", (0.277, 0.12, 0), (0.012, 0.22, 0.28), M["iron_dark"], 0.008)
    cyl("furo-volante", (0.284, 0.04, 0), 0.065, 0.004, M["iron_dark"], "X", 48, 0.001)
    cyl("boss-filtro", (0.17, 0.08, 0.158), 0.028, 0.028, M["iron"], "Z", 40, 0.003)
    cyl("rosca-filtro", (0.17, 0.08, 0.175), 0.009, 0.012, M["steel"], "Z", 24, 0.001)
    for side in (-1, 1):
        z = side * 0.158
        # vertical and diagonal casting ribs
        for x in [-0.245, -0.18, -0.115, -0.05, 0.015, 0.08, 0.145, 0.21]:
            box("nervura-vertical-bloco", (x, 0.12, side * 0.155), (0.012, 0.16, 0.008), M["iron"], 0.002)
        for x, ang in [(-0.20, 0.62), (-0.08, -0.62), (0.06, 0.62), (0.18, -0.62)]:
            box("nervura-diagonal-bloco", (x, 0.085, side * 0.155), (0.10, 0.009, 0.007), M["iron"], 0.002, (0, 0, ang))
        # oil gallery / coolant plugs
        for x, y in [(-0.23, 0.175), (-0.09, 0.175), (0.05, 0.175), (0.19, 0.175)]:
            cyl("tampao-galeria", (x, y, side * 0.159), 0.009, 0.008, M["copper"], "Z", 6, 0.001)
        # freeze plugs with raised lip
        for x in [-0.17, 0.0, 0.17]:
            torus("selo-lip", (x, 0.125, side * 0.160), 0.025, 0.0022, M["iron"], "Z", 32, 8)
            cyl("selo-centro", (x, 0.125, side * 0.159), 0.021, 0.006, M["steel_dark"], "Z", 32, 0.001)
        # engine mount reinforcement + bolts
        for x in [-0.2, 0.2]:
            for dx in (-0.022, 0.022):
                bolt("suporte-motor-parafuso", (x + dx, 0.085, side * 0.172), 0.005, 0.018, M["zinc"], "Z")
        # coolant drain / core boss lower side
        cyl("bujao-lateral-bloco", (0.23, 0.05, side * 0.159), 0.012, 0.010, M["copper"], "Z", 6, 0.001)
    # deck coolant passages, dowels and oil restrictor
    for x in [-0.091, 0.0, 0.091]:
        for z in [-0.085, 0.085]:
            cyl("passagem-agua-deck", (x, 0.2365, z), 0.007, 0.003, M["black"], "Y", 20, 0)
    for x, z in [(-0.25, -0.13), (0.25, -0.13), (-0.25, 0.13), (0.25, 0.13)]:
        cyl("pino-guia-cabecote", (x, 0.236, z), 0.0045, 0.008, M["steel"], "Y", 20, 0.0005)
    cyl("restritor-oleo", (0.15, 0.236, 0.0), 0.005, 0.004, M["copper"], "Y", 20, 0.0005)
    # starter pocket on exhaust side
    cyl("alojamento-motor-partida", (0.17, 0.03, -0.158), 0.043, 0.018, M["iron"], "Z", 44, 0.004)
    cyl("furo-motor-partida", (0.17, 0.03, -0.169), 0.028, 0.005, M["iron_dark"], "Z", 36, 0)
    torus("aba-motor-partida", (0.17, 0.03, -0.168), 0.040, 0.003, M["iron_dark"], "Z", 36, 8)
    for dy in (-0.04, 0.04):
        bolt("motor-partida-parafuso", (0.17, 0.03 + dy, -0.166), 0.0055, 0.018, M["zinc"], "Z")
    # fuel pump boss + oil pressure sender boss
    cyl("boss-bomba-combustivel", (-0.08, 0.11, 0.158), 0.030, 0.018, M["iron"], "Z", 36, 0.003)
    torus("boss-bomba-aba", (-0.08, 0.11, 0.168), 0.027, 0.003, M["iron_dark"], "Z", 32, 8)
    cyl("furo-bomba-combustivel", (-0.08, 0.11, 0.169), 0.016, 0.004, M["iron_dark"], "Z", 24, 0)
    for dy in (-0.024, 0.024):
        bolt("bomba-combustivel-parafuso", (-0.08, 0.11 + dy, 0.17), 0.0045, 0.016, M["zinc"], "Z")
    cyl("boss-pressao-oleo", (0.08, 0.19, 0.158), 0.018, 0.022, M["iron"], "Z", 32, 0.002)
    cyl("sensor-pressao-oleo", (0.08, 0.19, 0.175), 0.012, 0.018, M["copper"], "Z", 28, 0.002)
    box("conector-pressao", (0.08, 0.19, 0.188), (0.016, 0.012, 0.012), M["black"], 0.002)
    # front timing cover plate detail
    for y, z in [(0.04, 0.10), (0.04, -0.10), (0.16, 0.10), (0.16, -0.10), (0.10, 0.0)]:
        bolt("capa-distribuicao-parafuso", (-0.296, y, z), 0.0055, 0.016, M["zinc"], "X")
    torus("retentor-virabrequim", (-0.289, 0.04, 0.0), 0.030, 0.004, M["rubber"], "X", 40, 8)
    torus("retentor-comando", (-0.289, 0.10, 0.095), 0.024, 0.0035, M["rubber"], "X", 36, 8)
    # rear main flange bolts + oil pan rail bolts
    bolt_circle("flange-traseira-parafusos", (0.286, 0.04, 0.0), 0.078, 8, 0.005, 0.016, "X")
    torus("retentor-traseiro", (0.285, 0.04, 0.0), 0.058, 0.004, M["rubber"], "X", 48, 8)

    # Número de fundição em relevo no lado de admissão e marcas de fundido
    text3d("bloco-numero-fundicao", "027 103 011", 0.0105, (-0.03, 0.026, 0.1515), M["steel_dark"], (0, 0, 0))
    cyl("bloco-selo-fundicao", (0.165, 0.026, 0.1515), 0.010, 0.004, M["iron_dark"], "Z", 28, 0.0008)
    cyl("bloco-selo-fundicao-centro", (0.165, 0.026, 0.153), 0.006, 0.002, M["steel_dark"], "Z", 20, 0.0004)
    for i in range(4):
        a = i * math.pi / 2 + 0.4
        cyl("bloco-selo-fundicao-ponto", (0.165 + 0.007 * math.cos(a), 0.026 + 0.007 * math.sin(a), 0.1535), 0.0014, 0.001, M["black"], "Z", 10, 0)
    # Reforços locais de fundição em volta do filtro de óleo e do mancal
    for side in (-1, 1):
        box("bloco-reforco-filtro", (0.195, 0.105, side * 0.159), (0.075, 0.012, 0.010), M["iron"], 0.002, (0, 0, 0.55 * side))
        box("bloco-reforco-filtro-baixo", (0.145, 0.045, side * 0.159), (0.085, 0.010, 0.008), M["iron"], 0.002, (0, 0, -0.35 * side))
        for x in (-0.23, -0.12, 0.0, 0.12, 0.23):
            cyl("bloco-rebite-fundicao", (x, 0.205, side * 0.154), 0.0045, 0.004, M["iron_dark"], "Z", 14, 0.0006)
    # Chicote curto do sensor de pressão de óleo com clipe
    tube(
        "bloco-chicote-pressao",
        [(0.08, 0.19, 0.196), (0.125, 0.165, 0.185), (0.18, 0.11, 0.166), (0.225, 0.048, 0.162)],
        0.0032,
        M["black"],
    )
    box("bloco-clipe-chicote-1", (0.13, 0.16, 0.171), (0.02, 0.018, 0.010), M["steel_dark"], 0.002)
    box("bloco-clipe-chicote-2", (0.21, 0.07, 0.16), (0.016, 0.018, 0.009), M["steel_dark"], 0.002)

    # Alternador montado no bloco (acessório fixo: vive no nó do bloco)
    ALT_X, ALT_Y, ALT_Z = -0.352, 0.186, 0.226
    cyl("alternador-carcaca", (ALT_X, ALT_Y, ALT_Z), 0.058, 0.086, M["alu_dark"], "X", 64, 0.004)
    for i in range(18):
        a = i * 2 * math.pi / 18
        box(
            "alternador-nervura",
            (ALT_X, ALT_Y + 0.056 * math.cos(a), ALT_Z + 0.056 * math.sin(a)),
            (0.050, 0.007, 0.006),
            M["alu_dark"],
            0.0015,
            (a, 0, 0),
        )
    cyl("alternador-tampa-dianteira", (-0.399, ALT_Y, ALT_Z), 0.052, 0.013, M["alu"], "X", 64, 0.002)
    cyl("alternador-tampa-traseira", (-0.304, ALT_Y, ALT_Z), 0.052, 0.022, M["plastic_gloss"], "X", 56, 0.003)
    torus_dir("alternador-cinta-traseira", (-0.314, ALT_Y, ALT_Z), 0.056, 0.003, M["steel_dark"], "X")
    cyl("alternador-cubo-traseiro", (-0.294, ALT_Y, ALT_Z), 0.022, 0.012, M["black"], "X", 32, 0.002)
    box("alternador-conector", (-0.287, ALT_Y + 0.027, ALT_Z - 0.012), (0.022, 0.022, 0.030), M["black"], 0.003)
    box("alternador-conector-trava", (-0.279, ALT_Y + 0.027, ALT_Z - 0.012), (0.008, 0.014, 0.020), M["orange"], 0.0015)
    cyl("alternador-terminal-b", (-0.286, ALT_Y + 0.042, ALT_Z + 0.018), 0.006, 0.024, M["copper"], "Z", 18, 0.001)
    bolt("alternador-terminal-porca", (-0.286, ALT_Y + 0.050, ALT_Z + 0.018), 0.005, 0.010, M["zinc"], "Z")
    for i in range(4):
        a = i * math.pi / 2 + 0.6
        cyl(
            "alternador-parafuso-frontal",
            (-0.407, ALT_Y + 0.040 * math.cos(a), ALT_Z + 0.040 * math.sin(a)),
            0.0055,
            0.006,
            M["zinc"],
            "X",
            6,
            0.001,
        )
    # Ventoinha, eixo e polia do alternador
    for i in range(12):
        a = i * 2 * math.pi / 12
        box(
            "alternador-ventoinha",
            (-0.410, ALT_Y + 0.041 * math.cos(a), ALT_Z + 0.041 * math.sin(a)),
            (0.006, 0.014, 0.003),
            M["steel_dark"],
            0.0005,
            (a, 0, 0),
        )
    cyl("alternador-eixo", (-0.416, ALT_Y, ALT_Z), 0.011, 0.040, M["steel"], "X", 32, 0.001)
    cyl("alternador-polia", (-0.432, ALT_Y, ALT_Z), 0.032, 0.022, M["steel_dark"], "X", 48, 0.001)
    for dx in (-0.008, 0.0, 0.008):
        torus_dir("alternador-polia-canal", (-0.432 + dx, ALT_Y, ALT_Z), 0.032, 0.0022, M["black"], "X", 32, 6)
    cyl("alternador-polia-cubo", (-0.445, ALT_Y, ALT_Z), 0.014, 0.008, M["steel"], "X", 28, 0.001)
    bolt("alternador-polia-parafuso", (-0.451, ALT_Y, ALT_Z), 0.007, 0.016, M["zinc"], "X", thread=False)
    # Suporte do alternador no bloco com orelhas e parafuso de regulagem
    box("alternador-suporte-placa", (-0.228, 0.152, 0.157), (0.072, 0.070, 0.015), M["alu_dark"], 0.004)
    box("alternador-suporte-braco", (-0.296, 0.132, 0.185), (0.090, 0.022, 0.026), M["alu_dark"], 0.004, (0, 0, 0.12))
    box("alternador-suporte-nervura", (-0.265, 0.168, 0.160), (0.070, 0.014, 0.012), M["alu_dark"], 0.003, (0, 0, 0.65))
    box("alternador-suporte-orelha", (-0.300, 0.226, 0.198), (0.080, 0.016, 0.035), M["steel_dark"], 0.003)
    for x, y in [(-0.258, 0.18), (-0.202, 0.13), (-0.202, 0.177)]:
        bolt("alternador-suporte-parafuso", (x, y, 0.167), 0.006, 0.018, M["zinc"], "Z")
    bolt("alternador-regulagem-parafuso", (-0.255, 0.232, 0.218), 0.007, 0.030, M["zinc"], "Y")
    cyl("alternador-regulagem-porca", (-0.255, 0.224, 0.218), 0.010, 0.008, M["zinc"], "Y", 6, 0.001)
    # Cabo de saída B+ até o bloco (curto, com terminal)
    tube(
        "alternador-cabo-bmais",
        [(-0.286, ALT_Y + 0.050, ALT_Z + 0.018), (-0.27, 0.11, 0.20), (-0.22, 0.065, 0.17), (-0.18, 0.045, 0.158)],
        0.004,
        M["red"],
    )
    torus_dir("alternador-cabo-terminal", (-0.226, 0.066, 0.17), 0.008, 0.002, M["copper"], "X", 16, 5)

    # Motor de partida (starter) no lado do escape, fixado ao bloco
    ST_X, ST_Y, ST_Z = 0.145, 0.045, -0.205
    cyl("partida-carcaca", (ST_X, ST_Y, ST_Z), 0.038, 0.130, M["steel_dark"], "X", 56, 0.004)
    cyl("partida-tampa-traseira", (ST_X - 0.071, ST_Y, ST_Z), 0.041, 0.012, M["steel"], "X", 48, 0.002)
    for dx in (-0.034, 0.0, 0.034):
        torus_dir("partida-cinta", (ST_X + dx, ST_Y, ST_Z), 0.039, 0.0022, M["steel"], "X", 40, 6)
    cyl("partida-nariz", (ST_X + 0.090, ST_Y, ST_Z), 0.026, 0.055, M["alu_dark"], "X", 48, 0.003)
    cyl("partida-flange", (ST_X + 0.070, ST_Y, ST_Z), 0.047, 0.010, M["iron"], "X", 56, 0.002)
    for i in range(3):
        a = i * 2 * math.pi / 3 + 0.4
        bolt(
            "partida-flange-parafuso",
            (ST_X + 0.079, ST_Y + 0.036 * math.cos(a), ST_Z + 0.036 * math.sin(a)),
            0.0045,
            0.014,
            M["zinc"],
            "X",
            thread=False,
        )
    cyl("partida-eixo", (ST_X + 0.128, ST_Y, ST_Z), 0.014, 0.060, M["steel"], "X", 32, 0.001)
    cyl("partida-pinhao", (ST_X + 0.158, ST_Y, ST_Z), 0.019, 0.020, M["steel_dark"], "X", 32, 0.001)
    for i in range(16):
        a = i * 2 * math.pi / 16
        box(
            "partida-pinhao-dente",
            (ST_X + 0.158, ST_Y + 0.019 * math.cos(a), ST_Z + 0.019 * math.sin(a)),
            (0.018, 0.004, 0.004),
            M["steel"],
            0,
            (a, 0, 0),
        )
    # Solenoide, terminais e alavanca de acionamento
    cyl("partida-solenoide", (ST_X - 0.022, ST_Y + 0.052, ST_Z + 0.008), 0.019, 0.086, M["steel_dark"], "X", 40, 0.003)
    cyl("partida-solenoide-tampa", (ST_X + 0.027, ST_Y + 0.052, ST_Z + 0.008), 0.022, 0.012, M["plastic_gloss"], "X", 36, 0.002)
    cyl("partida-solenoide-tampa-traseira", (ST_X - 0.068, ST_Y + 0.052, ST_Z + 0.008), 0.021, 0.010, M["plastic_gloss"], "X", 36, 0.002)
    cyl("partida-terminal-bateria", (ST_X - 0.055, ST_Y + 0.068, ST_Z + 0.020), 0.006, 0.018, M["copper"], "Z", 18, 0.001)
    bolt("partida-terminal-porca", (ST_X - 0.055, ST_Y + 0.068, ST_Z + 0.030), 0.005, 0.010, M["zinc"], "Z")
    cyl("partida-terminal-ignicao", (ST_X - 0.038, ST_Y + 0.070, ST_Z - 0.004), 0.0045, 0.014, M["copper"], "Z", 16, 0.001)
    box("partida-alavanca", (ST_X + 0.055, ST_Y + 0.030, ST_Z + 0.006), (0.060, 0.010, 0.018), M["steel_dark"], 0.002, (0, 0, 0.25))
    cyl("partida-alavanca-pino", (ST_X + 0.022, ST_Y + 0.024, ST_Z + 0.014), 0.006, 0.026, M["steel"], "Z", 18, 0.001)
    # Suporte no bloco, parafusos e cabos
    box("partida-suporte-placa", (ST_X, 0.055, -0.160), (0.095, 0.070, 0.012), M["iron"], 0.004)
    box("partida-suporte-braco", (ST_X - 0.020, 0.043, -0.178), (0.070, 0.040, 0.032), M["iron"], 0.004)
    for x in (ST_X - 0.032, ST_X + 0.032):
        for y in (0.035, 0.075):
            bolt("partida-suporte-parafuso", (x, y, -0.168), 0.006, 0.020, M["zinc"], "Z")
    torus_dir("partida-corpo-abracadeira", (ST_X + 0.050, ST_Y, ST_Z), 0.0395, 0.0025, M["steel"], "X", 44, 6)
    hose(
        "partida-cabo-bateria",
        [
            (ST_X - 0.055, ST_Y + 0.068, ST_Z + 0.034),
            (ST_X - 0.085, ST_Y + 0.100, ST_Z + 0.045),
            (ST_X - 0.135, ST_Y + 0.135, ST_Z + 0.050),
            (ST_X - 0.205, ST_Y + 0.160, ST_Z + 0.040),
        ],
        0.005,
        M["red"],
        clamp_start=True,
        clamp_end=False,
    )
    torus_dir("partida-cabo-terminal", (ST_X - 0.055, ST_Y + 0.068, ST_Z + 0.036), 0.007, 0.002, M["copper"], "Z", 16, 5)
    tube(
        "partida-cabo-massa",
        [(ST_X + 0.015, ST_Y - 0.030, ST_Z + 0.028), (ST_X - 0.020, ST_Y - 0.050, ST_Z + 0.045), (ST_X - 0.070, ST_Y - 0.030, -0.166)],
        0.004,
        M["black"],
    )
    box("partida-cabo-massa-clipe", (ST_X - 0.064, ST_Y - 0.030, -0.164), (0.018, 0.020, 0.010), M["steel_dark"], 0.002)

    register("part.engine.block", (0, 0, 0), (0, 0, 0), (0, 0.66, 0))


def build_crankcase():
    stations = [
        (-0.276, 0.126, 0.108, -0.026),
        (-0.262, 0.146, 0.130, -0.050),
        (-0.225, 0.149, 0.133, -0.062),
        (-0.200, 0.149, 0.133, -0.072),
        (-0.176, 0.148, 0.132, -0.112),
        (-0.150, 0.147, 0.131, -0.145),
        (0.060, 0.147, 0.131, -0.145),
        (0.086, 0.147, 0.131, -0.126),
        (0.122, 0.148, 0.132, -0.074),
        (0.205, 0.149, 0.133, -0.062),
        (0.260, 0.146, 0.130, -0.052),
        (0.276, 0.126, 0.108, -0.026),
    ]
    loft_x(
        "carter-corpo-estampado",
        [(x, rounded_tray_section(zt, zb, 0.006, yb, 0.026, 3)) for x, zt, zb, yb in stations],
        M["steel_dark"],
    )
    rounded_prism_y(
        "carter-flange",
        0,
        0,
        0.281,
        0.154,
        -0.005,
        0.008,
        M["steel"],
        corner=0.042,
        steps=5,
        bevel=0.0045,
    )
    for x in [-0.235, -0.165, -0.09, -0.015, 0.06, 0.135, 0.21]:
        for z in (-0.145, 0.145):
            torus("carter-arruela-borracha", (x, 0.009, z), 0.0105, 0.002, M["rubber"], "Y", 20, 5)
            bolt("carter-parafuso", (x, 0.008, z), 0.0055, 0.014, M["zinc"], "Y", thread=False)
    for z in (-0.095, 0.0, 0.095):
        for x in (-0.267, 0.267):
            torus("carter-arruela-borracha", (x, 0.009, z), 0.0105, 0.002, M["rubber"], "Y", 20, 5)
            bolt("carter-parafuso", (x, 0.008, z), 0.0055, 0.014, M["zinc"], "Y", thread=False)
    for side in (-1, 1):
        box(
            "carter-nervura-lateral-superior",
            (0.0, -0.026, side * 0.146),
            (0.43, 0.009, 0.008),
            M["steel_dark"],
            0.004,
        )
        box(
            "carter-nervura-lateral-inferior",
            (0.02, -0.045, side * 0.139),
            (0.27, 0.008, 0.007),
            M["steel_dark"],
            0.0035,
        )
        for x in (-0.15, -0.04, 0.08, 0.19):
            box(
                "carter-reforco-vertical",
                (x, -0.032, side * 0.144),
                (0.011, 0.024, 0.007),
                M["steel"],
                0.003,
            )
    for z in (-0.082, -0.026, 0.030, 0.086):
        box("carter-nervura-fundo-long", (-0.045, -0.1475, z), (0.17, 0.004, 0.008), M["steel"], 0.002)
    for x in (-0.105, -0.045, 0.015):
        box("carter-nervura-fundo-transv", (x, -0.148, 0.0), (0.008, 0.004, 0.21), M["steel"], 0.002)
    cyl("carter-boss-dreno", (0.035, -0.148, 0.072), 0.020, 0.012, M["steel_dark"], "Y", 32, 0.002)
    cyl("carter-tampao-dreno", (0.035, -0.164, 0.072), 0.011, 0.006, M["zinc"], "Y", 6, 0.001)
    torus("carter-anel-dreno", (0.035, -0.156, 0.072), 0.011, 0.0018, M["copper"], "Y", 24, 6)
    box("carter-plaqueta", (-0.17, -0.05, 0.144), (0.085, 0.026, 0.003), M["steel"], 0.001, (0, 0, 0.06))
    for dx in (-0.032, 0.032):
        cyl("carter-plaqueta-rebite", (-0.17 + dx, -0.05, 0.146), 0.0035, 0.003, M["steel_dark"], "Z", 12, 0.0005)
    register("part.engine.crankcase", (0, -0.11, 0), (0, -1.0, 0), (0, -0.26, 0))


def build_crankcase_plug():
    px, pz = 0.035, 0.072
    cyl("bujao-rosca", (px, -0.158, pz), 0.0065, 0.018, M["steel_dark"], "Y", 24, 0.0005)
    helix("bujao-helice", (px, -0.158, pz), 0.0068, 0.0015, 8, 0.0007, M["steel"], "Y")
    torus("bujao-anel-cobre", (px, -0.166, pz), 0.0092, 0.0016, M["copper"], "Y")
    cyl("bujao-hex", (px, -0.173, pz), 0.0105, 0.011, M["zinc"], "Y", 6, 0.001)
    register("part.engine.crankcase-plug", (px, -0.164, pz), (0, -1.0, 0), (0, -0.12, 0))


def build_crankcase_gasket():
    outer = rounded_prism_y(
        "junta-carter",
        0,
        0,
        0.276,
        0.152,
        -0.001,
        0.004,
        M["gasket"],
        corner=0.024,
        steps=5,
    )
    inner = box("junta-carter-furo", (0, 0.001, 0), (0.48, 0.03, 0.23), None, 0)
    boolean(outer, inner)
    for x in [-0.235, -0.165, -0.09, -0.015, 0.06, 0.135, 0.21]:
        for z in [-0.145, 0.145]:
            boolean(outer, cyl("junta-furo", (x, 0.001, z), 0.0042, 0.02, None, "Y", 16, 0))
    for z in [-0.095, 0.0, 0.095]:
        for x in [-0.267, 0.267]:
            boolean(outer, cyl("junta-furo", (x, 0.001, z), 0.0042, 0.02, None, "Y", 16, 0))
    register("part.engine.crankcase-gasket", (0, 0.001, 0), (0, -1.0, 0), (0, -0.10, 0))


def build_head():
    head = rounded_prism_y(
        "cabecote-aluminio",
        0,
        0,
        0.275,
        0.150,
        0.235,
        0.349,
        M["alu"],
        corner=0.020,
        steps=5,
    )
    for x in BORE_X:
        for z, side in [(0.144, 1), (-0.144, -1)]:
            cyl("duto-admissao" if side > 0 else "duto-escape", (x, 0.282, z), 0.021, 0.024, M["alu"], "Z", 40, 0.002)
        cutter = sphere("camara-combustao", (x, 0.232, 0), 0.039, None, (1, 0.35, 1))
        boolean(head, cutter)
    for x in [-0.225, -0.1125, 0, 0.1125, 0.225]:
        box("torre-comando", (x, 0.35, 0), (0.04, 0.035, 0.17), M["alu"], 0.004)
        cyl("mancal-comando", (x, 0.371, 0), 0.015, 0.044, M["alu_light"], "X", 32, 0.001)
        for z in [-0.065, 0.065]:
            bolt("torre-parafuso", (x, 0.371, z), 0.0045, 0.012, M["zinc"], "Y", thread=False)
    for x, z in HEAD_BOLTS:
        cyl("furo-cabecote-parafuso", (x, 0.348, z), 0.006, 0.004, M["iron_dark"], "Y", 24, 0)
        torus("furo-rebaixo", (x, 0.35, z), 0.0065, 0.001, M["alu_light"], "Y")
    for x in BORE_X:
        for z in [-0.075, 0.075]:
            cyl("bolso-mola", (x, 0.336, z), 0.018, 0.008, M["iron_dark"], "Y", 32, 0)
    cyl("saida-agua", (-0.255, 0.29, 0.10), 0.022, 0.06, M["alu"], "Z", 40, 0.003)
    cyl("saida-agua-flange", (-0.255, 0.29, 0.133), 0.029, 0.008, M["alu_light"], "Z", 40, 0.001)
    bolt_circle("saida-agua-parafusos", (-0.255, 0.29, 0.139), 0.023, 3, 0.0035, 0.009, "Z")
    # flanges e prisioneiros de admissão/escape em cada cilindro
    for x in BORE_X:
        for side, z in ((1, 0.155), (-1, -0.155)):
            box("cabecote-flange-porta", (x, 0.282, z), (0.060, 0.060, 0.006), M["alu_light"], 0.0035)
            torus(
                "cabecote-junta-porta",
                (x, 0.282, z + side * 0.0045),
                0.024,
                0.0018,
                M["gasket"],
                "Z",
                32,
                6,
            )
            for dy in (-0.027, 0.027):
                stud_nut("cabecote-prisioneiro", (x, 0.282 + dy, z + side * 0.012), 0.0048, 0.024, axis="Z")
        # vela na lateral de admissão, fora da tampa de válvulas (como no AP)
        plug_z = 0.127
        cyl("vela-boss", (x, 0.347, plug_z), 0.0155, 0.012, M["alu"], "Y", 36, 0.002)
        torus("vela-boss-aro", (x, 0.352, plug_z), 0.0135, 0.0018, M["alu_light"], "Y", 28, 6)
        cyl("vela-furo", (x, 0.350, plug_z), 0.0105, 0.010, M["iron_dark"], "Y", 28, 0)
        cyl("vela-corpo", (x, 0.357, plug_z), 0.009, 0.014, M["steel"], "Y", 6, 0.001)
        cyl("vela-isolador", (x, 0.376, plug_z), 0.0065, 0.032, M["ceramic"], "Y", 24, 0.001)
        for k in range(3):
            torus("vela-isolador-anel", (x, 0.382 + k * 0.006, plug_z), 0.0068, 0.0012, M["ceramic"], "Y", 20, 6)
        cyl("vela-terminal", (x, 0.397, plug_z), 0.0035, 0.010, M["steel"], "Y", 18, 0.0005)
        cyl("vela-eletrodo", (x, 0.335, plug_z), 0.002, 0.010, M["steel_dark"], "Y", 12, 0.0003)
    # casting ribs along the head sides
    for side in (-1, 1):
        for y in (0.255, 0.32):
            box("cabecote-nervura-long", (0, y, side * 0.153), (0.48, 0.012, 0.008), M["alu"], 0.002)
        for x in [-0.20, -0.09, 0.02, 0.13, 0.22]:
            box("cabecote-nervura-vert", (x, 0.29, side * 0.153), (0.012, 0.095, 0.008), M["alu"], 0.002)
    # thermostat housing/coolant pipe with clamp and sender
    tube("cabecote-tubo-agua", [(-0.255, 0.29, 0.13), (-0.28, 0.34, 0.15), (-0.32, 0.36, 0.18)], 0.018, M["alu"])
    torus("cabecote-tubo-abracadeira", (-0.31, 0.355, 0.175), 0.021, 0.004, M["steel"], "Y", 24, 8)
    cyl("cabecote-sensor-temp", (-0.23, 0.30, -0.118), 0.012, 0.022, M["copper"], "Z", 28, 0.002)
    box("cabecote-sensor-conector", (-0.23, 0.30, -0.135), (0.015, 0.012, 0.014), M["black"], 0.002)
    for x in [-0.19, -0.06, 0.07, 0.20]:
        cyl("cabecote-tampao-fundicao", (x, 0.248, 0.154), 0.008, 0.006, M["copper"], "Z", 6, 0.001)
        cyl("cabecote-tampao-fundicao", (x, 0.248, -0.154), 0.008, 0.006, M["copper"], "Z", 6, 0.001)
    # Caixa de termostato fundida com tampa, abraçadeira e mangueira
    box("cabecote-caixa-termostato", (-0.252, 0.294, 0.150), (0.082, 0.086, 0.030), M["alu"], 0.006)
    cyl("cabecote-termostato-bocal", (-0.252, 0.325, 0.165), 0.022, 0.038, M["alu_light"], "Y", 36, 0.002)
    torus("cabecote-termostato-aba", (-0.252, 0.343, 0.165), 0.025, 0.0025, M["alu_light"], "Y", 32, 6)
    for dx, dy in [(-0.028, -0.026), (0.028, -0.026), (-0.028, 0.026), (0.028, 0.026)]:
        bolt("cabecote-termostato-parafuso", (-0.252 + dx, 0.294 + dy, 0.167), 0.0045, 0.012, M["zinc"], "Z")
    hose(
        "cabecote-mangueira-superior",
        [(-0.252, 0.345, 0.165), (-0.252, 0.365, 0.17), (-0.275, 0.385, 0.19), (-0.30, 0.39, 0.20)],
        0.015,
        M["rubber"],
    )
    # Prisioneiros, prisioneiros de balancim e bosses de fundição extras
    for x in BORE_X:
        for z in (-0.075, 0.075):
            box("cabecote-aba-mola", (x, 0.345, z), (0.036, 0.012, 0.020), M["alu"], 0.002)
            cyl("cabecote-prisioneiro", (x, 0.352, z), 0.004, 0.012, M["steel"], "Y", 14, 0.0005)
    for side in (-1, 1):
        for x in (-0.25, 0.25):
            cyl("cabecote-tampao-lateral", (x, 0.285, side * 0.152), 0.012, 0.006, M["copper"], "Z" if side > 0 else "Z", 6, 0.001)
        for x in (-0.16, -0.04, 0.08, 0.20):
            box("cabecote-nervura-curta", (x, 0.245, side * 0.154), (0.022, 0.022, 0.007), M["alu"], 0.0015)
    # Sensor de temperatura com chicote curto, conector e clipe
    tube(
        "cabecote-chicote-temperatura",
        [(-0.23, 0.30, -0.143), (-0.24, 0.315, -0.168), (-0.20, 0.34, -0.175), (-0.12, 0.36, -0.17)],
        0.0032,
        M["black"],
    )
    box("cabecote-clipe-chicote", (-0.17, 0.35, -0.174), (0.016, 0.016, 0.009), M["steel_dark"], 0.002)

    # Distribuidor Hall no lado de admissão, tampa com torres e cabos de vela organizados
    DX, DZ = 0.232, 0.166
    PLUG_Z = 0.127
    cyl("distribuidor-base", (DX, 0.338, DZ), 0.036, 0.014, M["steel_dark"], "Y", 40, 0.002)
    torus_dir("distribuidor-gaxeta", (DX, 0.343, DZ), 0.033, 0.0022, M["rubber"], "Y", 32, 6)
    box("distribuidor-suporte-cabecote", (DX - 0.010, 0.342, 0.158), (0.090, 0.070, 0.020), M["alu"], 0.006)
    box("distribuidor-orelha-fixacao", (DX + 0.036, 0.352, 0.176), (0.032, 0.020, 0.026), M["steel_dark"], 0.003)
    bolt("distribuidor-parafuso-fixacao", (DX + 0.046, 0.352, 0.190), 0.0055, 0.018, M["zinc"], "Z")
    cyl("distribuidor-corpo", (DX, 0.365, DZ), 0.030, 0.055, M["alu_dark"], "Y", 48, 0.004)
    for i in range(8):
        a = i * 2 * math.pi / 8
        box(
            "distribuidor-corpo-nervura",
            (DX + 0.029 * math.cos(a), 0.365, DZ + 0.029 * math.sin(a)),
            (0.006, 0.036, 0.005),
            M["alu_dark"],
            0.001,
            (0, -a, 0),
        )
    cyl("distribuidor-tampa", (DX, 0.405, DZ), 0.032, 0.032, M["plastic_gloss"], "Y", 48, 0.003)
    torus_dir("distribuidor-tampa-aro", (DX, 0.391, DZ), 0.032, 0.0032, M["black"], "Y", 40, 7)
    cyl("distribuidor-tampa-topo", (DX, 0.424, DZ), 0.022, 0.010, M["plastic_gloss"], "Y", 36, 0.002)
    for i in range(8):
        a = i * 2 * math.pi / 8 + 0.2
        box(
            "distribuidor-tampa-nervura",
            (DX + 0.030 * math.cos(a), 0.405, DZ + 0.030 * math.sin(a)),
            (0.005, 0.026, 0.005),
            M["plastic_gloss"],
            0.001,
            (0, -a, 0),
        )
    cyl("distribuidor-avance-corpo", (DX + 0.050, 0.368, DZ), 0.014, 0.044, M["steel_dark"], "X", 28, 0.002)
    cyl("distribuidor-avance-tampa", (DX + 0.075, 0.368, DZ), 0.016, 0.008, M["alu"], "X", 28, 0.0015)
    cyl("distribuidor-conector", (DX - 0.030, 0.374, DZ + 0.018), 0.007, 0.016, M["black"], "X", 20, 0.001)
    hose(
        "distribuidor-avance-mangueira",
        [(DX + 0.081, 0.368, DZ), (DX + 0.088, 0.382, DZ + 0.020), (DX + 0.060, 0.404, DZ + 0.040), (DX + 0.015, 0.422, DZ + 0.048)],
        0.0032,
        M["rubber"],
        clamp_start=True,
        clamp_end=False,
    )
    # torres da tampa e cabos de vela: capa vermelha, terminais de borracha e presilhas
    wire_towers = []
    for i in range(4):
        a = math.radians(198 + i * 48)
        tx = DX + 0.021 * math.cos(a)
        tz = DZ + 0.021 * math.sin(a)
        cyl(f"distribuidor-torre-{i}", (tx, 0.421, tz), 0.0058, 0.014, M["plastic_gloss"], "Y", 20, 0.0012)
        wire_towers.append((tx, 0.427, tz))
    cyl("distribuidor-torre-central", (DX, 0.426, DZ), 0.0065, 0.012, M["plastic_gloss"], "Y", 20, 0.0012)
    for i, x in enumerate(BORE_X):
        start = wire_towers[i]
        target = (x, 0.410, PLUG_Z)
        p1 = (DX - 0.035 - i * 0.012, 0.441 + i * 0.0015, 0.146 + i * 0.002)
        p2 = (x + 0.070, 0.434 + i * 0.002, 0.143 + i * 0.004)
        p3 = (x + 0.028, 0.423 + i * 0.001, 0.131 + i * 0.001)
        tube(
            f"cabo-vela-{i}",
            [start, p1, p2, p3, target],
            0.0043,
            M["red"],
        )
        boot_dir = (Vector(target) - Vector(p3)).normalized()
        boot_center = Vector(target) + Vector((0, -0.006, 0))
        cyl(f"cabo-vela-bota-{i}", (boot_center.x, boot_center.y, boot_center.z), 0.0082, 0.028, M["rubber"], "Y", 24, 0.002)
        cyl(f"cabo-vela-capa-{i}", (boot_center.x, boot_center.y + 0.014, boot_center.z), 0.0068, 0.012, M["red"], "Y", 24, 0.001)
        torus_dir(f"cabo-vela-anel-{i}", (x, 0.409, PLUG_Z), 0.0083, 0.0014, M["yellow"], "Y", 18, 5)
        cyl(f"cabo-vela-torre-{i}", (start[0], start[1] + 0.004, start[2]), 0.007, 0.010, M["rubber"], "Y", 20, 0.001)
    for cx, cz, rot in [(-0.112, 0.142, 0.16), (0.075, 0.142, -0.06)]:
        box("cabo-vela-presilha", (cx, 0.431, cz), (0.030, 0.011, 0.040), M["black"], 0.003, (0, 0, rot))
        for k in range(4):
            box("cabo-vela-presilha-dente", (cx, 0.437, cz - 0.015 + k * 0.010), (0.010, 0.008, 0.004), M["black"], 0.001)
    hose(
        "distribuidor-chicote",
        [(DX - 0.030, 0.374, DZ + 0.026), (DX - 0.068, 0.345, 0.202), (DX - 0.095, 0.288, 0.196), (DX - 0.060, 0.238, 0.172)],
        0.0036,
        M["black"],
        clamp_start=False,
        clamp_end=False,
    )
    box("distribuidor-chicote-clipe", (DX - 0.080, 0.318, 0.176), (0.022, 0.016, 0.010), M["steel_dark"], 0.002)
    # placa de fixação / olhal de içamento do cabeçote
    box("cabecote-olhal-icamento", (0.205, 0.352, -0.070), (0.060, 0.016, 0.030), M["steel_dark"], 0.004, (0, 0, 0.2))
    torus_dir("cabecote-olhal-furo", (0.214, 0.352, -0.070), 0.010, 0.003, M["steel_dark"], "Y", 20, 6)
    register("part.engine.cylinder-head", (0, 0.292, 0), (0, 0.8, 0), (0, 0.30, 0))


def build_head_gasket():
    gasket = box("junta-cabecote", (0, 0.236, 0), (0.553, 0.003, 0.302), M["steel_dark"], 0.001)
    for x in BORE_X:
        boolean(gasket, cyl("junta-cilindro", (x, 0.236, 0), 0.0415, 0.012, None, "Y", 48, 0))
        torus("junta-anel-fogo", (x, 0.238, 0), 0.043, 0.0011, M["copper"], "Y")
    for x, z in HEAD_BOLTS:
        boolean(gasket, cyl("junta-parafuso", (x, 0.236, z), 0.0048, 0.012, None, "Y", 16, 0))
    for x in [-0.23, 0.23]:
        for z in [-0.12, 0.12]:
            boolean(gasket, cyl("junta-agua", (x, 0.236, z), 0.006, 0.012, None, "Y", 20, 0))
    register("part.engine.head-gasket", (0, 0.236, 0), (0, 0.8, 0), (0, 0.11, 0))


def build_head_bolts():
    for i, (x, z) in enumerate(HEAD_BOLTS):
        bolt(f"cabecote-parafuso-{i}", (x, 0.323, z), 0.006, 0.05, M["zinc"], "Y")
    register("part.engine.head-bolts", (0, 0.323, 0), (0, 1.15, 0), (0, 0.36, 0))


def build_valve_cover():
    rounded_prism_y(
        "tampa-corpo-fundido",
        0,
        0,
        0.252,
        0.106,
        0.360,
        0.430,
        M["alu"],
        corner=0.036,
        steps=5,
        bevel=0.0045,
    )
    rounded_prism_y(
        "tampa-topo",
        0,
        0,
        0.236,
        0.092,
        0.427,
        0.437,
        M["alu"],
        corner=0.030,
        steps=5,
        bevel=0.0045,
    )
    rounded_prism_y(
        "tampa-flange",
        0,
        0,
        0.262,
        0.116,
        0.352,
        0.365,
        M["alu"],
        corner=0.038,
        steps=5,
        bevel=0.0045,
    )
    for x in [-0.20, -0.13, 0.13, 0.20]:
        box("tampa-nervura", (x, 0.438, 0), (0.012, 0.006, 0.158), M["alu"], 0.0025)
    for x in [-0.215, -0.108, 0.0, 0.108, 0.215]:
        for z in (-0.110, 0.110):
            torus("tampa-arruela-borracha", (x, 0.366, z), 0.0095, 0.0026, M["rubber"], "Y", 20, 6)
            bolt("tampa-parafuso", (x, 0.366, z), 0.0055, 0.014, M["zinc"], "Y", thread=False)
    for z in (-0.022, 0.022):
        for x in (-0.245, 0.245):
            torus("tampa-arruela-borracha", (x, 0.366, z), 0.0095, 0.0026, M["rubber"], "Y", 20, 6)
            bolt("tampa-parafuso", (x, 0.366, z), 0.0055, 0.014, M["zinc"], "Y", thread=False)
    rounded_prism_y(
        "tampa-plaqueta",
        0.010,
        0.0,
        0.080,
        0.027,
        0.436,
        0.442,
        M["alu_light"],
        corner=0.010,
        steps=4,
        bevel=0.0023,
    )
    text3d(
        "tampa-texto-ap1600",
        "AP 1600",
        0.017,
        (0.010, 0.443, 0.0),
        M["steel_dark"],
        extrude=0.0009,
        bevel=0.0004,
    )
    # tampa de óleo amarela com alça, corpo e vedação
    ox, oz = -0.145, 0.052
    cyl("bocal-oleo", (ox, 0.440, oz), 0.027, 0.016, M["alu"], "Y", 48, 0.0045)
    torus("bocal-oleo-vedacao", (ox, 0.438, oz), 0.0265, 0.0028, M["rubber"], "Y", 32, 8)
    cyl("tampa-oleo", (ox, 0.450, oz), 0.031, 0.012, M["yellow"], "Y", 48, 0.0045)
    for i in range(20):
        a = i * 2 * math.pi / 20
        box(
            "tampa-oleo-knurl",
            (ox + 0.031 * math.cos(a), 0.450, oz + 0.031 * math.sin(a)),
            (0.004, 0.010, 0.004),
            M["yellow"],
            0.0008,
            (0, -a, 0),
        )
    cyl("tampa-oleo-centro", (ox, 0.457, oz), 0.014, 0.004, M["black"], "Y", 32, 0.001)
    box("tampa-oleo-alca", (ox, 0.460, oz), (0.044, 0.007, 0.011), M["yellow"], 0.003)
    # válvula de respiro/PCV no lado traseiro com mangueira até a panela do filtro
    bx, bz = 0.168, 0.044
    torus("respiro-gaxeta", (bx, 0.439, bz), 0.0125, 0.0025, M["rubber"], "Y", 24, 6)
    cyl("respiro-corpo", (bx, 0.448, bz), 0.0115, 0.026, M["black"], "Y", 32, 0.002)
    cyl("respiro-tampa", (bx, 0.463, bz), 0.014, 0.007, M["plastic_gloss"], "Y", 28, 0.0015)
    hose(
        "mangueira-respiro",
        [(bx, 0.466, bz), (bx + 0.022, 0.492, bz + 0.045), (0.155, 0.514, 0.142), (0.105, 0.523, 0.188)],
        0.0075,
        M["rubber"],
        clamp_start=True,
        clamp_end=True,
    )
    # detalhes de fundição: nervuras laterais e números de cilindro discretos
    for side in (-1, 1):
        box("tampa-borda-long", (0, 0.408, side * 0.106), (0.41, 0.020, 0.005), M["alu"], 0.002)
    for i, x in enumerate(BORE_X):
        text3d(
            f"tampa-cil-{i+1}",
            str(i + 1),
            0.0075,
            (x * 0.62, 0.437, -0.052),
            M["steel_dark"],
            extrude=0.0005,
            bevel=0.00025,
        )
    register("part.engine.valve-cover", (0, 0.397, 0), (0, 1.4, 0), (0, 0.26, 0))


def build_valve_cover_gasket():
    pts = rounded_rect_points(0.253, 0.107, 0.036, 5)
    tube(
        "junta-tampa",
        [(x, 0.352, z) for x, z in pts],
        0.0038,
        M["rubber"],
        closed=True,
    )
    register("part.engine.valve-cover-gasket", (0, 0.353, 0), (0, 1.4, 0), (0, 0.11, 0))


def build_camshaft():
    cyl("comando-eixo", (0, 0.33, 0), 0.0125, 0.51, M["steel"], "X", 48, 0.0008)
    for x in [-0.225, -0.1125, 0, 0.1125, 0.225]:
        cyl("comando-mancal", (x, 0.33, 0), 0.015, 0.028, M["steel"], "X", 48, 0.0008)
    for x in BORE_X:
        for zsign in [-1, 1]:
            lobe = cyl("comando-lobo", (x, 0.33, zsign * 0.036), 0.018, 0.018, M["steel"], "X", 48, 0.001)
            lobe.scale = (1, 1.35, 0.72)
            lobe.rotation_euler.x = math.radians(25 * zsign + x * 40)
    cyl("comando-flange", (-0.263, 0.33, 0), 0.021, 0.012, M["steel_dark"], "X", 40, 0.001)
    bolt("comando-parafuso", (-0.275, 0.33, 0), 0.006, 0.018, M["zinc"], "X", thread=False)
    cyl("comando-engrenagem", (0.255, 0.33, 0), 0.021, 0.018, M["steel_dark"], "X", 32, 0.001)
    for i in range(16):
        a = i * 2 * math.pi / 16
        box("comando-dente", (0.255, 0.33 + 0.021 * math.cos(a), 0.021 * math.sin(a)), (0.018, 0.004, 0.004), M["steel"], 0)
    # furos de lubrificação nos mancais e pinos
    for x in [-0.225, -0.1125, 0.0, 0.1125, 0.225]:
        for zsign in (-1, 1):
            cyl("comando-furo-oleo", (x, 0.33 + zsign * 0.0135, 0), 0.0022, 0.003, M["black"], "Z", 12, 0)
    # excêntrico da bomba de combustível e engrenagem do distribuidor
    exc = cyl("comando-excentrico", (0.185, 0.33, 0), 0.020, 0.012, M["steel"], "X", 40, 0.001)
    exc.scale = (1, 1.25, 0.8)
    cyl("comando-engrenagem-distribuidor", (0.215, 0.33, 0), 0.017, 0.014, M["steel_dark"], "X", 32, 0.001)
    for i in range(12):
        a = i * 2 * math.pi / 12
        box("comando-dente-distribuidor", (0.215, 0.33 + 0.0175 * math.cos(a), 0.0175 * math.sin(a)), (0.014, 0.0035, 0.0035), M["steel"], 0)
    box("comando-placa-empuxo", (-0.205, 0.33, 0.0), (0.010, 0.052, 0.045), M["steel_dark"], 0.003)
    for dz in (-0.018, 0.018):
        bolt("comando-placa-parafuso", (-0.212, 0.33, dz), 0.005, 0.012, M["zinc"], "X")
    register("part.engine.camshaft", (0, 0.33, 0), (0, 1.65, 0), (0, 0.22, 0))


# Continua no bloco seguinte do arquivo: distribuição, internos e acessórios.


def build_valves():
    for x in BORE_X:
        for z in [-0.075, 0.075]:
            cyl("valvula-cabeca", (x, 0.236, z), 0.014, 0.003, M["steel"], "Y", 40, 0.0006, radius2=0.011)
            cyl("valvula-haste", (x, 0.272, z), 0.0038, 0.072, M["steel"], "Y", 24, 0.0003)
            cyl("valvula-guia", (x, 0.265, z), 0.007, 0.026, M["copper"], "Y", 24, 0.0005)
            helix("valvula-mola", (x, 0.305, z), 0.011, 0.0055, 5.5, 0.0018, M["spring"], "Y")
            cyl("valvula-assento", (x, 0.279, z), 0.014, 0.003, M["steel_dark"], "Y", 32, 0.0005)
            cyl("valvula-trava", (x, 0.331, z), 0.012, 0.006, M["steel"], "Y", 32, 0.0007, radius2=0.009)
            for dx in [-0.004, 0.004]:
                box("valvula-cunha", (x + dx, 0.334, z), (0.003, 0.004, 0.006), M["steel_dark"], 0.0003)
            # contra-mola interna, vedador de haste e arruela de assento
            helix("valvula-contra-mola", (x, 0.305, z), 0.0065, 0.0058, 5.2, 0.0011, M["spring"], "Y")
            torus("valvula-vedador-haste", (x, 0.283, z), 0.0075, 0.0022, M["rubber"], "Y", 24, 6)
            torus("valvula-assento-mola", (x, 0.278, z), 0.0135, 0.0018, M["steel"], "Y", 24, 6)
            for k in range(3):
                torus("valvula-mola-espira", (x, 0.305, z), 0.011, 0.0018, M["steel_dark"], "Y", 20, 5)
    register("part.engine.valves", (0, 0.272, 0), (0, 1.1, 0), (0, 0.25, 0))


def catmull_rom(points, samples=10, closed=True):
    pts = [Vector(p) for p in points]
    out = []
    n = len(pts)
    for i in range(n if closed else n - 1):
        p0 = pts[(i - 1) % n] if closed or i > 0 else pts[0]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if closed or i + 2 < n else pts[-1]
        for j in range(samples):
            t = j / samples
            t2, t3 = t * t, t * t * t
            p = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
            out.append(p)
    if not closed:
        out.append(pts[-1])
    return out


def belt_band(path, x, width, thickness, mat):
    verts, faces = [], []
    for p in path:
        for sx, sz in [(-1, -1), (-1, 1), (1, 1), (1, -1)]:
            verts.append(((x + sx * width / 2) * U, p.x * U, (p.y + sz * thickness / 2) * U))
    n = len(path)
    for i in range(n):
        a, b = i * 4, ((i + 1) % n) * 4
        for k in range(4):
            faces.append((a + k, a + (k + 1) % 4, b + (k + 1) % 4, b + k))
    mesh = bpy.data.meshes.new("correia-banda")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new("correia-banda", mesh)
    bpy.context.collection.objects.link(obj)
    finish(obj, mat, 0)
    return obj


def build_timing_belt():
    path = catmull_rom(
        [
            (-0.02, 0.0),
            (0.04, -0.06),
            (0.13, -0.13),
            (0.30, -0.078),
            (0.395, 0.0),
            (0.30, 0.078),
            (0.13, 0.13),
            (0.08, 0.12),
            (0.02, 0.055),
        ],
        12,
    )
    belt_band(path, -0.337, 0.020, 0.0045, M["belt"])
    for i in range(0, len(path), 2):
        p = path[i]
        prev, nxt = path[(i - 1) % len(path)], path[(i + 1) % len(path)]
        d = (nxt - prev).normalized()
        angle = math.atan2(d.y, d.x)
        box("correia-dente", (-0.337, p.x, p.y + 0.003), (0.020, 0.0035, 0.0022), M["rubber"], 0, (angle, 0, 0))
    for x, y, r, teeth in [(0.035, 0, 0.047, 22), (0.33, 0, 0.066, 44)]:
        cyl("polia-correia", (-0.323, x, y), r * 0.91, 0.018, M["steel_dark"], "X", 48, 0.001)
        for i in range(teeth):
            a = i * 2 * math.pi / teeth
            box("polia-dente", (-0.323, x + r * math.cos(a), y + r * math.sin(a)), (0.018, 0.005, 0.005), M["steel"], 0, (a, 0, 0))
        cyl("polia-cubo", (-0.334, x, y), r * 0.32, 0.008, M["steel"], "X", 32, 0.001)
        bolt("polia-parafuso", (-0.342, x, y), 0.008, 0.018, M["zinc"], "X", thread=False)
    cyl("polia-intermediaria", (-0.323, 0.10, 0.095), 0.034, 0.016, M["steel_dark"], "X", 40, 0.001)
    bolt("polia-intermediaria-parafuso", (-0.336, 0.10, 0.095), 0.006, 0.014, M["zinc"], "X", thread=False)
    # detalhes das polias: furações de alívio, rebites e marcas de sincronismo
    for x, y, r, count in [(0.035, 0, 0.047, 4), (0.33, 0, 0.066, 5)]:
        for i in range(count):
            a = i * 2 * math.pi / count
            rp = r * 0.52
            cyl("polia-alivio", (-0.342, x + rp * math.cos(a), y + rp * math.sin(a)), r * 0.11, 0.004, M["black"], "X", 20, 0)
        for i in range(3):
            a = i * 2 * math.pi / 3 + 0.5
            bolt("polia-cubo-parafuso", (-0.344, x + r * 0.28 * math.cos(a), y + r * 0.28 * math.sin(a)), 0.004, 0.014, M["zinc"], "X", thread=False)
        torus("polia-flange", (-0.334, x, y), r * 0.93, 0.003, M["steel"], "X", 40, 8)
    box("marca-sincronismo-cam", (-0.337, 0.395, 0.0), (0.006, 0.012, 0.006), M["copper"], 0.001)
    box("marca-sincronismo-crank", (-0.337, 0.035, 0.050), (0.006, 0.010, 0.006), M["copper"], 0.001)
    # cobertura/guia da correia
    box("guia-correia", (-0.345, 0.27, 0.135), (0.012, 0.16, 0.018), M["steel_dark"], 0.004, (0, 0, -0.35))
    # Correia de acessórios (Poly-V) no plano x=-0.432: virabrequim, bomba d'água e alternador
    accessory_path = accessory_belt_path(
        [(0.035, 0.0, 0.076), (0.130, 0.100, 0.053), (0.186, 0.226, 0.033)]
    )
    belt_band(accessory_path, -0.432, 0.020, 0.0045, M["belt"])
    for i in range(0, len(accessory_path), 2):
        p = accessory_path[i]
        prev = accessory_path[(i - 1) % len(accessory_path)]
        nxt = accessory_path[(i + 1) % len(accessory_path)]
        d = (nxt - prev).normalized()
        angle = math.atan2(d.y, d.x)
        box("correia-acessorios-costela", (-0.432, p.x, p.y), (0.019, 0.0028, 0.002), M["rubber"], 0, (angle, 0, 0))
    register("part.engine.timing-belt", (0, 0, 0), (-1.05, 0.15, 0), (-0.88, 0.95, 0))


def build_timing_tensioner():
    cyl("tensor-base", (-0.325, 0.13, -0.105), 0.020, 0.014, M["steel_dark"], "X", 40, 0.001)
    cyl("tensor-rolamento", (-0.338, 0.13, -0.105), 0.024, 0.018, M["steel"], "X", 48, 0.001)
    torus("tensor-anel", (-0.349, 0.13, -0.105), 0.021, 0.002, M["steel_dark"], "X")
    bolt("tensor-parafuso", (-0.352, 0.13, -0.105), 0.008, 0.022, M["zinc"], "X", thread=False)
    helix("tensor-mola", (-0.30, 0.10, -0.075), 0.008, 0.004, 5, 0.0014, M["spring"], "X")
    rod("tensor-haste", (-0.31, 0.12, -0.09), (-0.28, 0.07, -0.05), 0.003, M["steel"])
    register("part.engine.timing-tensioner", (-0.325, 0.13, -0.105), (-1.1, 0.2, 0.35), (0, 0.18, 0))


def build_crankshaft():
    for x in [-0.23, -0.115, 0, 0.115, 0.23]:
        cyl("virabrequim-mancal", (x, 0.035, 0), 0.024, 0.032, M["steel"], "X", 56, 0.001)
    for i, x in enumerate(BORE_X):
        y = 0.035 - 0.0387
        cyl("virabrequim-pino", (x, y, 0), 0.0215, 0.038, M["steel"], "X", 48, 0.001)
        for dx in [-0.028, 0.028]:
            web = box("virabrequim-contrapeso", (x + dx, 0.052, 0), (0.014, 0.065, 0.075), M["steel_dark"], 0.006)
            web.rotation_euler.x = math.radians(12 * (1 if i % 2 else -1))
        for dx in [-0.025, 0.025]:
            box("virabrequim-braco", (x + dx, 0.015, 0), (0.012, 0.055, 0.038), M["steel_dark"], 0.005)
    cyl("virabrequim-ponta", (-0.285, 0.035, 0), 0.014, 0.07, M["steel"], "X", 40, 0.0008)
    box("virabrequim-chaveta", (-0.298, 0.048, 0), (0.025, 0.005, 0.006), M["steel_dark"], 0.0005)
    cyl("virabrequim-flange", (0.285, 0.035, 0), 0.047, 0.016, M["steel"], "X", 56, 0.001)
    cyl("virabrequim-rolamento-piloto", (0.294, 0.035, 0), 0.010, 0.004, M["copper"], "X", 32, 0.0005)
    bolt_circle("virabrequim-flange-parafusos", (0.295, 0.035, 0), 0.033, 6, 0.004, 0.010, "X")
    for x in [-0.23, -0.115, 0.0, 0.115, 0.23]:
        cyl("virabrequim-furo-oleo-mancal", (x, 0.035 + 0.024, 0), 0.0032, 0.005, M["black"], "Y", 12, 0)
    for x in BORE_X:
        cyl("virabrequim-furo-oleo-pino", (x, 0.035 - 0.0387, 0.0215), 0.0032, 0.005, M["black"], "Z", 12, 0)
        for dx in (-0.028, 0.028):
            box("virabrequim-chanfro", (x + dx, 0.06, 0), (0.020, 0.012, 0.052), M["steel_dark"], 0.006, (0, 0, 0))
    torus("virabrequim-assento-retentor", (0.265, 0.035, 0), 0.026, 0.0025, M["steel_dark"], "X", 40, 8)
    # Nariz do virabrequim + polia/amortecedor do acessórios (plano x=-0.432)
    cyl("virabrequim-nariz", (-0.375, 0.035, 0), 0.016, 0.115, M["steel"], "X", 40, 0.001)
    cyl("virabrequim-polia-base", (-0.432, 0.035, 0), 0.075, 0.028, M["steel_dark"], "X", 72, 0.002)
    cyl("virabrequim-polia-cubo", (-0.443, 0.035, 0), 0.023, 0.022, M["steel"], "X", 40, 0.0015)
    for dx in (-0.010, 0.0, 0.010):
        torus_dir("virabrequim-polia-canal", (-0.432 + dx, 0.035, 0), 0.0745, 0.0022, M["black"], "X", 64, 6)
    for radius in (0.058, 0.047, 0.036):
        torus_dir("virabrequim-polia-face", (-0.4465, 0.035, 0), radius, 0.0012, M["steel"], "X", 56, 5)
    for i in range(5):
        a = i * 2 * math.pi / 5 + 0.3
        cyl(
            "virabrequim-polia-furo",
            (-0.4468, 0.035 + 0.063 * math.cos(a), 0.063 * math.sin(a)),
            0.0055,
            0.002,
            M["black"],
            "X",
            20,
            0,
        )
    cyl("virabrequim-polia-parafuso-central", (-0.456, 0.035, 0), 0.017, 0.012, M["zinc"], "X", 6, 0.001)
    torus_dir("virabrequim-polia-arruela", (-0.450, 0.035, 0), 0.020, 0.0022, M["steel"], "X", 32, 6)
    for i in range(4):
        a = i * math.pi / 2 + 0.4
        cyl(
            "virabrequim-polia-parafuso",
            (-0.448, 0.035 + 0.037 * math.cos(a), 0.037 * math.sin(a)),
            0.005,
            0.007,
            M["zinc"],
            "X",
            6,
            0.0008,
        )
    box("virabrequim-polia-marca", (-0.447, 0.035 + 0.052, 0.030), (0.003, 0.014, 0.004), M["filter"], 0.0005, (0, 0, 0.5))
    register("part.engine.crankshaft", (0, 0.035, 0), (0, -1.45, 0), (0, 0.25, 0))


def build_pistons():
    for x in BORE_X:
        profile = [
            (0.034, 0.112),
            (0.0405, 0.115),
            (0.0405, 0.155),
            (0.0395, 0.162),
            (0.0405, 0.166),
            (0.0405, 0.173),
            (0.038, 0.176),
            (0.0, 0.176),
        ]
        piston = lathe_y("pistao-corpo", profile, M["alu_light"], (x, 0, 0), 64)
        boolean(piston, cyl("pistao-furo-pino", (x, 0.14, 0), 0.009, 0.095, None, "Z", 32, 0))
        boolean(piston, sphere("pistao-cuba", (x, 0.181, 0), 0.019, None, (1, 0.25, 1)))
        for z in [-0.014, 0.014]:
            boolean(piston, box("pistao-valvula", (x, 0.176, z), (0.022, 0.012, 0.012), None, 0))
        for y in [0.158, 0.164, 0.170]:
            torus("pistao-anel", (x, y, 0), 0.0402, 0.0012, M["steel_dark"], "Y")
        cyl("pistao-pino", (x, 0.14, 0), 0.0085, 0.082, M["steel"], "Z", 40, 0.0006)
        for z in [-0.041, 0.041]:
            torus("pistao-trava", (x, 0.14, z), 0.0085, 0.0009, M["steel_dark"], "Z")
        for z in [-0.031, 0.031]:
            box("pistao-janela", (x, 0.126, z), (0.026, 0.018, 0.004), M["iron_dark"], 0.003)
        # frisos/encaixe dos anéis, cobertura antifricção do saia e marca STD
        for y in (0.158, 0.164, 0.170):
            torus("pistao-canal-anel", (x, y, 0), 0.0406, 0.0005, M["iron_dark"], "Y", 48, 6)
        for z in (-0.038, 0.038):
            box("pistao-pelicula-saia", (x, 0.132, z), (0.046, 0.024, 0.002), M["black"], 0.010)
        for k in range(4):
            z = -0.015 + k * 0.010
            cyl("pistao-furo-oleo", (x - 0.020, 0.160, z), 0.0018, 0.004, M["black"], "X", 10, 0)
        box("pistao-marca", (x + 0.021, 0.180, 0.0), (0.006, 0.001, 0.006), M["steel_dark"], 0.0005)
    register("part.engine.piston", (0, 0.14, 0), (0, 1.0, 0), (0, 0.24, 0))


def build_rods():
    for x in BORE_X:
        big_y, small_y = -0.0037, 0.14
        torus("biela-grande", (x, big_y, 0), 0.019, 0.0065, M["steel_dark"], "Z")
        torus("biela-bronzina", (x, big_y, 0), 0.015, 0.0018, M["copper"], "Z")
        torus("biela-pequena", (x, small_y, 0), 0.012, 0.0045, M["steel_dark"], "Z")
        torus("biela-bucha", (x, small_y, 0), 0.009, 0.0015, M["copper"], "Z")
        mid = (big_y + small_y) / 2
        box("biela-alma", (x, mid, 0), (0.009, small_y - big_y - 0.02, 0.014), M["steel"], 0.002)
        for z in [-0.011, 0.011]:
            box("biela-aba", (x, mid, z), (0.016, small_y - big_y - 0.025, 0.0035), M["steel"], 0.001)
        box("biela-tampa", (x, big_y - 0.018, 0), (0.045, 0.014, 0.032), M["steel_dark"], 0.002)
        for dx in [-0.019, 0.019]:
            bolt("biela-parafuso", (x + dx, big_y - 0.012, 0), 0.005, 0.024, M["zinc"], "Y", thread=False)
            cyl("biela-porca", (x + dx, big_y - 0.033, 0), 0.0065, 0.008, M["zinc"], "Y", 6, 0.001)
        for z in (-0.009, 0.009):
            box("biela-alma-rebaixo", (x, mid, z), (0.004, small_y - big_y - 0.045, 0.008), M["steel_dark"], 0.0015)
        cyl("biela-furo-oleo", (x + 0.008, small_y - 0.02, 0), 0.0025, 0.006, M["black"], "Z", 12, 0)
        box("biela-lingua", (x, big_y + 0.015, 0.017), (0.010, 0.018, 0.003), M["steel_dark"], 0.001)
        box("biela-numeracao", (x, mid + 0.03, 0.012), (0.007, 0.007, 0.001), M["copper"], 0.0003)
    register("part.engine.connecting-rod", (0, 0.07, 0), (0, -1.1, 0), (0, 0.28, 0))


def build_oil_pump():
    box("bomba-corpo", (0.14, 0.045, 0.155), (0.065, 0.045, 0.055), M["alu"], 0.005)
    cyl("bomba-tampa", (0.14, 0.045, 0.185), 0.028, 0.008, M["alu_light"], "Z", 40, 0.001)
    bolt_circle("bomba-parafusos", (0.14, 0.045, 0.191), 0.022, 4, 0.003, 0.009, "Z")
    cyl("bomba-eixo", (0.14, 0.068, 0.155), 0.006, 0.03, M["steel"], "Y", 24, 0.0005)
    tube("bomba-pescoco", [(0.14, 0.03, 0.16), (0.14, -0.015, 0.16), (0.10, -0.075, 0.12)], 0.009, M["steel_dark"])
    box("bomba-peneira", (0.10, -0.083, 0.12), (0.055, 0.012, 0.04), M["steel_dark"], 0.003)
    for i in range(9):
        box("bomba-peneira-malha", (0.10, -0.09, 0.101 + i * 0.0048), (0.048, 0.002, 0.0015), M["steel"], 0.0003)
    for k in range(7):
        box("bomba-peneira-malha-long", (0.077 + k * 0.0075, -0.091, 0.12), (0.0015, 0.002, 0.038), M["steel"], 0.0003)
    box("bomba-peneira-aro", (0.10, -0.091, 0.12), (0.056, 0.006, 0.042), M["steel_dark"], 0.004)
    cyl("bomba-engrenagem", (0.14, 0.068, 0.155), 0.016, 0.008, M["steel"], "Y", 28, 0.001)
    for i in range(10):
        a = i * 2 * math.pi / 10
        box("bomba-engrenagem-dente", (0.14 + 0.016 * math.cos(a), 0.068, 0.155 + 0.016 * math.sin(a)), (0.004, 0.007, 0.004), M["steel_dark"], 0)
    for x in (0.12, 0.16):
        for y in (0.026, 0.064):
            bolt("bomba-corpo-parafuso", (x, y, 0.183), 0.004, 0.010, M["zinc"], "Z")
    box("bomba-suporte", (0.11, 0.02, 0.17), (0.018, 0.04, 0.04), M["steel_dark"], 0.004)
    register("part.engine.oil-pump", (0.14, 0.045, 0.155), (0.5, -1.0, 0.35), (0, 0.24, 0))


def build_oil_filter():
    lathe_y(
        "filtro-lata",
        [(0.0, -0.045), (0.027, -0.045), (0.030, -0.040), (0.030, 0.035), (0.028, 0.041), (0.0, 0.041)],
        M["filter"],
        (0.17, 0.08, 0.20),
        64,
        bevel=0.0018,
    ).rotation_euler.x = math.pi / 2
    torus("filtro-costura", (0.17, 0.08, 0.238), 0.029, 0.002, M["steel"], "Z")
    cyl("filtro-banda", (0.17, 0.08, 0.205), 0.0303, 0.022, M["filter_band"], "Z", 64, 0.0005)
    torus("filtro-borracha", (0.17, 0.08, 0.158), 0.023, 0.0025, M["rubber"], "Z")
    cyl("filtro-rosca", (0.17, 0.08, 0.157), 0.009, 0.004, M["steel_dark"], "Z", 24, 0)
    for i in range(6):
        a = i * math.pi / 3
        cyl("filtro-entrada", (0.17 + 0.017 * math.cos(a), 0.08 + 0.017 * math.sin(a), 0.157), 0.003, 0.003, M["black"], "Z", 16, 0)
    # frisos de aperto manual, base de montagem e 4 parafusos
    for i in range(20):
        a = i * 2 * math.pi / 20
        box("filtro-friso", (0.17 + 0.0298 * math.cos(a), 0.08 + 0.0298 * math.sin(a), 0.194), (0.004, 0.004, 0.028), M["steel"], 0.0008, (0, 0, a))
    cyl("filtro-base", (0.17, 0.08, 0.153), 0.037, 0.008, M["steel_dark"], "Z", 48, 0.0035)
    bolt_circle("filtro-base-parafusos", (0.17, 0.08, 0.148), 0.030, 4, 0.0045, 0.014, "Z")
    for i in range(4):
        a = i * math.pi / 2 + 0.3
        cyl("filtro-pintura", (0.17 + 0.0301 * math.cos(a), 0.08 + 0.0301 * math.sin(a), 0.226), 0.0028, 0.001, M["filter_band"], "Z", 12, 0)
    register("part.engine.oil-filter", (0.17, 0.08, 0.20), (0.75, -0.7, 0.8), (0, 0.22, 0))


def build_dipstick():
    tube(
        "vareta-tubo",
        [(-0.190, 0.070, 0.154), (-0.183, 0.200, 0.156), (-0.174, 0.360, 0.158)],
        0.0045,
        M["steel_dark"],
    )
    cyl("vareta-guia", (-0.174, 0.365, 0.158), 0.0075, 0.022, M["black"], "Y", 24, 0.0008)
    torus("vareta-argola", (-0.174, 0.392, 0.158), 0.0145, 0.0042, M["yellow"], "X", 28, 8)
    cyl("vareta-argola-haste", (-0.174, 0.381, 0.158), 0.0045, 0.016, M["yellow"], "Y", 16, 0.0008)
    box("vareta-suporte", (-0.181, 0.205, 0.158), (0.024, 0.016, 0.018), M["steel_dark"], 0.003)
    bolt("vareta-suporte-parafuso", (-0.181, 0.205, 0.166), 0.0045, 0.012, M["zinc"], "Z", thread=False)
    box("vareta-lamina", (-0.190, 0.110, 0.154), (0.003, 0.150, 0.006), M["steel"], 0.0003)
    for y in (0.080, 0.092, 0.104):
        box("vareta-marca", (-0.190, y, 0.157), (0.004, 0.0012, 0.0005), M["black"], 0.0001)
    cyl("vareta-batente", (-0.187, 0.130, 0.157), 0.009, 0.012, M["rubber"], "Y", 24, 0.002)
    register("part.engine.dipstick", (-0.178, 0.22, 0.155), (0.7, 0.5, 0.65), (0, 0.42, 0))


def build_water_pump():
    box("bomba-agua-corpo", (-0.31, 0.13, 0.10), (0.075, 0.09, 0.085), M["alu"], 0.006)
    cyl("bomba-agua-voluta", (-0.345, 0.13, 0.10), 0.042, 0.035, M["alu"], "X", 56, 0.0045)
    cyl("bomba-agua-flange", (-0.368, 0.13, 0.10), 0.028, 0.012, M["alu_light"], "X", 40, 0.001)
    cyl("bomba-agua-eixo", (-0.398, 0.13, 0.10), 0.012, 0.074, M["steel"], "X", 32, 0.001)
    torus("bomba-agua-vedacao-eixo", (-0.372, 0.13, 0.10), 0.020, 0.003, M["rubber"], "X", 32, 7)
    cyl("bomba-agua-polia", (-0.432, 0.13, 0.10), 0.052, 0.024, M["steel_dark"], "X", 56, 0.0025)
    for dx in (-0.008, 0.0, 0.008):
        torus_dir("bomba-agua-polia-canal", (-0.432 + dx, 0.13, 0.10), 0.0515, 0.0022, M["black"], "X", 48, 6)
    cyl("bomba-agua-polia-cubo", (-0.447, 0.13, 0.10), 0.018, 0.010, M["steel"], "X", 32, 0.001)
    cyl("bomba-agua-polia-parafuso", (-0.453, 0.13, 0.10), 0.008, 0.012, M["zinc"], "X", 6, 0.001)
    cyl("bomba-agua-entrada", (-0.30, 0.10, 0.155), 0.017, 0.045, M["alu"], "Z", 32, 0.002)
    cyl("bomba-agua-saida", (-0.30, 0.19, 0.10), 0.014, 0.045, M["alu"], "Y", 32, 0.002)
    # flange/junta do bloco e bosses de fixação
    box("bomba-agua-flange-bloco", (-0.268, 0.13, 0.10), (0.008, 0.115, 0.11), M["alu_light"], 0.0045)
    cyl("bomba-agua-junta", (-0.263, 0.13, 0.10), 0.052, 0.004, M["gasket"], "X", 48, 0.0005)
    for dx, dy in [(-0.03, -0.03), (0.03, -0.03), (-0.03, 0.03), (0.03, 0.03)]:
        bolt("bomba-agua-parafuso", (-0.30 + dx, 0.13 + dy, 0.142), 0.005, 0.014, M["zinc"], "Z", thread=False)
        bolt("bomba-agua-parafuso-traseiro", (-0.30 + dx, 0.13 + dy, 0.062), 0.005, 0.014, M["zinc"], "Z", thread=False)
    for i in range(8):
        a = i * 2 * math.pi / 8
        box("bomba-agua-nervura", (-0.345, 0.13 + 0.043 * math.cos(a), 0.10 + 0.043 * math.sin(a)), (0.022, 0.007, 0.007), M["alu"], 0.0015, (a, 0, 0))
    for i in range(4):
        a = i * math.pi / 2 + 0.5
        cyl(
            "bomba-agua-polia-parafuso-aro",
            (-0.448, 0.13 + 0.034 * math.cos(a), 0.10 + 0.034 * math.sin(a)),
            0.0036,
            0.005,
            M["zinc"],
            "X",
            6,
            0.0007,
        )
    for i in range(8):
        a = i * math.pi / 4
        box(
            "bomba-agua-reforco-corpo",
            (-0.31 + 0.020 * math.cos(a), 0.13 + 0.040 * math.cos(a), 0.10 + 0.040 * math.sin(a)),
            (0.050, 0.009, 0.009),
            M["alu"],
            0.0015,
            (0, 0.4, 0),
        )
    torus("bomba-agua-mangueira-aba", (-0.30, 0.10, 0.176), 0.019, 0.0035, M["steel"], "Z", 28, 8)
    tube("bomba-agua-bypass", [(-0.30, 0.18, 0.13), (-0.27, 0.22, 0.14), (-0.22, 0.25, 0.12)], 0.007, M["alu"])
    hose(
        "bomba-agua-mangueira-saida",
        [(-0.30, 0.205, 0.10), (-0.292, 0.232, 0.115), (-0.26, 0.258, 0.145), (-0.225, 0.268, 0.165)],
        0.011,
        M["rubber"],
    )
    clamp_band("bomba-agua-abracadeira-saida", (-0.30, 0.206, 0.10), (0, 1, 0), 0.011, 0.006)
    register("part.engine.water-pump", (-0.31, 0.13, 0.10), (-1.0, -0.2, 0.65), (0, 0.30, 0))


def build_intake_manifold():
    for x in BORE_X:
        tube(
            "adm-corredor",
            [(x, 0.282, 0.155), (x * 0.9, 0.30, 0.205), (x * 0.55, 0.34, 0.24), (x * 0.25, 0.35, 0.25)],
            0.018,
            M["alu"],
        )
        cyl("adm-flange", (x, 0.282, 0.149), 0.025, 0.004, M["alu_light"], "Z", 32, 0.001)
        torus_dir("adm-corredor-solda", (x * 0.34, 0.347, 0.25), 0.019, 0.0014, M["alu"], "X", 24, 5)
    rounded_prism_y(
        "adm-plenum",
        0,
        0.25,
        0.150,
        0.045,
        0.3125,
        0.3875,
        M["alu"],
        corner=0.020,
        steps=4,
        bevel=0.0055,
    )
    for x in (-0.152, 0.152):
        cyl("adm-plenum-ponta", (x, 0.35, 0.25), 0.043, 0.035, M["alu"], "X", 40, 0.003)
        torus_dir("adm-plenum-ponta-aro", (x * 0.86, 0.35, 0.25), 0.0435, 0.0025, M["alu_light"], "X", 32, 6)
    box("adm-flange-borboleta", (0, 0.393, 0.25), (0.115, 0.012, 0.105), M["alu_light"], 0.0045)
    box("adm-junta-borboleta", (0, 0.4005, 0.25), (0.122, 0.003, 0.112), M["gasket"], 0.001)
    for x in [-0.045, 0.045]:
        for z in [0.215, 0.285]:
            bolt("adm-parafuso", (x, 0.402, z), 0.005, 0.014, M["zinc"], "Y", thread=False)
    cyl("adm-vacuo", (0.10, 0.355, 0.295), 0.004, 0.025, M["copper"], "Z", 20, 0.0006)
    # flanges com prisioneiros/porcas em cada corredor
    for x in BORE_X:
        box("adm-flange-corredor", (x, 0.282, 0.163), (0.060, 0.060, 0.006), M["alu_light"], 0.002)
        for dy in (-0.026, 0.026):
            stud_nut("adm-prisioneiro", (x, 0.282 + dy, 0.167), 0.0048, 0.024, axis="Z")
    # plenum com nervuras, reforços e bocal de vácuo do servo freio
    for x in [-0.11, -0.04, 0.04, 0.11]:
        box("adm-plenum-nervura", (x, 0.387, 0.25), (0.014, 0.008, 0.082), M["alu_light"], 0.002)
        box("adm-plenum-nervura-inferior", (x, 0.313, 0.25), (0.014, 0.010, 0.080), M["alu"], 0.002)
    box("adm-reforco-traseiro", (0, 0.348, 0.297), (0.30, 0.055, 0.008), M["alu"], 0.002)
    for x in (-0.13, 0.0, 0.13):
        cyl("adm-plenum-bossa", (x, 0.352, 0.204), 0.012, 0.012, M["alu"], "Z", 24, 0.002)
        torus("adm-plenum-bossa-aro", (x, 0.352, 0.203), 0.011, 0.0015, M["alu_light"], "Z", 24, 5)
    cyl("adm-servo-freio", (-0.09, 0.355, 0.292), 0.008, 0.032, M["copper"], "Z", 24, 0.001)
    hose(
        "adm-mangueira-servo",
        [(-0.09, 0.355, 0.30), (-0.11, 0.385, 0.34), (-0.17, 0.425, 0.355), (-0.24, 0.445, 0.32)],
        0.008,
        M["rubber"],
        clamp_start=True,
        clamp_end=True,
    )
    cyl("adm-valvula-servo", (-0.17, 0.418, 0.35), 0.012, 0.022, M["plastic_gloss"], "X", 24, 0.002)
    # válvula PCV e respiro do cárter
    cyl("adm-pcv", (0.12, 0.33, 0.24), 0.011, 0.045, M["steel_dark"], "Y", 28, 0.002)
    hose(
        "adm-pcv-mangueira",
        [(0.12, 0.31, 0.24), (0.13, 0.27, 0.22), (0.10, 0.245, 0.185), (0.055, 0.235, 0.16)],
        0.008,
        M["rubber"],
    )
    for dx in (-0.045, 0.045):
        for z in (-0.045, 0.045):
            cyl("adm-plenum-parafuso", (dx, 0.39, 0.25 + z), 0.005, 0.008, M["zinc"], "Y", 6, 0.001)
    # suporte de fixação ao cabeçote
    box("adm-suporte", (-0.16, 0.31, 0.24), (0.05, 0.012, 0.055), M["steel_dark"], 0.003, (0, 0, 0.3))
    box("adm-suporte-traseiro", (0.16, 0.315, 0.24), (0.05, 0.012, 0.055), M["steel_dark"], 0.003, (0, 0, -0.3))
    for x in (-0.185, 0.185):
        bolt("adm-suporte-parafuso", (x, 0.305, 0.24), 0.005, 0.016, M["zinc"], "Y")
    # Número de fundição e tampões de teste do plenum
    text3d("adm-numero-fundicao", "027 129 709", 0.008, (0.0, 0.333, 0.303), M["steel_dark"], (0, 0, 0))
    for x in (-0.07, 0.07):
        cyl("adm-tampao-fundicao", (x, 0.325, 0.299), 0.007, 0.005, M["copper"], "Z", 20, 0.001)
    register("part.engine.intake-manifold", (0, 0.33, 0.22), (0, 0.2, 1.1), (0, 0.48, 0.18))


def build_throttle_body():
    cyl("tbi-corpo", (0, 0.43, 0.25), 0.043, 0.065, M["alu"], "Y", 64, 0.0045)
    cyl("tbi-bocal", (0, 0.472, 0.25), 0.052, 0.018, M["alu_light"], "Y", 64, 0.0035)
    cyl("tbi-bore", (0, 0.483, 0.25), 0.036, 0.003, M["iron_dark"], "Y", 48, 0)
    plate = cyl("tbi-plate", (0, 0.47, 0.25), 0.034, 0.002, M["copper"], "Y", 48, 0.0004)
    plate.rotation_euler.x = math.radians(22)
    cyl("tbi-eixo", (0, 0.447, 0.25), 0.004, 0.115, M["steel"], "Z", 24, 0.0004)
    box("tbi-alavanca", (0, 0.447, 0.312), (0.035, 0.008, 0.012), M["steel_dark"], 0.001)
    helix("tbi-mola", (0, 0.447, 0.315), 0.009, 0.004, 4, 0.0012, M["spring"], "Z")
    box("tbi-suporte-cabo", (0.03, 0.455, 0.315), (0.035, 0.02, 0.004), M["steel_dark"], 0.001)
    tube("tbi-cabo", [(0.02, 0.45, 0.32), (0.07, 0.46, 0.35), (0.16, 0.44, 0.34)], 0.002, M["black"])
    cyl("tbi-injetor", (0, 0.493, 0.25), 0.017, 0.025, M["steel_dark"], "Y", 32, 0.001)
    box("tbi-conector", (0.035, 0.49, 0.25), (0.025, 0.018, 0.018), M["black"], 0.002)
    for z in [0.225, 0.275]:
        cyl("tbi-combustivel", (0.045, 0.47, z), 0.004, 0.035, M["copper"], "X", 20, 0.0005)
    for x in [-0.045, 0.045]:
        for z in [0.205, 0.295]:
            bolt("tbi-parafuso", (x, 0.405, z), 0.005, 0.018, M["zinc"], "Y", thread=False)
    # corpo escalonado com flanges, bore, borboleta e eixo visíveis
    torus("tbi-aba-inferior", (0, 0.402, 0.25), 0.043, 0.005, M["alu_light"], "Y", 48, 10)
    torus("tbi-aba-superior", (0, 0.468, 0.25), 0.052, 0.005, M["alu_light"], "Y", 48, 10)
    torus("tbi-bocal-ressalto", (0, 0.482, 0.25), 0.051, 0.0035, M["alu"], "Y", 48, 8)
    cyl("tbi-eixo-tampa", (0.0, 0.447, 0.25), 0.016, 0.012, M["steel_dark"], "Z", 24, 0.002)
    # TPS, regulador de pressão, atuador de marcha lenta e conectores
    box("tbi-tps", (-0.058, 0.445, 0.25), (0.028, 0.050, 0.042), M["black"], 0.005)
    box("tbi-tps-conector", (-0.075, 0.445, 0.25), (0.014, 0.022, 0.026), M["blue"], 0.003)
    cyl("tbi-regulador-pressao", (0.055, 0.462, 0.25), 0.021, 0.036, M["steel_dark"], "X", 32, 0.003)
    cyl("tbi-regulador-tampa", (0.075, 0.462, 0.25), 0.016, 0.010, M["black"], "X", 28, 0.002)
    tube("tbi-regulador-retorno", [(0.078, 0.462, 0.25), (0.105, 0.47, 0.24), (0.14, 0.44, 0.23)], 0.004, M["rubber"])
    box("tbi-marcha-lenta", (0, 0.455, 0.205), (0.034, 0.036, 0.030), M["steel_dark"], 0.005)
    cyl("tbi-marcha-parafuso", (0.022, 0.455, 0.205), 0.007, 0.010, M["zinc"], "X", 6, 0.001)
    # alavanca, cames, molas e suporte do cabo
    box("tbi-alavanca-aux", (0.02, 0.447, 0.312), (0.050, 0.008, 0.016), M["steel_dark"], 0.002, (0, 0, 0.35))
    cyl("tbi-pino-alavanca", (0.02, 0.447, 0.312), 0.0045, 0.022, M["steel"], "Z", 20, 0.0005)
    helix("tbi-mola-retorno", (0.0, 0.447, 0.307), 0.012, 0.004, 5, 0.0014, M["spring"], "Z")
    box("tbi-suporte-cabo-aux", (0.04, 0.462, 0.312), (0.045, 0.022, 0.004), M["steel_dark"], 0.001)
    # entradas/saídas de combustível, arrefecimento e vácuo com mangueiras
    for z in (0.225, 0.275):
        cyl("tbi-combustivel-rosca", (0.048, 0.47, z), 0.005, 0.028, M["copper"], "X", 18, 0.001)
        torus("tbi-combustivel-anel", (0.060, 0.47, z), 0.006, 0.0015, M["steel"], "X", 16, 6)
    for x in (-0.045, 0.045):
        cyl("tbi-agua-bocal", (x, 0.417, 0.202), 0.0065, 0.026, M["copper"], "Z", 20, 0.001)
        tube("tbi-agua-mangueira", [(x, 0.417, 0.212), (x * 1.2, 0.414, 0.24), (x * 1.5, 0.41, 0.27)], 0.0045, M["rubber"])
        torus("tbi-agua-abracadeira", (x, 0.417, 0.213), 0.0065, 0.0015, M["steel"], "Z", 16, 5)
    cyl("tbi-vacuo-bocal", (0.0, 0.447, 0.188), 0.005, 0.022, M["copper"], "Z", 18, 0.0008)
    cyl("tbi-vacuo-capless", (0.0, 0.447, 0.178), 0.006, 0.010, M["rubber"], "Z", 18, 0.001)
    # prisioneiro do filtro de ar e porca borboleta
    cyl("tbi-prisioneiro-filtro", (0.0, 0.497, 0.25), 0.004, 0.030, M["steel"], "Y", 16, 0.0005)
    cyl("tbi-porca-borboleta", (0.0, 0.513, 0.25), 0.009, 0.008, M["zinc"], "Y", 12, 0.001)

    # Panela do filtro de ar (conjunto CFI/TBI): cúpula preta, tampa abaulada com frisos, arame e borboleta
    AC_Y, AC_Z = 0.528, 0.25
    cyl("filtro-ar-colar-tbi", (0, 0.484, AC_Z), 0.054, 0.020, M["plastic_gloss"], "Y", 56, 0.002)
    torus("filtro-ar-colar-anel", (0, 0.494, AC_Z), 0.054, 0.0028, M["black"], "Y", 56, 7)
    bowl_profile = [
        (0.0, -0.036),
        (0.044, -0.036),
        (0.062, -0.034),
        (0.084, -0.029),
        (0.097, -0.019),
        (0.104, -0.008),
        (0.106, 0.000),
        (0.106, 0.005),
        (0.0, 0.005),
    ]
    lathe_y("filtro-ar-base", bowl_profile, M["plastic_gloss"], (0, AC_Y, AC_Z), 72, bevel=0.003)
    torus("filtro-ar-vedacao", (0, AC_Y + 0.005, AC_Z), 0.1055, 0.0028, M["rubber"], "Y", 72, 8)
    torus("filtro-ar-aro-tampa", (0, AC_Y + 0.004, AC_Z), 0.111, 0.003, M["steel_dark"], "Y", 72, 8)
    lid_profile = [
        (0.108, 0.002),
        (0.112, 0.006),
        (0.112, 0.011),
        (0.108, 0.015),
        (0.102, 0.023),
        (0.090, 0.031),
        (0.071, 0.037),
        (0.050, 0.041),
        (0.028, 0.043),
        (0.0, 0.0435),
    ]
    lathe_y("filtro-ar-tampa", lid_profile, M["plastic_gloss"], (0, AC_Y, AC_Z), 72, bevel=0.003)

    def lid_height(radius):
        for (r0, y0), (r1, y1) in zip(lid_profile, lid_profile[1:]):
            lo, hi = min(r0, r1), max(r0, r1)
            if lo <= radius <= hi and r0 != r1:
                return y0 + (y1 - y0) * (radius - r0) / (r1 - r0)
        return 0.0435

    for r in (0.040, 0.066, 0.091):
        torus(
            "filtro-ar-friso-concentrico",
            (0, AC_Y + lid_height(r) + 0.0006, AC_Z),
            r,
            0.0017,
            M["plastic_gloss"],
            "Y",
            72,
            6,
        )
    for a in (0.65, 2.15, 3.75, 5.25):
        box(
            "filtro-ar-grappa",
            (0.113 * math.cos(a), AC_Y + 0.005, AC_Z + 0.113 * math.sin(a)),
            (0.012, 0.026, 0.011),
            M["steel"],
            0.002,
            (0, -a, 0),
        )
        box(
            "filtro-ar-grappa-aba",
            (0.118 * math.cos(a), AC_Y - 0.006, AC_Z + 0.118 * math.sin(a)),
            (0.006, 0.012, 0.012),
            M["steel_dark"],
            0.0015,
            (0, -a, 0),
        )
    torus("filtro-ar-anel-logo", (0, AC_Y + 0.0442, AC_Z), 0.023, 0.0015, M["steel_dark"], "Y", 40, 6)
    cyl("filtro-ar-boss-central", (0, AC_Y + 0.046, AC_Z), 0.022, 0.008, M["black"], "Y", 40, 0.002)
    cyl("filtro-ar-boss-topo", (0, AC_Y + 0.051, AC_Z), 0.017, 0.004, M["plastic_gloss"], "Y", 36, 0.0015)
    cyl("filtro-ar-haste", (0, AC_Y + 0.058, AC_Z), 0.004, 0.020, M["steel"], "Y", 16, 0.0006)
    cyl("filtro-ar-porca", (0, AC_Y + 0.0565, AC_Z), 0.009, 0.007, M["zinc"], "Y", 18, 0.001)
    box("filtro-ar-borboleta-asa-a", (0.016, AC_Y + 0.058, AC_Z), (0.032, 0.006, 0.012), M["zinc"], 0.003, (0, 0, -0.30))
    box("filtro-ar-borboleta-asa-b", (-0.016, AC_Y + 0.058, AC_Z), (0.032, 0.006, 0.012), M["zinc"], 0.003, (0, 0, 0.30))
    cyl("filtro-ar-haste-ponta", (0, AC_Y + 0.066, AC_Z), 0.0035, 0.006, M["steel"], "Y", 14, 0.0006)
    # Duto de admissão de ar frontal da panela
    cyl("filtro-ar-duto", (-0.124, AC_Y - 0.016, AC_Z), 0.027, 0.060, M["plastic_gloss"], "X", 44, 0.003)
    cyl("filtro-ar-duto-aba", (-0.156, AC_Y - 0.016, AC_Z), 0.032, 0.010, M["plastic_gloss"], "X", 44, 0.002)
    cyl("filtro-ar-duto-boca", (-0.162, AC_Y - 0.016, AC_Z), 0.024, 0.003, M["black"], "X", 36, 0)
    clamp_band("filtro-ar-duto-abracadeira", (-0.143, AC_Y - 0.016, AC_Z), (1, 0, 0), 0.028, 0.007)
    # Pigtail do TPS, chicote do injetor e mangueiras de combustível/arrefecimento
    tube(
        "tbi-chicote-tps",
        [(-0.075, 0.445, 0.268), (-0.105, 0.425, 0.305), (-0.075, 0.385, 0.325), (0.025, 0.365, 0.31)],
        0.0030,
        M["black"],
    )
    tube(
        "tbi-chicote-injetor",
        [(0.035, 0.49, 0.268), (0.075, 0.46, 0.292), (0.10, 0.42, 0.30)],
        0.0028,
        M["black"],
    )
    box("tbi-conector-aux", (-0.068, 0.43, 0.30), (0.018, 0.020, 0.014), M["orange"], 0.002)
    for z in (0.225, 0.275):
        hose(
            "tbi-mangueira-combustivel",
            [(0.06, 0.47, z), (0.10, 0.47, z + 0.02), (0.16, 0.43, z + 0.02), (0.21, 0.38, z + 0.03)],
            0.0042,
            M["rubber"],
            clamp_start=True,
            clamp_end=False,
        )
    register("part.engine.throttle-body", (0, 0.43, 0.25), (0, 0.08, 0.98), (0, 0.32, 0))


def build_exhaust_manifold():
    # Flanges e prisioneiros do coletor de escape (lado -Z)
    for x in BORE_X:
        box("esc-junta", (x, 0.282, -0.157), (0.061, 0.061, 0.003), M["gasket"], 0.001)
        box("esc-flange", (x, 0.282, -0.166), (0.064, 0.064, 0.010), M["iron"], 0.0045)
        torus("esc-flange-colar", (x, 0.282, -0.172), 0.0215, 0.003, M["iron_dark"], "Z", 28, 7)
        for dy in (-0.026, 0.026):
            cyl("esc-prisioneiro", (x, 0.282 + dy, -0.176), 0.0048, 0.030, M["steel"], "Z", 16, 0.0006)
            cyl("esc-porca", (x, 0.282 + dy, -0.180), 0.0088, 0.009, M["zinc"], "Z", 6, 0.0012)
            torus("esc-porca-arruela", (x, 0.282 + dy, -0.1745), 0.0105, 0.0018, M["steel"], "Z", 20, 5)
        # corredor fundido curvo até o coletor central
        tube(
            "esc-corredor",
            [
                (x, 0.282, -0.176),
                (x, 0.273, -0.200),
                (x * 0.92, 0.246, -0.223),
                (x * 0.55, 0.222, -0.236),
                (x * 0.18, 0.210, -0.242),
            ],
            0.019,
            M["iron_dark"],
        )
        torus("esc-corredor-solda", (x * 0.58, 0.219, -0.237), 0.0195, 0.0018, M["iron"], "X", 24, 5)
    # Coletor/log fundido central com saída para o downpipe
    cyl("esc-coletor", (0, 0.204, -0.243), 0.036, 0.186, M["iron_dark"], "X", 56, 0.008)
    for x in (-0.092, 0.092):
        sphere("esc-coletor-ponta", (x, 0.204, -0.243), 0.036, M["iron_dark"], (0.55, 1, 1))
    for x in (-0.062, -0.021, 0.021, 0.062):
        torus("esc-coletor-cinta", (x, 0.204, -0.243), 0.0365, 0.0026, M["iron"], "X", 40, 7)
    box("esc-coletor-aba", (-0.070, 0.220, -0.264), (0.034, 0.050, 0.010), M["iron"], 0.003, (0.35, 0, 0))
    # saída inferior com flange, junta e downpipe curto
    box("esc-saida-coletor", (0.020, 0.180, -0.243), (0.070, 0.048, 0.070), M["iron_dark"], 0.006)
    box("esc-flange-saida-junta", (0.020, 0.158, -0.243), (0.094, 0.004, 0.098), M["gasket"], 0.001)
    box("esc-flange-saida", (0.020, 0.151, -0.243), (0.088, 0.010, 0.092), M["iron"], 0.0045)
    for x in (-0.010, 0.050):
        for z in (-0.266, -0.220):
            cyl("esc-saida-prisioneiro", (x, 0.144, z), 0.0048, 0.032, M["steel"], "Y", 16, 0.0006)
            cyl("esc-saida-porca", (x, 0.128, z), 0.0088, 0.010, M["zinc"], "Y", 6, 0.0012)
    tube(
        "esc-downpipe",
        [(0.020, 0.146, -0.243), (0.020, 0.115, -0.252), (0.016, 0.080, -0.268)],
        0.026,
        M["steel_dark"],
    )
    torus("esc-downpipe-aba", (0.020, 0.114, -0.253), 0.0265, 0.0026, M["steel_dark"], "Y", 40, 7)
    # sonda lambda roscada no coletor, com porca, cerâmica, conector e chicote
    sx, sy = 0.052, 0.204
    cyl("esc-boss-sonda", (sx, sy, -0.272), 0.014, 0.024, M["iron"], "Z", 28, 0.002)
    cyl("esc-sonda-rosca", (sx, sy, -0.284), 0.010, 0.014, M["steel_dark"], "Z", 24, 0.001)
    cyl("esc-sonda-corpo", (sx, sy, -0.296), 0.0125, 0.014, M["zinc"], "Z", 6, 0.0015)
    cyl("esc-sonda-ceramica", (sx, sy, -0.309), 0.0075, 0.016, M["ceramic"], "Z", 24, 0.001)
    cyl("esc-sonda-conector", (sx, sy, -0.321), 0.0065, 0.012, M["black"], "Z", 20, 0.001)
    hose(
        "esc-sonda-chicote",
        [(sx, sy + 0.004, -0.326), (sx + 0.025, 0.232, -0.332), (sx + 0.050, 0.275, -0.300), (sx + 0.025, 0.310, -0.250), (0.020, 0.320, -0.200)],
        0.003,
        M["black"],
        clamp_start=False,
        clamp_end=False,
    )
    box("esc-sonda-clipe", (sx + 0.052, 0.282, -0.292), (0.018, 0.018, 0.010), M["steel_dark"], 0.002)
    # Marca de fundição e reforços do coletor
    text3d(
        "esc-marca-fundicao",
        "026 129 587",
        0.0085,
        (-0.040, 0.226, -0.280),
        M["steel_dark"],
        rot=(0, math.pi, 0),
        extrude=0.0006,
        bevel=0.0003,
    )
    for x in (-0.11, 0.11):
        box("esc-reforco-coletor", (x, 0.235, -0.250), (0.024, 0.030, 0.010), M["iron"], 0.003, (0.4, 0, 0.25))
    register("part.engine.exhaust-manifold", (0, 0.24, -0.22), (0, 0.2, -1.1), (0, 0.48, -0.2))


def build_engine_mount():
    box("coxim-suporte", (0.18, -0.05, -0.175), (0.09, 0.065, 0.012), M["steel_dark"], 0.003)
    cyl("coxim-borracha", (0.18, -0.05, -0.195), 0.030, 0.055, M["rubber"], "Z", 48, 0.003)
    cyl("coxim-tubo", (0.18, -0.05, -0.195), 0.010, 0.065, M["steel"], "Z", 32, 0.001)
    bolt("coxim-parafuso", (0.18, -0.05, -0.23), 0.009, 0.045, M["zinc"], "Z", thread=False)
    for x in [0.15, 0.21]:
        bolt("coxim-fixacao", (x, -0.02, -0.17), 0.007, 0.022, M["zinc"], "Y", thread=False)
    # braço estampado, furo de alívio, nervuras e arruelas
    box("coxim-braco-superior", (0.18, -0.018, -0.165), (0.16, 0.016, 0.070), M["steel_dark"], 0.004)
    cyl("coxim-alivio", (0.18, -0.018, -0.165), 0.020, 0.004, M["black"], "Z", 28, 0)
    for x in (0.13, 0.23):
        box("coxim-aba", (x, -0.05, -0.165), (0.014, 0.09, 0.055), M["steel_dark"], 0.004)
        bolt("coxim-aba-parafuso", (x, -0.03, -0.135), 0.006, 0.018, M["zinc"], "Y")
    torus("coxim-arruela-grande", (0.18, -0.05, -0.238), 0.016, 0.003, M["steel"], "Z", 28, 8)
    for i in range(8):
        a = i * 2 * math.pi / 8
        box("coxim-borracha-nervura", (0.18 + 0.031 * math.cos(a), -0.05 + 0.031 * math.sin(a), -0.195), (0.006, 0.006, 0.050), M["rubber"], 0.001, (0, 0, a))
    register("part.engine.engine-mount", (0.18, -0.05, -0.195), (0.4, -0.6, -0.85), (0, 0.28, 0))


def build_flywheel():
    cyl("volante-disco", (0.315, 0.035, 0), 0.138, 0.026, M["steel_dark"], "X", 96, 0.0045)
    cyl("volante-atrito", (0.331, 0.035, 0), 0.119, 0.004, M["steel"], "X", 96, 0.0008)
    torus("volante-anel", (0.333, 0.035, 0), 0.118, 0.002, M["steel_dark"], "X")
    cyl("volante-cubo", (0.302, 0.035, 0), 0.045, 0.02, M["steel"], "X", 56, 0.001)
    for i in range(104):
        a = i * 2 * math.pi / 104
        box("volante-dente", (0.315, 0.035 + 0.140 * math.cos(a), 0.140 * math.sin(a)), (0.022, 0.006, 0.006), M["steel_dark"], 0, (a, 0, 0))
    bolt_circle("volante-parafusos", (0.292, 0.035, 0), 0.033, 6, 0.005, 0.014, "X")
    for i in range(5):
        a = i * 2 * math.pi / 5 + 0.3
        cyl("volante-furo-balanceamento", (0.332, 0.035 + 0.098 * math.cos(a), 0.098 * math.sin(a)), 0.006, 0.002, M["black"], "X", 20, 0)
    box("volante-marca", (0.334, 0.035 + 0.115, 0), (0.002, 0.008, 0.003), M["copper"], 0.0003)
    # usinagem da pista de atrito (anéis concêntricos), passo do anel e pinos
    for r in (0.060, 0.078, 0.096, 0.110):
        torus("volante-pista-usinada", (0.3335, 0.035, 0), r, 0.0012, M["steel_dark"], "X", 64, 6)
    torus("volante-aba-externa", (0.315, 0.035, 0), 0.126, 0.003, M["steel_dark"], "X", 64, 8)
    for i in range(10):
        a = i * 2 * math.pi / 10 + 0.1
        cyl("volante-furo-pequeno", (0.332, 0.035 + 0.083 * math.cos(a), 0.083 * math.sin(a)), 0.0035, 0.002, M["black"], "X", 16, 0)
    for a in (0.2, 2.3):
        cyl("volante-pino", (0.333, 0.035 + 0.124 * math.cos(a), 0.124 * math.sin(a)), 0.005, 0.005, M["steel"], "X", 18, 0.001)
    register("part.engine.flywheel", (0.315, 0.035, 0), (1.25, 0.1, 0), (0, 0.5, 0))


BUILDERS = [
    build_block,
    build_crankcase,
    build_crankcase_plug,
    build_crankcase_gasket,
    build_head,
    build_head_gasket,
    build_head_bolts,
    build_valve_cover,
    build_valve_cover_gasket,
    build_camshaft,
    build_valves,
    build_timing_belt,
    build_timing_tensioner,
    build_crankshaft,
    build_pistons,
    build_rods,
    build_oil_pump,
    build_oil_filter,
    build_dipstick,
    build_water_pump,
    build_intake_manifold,
    build_throttle_body,
    build_exhaust_manifold,
    build_engine_mount,
    build_flywheel,
]

for builder in BUILDERS:
    print(f"[AP1600] {builder.__name__}", flush=True)
    builder()

assert len(PARTS) == 25, len(PARTS)
part_objects = {obj.name: obj for obj in bpy.data.objects if obj.name in {p["id"] for p in PARTS}}
assert len(part_objects) == 25, (len(part_objects), list(part_objects))

# O código modela em Y-up (frente -X, altura Y, admissão +Z). O Blender é
# Z-up: converte geometria e origens antes do glTF (que volta para Y-up).
TO_BLENDER = Matrix.Rotation(math.pi / 2, 4, "X")
for p in PARTS:
    obj = part_objects[p["id"]]
    obj.data.transform(TO_BLENDER)
    obj.location = (0, 0, 0)
    p["origin"] = TO_BLENDER @ Vector(p["origin"])

# Manifesto usado pelo viewer: peças ficam com vértices relativos à origem da peça.
manifest = []
for p in PARTS:
    obj = part_objects[p["id"]]
    bbox = [Vector(c) for c in obj.bound_box]
    lo = Vector(tuple(min(v[i] for v in bbox) for i in range(3)))
    hi = Vector(tuple(max(v[i] for v in bbox) for i in range(3)))
    center = (lo + hi) / 2
    label = p["label"] if p["label"] is not None else (center.x, hi.y + 0.06 * U, center.z)
    viewer_origin = (p["origin"].x, p["origin"].z, -p["origin"].y)
    manifest.append(
        {
            "partId": p["id"],
            "position": [round(v * U, 5) for v in viewer_origin],
            "explode": p["explode"],
            "labelOffset": [round(float(v), 5) for v in label],
            "triangles": sum(len(poly.vertices) - 2 for poly in obj.data.polygons),
        }
    )

manifest_lines = ["["]
for index, entry in enumerate(manifest):
    entry_lines = [
        "  {",
        f'    "partId": {json.dumps(entry["partId"], ensure_ascii=False)},',
        f'    "position": {json.dumps(entry["position"])},',
        f'    "explode": {json.dumps(entry["explode"])},',
        f'    "labelOffset": {json.dumps(entry["labelOffset"])},',
        f'    "triangles": {entry["triangles"]}',
    ]
    entry_lines.append("  }" + ("," if index < len(manifest) - 1 else ""))
    manifest_lines.extend(entry_lines)
manifest_lines.append("]")
MANIFEST_OUT.write_text("\n".join(manifest_lines) + "\n")

bpy.ops.object.select_all(action="DESELECT")
for obj in part_objects.values():
    obj.select_set(True)

bpy.ops.export_scene.gltf(
    filepath=str(OUT / "ap1600.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
)
print(f"[AP1600] GLB exportado para {OUT / 'ap1600.glb'}", flush=True)

if not os.environ.get("AP1600_SKIP_PREVIEW"):
    # Preview em Cycles: motor montado e explodido, sem depender de GPU.
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 40
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1400
    scene.render.resolution_y = 1100
    scene.render.resolution_percentage = 100
    scene.world.color = (0.08, 0.08, 0.08)
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.0

    for name, loc, power, size in [
        ("key", (-1.2, -1.4, 1.8), 520, 1.2),
        ("fill", (1.5, -0.8, 0.8), 320, 1.0),
        ("rim", (-0.2, 1.8, 1.0), 420, 1.0),
    ]:
        data = bpy.data.lights.new(name, "AREA")
        data.energy = power
        data.shape = "DISK"
        data.size = size
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.location = loc
        obj.rotation_euler = (Vector((0, 0, 0.2)) - obj.location).to_track_quat("-Z", "Y").to_euler()

    cam_data = bpy.data.cameras.new("preview")
    cam = bpy.data.objects.new("preview", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 2.5
    cam.location = (-2.1, -2.2, 1.35)
    cam.rotation_euler = (Vector((0, 0, 0.18)) - cam.location).to_track_quat("-Z", "Y").to_euler()

    for p in PARTS:
        part_objects[p["id"]].location = Vector(p["origin"]) * U
    scene.render.filepath = "/tmp/opencode/ap1600-assembled.png"
    bpy.ops.render.render(write_still=True)

    for p in PARTS:
        part_objects[p["id"]].location = (Vector(p["origin"]) + Vector(p["explode"]) * 0.65) * U
    cam_data.ortho_scale = 4.4
    cam.location = (-2.5, -2.8, 1.7)
    cam.rotation_euler = (Vector((0, 0, 0.28)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = "/tmp/opencode/ap1600-exploded.png"
    bpy.ops.render.render(write_still=True)
    print("[AP1600] previews renderizados", flush=True)
