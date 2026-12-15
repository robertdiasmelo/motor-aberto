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
OUT = ROOT / "apps" / "web" / "public" / "models"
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
    "iron": material("Ferro fundido — bloco/coletor", "#555b61", 0.68, 0.58),
    "iron_dark": material("Ferro fundido escuro", "#343a40", 0.62, 0.66),
    "alu": material("Alumínio fundido", "#828d97", 0.72, 0.44),
    "alu_light": material("Alumínio usinado", "#a6b0ba", 0.78, 0.34),
    "steel": material("Aço usinado", "#a5adb5", 0.9, 0.23),
    "steel_dark": material("Aço estampado", "#626b73", 0.76, 0.42),
    "zinc": material("Parafusos zincados", "#8f969e", 0.88, 0.28),
    "black": material("Plástico/baquelite preto", "#17191d", 0.08, 0.5),
    "rubber": material("Borracha", "#141619", 0.0, 0.88),
    "gasket": material("Junta de fibra", "#3b3027", 0.05, 0.9),
    "copper": material("Cobre/latão", "#b17b44", 0.82, 0.3),
    "belt": material("Correia de borracha", "#15181b", 0.02, 0.82),
    "yellow": material("Manopla amarela", "#e5a52c", 0.08, 0.42),
    "filter": material("Filtro branco", "#d7d9d5", 0.18, 0.42),
    "filter_band": material("Faixa do filtro", "#31495f", 0.3, 0.44),
    "ceramic": material("Cerâmica de vela", "#e4e1d7", 0.08, 0.3),
    "red": material("Cabo vermelho", "#9c2722", 0.05, 0.52),
    "spring": material("Molas de aço", "#b3bac1", 0.9, 0.2),
}


def finish(obj, mat=None, bevel=0.0, segments=3, smooth=True):
    if mat is not None:
        obj.data.materials.append(mat)
    if bevel > 0:
        mod = obj.modifiers.new("Arestas de fundição/usinagem", "BEVEL")
        mod.width = bevel * U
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


def lathe_y(name, profile, mat, center=(0, 0, 0), segments=64, cap=True):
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
    return finish(obj, mat, 0)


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


BORE_X = [-0.1365, -0.0455, 0.0455, 0.1365]
HEAD_BOLTS = [(x, z) for x in [-0.18, -0.09, 0.0, 0.09, 0.18] for z in [-0.105, 0.105]]


def build_block():
    block = box("bloco-fundido", (0, 0.1175, 0), (0.55, 0.235, 0.30), M["iron"], 0.006)
    for x in BORE_X:
        cutter = cyl("corte-cilindro", (x, 0.17, 0), 0.0405, 0.20, None, "Y", 64, 0)
        boolean(block, cutter)
    cutter = box("corte-carter", (0, -0.015, 0), (0.48, 0.16, 0.23), None, 0)
    boolean(block, cutter)
    box("deck-superior", (0, 0.232, 0), (0.552, 0.008, 0.302), M["steel_dark"], 0.001)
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
    box(" flange-traseira".strip(), (0.277, 0.12, 0), (0.012, 0.22, 0.28), M["iron_dark"], 0.003)
    cyl("furo-volante", (0.284, 0.04, 0), 0.065, 0.004, M["iron_dark"], "X", 48, 0.001)
    box("cobertura-distribuicao", (-0.28, 0.13, 0), (0.012, 0.23, 0.28), M["iron_dark"], 0.003)
    cyl("furo-comando-auxiliar", (-0.288, 0.10, 0.095), 0.018, 0.008, M["steel_dark"], "X", 32, 0.001)
    cyl("furo-virabrequim", (-0.288, 0.04, 0), 0.018, 0.008, M["steel_dark"], "X", 32, 0.001)
    cyl("boss-filtro", (0.17, 0.08, 0.158), 0.028, 0.028, M["iron"], "Z", 40, 0.003)
    cyl("rosca-filtro", (0.17, 0.08, 0.175), 0.009, 0.012, M["steel"], "Z", 24, 0.001)
    register("part.engine.block", (0, 0, 0), (0, 0, 0), (0, 0.66, 0))


def build_crankcase():
    pan = box("carter-estampado", (0, -0.065, 0), (0.54, 0.11, 0.29), M["steel_dark"], 0.008)
    cutter = box("carter-interior", (0, -0.035, 0), (0.50, 0.10, 0.25), None, 0)
    boolean(pan, cutter)
    box("carter-flange", (0, -0.004, 0), (0.555, 0.012, 0.305), M["steel"], 0.002)
    box("sump-profundo", (-0.05, -0.13, 0), (0.35, 0.045, 0.23), M["steel_dark"], 0.008)
    for z in [-0.075, 0.0, 0.075]:
        box("nervura-fundo", (-0.05, -0.153, z), (0.29, 0.006, 0.008), M["steel"], 0.0015)
    for x in [-0.2, 0.2]:
        box("nervura-lateral", (x, -0.06, 0.148), (0.08, 0.055, 0.004), M["steel_dark"], 0.002)
        box("nervura-lateral", (x, -0.06, -0.148), (0.08, 0.055, 0.004), M["steel_dark"], 0.002)
    for x in [-0.23, -0.14, -0.05, 0.04, 0.13, 0.22]:
        for z in [-0.137, 0.137]:
            bolt("carter-parafuso", (x, 0.005, z), 0.005, 0.012, M["zinc"], "Y", thread=False)
    register("part.engine.crankcase", (0, -0.11, 0), (0, -1.0, 0), (0, -0.26, 0))


def build_crankcase_plug():
    cyl("bujao-rosca", (0.12, -0.165, 0.09), 0.007, 0.018, M["steel_dark"], "Y", 24, 0.0005)
    helix("bujao-helice", (0.12, -0.165, 0.09), 0.0072, 0.0015, 8, 0.0007, M["steel"], "Y")
    torus("bujao-anel-cobre", (0.12, -0.176, 0.09), 0.009, 0.0015, M["copper"], "Y")
    cyl("bujao-hex", (0.12, -0.182, 0.09), 0.010, 0.010, M["zinc"], "Y", 6, 0.001)
    register("part.engine.crankcase-plug", (0.12, -0.18, 0.09), (0, -1.0, 0), (0, -0.12, 0))


def build_crankcase_gasket():
    outer = box("junta-carter", (0, 0.001, 0), (0.552, 0.004, 0.302), M["gasket"], 0.002)
    inner = box("junta-carter-furo", (0, 0.001, 0), (0.48, 0.012, 0.23), None, 0)
    boolean(outer, inner)
    for x in [-0.23, -0.14, -0.05, 0.04, 0.13, 0.22]:
        for z in [-0.137, 0.137]:
            boolean(outer, cyl("junta-furo", (x, 0.001, z), 0.0032, 0.012, None, "Y", 16, 0))
    register("part.engine.crankcase-gasket", (0, 0.001, 0), (0, -1.0, 0), (0, -0.10, 0))


def build_head():
    head = box("cabecote-aluminio", (0, 0.292, 0), (0.55, 0.114, 0.30), M["alu"], 0.005)
    for x in BORE_X:
        for z, side in [(0.147, 1), (-0.147, -1)]:
            cyl("duto-admissao" if side > 0 else "duto-escape", (x, 0.282, z), 0.021, 0.04, M["alu"], "Z", 40, 0.002)
            cyl("duto-furo", (x, 0.282, z + side * 0.021), 0.0155, 0.003, M["iron_dark"], "Z", 32, 0)
        cyl("guia-vela", (x, 0.335, 0), 0.011, 0.05, M["steel"], "Y", 32, 0.001)
        cyl("vela-furo", (x, 0.36, 0), 0.006, 0.012, M["black"], "Y", 24, 0)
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
    cover = box("tampa-valvulas", (0, 0.397, 0), (0.51, 0.075, 0.27), M["alu_light"], 0.009)
    cutter = box("tampa-interior", (0, 0.372, 0), (0.47, 0.075, 0.23), None, 0)
    boolean(cover, cutter)
    box("tampa-flange", (0, 0.356, 0), (0.525, 0.012, 0.285), M["alu"], 0.002)
    for z in [-0.085, 0, 0.085]:
        box("tampa-nervura", (0, 0.437, z), (0.42, 0.012, 0.014), M["alu"], 0.003)
    for x in [-0.21, 0.21]:
        box("tampa-reforco-transversal", (x, 0.437, 0), (0.014, 0.012, 0.20), M["alu"], 0.003)
    for x in [-0.22, -0.11, 0, 0.11, 0.22]:
        for z in [-0.126, 0.126]:
            torus("tampa-arruela-borracha", (x, 0.365, z), 0.009, 0.003, M["rubber"], "Y")
            bolt("tampa-parafuso", (x, 0.368, z), 0.005, 0.012, M["zinc"], "Y", thread=False)
    cyl("bocal-oleo", (0.15, 0.443, -0.045), 0.027, 0.018, M["alu"], "Y", 48, 0.002)
    cyl("tampa-oleo", (0.15, 0.457, -0.045), 0.032, 0.016, M["black"], "Y", 48, 0.002)
    for i in range(24):
        a = i * 2 * math.pi / 24
        box("tampa-oleo-knurl", (0.15 + 0.032 * math.cos(a), 0.457, -0.045 + 0.032 * math.sin(a)), (0.003, 0.014, 0.003), M["black"], 0.0005)
    cyl("respiro", (-0.19, 0.438, 0.06), 0.009, 0.035, M["black"], "Y", 24, 0.001)
    tube("mangueira-respiro", [(-0.19, 0.455, 0.06), (-0.22, 0.47, 0.075), (-0.27, 0.45, 0.13)], 0.008, M["rubber"])
    register("part.engine.valve-cover", (0, 0.397, 0), (0, 1.4, 0), (0, 0.26, 0))


def build_valve_cover_gasket():
    outer = box("junta-tampa", (0, 0.353, 0), (0.52, 0.008, 0.28), M["rubber"], 0.003)
    boolean(outer, box("junta-tampa-furo", (0, 0.353, 0), (0.46, 0.02, 0.22), None, 0))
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
    register("part.engine.connecting-rod", (0, 0.07, 0), (0, -1.1, 0), (0, 0.28, 0))


def build_oil_pump():
    box("bomba-corpo", (0.14, 0.045, 0.155), (0.065, 0.045, 0.055), M["alu"], 0.005)
    cyl("bomba-tampa", (0.14, 0.045, 0.185), 0.028, 0.008, M["alu_light"], "Z", 40, 0.001)
    bolt_circle("bomba-parafusos", (0.14, 0.045, 0.191), 0.022, 4, 0.003, 0.009, "Z")
    cyl("bomba-eixo", (0.14, 0.068, 0.155), 0.006, 0.03, M["steel"], "Y", 24, 0.0005)
    tube("bomba-pescoco", [(0.14, 0.03, 0.16), (0.14, -0.015, 0.16), (0.10, -0.075, 0.12)], 0.009, M["steel_dark"])
    box("bomba-peneira", (0.10, -0.083, 0.12), (0.055, 0.012, 0.04), M["steel_dark"], 0.003)
    for i in range(6):
        box("bomba-peneira-malha", (0.10, -0.09, 0.103 + i * 0.006), (0.048, 0.002, 0.0015), M["steel"], 0.0003)
    register("part.engine.oil-pump", (0.14, 0.045, 0.155), (0.5, -1.0, 0.35), (0, 0.24, 0))


def build_oil_filter():
    lathe_y(
        "filtro-lata",
        [(0.0, -0.045), (0.027, -0.045), (0.030, -0.040), (0.030, 0.035), (0.028, 0.041), (0.0, 0.041)],
        M["filter"],
        (0.17, 0.08, 0.20),
        64,
    ).rotation_euler.x = math.pi / 2
    torus("filtro-costura", (0.17, 0.08, 0.238), 0.029, 0.002, M["steel"], "Z")
    cyl("filtro-banda", (0.17, 0.08, 0.205), 0.0303, 0.022, M["filter_band"], "Z", 64, 0.0005)
    torus("filtro-borracha", (0.17, 0.08, 0.158), 0.023, 0.0025, M["rubber"], "Z")
    cyl("filtro-rosca", (0.17, 0.08, 0.157), 0.009, 0.004, M["steel_dark"], "Z", 24, 0)
    for i in range(6):
        a = i * math.pi / 3
        cyl("filtro-entrada", (0.17 + 0.017 * math.cos(a), 0.08 + 0.017 * math.sin(a), 0.157), 0.003, 0.003, M["black"], "Z", 16, 0)
    register("part.engine.oil-filter", (0.17, 0.08, 0.20), (0.75, -0.7, 0.8), (0, 0.22, 0))


def build_dipstick():
    tube("varetа-tubo".replace("а", "a"), [(0.19, 0.08, 0.14), (0.20, 0.22, 0.15), (0.22, 0.37, 0.16)], 0.004, M["steel_dark"])
    cyl("vareta-guia", (0.22, 0.37, 0.16), 0.007, 0.02, M["black"], "Y", 24, 0.0008)
    torus("vareta-argola", (0.22, 0.397, 0.16), 0.014, 0.004, M["yellow"], "Y")
    box("vareta-lamina", (0.19, 0.10, 0.14), (0.006, 0.16, 0.0018), M["steel"], 0.0003)
    for y in [0.055, 0.075]:
        box("vareta-marca", (0.19, y, 0.141), (0.005, 0.0012, 0.0005), M["black"], 0.0001)
    register("part.engine.dipstick", (0.19, 0.22, 0.14), (0.7, 0.5, 0.65), (0, 0.42, 0))


def build_water_pump():
    box("bomba-agua-corpo", (-0.31, 0.13, 0.10), (0.075, 0.09, 0.085), M["alu"], 0.006)
    cyl("bomba-agua-voluta", (-0.345, 0.13, 0.10), 0.042, 0.035, M["alu"], "X", 56, 0.003)
    cyl("bomba-agua-flange", (-0.368, 0.13, 0.10), 0.028, 0.012, M["alu_light"], "X", 40, 0.001)
    cyl("bomba-agua-polia", (-0.385, 0.13, 0.10), 0.055, 0.018, M["steel_dark"], "X", 56, 0.001)
    for z in [-0.018, 0.018]:
        box("bomba-agua-canal-polia", (-0.395, 0.13, 0.10 + z), (0.003, 0.105, 0.004), M["black"], 0.0005)
    bolt("bomba-agua-cubo", (-0.399, 0.13, 0.10), 0.009, 0.018, M["zinc"], "X", thread=False)
    cyl("bomba-agua-entrada", (-0.30, 0.10, 0.155), 0.017, 0.045, M["alu"], "Z", 32, 0.002)
    cyl("bomba-agua-saida", (-0.30, 0.19, 0.10), 0.014, 0.045, M["alu"], "Y", 32, 0.002)
    for dx, dy in [(-0.03, -0.03), (0.03, -0.03), (-0.03, 0.03), (0.03, 0.03)]:
        bolt("bomba-agua-parafuso", (-0.30 + dx, 0.13 + dy, 0.142), 0.005, 0.014, M["zinc"], "Z", thread=False)
    register("part.engine.water-pump", (-0.31, 0.13, 0.10), (-1.0, -0.2, 0.65), (0, 0.30, 0))


def build_intake_manifold():
    for x in BORE_X:
        tube(
            "adm-corredor",
            [(x, 0.282, 0.155), (x * 0.9, 0.30, 0.205), (x * 0.55, 0.34, 0.24), (x * 0.25, 0.35, 0.25)],
            0.018,
            M["alu"],
        )
        cyl("adm-flange", (x, 0.282, 0.151), 0.025, 0.006, M["alu_light"], "Z", 32, 0.001)
    box("adm-plenum", (0, 0.35, 0.25), (0.30, 0.075, 0.09), M["alu"], 0.008)
    box("adm-flange-borboleta", (0, 0.393, 0.25), (0.115, 0.012, 0.105), M["alu_light"], 0.003)
    for x in [-0.045, 0.045]:
        for z in [0.215, 0.285]:
            bolt("adm-parafuso", (x, 0.402, z), 0.005, 0.014, M["zinc"], "Y", thread=False)
    cyl("adm-vacuo", (0.10, 0.355, 0.295), 0.004, 0.025, M["copper"], "Z", 20, 0.0006)
    register("part.engine.intake-manifold", (0, 0.33, 0.22), (0, 0.2, 1.1), (0, 0.48, 0.18))


def build_throttle_body():
    cyl("tbi-corpo", (0, 0.43, 0.25), 0.043, 0.065, M["alu"], "Y", 64, 0.003)
    cyl("tbi-bocal", (0, 0.472, 0.25), 0.052, 0.018, M["alu_light"], "Y", 64, 0.002)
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
        tube("tbi-mangueira", [(0.06, 0.47, z), (0.10, 0.47, z + 0.02), (0.16, 0.43, z + 0.02)], 0.004, M["rubber"])
    for x in [-0.045, 0.045]:
        for z in [0.205, 0.295]:
            bolt("tbi-parafuso", (x, 0.405, z), 0.005, 0.018, M["zinc"], "Y", thread=False)
    register("part.engine.throttle-body", (0, 0.43, 0.25), (0, 0.5, 1.3), (0, 0.32, 0))


def build_exhaust_manifold():
    for x in BORE_X:
        tube(
            "esc-corredor",
            [(x, 0.282, -0.155), (x * 0.95, 0.26, -0.21), (x * 0.65, 0.21, -0.26), (x * 0.25, 0.18, -0.28)],
            0.020,
            M["iron_dark"],
        )
        cyl("esc-flange", (x, 0.282, -0.151), 0.024, 0.006, M["iron"], "Z", 32, 0.001)
    cyl("esc-coletor", (0, 0.18, -0.28), 0.035, 0.16, M["iron_dark"], "X", 48, 0.004)
    box("esc-flange-saida", (0, 0.18, -0.315), (0.09, 0.075, 0.01), M["iron"], 0.003)
    for x in [-0.032, 0, 0.032]:
        bolt("esc-prisioneiro", (x, 0.18, -0.325), 0.005, 0.025, M["zinc"], "Z", thread=False)
    tube("esc-downpipe", [(0, 0.18, -0.33), (0, 0.13, -0.36), (0, 0.07, -0.36)], 0.027, M["steel_dark"])
    register("part.engine.exhaust-manifold", (0, 0.24, -0.22), (0, 0.2, -1.1), (0, 0.48, -0.2))


def build_engine_mount():
    box("coxim-suporte", (0.18, -0.05, -0.175), (0.09, 0.065, 0.012), M["steel_dark"], 0.003)
    cyl("coxim-borracha", (0.18, -0.05, -0.195), 0.030, 0.055, M["rubber"], "Z", 48, 0.003)
    cyl("coxim-tubo", (0.18, -0.05, -0.195), 0.010, 0.065, M["steel"], "Z", 32, 0.001)
    bolt("coxim-parafuso", (0.18, -0.05, -0.23), 0.009, 0.045, M["zinc"], "Z", thread=False)
    for x in [0.15, 0.21]:
        bolt("coxim-fixacao", (x, -0.02, -0.17), 0.007, 0.022, M["zinc"], "Y", thread=False)
    register("part.engine.engine-mount", (0.18, -0.05, -0.195), (0.4, -0.6, -0.85), (0, 0.28, 0))


def build_flywheel():
    cyl("volante-disco", (0.315, 0.035, 0), 0.138, 0.026, M["steel_dark"], "X", 96, 0.002)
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

MANIFEST_OUT.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")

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
scene.render.filepath = str(OUT / "ap1600-assembled.png")
bpy.ops.render.render(write_still=True)

for p in PARTS:
    part_objects[p["id"]].location = (Vector(p["origin"]) + Vector(p["explode"]) * 0.65) * U
cam_data.ortho_scale = 4.4
cam.location = (-2.5, -2.8, 1.7)
cam.rotation_euler = (Vector((0, 0, 0.28)) - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.render.filepath = str(OUT / "ap1600-exploded.png")
bpy.ops.render.render(write_still=True)
print("[AP1600] previews renderizados", flush=True)
