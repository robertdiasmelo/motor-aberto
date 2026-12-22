"""Motor Aberto — underbody/suspension/brakes/exhaust/fuel/transmission GLB.

Gera `apps/web/public/models/vehicles/gol-1995-cli-16/underbody.glb` com nós `system.<id>` nas
coordenadas do Gol G2 (frente −X, solo em Y=0, chão em ~0,14 m):
- system.body: assoalho estampado, túnel, travessas, escudos térmicos;
- system.exhaust: downpipe, catalisador, tubulação, silencioso, ponteira;
- system.fuel: tanque estampado, cintas, pescoço, linhas e filtro;
- system.transmission: câmbio 5m, embreagem, diferenciais e homocinéticas;
- system.suspension: McPherson, braços, barras, direção e eixo traseiro;
- system.brakes: discos, pinças, tambores, linhas, cilindro mestre e booster;
- system.cooling: radiador com aletas/tanques, ventoinha, hoses, abraçadeiras e reservatório;
- system.lubrication: cárter com parafusos, bujão, filtro de óleo, vareta e sensores;
- system.ignition: bateria com terminais/cabos, bobina, distribuidor, velas/cabos e caixa elétrica.

Uso (Blender 4.3 headless):
  blender --background --factory-startup --python tools/blender/build_underbody.py
"""

from __future__ import annotations

import math
import os
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "apps" / "web" / "public" / "models" / "vehicles" / "gol-1995-cli-16"
OUT.mkdir(parents=True, exist_ok=True)

FRONT_AXLE = -1.1435
REAR_AXLE = 1.3245
WHEEL_Y = 0.2876
FRONT_TRACK_HALF = 0.694
REAR_TRACK_HALF = 0.692

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

GROUPS: dict[str, list[bpy.types.Object]] = {}
CURRENT_GROUP = "body"


def set_group(group: str):
    global CURRENT_GROUP
    CURRENT_GROUP = group
    GROUPS.setdefault(group, [])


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
    "undercoat": material("Fundo protetor (antivibração)", "#30343a", 0.08, 0.76),
    "floor": material("Aço estampado do assoalho", "#5b626a", 0.56, 0.56),
    "floor_light": material("Aço estampado claro", "#727a83", 0.6, 0.46),
    "steel": material("Aço usinado", "#b0b8c0", 0.88, 0.26),
    "steel_dark": material("Aço forjado escuro", "#5f666f", 0.74, 0.4),
    "zinc": material("Parafusos zincados", "#c0c6cc", 0.86, 0.26),
    "exhaust": material("Aço inox do escape", "#bcc3c9", 0.9, 0.26),
    "exhaust_mid": material("Aço aluminizado", "#8d949b", 0.84, 0.36),
    "muffler": material("Silencioso aluminizado", "#c3c9ce", 0.82, 0.32),
    "cast": material("Ferro fundido", "#4f555c", 0.68, 0.58),
    "alu": material("Alumínio fundido", "#8d97a0", 0.74, 0.4),
    "alu_light": material("Alumínio usinado", "#adb6be", 0.78, 0.3),
    "rubber": material("Borracha", "#141619", 0.0, 0.9),
    "bush": material("Bucha de borracha", "#22252a", 0.02, 0.82),
    "spring": material("Mola de aço", "#6a727b", 0.7, 0.32),
    "shock": material("Amortecedor preto", "#2e3238", 0.28, 0.5),
    "tank": material("Tanque de combustível preto", "#26292e", 0.14, 0.62),
    "tank_rib": material("Ressalto do tanque", "#3a3f46", 0.12, 0.58),
    "brake": material("Disco de freio usinado", "#b2b9bf", 0.94, 0.22),
    "drum": material("Tambor de freio fundido", "#40464d", 0.72, 0.48),
    "caliper": material("Pinça de freio", "#343b42", 0.5, 0.4),
    "caliper_red": material("Pinça pintada", "#8f2b26", 0.38, 0.34),
    "line": material("Tubulação de freio/combustível", "#b28a5e", 0.82, 0.3),
    "line_steel": material("Tubulação de aço", "#8c949c", 0.86, 0.3),
    "plastic": material("Plástico preto", "#191b1e", 0.05, 0.52),
    "plastic_gray": material("Plástico cinza", "#505a63", 0.05, 0.48),
    "label_white": material("Reservatório translúcido", "#cec9b7", 0.1, 0.35),
    "copper": material("Cobre/latão", "#b27a43", 0.84, 0.3),
    "radiator": material("Núcleo do radiador", "#6f7881", 0.72, 0.44),
    "plastic_satin": material("Plástico semibrilho", "#1d2024", 0.06, 0.4),
    "oil_filter": material("Filtro de óleo", "#1b3b60", 0.38, 0.42),
    "yellow_handle": material("Puxador amarelo", "#d1a12a", 0.12, 0.46),
    "battery": material("Caixa de bateria", "#17191d", 0.04, 0.62),
    "cable_red": material("Cabo vermelho", "#9c2b23", 0.04, 0.5),
    "cable_black": material("Cabo preto", "#141619", 0.04, 0.55),
    "ceramic": material("Cerâmica de vela", "#d7d3c6", 0.04, 0.34),
    "friction": material("Pastilha de freio", "#45423d", 0.04, 0.78),
    "lining": material("Lona de freio", "#6b523a", 0.04, 0.82),
}


def finish(obj, mat=None, bevel=0.0, segments=None, smooth=True):
    if mat is not None:
        obj.data.materials.append(mat)
    if bevel > 0:
        if segments is None:
            # Micro-arestas (parafusos, abraçadeiras, frisos) usam 1 segmento;
            # arestas médias 2; peças-herói (0,5 cm+) 3 para o realce de aresta
            # sobreviver à simplificação do gltfpack.
            segments = 3 if bevel >= 0.005 else 2 if bevel >= 0.0025 else 1
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.use_clamp_overlap = True
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
        mod = obj.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
        mod.weight = 50
        bpy.context.view_layer.objects.active = obj
        try:
            bpy.ops.object.modifier_apply(modifier=mod.name)
        except RuntimeError:
            obj.modifiers.remove(mod)
    GROUPS[CURRENT_GROUP].append(obj)
    return obj


def box(name, center, size, mat, bevel=0.003, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(center))
    obj = bpy.context.object
    obj.name = name
    obj.scale = Vector(size)
    if rot:
        obj.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, mat, bevel)


def cyl(name, center, radius, depth, mat, axis="Y", vertices=40, bevel=0.0015, radius2=None):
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
            vertices=vertices, radius=radius, depth=depth, location=Vector(center), rotation=rot
        )
    obj = bpy.context.object
    obj.name = name
    return finish(obj, mat, bevel)


def rod(name, a, b, radius, mat, vertices=24, bevel=0.001):
    a, b = Vector(a), Vector(b)
    d = b - a
    obj = cyl(name, (a + b) / 2, radius, d.length, mat, "Y", vertices, bevel)
    obj.rotation_euler = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler()
    return obj


def torus(name, center, major, minor, mat, axis="Y", segments=48, minor_segments=10):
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


def sphere(name, center, radius, mat, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=radius, location=Vector(center))
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, mat, 0)


def tube(name, points, radius, mat, closed=False, poly=False, resolution=8, bevel_res=2):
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


def helix(name, center, radius, pitch, turns, wire, mat, axis="Y"):
    steps = max(32, int(turns * 20))
    pts = []
    for i in range(steps + 1):
        t = i / steps
        a = t * turns * 2 * math.pi
        h = (t - 0.5) * turns * pitch
        if axis == "Y":
            pts.append((center[0] + radius * math.cos(a), center[1] + h, center[2] + radius * math.sin(a)))
        elif axis == "X":
            pts.append((center[0] + h, center[1] + radius * math.cos(a), center[2] + radius * math.sin(a)))
        else:
            pts.append((center[0] + radius * math.cos(a), center[1] + radius * math.sin(a), center[2] + h))
    return tube(name, pts, wire, mat, poly=True, bevel_res=2)


def bolt(name, center, radius=0.008, length=0.022, mat=None, axis="Y"):
    mat = mat or M["zinc"]
    direction = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}[axis]
    c = Vector(center)
    cyl(name + "-shaft", c, radius * 0.6, length, mat, axis, 16, 0.0005)
    cyl(name + "-washer", c + direction * (length * 0.45), radius * 1.35, radius * 0.35, mat, axis, 20, 0.0005)
    cyl(name + "-head", c + direction * (length * 0.45 + radius * 0.65), radius, radius * 1.05, mat, axis, 6, 0.0008)


def bolt_circle(name, center, radius, count, br=0.006, length=0.014, axis="X", mat=None):
    for i in range(count):
        a = i * 2 * math.pi / count
        if axis == "X":
            p = (center[0], center[1] + radius * math.cos(a), center[2] + radius * math.sin(a))
        elif axis == "Y":
            p = (center[0] + radius * math.cos(a), center[1], center[2] + radius * math.sin(a))
        else:
            p = (center[0] + radius * math.cos(a), center[1] + radius * math.sin(a), center[2])
        bolt(f"{name}-{i}", p, br, length, mat, axis)


def boolean(obj, cutter, operation="DIFFERENCE"):
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new("Boolean", "BOOLEAN")
    mod.operation = operation
    mod.solver = "EXACT"
    mod.object = cutter
    bpy.ops.object.modifier_apply(modifier=mod.name)
    if cutter in GROUPS[CURRENT_GROUP]:
        GROUPS[CURRENT_GROUP].remove(cutter)
    bpy.data.objects.remove(cutter, do_unlink=True)
    return obj


def cv_boot(name, a, b, r1, r2, mat=None):
    mat = mat or M["rubber"]
    a, b = Vector(a), Vector(b)
    d = b - a
    length = d.length
    direction = d.normalized()
    # three bellows rings along the shaft
    for i, t in enumerate((0.18, 0.5, 0.82)):
        r = r1 + (r2 - r1) * t
        center = a + d * t
        obj = torus(f"{name}-bellows-{i}", tuple(center), r, r * 0.34, mat, "Y")
        obj.rotation_euler = Vector((0, 0, 1)).rotation_difference(direction).to_euler()
    # soft cone core
    obj = cyl(
        name + "-core",
        tuple((a + b) / 2),
        max(r1, r2) * 0.76,
        length,
        mat,
        "Y",
        24,
        0.001,
        radius2=min(r1, r2) * 0.56,
    )
    obj.rotation_euler = Vector((0, 0, 1)).rotation_difference(direction).to_euler()
    # clamps
    for p, r in ((a, r1), (b, r2)):
        clamp = torus(name + "-clamp", tuple(p), r * 0.82, 0.0025, M["steel"], "Y")
        clamp.rotation_euler = Vector((0, 0, 1)).rotation_difference(direction).to_euler()


def _finish_mesh(name, verts, faces, mat, bevel=0.002, smooth=True):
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
    return finish(obj, mat, bevel, smooth=smooth)


def hollow_disc(name, center, r_outer, r_inner, depth, mat, axis="X", segments=48, bevel=0.002):
    verts = []
    faces = []
    n = segments
    half = depth / 2.0
    for sign in (-1, 1):
        for r in (r_outer, r_inner):
            for i in range(n):
                a = math.tau * i / n
                lx, ly, lz = math.cos(a) * r, math.sin(a) * r, sign * half
                if axis == "X":
                    verts.append((center[0] + lz, center[1] + lx, center[2] + ly))
                elif axis == "Y":
                    verts.append((center[0] + lx, center[1] + lz, center[2] + ly))
                else:
                    verts.append((center[0] + lx, center[1] + ly, center[2] + lz))

    def idx(sign_idx, ring, i):
        return sign_idx * (2 * n) + ring * n + (i % n)

    for i in range(n):
        j = (i + 1) % n
        faces.append((idx(0, 0, i), idx(0, 0, j), idx(0, 1, j), idx(0, 1, i)))
        faces.append((idx(1, 0, i), idx(1, 1, i), idx(1, 1, j), idx(1, 0, j)))
        faces.append((idx(0, 0, i), idx(1, 0, i), idx(1, 0, j), idx(0, 0, j)))
        faces.append((idx(0, 1, i), idx(0, 1, j), idx(1, 1, j), idx(1, 1, i)))
    return _finish_mesh(name, verts, faces, mat, bevel)


def arc_prism(name, center, r_inner, r_outer, depth, start, end, mat, segments=14, bevel=0.002):
    verts = []
    faces = []
    half = depth / 2.0
    m = segments
    for sign in (-1, 1):
        for i in range(m + 1):
            a = start + (end - start) * i / m
            verts.append((center[0] + math.cos(a) * r_outer, center[1] + math.sin(a) * r_outer, center[2] + sign * half))
        for i in range(m + 1):
            a = start + (end - start) * i / m
            verts.append((center[0] + math.cos(a) * r_inner, center[1] + math.sin(a) * r_inner, center[2] + sign * half))
    stride = 2 * (m + 1)

    def idx(sign_idx, ring, i):
        return sign_idx * stride + ring * (m + 1) + i

    for i in range(m):
        faces.append((idx(0, 0, i), idx(0, 0, i + 1), idx(0, 1, i + 1), idx(0, 1, i)))
        faces.append((idx(1, 0, i), idx(1, 1, i), idx(1, 1, i + 1), idx(1, 0, i + 1)))
        faces.append((idx(0, 0, i), idx(1, 0, i), idx(1, 0, i + 1), idx(0, 0, i + 1)))
        faces.append((idx(0, 1, i), idx(0, 1, i + 1), idx(1, 1, i + 1), idx(1, 1, i)))
    for i in (0, m):
        faces.append((idx(0, 0, i), idx(0, 1, i), idx(1, 1, i), idx(1, 0, i)))
    return _finish_mesh(name, verts, faces, mat, bevel)


# ---------------------------------------------------------------- BODY / FLOOR PAN
def build_floor():
    set_group("body")
    pan = box("assoalho-estampado", (0, 0.139, 0), (3.62, 0.012, 1.52), M["undercoat"], 0.004)
    # wheel arch cutouts only at the sides
    for axle_x in (FRONT_AXLE, REAR_AXLE):
        for side in (-1, 1):
            cutter = cyl(
                "corte-caixa-roda",
                (axle_x, WHEEL_Y, side * 0.71),
                0.385,
                0.62,
                None,
                "Z",
                48,
                0,
            )
            boolean(pan, cutter)
    # transmission tunnel (bulge down)
    box("tunel-transmissao", (-0.22, 0.119, 0), (1.95, 0.052, 0.23), M["floor"], 0.018)
    box("tunel-reforco", (-0.22, 0.109, 0), (1.65, 0.012, 0.14), M["undercoat"], 0.005)
    # longitudinal stamped ribs
    for side in (-1, 1):
        for z in (0.17, 0.31, 0.45, 0.58):
            for x0, x1 in ((-0.85, 0.25), (0.35, 0.72)):
                box(
                    "ressalto-longitudinal",
                    ((x0 + x1) / 2, 0.131, side * z),
                    (x1 - x0, 0.008, 0.022),
                    M["floor_light"],
                    0.004,
                )
    # crossmembers
    for x, width in ((-0.88, 1.48), (-0.34, 1.46), (0.22, 1.46), (0.62, 1.46), (1.12, 1.32)):
        box("travessa-assoalho", (x, 0.122, 0), (0.055, 0.025, width), M["floor"], 0.008)
        for side in (-1, 1):
            bolt("travessa-parafuso", (x, 0.11, side * (width / 2 - 0.05)), 0.006, 0.018, M["zinc"], "Y")
    # side rails / jacking points
    for side in (-1, 1):
        box("longarina-lateral", (-0.1, 0.126, side * 0.735), (2.35, 0.04, 0.035), M["steel_dark"], 0.01)
        for x in (-0.95, 0.95):
            box("ponto-macaco", (x, 0.113, side * 0.735), (0.075, 0.028, 0.07), M["steel"], 0.006)
            bolt("macaco-parafuso", (x, 0.098, side * 0.735), 0.008, 0.014, M["zinc"], "Y")
    # floor seam rivets
    for side in (-1, 1):
        for x in (-1.3, -0.6, 0.1, 0.75, 1.45):
            cyl("rebite-assoalho", (x, 0.14, side * 0.68), 0.009, 0.004, M["steel"], "Y", 16, 0.0005)
    # spare wheel well / rear floor
    cyl("caixa-estepe", (1.56, 0.163, 0.0), 0.215, 0.045, M["floor"], "Y", 48, 0.006)
    torus("caixa-estepe-aba", (1.56, 0.142, 0.0), 0.215, 0.007, M["steel_dark"], "Y")
    cyl("caixa-estepe-centro", (1.56, 0.137, 0.0), 0.07, 0.01, M["undercoat"], "Y", 32, 0.002)
    # heat shields above exhaust path
    for x, z, length in ((-0.55, -0.37, 0.46), (0.15, -0.37, 0.55), (1.05, -0.54, 0.62)):
        box("escudo-termico", (x, 0.157, z), (length, 0.008, 0.17), M["exhaust_mid"], 0.004)
        for dx in (-length * 0.35, length * 0.35):
            cyl("escudo-rebite", (x + dx, 0.151, z), 0.006, 0.003, M["steel"], "Y", 12, 0.0005)
    # front and rear tow eyes / subframe mounting
    for x, dirx in ((-1.73, -1), (1.78, 1)):
        box("suporte-reboque", (x, 0.16, 0.42 * dirx), (0.06, 0.035, 0.08), M["steel_dark"], 0.006)


# ---------------------------------------------------------------- EXHAUST
def build_exhaust():
    set_group("exhaust")
    # manifold/downpipe flange and flexible coupling
    box("escape-flange-coletor", (-1.45, 0.345, -0.245), (0.012, 0.105, 0.12), M["exhaust_mid"], 0.004, (0.4, 0, 0.25))
    for dy in (-0.035, 0.035):
        bolt("escape-flange-parafuso", (-1.462, 0.345 + dy, -0.245), 0.0065, 0.026, M["zinc"], "X")
    tube(
        "escape-downpipe",
        [(-1.44, 0.34, -0.245), (-1.36, 0.265, -0.29), (-1.27, 0.20, -0.345), (-1.14, 0.178, -0.37)],
        0.026,
        M["exhaust_mid"],
    )
    # flex braid
    cyl("escape-flexivel", (-1.07, 0.176, -0.372), 0.034, 0.12, M["exhaust"], "X", 32, 0.003)
    for x in (-1.115, -1.105, -1.095, -1.085, -1.075, -1.065, -1.055, -1.045, -1.035):
        torus("escape-flexivel-malha", (x, 0.176, -0.372), 0.034, 0.0035, M["exhaust_mid"], "X", 28, 6)
    cyl("escape-flexivel-tranca", (-1.13, 0.176, -0.372), 0.036, 0.022, M["steel"], "X", 28, 0.002)
    # catalytic converter
    cyl("catalisador-corpo", (-0.64, 0.18, -0.375), 0.052, 0.34, M["exhaust_mid"], "X", 40, 0.004)
    cyl("catalisador-cone-frontal", (-0.87, 0.179, -0.375), 0.034, 0.10, M["exhaust_mid"], "X", 32, 0.002, radius2=0.052)
    cyl("catalisador-cone-traseiro", (-0.41, 0.179, -0.375), 0.052, 0.10, M["exhaust_mid"], "X", 32, 0.002, radius2=0.034)
    for x, r in ((-0.82, 0.056), (-0.46, 0.056)):
        torus("catalisador-cinta", (x, 0.18, -0.375), r, 0.006, M["exhaust"], "X", 36, 8)
        for z in (-0.33, -0.42):
            bolt("catalisador-suporte", (x, 0.18, z), 0.005, 0.03, M["steel"], "Z")
    for idx, x in enumerate((-0.78, -0.70, -0.62, -0.54, -0.50)):
        torus(f"catalisador-ressalto-{idx}", (x, 0.18, -0.375), 0.0525, 0.0025, M["exhaust"], "X", 36, 6)
    cyl("catalisador-bocal-entrada", (-0.91, 0.179, -0.375), 0.024, 0.05, M["exhaust"], "X", 24, 0.002)
    cyl("catalisador-bocal-saida", (-0.37, 0.179, -0.375), 0.024, 0.05, M["exhaust"], "X", 24, 0.002)
    box("catalisador-escudo-termico", (-0.64, 0.233, -0.375), (0.24, 0.004, 0.07), M["exhaust"], 0.002)
    cyl("catalisador-boss-sonda", (-0.72, 0.231, -0.375), 0.014, 0.018, M["steel_dark"], "Y", 16, 0.002)
    tube("escape-tubo-medio", [(-0.36, 0.178, -0.375), (0.15, 0.17, -0.375), (0.55, 0.17, -0.39), (0.78, 0.18, -0.52)], 0.025, M["exhaust"])
    # small middle resonator
    cyl("escape-ressonador", (0.12, 0.17, -0.375), 0.047, 0.28, M["exhaust_mid"], "X", 36, 0.004)
    cyl("escape-ressonador-cone-a", (-0.07, 0.17, -0.375), 0.025, 0.08, M["exhaust_mid"], "X", 24, 0.002, radius2=0.047)
    cyl("escape-ressonador-cone-b", (0.31, 0.17, -0.375), 0.047, 0.08, M["exhaust_mid"], "X", 24, 0.002, radius2=0.025)
    # pipe squeezes around tank to left/rear
    tube("escape-tubo-traseiro", [(0.72, 0.18, -0.50), (0.98, 0.195, -0.56), (1.16, 0.20, -0.56)], 0.024, M["exhaust"])
    # rear oval muffler
    box("silencioso-traseiro", (1.43, 0.205, -0.56), (0.56, 0.17, 0.26), M["muffler"], 0.065, None)
    # seam weld around muffler
    for x in (1.29, 1.57):
        box("silencioso-cinta", (x, 0.205, -0.56), (0.016, 0.182, 0.272), M["exhaust"], 0.006)
    torus("silencioso-bocal-entrada", (1.153, 0.20, -0.56), 0.031, 0.005, M["exhaust"], "X", 28, 8)
    torus("silencioso-bocal-saida", (1.708, 0.20, -0.56), 0.031, 0.005, M["exhaust"], "X", 28, 8)
    # tailpipe with chrome tip
    tube("escape-ponteira", [(1.70, 0.20, -0.56), (1.80, 0.195, -0.575), (1.87, 0.19, -0.62)], 0.025, M["exhaust"])
    cyl("escape-ponteira-cromada", (1.855, 0.19, -0.612), 0.031, 0.085, M["steel"], "X", 32, 0.003)
    cyl("escape-ponteira-furo", (1.899, 0.19, -0.612), 0.023, 0.004, M["undercoat"], "X", 28, 0)
    # hangers, rubber rings and clamps
    for x, z, y in ((0.15, -0.375, 0.17), (0.95, -0.56, 0.195), (1.37, -0.56, 0.205), (1.62, -0.56, 0.205), (1.05, -0.375, 0.175)):
        torus("escape-abracadeira", (x, y, z), 0.032, 0.005, M["steel"], "X", 24, 6)
        rod("escape-suporte", (x, y + 0.025, z), (x, y + 0.085, z), 0.004, M["steel"])
        torus("escape-coxim-borracha", (x, y + 0.075, z), 0.018, 0.007, M["rubber"], "Z", 20, 8)
    # bolts on pipe flanges
    for x in (-0.34, 0.36):
        cyl("escape-flange-tubo", (x, 0.175, -0.375), 0.035, 0.012, M["exhaust"], "X", 28, 0.002)
        for dy in (-0.04, 0.04):
            bolt("escape-flange-tubo-parafuso", (x, 0.175 + dy, -0.375), 0.005, 0.022, M["zinc"], "Z")
    # sonda lambda rosqueada no downpipe, com cerâmica, conector e chicote
    cyl("ignicao-sonda-lambda-boss", (-1.37, 0.292, -0.27), 0.024, 0.014, M["steel_dark"], "Y", 24, 0.004)
    cyl("ignicao-sonda-lambda-corpo", (-1.37, 0.342, -0.27), 0.015, 0.085, M["steel"], "Y", 24, 0.002)
    for idx, y in enumerate((0.31, 0.32, 0.33)):
        torus(f"ignicao-sonda-lambda-filete-{idx}", (-1.37, y, -0.27), 0.0165, 0.0022, M["steel_dark"], "Y", 24, 6)
    cyl("ignicao-sonda-lambda-sextavado", (-1.37, 0.345, -0.27), 0.024, 0.022, M["zinc"], "Y", 6, 0.002)
    cyl("ignicao-sonda-lambda-ceramica", (-1.37, 0.405, -0.27), 0.016, 0.045, M["ceramic"], "Y", 24, 0.003)
    torus("ignicao-sonda-lambda-anel-a", (-1.37, 0.39, -0.27), 0.0165, 0.0025, M["steel"], "Y", 24, 6)
    torus("ignicao-sonda-lambda-anel-b", (-1.37, 0.42, -0.27), 0.0165, 0.0025, M["steel"], "Y", 24, 6)
    box("ignicao-sonda-lambda-conector", (-1.37, 0.452, -0.27), (0.042, 0.022, 0.032), M["plastic_satin"], 0.005)
    box("ignicao-sonda-lambda-conector-trava", (-1.37, 0.464, -0.251), (0.024, 0.010, 0.010), M["plastic_satin"], 0.002)
    tube(
        "ignicao-sonda-lambda-chicote",
        [(-1.37, 0.463, -0.285), (-1.405, 0.49, -0.31), (-1.46, 0.51, -0.33), (-1.52, 0.50, -0.34)],
        0.005,
        M["cable_black"],
    )


# ---------------------------------------------------------------- FUEL TANK & LINES
def build_fuel():
    set_group("fuel")
    # ------------------------------------------------------------ tanque de combustível
    box("tanque-combustivel", (0.98, 0.245, 0.0), (0.54, 0.20, 0.94), M["tank"], 0.065)
    box("tanque-etiqueta", (0.708, 0.26, 0.24), (0.003, 0.055, 0.11), M["label_white"], 0.001)
    for z in (-0.31, -0.15, 0.15, 0.31):
        box("tanque-ressalto-long", (0.98, 0.143, z), (0.42, 0.008, 0.026), M["tank_rib"], 0.006)
    for x in (0.84, 0.98, 1.12):
        box("tanque-ressalto-transv", (x, 0.143, 0.0), (0.028, 0.008, 0.72), M["tank_rib"], 0.006)
    for r in (0.13, 0.19):
        obj = torus("tanque-oval", (0.98, 0.141, 0.0), r, 0.008, M["tank_rib"], "Y", 48, 8)
        obj.scale = (1.0, 0.3, 1.45)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    cyl("tanque-boss", (0.98, 0.142, 0.0), 0.065, 0.014, M["tank_rib"], "Y", 36, 0.004)
    for x in (0.82, 1.14):
        box("tanque-cinta", (x, 0.248, 0.0), (0.035, 0.222, 0.965), M["steel"], 0.006)
        box("tanque-cinta-fundo", (x, 0.136, 0.0), (0.038, 0.012, 0.94), M["steel"], 0.004)
        for side in (-1, 1):
            box("tanque-cinta-orelha", (x, 0.335, side * 0.465), (0.05, 0.035, 0.055), M["steel_dark"], 0.006)
            bolt("tanque-cinta-parafuso", (x, 0.36, side * 0.465), 0.006, 0.018, M["zinc"], "Y")
    tube(
        "tanque-pescoco",
        [(1.22, 0.30, -0.42), (1.32, 0.40, -0.58), (1.24, 0.56, -0.68), (1.08, 0.70, -0.72)],
        0.024,
        M["rubber"],
    )
    torus("tanque-pescoco-abracadeira", (1.265, 0.47, -0.64), 0.031, 0.006, M["steel"], "X", 24, 8)
    # bocal e tampa ficam rentes à lataria (superfície em z ≈ -0,753)
    cyl("tanque-bocal", (1.05, 0.72, -0.725), 0.040, 0.04, M["steel"], "Z", 32, 0.004)
    cyl("tanque-tampa", (1.02, 0.72, -0.744), 0.044, 0.014, M["plastic"], "Z", 32, 0.003)

    # ------------------------------------------------------------ bomba de combustível (módulo no tanque)
    cyl("combustivel-bomba-corpo", (0.98, 0.265, 0.02), 0.052, 0.16, M["alu"], "Y", 36, 0.012)
    for idx, y in enumerate((0.205, 0.245, 0.285, 0.325)):
        torus(f"combustivel-bomba-ressalto-{idx}", (0.98, y, 0.02), 0.052, 0.0045, M["steel_dark"], "Y", 32, 8)
    cyl("combustivel-bomba-filtro", (0.98, 0.19, 0.02), 0.044, 0.026, M["label_white"], "Y", 28, 0.008)
    cyl("combustivel-bomba-base", (0.98, 0.345, 0.02), 0.056, 0.018, M["plastic_satin"], "Y", 32, 0.004)
    torus("combustivel-bomba-trava", (0.98, 0.357, 0.02), 0.061, 0.005, M["steel"], "Y", 36, 8)
    cyl("combustivel-bomba-flange", (0.98, 0.356, 0.02), 0.065, 0.012, M["plastic"], "Y", 32, 0.004)
    bolt_circle("combustivel-bomba-flange-parafuso", (0.98, 0.364, 0.02), 0.052, 6, 0.004, 0.01, "Y", M["zinc"])
    cyl("combustivel-bomba-saida", (0.98, 0.374, 0.055), 0.009, 0.026, M["steel"], "Y", 16, 0.002)
    cyl("combustivel-bomba-retorno", (0.98, 0.374, -0.02), 0.008, 0.026, M["steel"], "Y", 16, 0.002)
    box("combustivel-bomba-conector", (0.98, 0.371, 0.095), (0.028, 0.018, 0.022), M["plastic_satin"], 0.004)
    tube(
        "combustivel-bomba-chicote",
        [(0.98, 0.374, 0.095), (1.02, 0.39, 0.10), (1.05, 0.41, 0.08)],
        0.004,
        M["cable_black"],
    )

    # ------------------------------------------------------------ linhas de combustível
    tube(
        "combustivel-linha-alimentacao",
        [(0.72, 0.24, -0.18), (0.35, 0.16, -0.22), (-0.4, 0.16, -0.23), (-0.95, 0.19, -0.22), (-1.15, 0.30, -0.18)],
        0.0095,
        M["line"],
    )
    tube(
        "combustivel-linha-retorno",
        [(0.72, 0.22, -0.13), (0.25, 0.155, -0.17), (-0.5, 0.155, -0.18), (-0.95, 0.185, -0.17), (-1.14, 0.29, -0.14)],
        0.008,
        M["line_steel"],
    )
    tube(
        "combustivel-linha-evap",
        [(0.75, 0.27, -0.42), (0.4, 0.17, -0.31), (-0.3, 0.165, -0.3), (-0.95, 0.20, -0.25)],
        0.006,
        M["plastic_gray"],
    )
    for x, z in ((0.45, -0.21), (0.0, -0.21), (-0.55, -0.21), (-1.0, -0.2)):
        box("combustivel-clipe", (x, 0.155, z), (0.032, 0.022, 0.095), M["zinc"], 0.005)
    cyl("combustivel-linha-conector-motor", (-1.16, 0.305, -0.18), 0.016, 0.036, M["zinc"], "X", 16, 0.003)
    cyl("combustivel-linha-conector-retorno", (-1.155, 0.295, -0.14), 0.014, 0.036, M["zinc"], "X", 16, 0.003)
    cyl("combustivel-linha-conector-tanque", (0.735, 0.185, -0.20), 0.015, 0.034, M["zinc"], "X", 16, 0.003)

    # ------------------------------------------------------------ filtro de combustível
    cyl("combustivel-filtro", (0.56, 0.19, -0.27), 0.029, 0.105, M["alu_light"], "X", 32, 0.004)
    for idx, x in enumerate((0.506, 0.614)):
        cyl(f"combustivel-filtro-tampa-{idx}", (x, 0.19, -0.27), 0.031, 0.014, M["steel"], "X", 28, 0.003)
        cyl(
            f"combustivel-filtro-bocal-{idx}",
            (x + (-0.014 if idx == 0 else 0.014), 0.19, -0.27),
            0.014,
            0.022,
            M["steel_dark"],
            "X",
            20,
            0.002,
        )
    tube("combustivel-filtro-mangueira-a", [(0.49, 0.19, -0.27), (0.455, 0.19, -0.27), (0.42, 0.19, -0.265)], 0.008, M["rubber"])
    tube("combustivel-filtro-mangueira-b", [(0.64, 0.19, -0.27), (0.675, 0.188, -0.275), (0.71, 0.19, -0.285)], 0.008, M["rubber"])
    for idx, x in enumerate((0.466, 0.654)):
        torus(f"combustivel-filtro-abracadeira-{idx}", (x, 0.19, -0.27), 0.016, 0.003, M["zinc"], "X", 20, 6)
    torus("combustivel-filtro-cinta", (0.56, 0.19, -0.27), 0.031, 0.004, M["steel"], "X", 24, 6)
    box("combustivel-filtro-suporte", (0.56, 0.225, -0.27), (0.055, 0.045, 0.012), M["steel_dark"], 0.004)

    # ------------------------------------------------------------ canister de carvão ativado
    cyl("combustivel-canister-corpo", (-0.86, 0.64, 0.44), 0.06, 0.15, M["plastic_satin"], "Y", 32, 0.012)
    for idx, y in enumerate((0.585, 0.615, 0.645, 0.675, 0.705)):
        torus(f"combustivel-canister-nervura-{idx}", (-0.86, y, 0.44), 0.06, 0.004, M["plastic"], "Y", 30, 8)
    cyl("combustivel-canister-topo", (-0.86, 0.72, 0.44), 0.052, 0.02, M["plastic"], "Y", 32, 0.006)
    cyl("combustivel-canister-fundo", (-0.86, 0.56, 0.44), 0.052, 0.02, M["plastic"], "Y", 32, 0.006)
    cyl("combustivel-canister-bocal-purga", (-0.825, 0.735, 0.445), 0.011, 0.03, M["steel"], "Y", 16, 0.002)
    cyl("combustivel-canister-bocal-tanque", (-0.90, 0.735, 0.43), 0.011, 0.03, M["steel"], "Y", 16, 0.002)
    tube(
        "combustivel-canister-mangueira-purga",
        [(-0.825, 0.748, 0.445), (-0.78, 0.77, 0.42), (-0.73, 0.79, 0.38)],
        0.006,
        M["rubber"],
    )
    tube(
        "combustivel-canister-mangueira-tanque",
        [(-0.90, 0.748, 0.43), (-0.95, 0.74, 0.42), (-1.0, 0.68, 0.41), (-1.04, 0.63, 0.40)],
        0.006,
        M["rubber"],
    )
    box("combustivel-canister-etiqueta", (-0.86, 0.68, 0.501), (0.06, 0.04, 0.002), M["label_white"], 0.001)
    box("combustivel-canister-suporte", (-0.86, 0.64, 0.50), (0.10, 0.035, 0.012), M["steel_dark"], 0.004)
    for dx in (-0.035, 0.035):
        bolt("combustivel-canister-parafuso", (-0.86 + dx, 0.64, 0.50), 0.005, 0.02, M["zinc"], "Z")


# ---------------------------------------------------------------- TRANSMISSION
def build_transmission():
    set_group("transmission")
    # bellhousing
    cyl("cambio-campanula", (-0.60, 0.41, 0.0), 0.215, 0.15, M["alu"], "X", 56, 0.006)
    torus("cambio-campanula-aba", (-0.53, 0.41, 0.0), 0.215, 0.012, M["alu_light"], "X", 56, 10)
    bolt_circle("cambio-campanula-parafusos", (-0.532, 0.41, 0.0), 0.185, 10, 0.007, 0.018, "X")
    # ribbed gearbox main case
    box("cambio-carcaca", (-0.32, 0.405, 0.0), (0.44, 0.30, 0.36), M["alu"], 0.045)
    for z in (-0.184, 0.184):
        for x in (-0.48, -0.36, -0.24, -0.12):
            box("cambio-nervura-vertical", (x, 0.41, z), (0.018, 0.24, 0.014), M["alu_light"], 0.004)
        box("cambio-nervura-long", (-0.32, 0.495, z), (0.36, 0.016, 0.014), M["alu_light"], 0.004)
    for z in (-0.105, 0.0, 0.105):
        box("cambio-nervura-topo", (-0.32, 0.557, z), (0.34, 0.014, 0.022), M["alu_light"], 0.004)
    for x in (-0.50, -0.14):
        for z in (-0.14, 0.14):
            bolt("cambio-parafuso", (x, 0.56, z), 0.0065, 0.024, M["zinc"], "Y")
    # differential side covers / output flanges
    for side in (-1, 1):
        cyl("cambio-diferencial-tampa", (-0.42, 0.36, side * 0.18), 0.11, 0.075, M["alu"], "Z", 40, 0.005)
        cyl("cambio-saida-flange", (-0.42, 0.355, side * 0.235), 0.058, 0.025, M["steel"], "Z", 32, 0.003)
        bolt_circle("cambio-flange-parafusos", (-0.42, 0.355, side * 0.25), 0.043, 6, 0.0045, 0.012, "Z")
        # CV shaft to front wheel hub
        hub = (FRONT_AXLE + 0.01, WHEEL_Y, side * (FRONT_TRACK_HALF - 0.095))
        inner = (-0.44, 0.35, side * 0.27)
        mid = (-0.86, 0.305, side * 0.43)
        cv_boot("homocinetica-interna", inner, (-0.55, 0.34, side * 0.295), 0.043, 0.028)
        rod("semi-eixo", inner, hub, 0.019, M["steel"], 24)
        cv_boot("homocinetica-externa", mid, hub, 0.03, 0.042)
    # rear/tail housing and selector turret
    cyl("cambio-cauda", (-0.06, 0.40, 0.0), 0.105, 0.20, M["alu"], "X", 40, 0.01)
    torus("cambio-cauda-aba", (0.035, 0.40, 0.0), 0.102, 0.009, M["alu_light"], "X", 40, 8)
    cyl("cambio-torre-seletora", (-0.28, 0.565, 0.05), 0.045, 0.055, M["alu"], "Y", 32, 0.005)
    rod("cambio-alavanca", (-0.28, 0.59, 0.05), (-0.18, 0.66, 0.12), 0.006, M["steel"])
    # drain/fill plugs
    cyl("cambio-bujao-dreno", (-0.36, 0.255, 0.05), 0.024, 0.016, M["steel"], "Y", 6, 0.003)
    cyl("cambio-bujao-nivel", (-0.30, 0.41, 0.185), 0.022, 0.016, M["steel"], "Z", 6, 0.003)
    # clutch fork / bracket and cables
    box("embreagem-garfo", (-0.59, 0.36, 0.215), (0.12, 0.025, 0.035), M["steel_dark"], 0.006, (0, 0, 0.25))
    tube("embreagem-cabo", [(-0.58, 0.36, 0.24), (-0.45, 0.48, 0.32), (-0.12, 0.66, 0.34), (0.4, 0.66, 0.28)], 0.0055, M["plastic"])
    tube("velocimetro-cabo", [(-0.02, 0.39, -0.11), (0.1, 0.3, -0.16), (0.35, 0.2, -0.22)], 0.0045, M["plastic"])

    # ------------------------------------------------------------ embreagem: disco + platô
    hollow_disc("embreagem-disco-pista", (-0.635, 0.41, 0.0), 0.098, 0.064, 0.011, M["friction"], "X", 48, 0.002)
    hollow_disc("embreagem-disco-alma", (-0.635, 0.41, 0.0), 0.066, 0.033, 0.009, M["steel"], "X", 40, 0.0015)
    cyl("embreagem-disco-cubo", (-0.635, 0.41, 0.0), 0.032, 0.022, M["steel_dark"], "X", 32, 0.003)
    cyl("embreagem-disco-furo", (-0.635, 0.41, 0.0), 0.019, 0.024, M["undercoat"], "X", 24, 0)
    for idx in range(4):
        a = idx * math.pi / 2 + 0.35
        cyl(
            f"embreagem-disco-mola-{idx}",
            (-0.635, 0.41 + math.cos(a) * 0.047, math.sin(a) * 0.047),
            0.009,
            0.019,
            M["copper"],
            "X",
            16,
            0.0015,
        )
    for idx in range(6):
        a = idx * math.tau / 6
        cyl(
            f"embreagem-disco-rebite-{idx}",
            (-0.635, 0.41 + math.cos(a) * 0.058, math.sin(a) * 0.058),
            0.0035,
            0.014,
            M["zinc"],
            "X",
            12,
            0.0008,
        )
    for idx in range(4):
        a = idx * math.pi / 2 + 0.78
        box(
            f"embreagem-disco-ranhura-{idx}",
            (-0.635, 0.41 + math.cos(a) * 0.081, math.sin(a) * 0.081),
            (0.0125, 0.032, 0.004),
            M["undercoat"],
            0.001,
            (a, 0, 0),
        )
    hollow_disc("embreagem-plato-tampa", (-0.585, 0.41, 0.0), 0.105, 0.054, 0.016, M["steel_dark"], "X", 48, 0.002)
    hollow_disc("embreagem-plato-anel", (-0.594, 0.41, 0.0), 0.094, 0.074, 0.008, M["steel"], "X", 48, 0.0015)
    hollow_disc("embreagem-plato-diafragma", (-0.571, 0.41, 0.0), 0.074, 0.033, 0.004, M["steel"], "X", 48, 0.001)
    for idx in range(14):
        a = idx * math.tau / 14
        box(
            f"embreagem-plato-dedo-{idx}",
            (-0.566, 0.41 + math.cos(a) * 0.048, math.sin(a) * 0.048),
            (0.005, 0.036, 0.010),
            M["steel"],
            0.0015,
            (a, 0, 0),
        )
    torus("embreagem-plato-diafragma-aro", (-0.566, 0.41, 0.0), 0.031, 0.0045, M["steel"], "X", 48, 8)
    bolt_circle("embreagem-plato-parafuso", (-0.577, 0.41, 0.0), 0.100, 6, 0.005, 0.022, "X")

    # ------------------------------------------------------------ diferencial: carcaça, coroa e flanges
    cyl("cambio-diferencial-carcaca", (-0.42, 0.36, 0.0), 0.072, 0.26, M["alu"], "Z", 40, 0.008)
    hollow_disc("cambio-diferencial-coroa", (-0.42, 0.36, 0.0), 0.108, 0.075, 0.022, M["steel"], "X", 56, 0.002)
    for idx in range(40):
        a = idx * math.tau / 40
        box(
            f"cambio-diferencial-dente-{idx}",
            (-0.42, 0.36 + math.cos(a) * 0.117, math.sin(a) * 0.117),
            (0.022, 0.016, 0.014),
            M["steel"],
            0.0015,
            (a, 0, 0),
        )
    bolt_circle("cambio-diferencial-coroa-parafuso", (-0.433, 0.36, 0.0), 0.078, 10, 0.005, 0.024, "X")

    # ------------------------------------------------------------ alavanca e cabos de seleção
    tube(
        "cambio-marcha-cabo-selecao",
        [(-0.18, 0.66, 0.12), (-0.10, 0.57, 0.13), (-0.01, 0.47, 0.12), (0.09, 0.42, 0.10)],
        0.0085,
        M["plastic_gray"],
    )
    tube(
        "cambio-marcha-cabo-engate",
        [(-0.20, 0.64, 0.07), (-0.11, 0.54, 0.04), (-0.01, 0.45, 0.02), (0.09, 0.40, 0.0)],
        0.0085,
        M["plastic_gray"],
    )
    for label, cy, cz in (("selecao", 0.42, 0.10), ("engate", 0.40, 0.0)):
        cyl(f"cambio-marcha-cabo-{label}-ponta", (0.09, cy, cz), 0.012, 0.045, M["zinc"], "X", 16, 0.003)
        cyl(f"cambio-marcha-cabo-{label}-coifa", (0.052, cy + 0.005, cz), 0.011, 0.026, M["rubber"], "X", 16, 0.002)
    box("cambio-marcha-suporte", (0.02, 0.42, 0.05), (0.06, 0.05, 0.16), M["steel_dark"], 0.008)
    for dz in (-0.04, 0.04):
        bolt("cambio-marcha-suporte-parafuso", (0.02, 0.45, 0.05 + dz), 0.0045, 0.02, M["zinc"], "Y")
    box("cambio-marcha-guia", (-0.28, 0.505, 0.05), (0.07, 0.07, 0.09), M["steel_dark"], 0.008)
    bolt("cambio-marcha-guia-parafuso", (-0.28, 0.49, 0.05), 0.0045, 0.02, M["zinc"], "Y")
    sphere("cambio-marcha-alavanca-pomo", (-0.18, 0.66, 0.12), 0.022, M["plastic_satin"])
    # rear mount on tunnel crossmember
    box("cambio-suporte-traseiro", (0.02, 0.34, 0.0), (0.10, 0.09, 0.28), M["steel_dark"], 0.012)
    cyl("cambio-coxim", (0.02, 0.325, 0.0), 0.048, 0.065, M["bush"], "Z", 32, 0.006)
    rod("cambio-coxim-parafuso", (0.02, 0.325, -0.05), (0.02, 0.325, 0.05), 0.01, M["steel"], 16)


# ---------------------------------------------------------------- SUSPENSION & STEERING
def build_suspension():
    set_group("suspension")
    # front subframe
    box("subchassi-travessa", (-1.02, 0.175, 0.0), (0.10, 0.055, 1.02), M["steel_dark"], 0.015)
    for side in (-1, 1):
        box("subchassi-longarina", (-1.08, 0.18, side * 0.42), (0.55, 0.045, 0.06), M["steel_dark"], 0.012)
        for x in (-1.3, -0.84):
            bolt("subchassi-parafuso", (x, 0.20, side * 0.42), 0.008, 0.03, M["zinc"], "Y")
        # lower wishbone (A-arm) + bushings + ball joint
        outer = (FRONT_AXLE, 0.235, side * 0.555)
        inner_front = (-1.30, 0.19, side * 0.36)
        inner_rear = (-0.85, 0.19, side * 0.36)
        rod("bandeja-dianteira-braco-a", inner_front, outer, 0.023, M["steel_dark"], 20)
        rod("bandeja-dianteira-braco-b", inner_rear, outer, 0.023, M["steel_dark"], 20)
        box("bandeja-reforco", (-1.075, 0.212, side * 0.455), (0.28, 0.012, 0.115), M["steel_dark"], 0.01, (0.05, -0.55 * side, 0))
        for x in (-1.305, -0.845):
            cyl("bandeja-bucha", (x, 0.185, side * 0.36), 0.036, 0.06, M["bush"], "Z", 32, 0.006)
            bolt("bandeja-parafuso", (x, 0.185, side * 0.36), 0.007, 0.08, M["steel"], "Z")
        sphere("bandeja-pivo", outer, 0.034, M["steel"], (1, 1, 1))
        torus("bandeja-coifa", (outer[0], outer[1] - 0.02, outer[2]), 0.032, 0.008, M["rubber"], "Y")
        # steering knuckle/hub carrier
        cyl("manga-eixo-cubo", (FRONT_AXLE, WHEEL_Y, side * 0.575), 0.074, 0.075, M["steel"], "Z", 40, 0.006)
        box("manga-eixo-suporte", (FRONT_AXLE - 0.02, 0.35, side * 0.555), (0.075, 0.19, 0.035), M["steel_dark"], 0.012)
        box("manga-braco-direcao", (FRONT_AXLE + 0.075, 0.285, side * 0.52), (0.09, 0.032, 0.03), M["steel_dark"], 0.008, (0, 0, -0.35 * side))
        # MacPherson strut with coil spring and top mount
        strut_bottom = (FRONT_AXLE + 0.01, 0.34, side * 0.565)
        strut_top = (FRONT_AXLE + 0.04, 0.70, side * 0.505)
        rod("mcpherson-corpo", strut_bottom, strut_top, 0.029, M["shock"], 28)
        rod("mcpherson-haste", (FRONT_AXLE + 0.02, 0.47, side * 0.552), strut_top, 0.013, M["steel"], 20)
        rod("mcpherson-embolo", (strut_bottom[0], strut_bottom[1] + 0.02, strut_bottom[2]), (FRONT_AXLE + 0.025, 0.52, side * 0.548), 0.009, M["steel"], 16)
        cyl("mcpherson-batente", (FRONT_AXLE + 0.03, 0.58, side * 0.53), 0.04, 0.075, M["rubber"], "Y", 28, 0.008)
        cyl("mcpherson-prato-mola-baixo", (FRONT_AXLE + 0.025, 0.43, side * 0.548), 0.087, 0.018, M["steel_dark"], "Y", 36, 0.004)
        cyl("mcpherson-prato-mola-cima", (FRONT_AXLE + 0.04, 0.655, side * 0.505), 0.083, 0.018, M["steel_dark"], "Y", 36, 0.004)
        helix("mcpherson-mola", (FRONT_AXLE + 0.03, 0.54, side * 0.525), 0.073, 0.034, 7.0, 0.009, M["spring"], "Y")
        cyl("mcpherson-coxim-superior", (FRONT_AXLE + 0.04, 0.69, side * 0.50), 0.058, 0.032, M["bush"], "Y", 36, 0.006)
        cyl("mcpherson-prato-superior", (FRONT_AXLE + 0.04, 0.715, side * 0.50), 0.07, 0.014, M["steel"], "Y", 36, 0.003)
        bolt_circle("mcpherson-fixacao", (FRONT_AXLE + 0.04, 0.725, side * 0.50), 0.05, 3, 0.006, 0.018, "Y")
    # front anti-roll bar
    tube("barra-estabilizadora-dianteira", [(-1.31, 0.22, 0.55), (-1.34, 0.20, 0.40), (-1.31, 0.19, 0.0), (-1.34, 0.20, -0.40), (-1.31, 0.22, -0.55)], 0.015, M["steel_dark"])
    for side in (-1, 1):
        torus("barra-bucha", (-1.32, 0.196, side * 0.30), 0.019, 0.008, M["bush"], "X", 24, 8)
        rod("barra-link", (-1.31, 0.22, side * 0.55), (-1.24, 0.22, side * 0.60), 0.007, M["steel"])
    # steering rack & pinion, tie rods, column
    cyl("direcao-carcaca", (-1.0, 0.285, 0.0), 0.036, 0.72, M["alu"], "Z", 40, 0.004)
    for side in (-1, 1):
        lado = "esq" if side < 0 else "dir"
        cv_boot(f"direcao-fole-{lado}", (-1.0, 0.285, side * 0.37), (-1.0, 0.28, side * 0.49), 0.028, 0.025)
        rod(f"direcao-tirante-{lado}", (-1.0, 0.28, side * 0.49), (FRONT_AXLE + 0.085, 0.285, side * 0.515), 0.011, M["steel"], 16)
        sphere(f"direcao-rotula-{lado}", (FRONT_AXLE + 0.085, 0.285, side * 0.515), 0.022, M["steel"])
        box("direcao-suporte", (-1.0, 0.235, side * 0.28), (0.06, 0.10, 0.045), M["steel_dark"], 0.008)
    cyl("direcao-pinhao", (-1.0, 0.32, -0.20), 0.042, 0.12, M["alu_light"], "Y", 32, 0.005)
    tube("direcao-coluna", [(-1.0, 0.36, -0.20), (-0.88, 0.48, -0.18), (-0.62, 0.68, 0.18)], 0.017, M["steel"],)
    sphere("direcao-junta", (-0.62, 0.68, 0.18), 0.032, M["bush"])
    # rear torsion beam / trailing arms
    for side in (-1, 1):
        pivot = (0.86, 0.26, side * 0.545)
        hub = (REAR_AXLE, WHEEL_Y, side * 0.57)
        cyl("traseira-bucha-eixo", (0.86, 0.265, side * 0.51), 0.055, 0.095, M["bush"], "Z", 36, 0.008)
        cyl("traseira-bucha-manga", (0.86, 0.265, side * 0.51), 0.032, 0.105, M["steel"], "Z", 32, 0.004)
        bolt("traseira-bucha-parafuso", (0.86, 0.265, side * 0.51), 0.011, 0.12, M["steel"], "Z")
        # trailing arm body
        box("traseira-braco-arrastao", (1.10, 0.275, side * 0.56), (0.48, 0.085, 0.075), M["steel_dark"], 0.018)
        rod("traseira-braco-reforco", pivot, hub, 0.036, M["steel_dark"], 24)
        box("traseira-braco-suporte-mola", (1.10, 0.32, side * 0.56), (0.19, 0.025, 0.11), M["steel_dark"], 0.008)
        # rear coil spring between trailing arm and body
        cyl("traseira-prato-mola-baixo", (1.10, 0.345, side * 0.56), 0.082, 0.018, M["steel_dark"], "Y", 36, 0.004)
        cyl("traseira-prato-mola-cima", (1.10, 0.615, side * 0.545), 0.082, 0.02, M["bush"], "Y", 36, 0.006)
        helix("traseira-mola", (1.10, 0.48, side * 0.553), 0.07, 0.038, 6.5, 0.009, M["spring"], "Y")
        # rear telescopic shock absorber
        sh_bottom = (REAR_AXLE - 0.04, 0.295, side * 0.495)
        sh_top = (REAR_AXLE - 0.18, 0.66, side * 0.43)
        rod("traseira-amortecedor", sh_bottom, sh_top, 0.027, M["shock"], 28)
        rod("traseira-amortecedor-haste", (REAR_AXLE - 0.07, 0.39, side * 0.478), sh_top, 0.012, M["steel"], 20)
        cyl("traseira-amortecedor-batente", (REAR_AXLE - 0.08, 0.42, side * 0.475), 0.036, 0.075, M["rubber"], "Y", 28, 0.008)
        for p in (sh_bottom, sh_top):
            sphere("traseira-amortecedor-olhal", p, 0.03, M["bush"])
        # rear hub spindle
        cyl("traseira-cubo", (REAR_AXLE, WHEEL_Y, side * 0.585), 0.074, 0.085, M["steel"], "Z", 36, 0.006)
    # torsion beam across car
    box("traseira-eixo-torcao", (1.31, 0.285, 0.0), (0.10, 0.10, 1.14), M["steel_dark"], 0.028)
    for side in (-1, 1):
        box("traseira-eixo-aba", (1.31, 0.285, side * 0.50), (0.14, 0.13, 0.055), M["steel_dark"], 0.012)
        cyl("traseira-limite-borracha", (1.23, 0.34, side * 0.40), 0.035, 0.055, M["rubber"], "Y", 24, 0.008)
    # rear brake hose brackets / axle clips
    for z in (-0.2, 0.2):
        box("traseira-clipe-linha", (1.28, 0.335, z), (0.04, 0.02, 0.03), M["plastic"], 0.004)


    # detalhes da caixa de direção, terminais e coluna
    for z in (-0.27, 0.27):
        torus("direcao-carcaca-bucha", (-1.0, 0.285, z), 0.039, 0.009, M["rubber"], "Z", 32, 8)
    cyl("direcao-carcaca-tampa", (-1.0, 0.36, -0.20), 0.032, 0.012, M["steel"], "Y", 24, 0.003)
    bolt_circle("direcao-pinhao-parafuso", (-1.0, 0.375, -0.20), 0.024, 3, 0.0035, 0.012, "Y")
    rod("direcao-coluna-camisa", (-0.84, 0.51, -0.10), (-0.64, 0.66, 0.12), 0.028, M["steel_dark"], 24)
    rod("direcao-coluna-camisa-aba", (-0.842, 0.508, -0.103), (-0.826, 0.520, -0.083), 0.033, M["steel"], 24)
    rod("direcao-coluna-camisa-aba-superior", (-0.654, 0.650, 0.107), (-0.638, 0.663, 0.127), 0.033, M["steel"], 24)
    box("direcao-coluna-suporte", (-0.76, 0.56, 0.0), (0.05, 0.055, 0.06), M["steel_dark"], 0.008)
    bolt("direcao-coluna-suporte-parafuso", (-0.76, 0.59, 0.0), 0.0045, 0.02, M["zinc"], "Y")
    sphere("direcao-junta-inferior", (-0.88, 0.48, -0.18), 0.024, M["steel"])
    for idx, (dy, dz) in enumerate(((0.026, 0.0), (-0.026, 0.0), (0.0, 0.026), (0.0, -0.026))):
        box(
            f"direcao-junta-cruz-{idx}",
            (-0.88, 0.48 + dy, -0.18 + dz),
            (0.020, 0.020 if dy else 0.009, 0.009 if dy else 0.020),
            M["steel_dark"],
            0.002,
        )


# ---------------------------------------------------------------- BRAKES
def build_brakes():
    set_group("brakes")
    # brake booster + master cylinder on left firewall
    cyl("freio-booster", (-0.62, 0.69, 0.42), 0.125, 0.11, M["shock"], "X", 48, 0.012)
    torus("freio-booster-aba", (-0.565, 0.69, 0.42), 0.117, 0.012, M["steel"], "X", 48, 8)
    cyl("freio-cilindro-mestre", (-0.47, 0.69, 0.42), 0.045, 0.16, M["alu_light"], "X", 40, 0.005)
    cyl("freio-cilindro-tampa", (-0.382, 0.69, 0.42), 0.052, 0.02, M["steel"], "X", 32, 0.003)
    box("freio-reservatorio", (-0.48, 0.775, 0.42), (0.12, 0.075, 0.09), M["label_white"], 0.025)
    box("freio-reservatorio-tampa", (-0.48, 0.82, 0.42), (0.10, 0.02, 0.075), M["plastic"], 0.012)
    for dz in (-0.03, 0.03):
        cyl("freio-reservatorio-bocal", (-0.48, 0.735, 0.42 + dz), 0.018, 0.045, M["label_white"], "Y", 20, 0.004)
    bolt_circle("freio-booster-parafusos", (-0.56, 0.69, 0.42), 0.10, 4, 0.006, 0.018, "X")
    # detalhes do cilindro mestre, reservatório e servo
    for x in (-0.525, -0.465, -0.405):
        torus("freio-cilindro-mestre-cinta", (x, 0.69, 0.42), 0.046, 0.0035, M["steel"], "X", 36, 8)
    for idx, dz in enumerate((-0.055, 0.055)):
        cyl(f"freio-cilindro-mestre-saida-{idx}", (-0.43, 0.69, 0.42 + dz), 0.010, 0.032, M["zinc"], "Z", 16, 0.002)
    rod("freio-cilindro-mestre-haste", (-0.57, 0.69, 0.42), (-0.535, 0.69, 0.42), 0.010, M["steel"], 16)
    torus("freio-cilindro-mestre-coifa", (-0.538, 0.69, 0.42), 0.018, 0.007, M["rubber"], "X", 24, 8)
    box("freio-reservatorio-cinta", (-0.48, 0.775, 0.42), (0.126, 0.014, 0.096), M["label_white"], 0.005)
    for idx, y in enumerate((0.797, 0.781)):
        box(
            f"freio-reservatorio-marca-{idx}",
            (-0.455, y, 0.466),
            (0.038, 0.004, 0.002),
            M["plastic_satin"],
            0.0005,
        )
    cyl("freio-booster-valvula", (-0.62, 0.82, 0.42), 0.019, 0.045, M["plastic_satin"], "Y", 24, 0.004)
    torus("freio-booster-valvula-anel", (-0.62, 0.843, 0.42), 0.018, 0.004, M["steel"], "Y", 24, 6)
    tube(
        "freio-booster-mangueira",
        [(-0.62, 0.833, 0.42), (-0.58, 0.86, 0.39), (-0.52, 0.90, 0.32), (-0.46, 0.92, 0.26)],
        0.007,
        M["rubber"],
    )
    # front brake discs + calipers + shields
    for side in (-1, 1):
        lado = "esq" if side < 0 else "dir"
        z = side * (FRONT_TRACK_HALF - 0.115)
        cyl(f"freio-disco-{lado}-dianteiro", (FRONT_AXLE, WHEEL_Y, z), 0.137, 0.022, M["brake"], "Z", 56, 0.005)
        cyl(f"freio-disco-{lado}-pista", (FRONT_AXLE, WHEEL_Y, z + side * 0.012), 0.121, 0.004, M["steel"], "Z", 56, 0.001)
        for k in range(24):
            a = k * math.pi / 12
            cyl(f"freio-disco-{lado}-ventilacao-{k}", (FRONT_AXLE + 0.102 * math.cos(a), WHEEL_Y + 0.102 * math.sin(a), z + side * 0.014), 0.0055, 0.002, M["undercoat"], "Z", 12, 0)
        cyl(f"freio-disco-{lado}-chapeu", (FRONT_AXLE, WHEEL_Y, z - side * 0.025), 0.066, 0.055, M["steel_dark"], "Z", 40, 0.005)
        cyl(f"freio-disco-{lado}-aba", (FRONT_AXLE, WHEEL_Y, z - side * 0.05), 0.082, 0.008, M["steel"], "Z", 40, 0.003)
        bolt_circle(f"freio-disco-{lado}-cubo-parafusos", (FRONT_AXLE, WHEEL_Y, z - side * 0.052), 0.055, 4, 0.006, 0.012, "Z")
        # caliper floating around disc edge
        cal_angle = -0.55 + (0.55 if side < 0 else -0.55)
        cx = FRONT_AXLE + 0.112 * math.cos(cal_angle)
        cy = WHEEL_Y + 0.112 * math.sin(cal_angle)
        box("freio-pinca", (cx, cy, z), (0.085, 0.15, 0.07), M["caliper_red"], 0.018, (0, 0, cal_angle))
        lado = "esq" if side < 0 else "dir"
        for pad_face in (-1, 1):
            pad_x = cx - 0.008 * math.cos(cal_angle)
            pad_y = cy - 0.008 * math.sin(cal_angle)
            box(
                f"freio-pastilha-{lado}-{pad_face}-base",
                (pad_x, pad_y, z + pad_face * 0.0215),
                (0.052, 0.072, 0.006),
                M["steel"],
                0.003,
                (0, 0, cal_angle),
            )
            box(
                f"freio-pastilha-{lado}-{pad_face}-lonas",
                (pad_x, pad_y, z + pad_face * 0.0155),
                (0.048, 0.068, 0.007),
                M["friction"],
                0.002,
                (0, 0, cal_angle),
            )
        cyl("freio-pinca-pistao", (cx, cy, z + side * 0.04), 0.028, 0.022, M["alu"], "Z", 28, 0.004)
        cyl("freio-sangria", (cx + 0.035 * math.cos(cal_angle), cy + 0.035 * math.sin(cal_angle), z + side * 0.02), 0.007, 0.026, M["zinc"], "Y", 12, 0.001)
        tube("freio-mangueira-dianteira", [(cx, cy + 0.04, z + side * 0.035), (cx + 0.07, cy + 0.16, side * 0.44), (FRONT_AXLE + 0.22, 0.52, side * 0.40)], 0.006, M["rubber"])
        # disc splash shield
        cyl("freio-escudo-dianteiro", (FRONT_AXLE, WHEEL_Y, z - side * 0.055), 0.155, 0.006, M["steel_dark"], "Z", 48, 0.003)
    # rear drum brakes
    for side in (-1, 1):
        lado = "esq" if side < 0 else "dir"
        z = side * (REAR_TRACK_HALF - 0.105)
        cyl(f"freio-tambor-{lado}-traseiro", (REAR_AXLE, WHEEL_Y, z), 0.139, 0.068, M["drum"], "Z", 48, 0.006)
        cyl(f"freio-tambor-{lado}-face", (REAR_AXLE, WHEEL_Y, z + side * 0.035), 0.133, 0.006, M["steel_dark"], "Z", 48, 0.003)
        cyl(f"freio-tambor-{lado}-centro", (REAR_AXLE, WHEEL_Y, z + side * 0.04), 0.064, 0.012, M["steel"], "Z", 36, 0.003)
        bolt_circle(f"freio-tambor-{lado}-parafusos", (REAR_AXLE, WHEEL_Y, z + side * 0.045), 0.048, 4, 0.005, 0.012, "Z")
        cyl("freio-espelho-traseiro", (REAR_AXLE, WHEEL_Y, z - side * 0.044), 0.151, 0.008, M["steel_dark"], "Z", 48, 0.004)
        shoe_z = z - side * 0.006
        for shoe_idx, center_angle in enumerate((0.0, math.pi)):
            start_angle = center_angle - 1.08
            end_angle = center_angle + 1.08
            arc_prism(
                f"freio-lona-{lado}-{shoe_idx}-base",
                (REAR_AXLE, WHEEL_Y, shoe_z),
                0.098,
                0.113,
                0.040,
                start_angle,
                end_angle,
                M["steel_dark"],
                14,
                0.002,
            )
            arc_prism(
                f"freio-lona-{lado}-{shoe_idx}-revestimento",
                (REAR_AXLE, WHEEL_Y, shoe_z),
                0.112,
                0.121,
                0.034,
                start_angle + 0.06,
                end_angle - 0.06,
                M["lining"],
                14,
                0.001,
            )
        wc_y = WHEEL_Y + 0.092
        wc_z = z - side * 0.004
        cyl(f"freio-cilindro-roda-{lado}-corpo", (REAR_AXLE, wc_y, wc_z), 0.018, 0.068, M["alu"], "X", 28, 0.004)
        for end_sign in (-1, 1):
            cyl(
                f"freio-cilindro-roda-{lado}-pistao-{end_sign}",
                (REAR_AXLE + end_sign * 0.043, wc_y, wc_z),
                0.013,
                0.018,
                M["steel"],
                "X",
                20,
                0.002,
            )
            cyl(
                f"freio-cilindro-roda-{lado}-coifa-{end_sign}",
                (REAR_AXLE + end_sign * 0.055, wc_y, wc_z),
                0.015,
                0.016,
                M["rubber"],
                "X",
                20,
                0.003,
            )
        cyl(f"freio-cilindro-roda-{lado}-sangria", (REAR_AXLE, wc_y + 0.024, wc_z), 0.005, 0.022, M["zinc"], "Y", 12, 0.001)
        cyl(f"freio-cilindro-roda-{lado}-entrada", (REAR_AXLE, wc_y - 0.024, wc_z), 0.007, 0.03, M["steel"], "Y", 12, 0.0015)
        box("freio-alavanca-freio-mao", (REAR_AXLE - 0.02, WHEEL_Y - 0.07, z + side * 0.035), (0.035, 0.09, 0.018), M["steel_dark"], 0.004)
        tube("freio-mangueira-traseira", [(REAR_AXLE + 0.01, WHEEL_Y + 0.06, side * 0.49), (REAR_AXLE - 0.08, 0.38, side * 0.42), (1.15, 0.36, side * 0.32)], 0.006, M["rubber"])
    # brake lines from master to rear along tunnel and to front calipers
    tube("freio-linha-traseira-esq", [(-0.40, 0.70, 0.42), (-0.34, 0.46, 0.34), (-0.25, 0.19, 0.30), (0.3, 0.165, 0.24), (0.85, 0.20, 0.18), (1.28, 0.33, 0.2)], 0.0055, M["line"])
    tube("freio-linha-traseira-dir", [(-0.40, 0.70, 0.42), (-0.34, 0.48, 0.28), (-0.2, 0.17, -0.18), (0.3, 0.16, -0.2), (0.85, 0.20, -0.22), (1.28, 0.33, -0.2)], 0.0055, M["line"])
    tube("freio-linha-dianteira-esq", [(-0.39, 0.68, 0.44), (-0.55, 0.55, 0.52), (-0.85, 0.44, 0.45), (-1.08, 0.38, 0.42)], 0.0055, M["line"])
    tube("freio-linha-dianteira-dir", [(-0.39, 0.68, 0.40), (-0.6, 0.52, 0.3), (-0.9, 0.35, 0.2), (-1.25, 0.25, -0.3), (-1.25, 0.28, -0.5)], 0.0055, M["line"])
    # handbrake cables along tunnel to rear drums
    for side in (-1, 1):
        tube("freio-cabo-mao", [(-0.25, 0.22, 0.12 * side), (0.25, 0.165, 0.12 * side), (0.85, 0.18, 0.25 * side), (1.25, 0.25, side * 0.47)], 0.005, M["plastic"])
    # proportioning valve and brackets
    cyl("freio-valvula-proporcionadora", (1.12, 0.31, 0.09), 0.03, 0.08, M["alu_light"], "X", 28, 0.004)
    box("freio-valvula-suporte", (1.12, 0.33, 0.09), (0.06, 0.02, 0.045), M["steel_dark"], 0.004)




# ---------------------------------------------------------------- COOLING
def build_cooling():
    set_group("cooling")
    # ------------------------------------------------------------ radiador
    box("radiador-nucleo", (-1.69, 0.585, 0.0), (0.042, 0.42, 0.86), M["radiator"], 0.008)
    for row in range(18):
        y = 0.393 + row * 0.0225
        box(
            f"radiador-aleta-{row}",
            (-1.714, y, 0.0),
            (0.008, 0.006, 0.83),
            M["alu_light"],
            0.0012,
        )
    for column in range(13):
        z = -0.39 + column * 0.065
        box(
            f"radiador-tubo-{column}",
            (-1.719, 0.585, z),
            (0.005, 0.40, 0.008),
            M["steel_dark"],
            0.001,
        )
    box(
        "radiador-tanque-superior",
        (-1.69, 0.805, 0.0),
        (0.066, 0.058, 0.91),
        M["plastic_satin"],
        0.018,
    )
    box(
        "radiador-tanque-inferior",
        (-1.69, 0.36, 0.0),
        (0.066, 0.054, 0.91),
        M["plastic_satin"],
        0.016,
    )
    for index, z in enumerate((-0.34, -0.17, 0.0, 0.17, 0.34)):
        box(
            f"radiador-tanque-nervura-superior-{index}",
            (-1.724, 0.805, z),
            (0.012, 0.05, 0.026),
            M["steel_dark"],
            0.004,
        )
        box(
            f"radiador-tanque-nervura-inferior-{index}",
            (-1.724, 0.36, z),
            (0.012, 0.046, 0.026),
            M["steel_dark"],
            0.004,
        )
    for side in (-1, 1):
        box(
            "radiador-lateral",
            (-1.69, 0.585, side * 0.44),
            (0.056, 0.43, 0.035),
            M["plastic_satin"],
            0.012,
        )
        box(
            "radiador-aba-suporte",
            (-1.655, 0.79, side * 0.40),
            (0.075, 0.045, 0.03),
            M["steel_dark"],
            0.005,
        )
        bolt("radiador-suporte-parafuso", (-1.655, 0.79, side * 0.40), 0.006, 0.026, M["zinc"], "Y")
        cyl(
            f"radiador-pino-{side}",
            (-1.69, 0.325, side * 0.33),
            0.008,
            0.035,
            M["steel_dark"],
            "Y",
            16,
            0.002,
        )
    # bocal e tampa com grip
    cyl("radiador-bocal", (-1.685, 0.842, -0.28), 0.026, 0.022, M["steel"], "Y", 28, 0.004)
    cyl("radiador-tampa", (-1.685, 0.865, -0.28), 0.034, 0.022, M["steel"], "Y", 28, 0.005)
    torus("radiador-tampa-aba", (-1.685, 0.877, -0.28), 0.031, 0.004, M["steel_dark"], "Y", 28, 6)
    for index in range(6):
        angle = index * math.pi * 2 / 6
        box(
            f"radiador-tampa-grip-{index}",
            (-1.685 + 0.031 * math.cos(angle), 0.861, -0.28 + 0.031 * math.sin(angle)),
            (0.008, 0.02, 0.008),
            M["plastic_satin"],
            0.002,
        )
    cyl("radiador-bocal-superior", (-1.646, 0.80, 0.28), 0.026, 0.064, M["steel_dark"], "X", 24, 0.003)
    cyl("radiador-bocal-inferior", (-1.646, 0.365, -0.18), 0.024, 0.064, M["steel_dark"], "X", 24, 0.003)
    cyl("radiador-respiro", (-1.712, 0.82, -0.25), 0.008, 0.03, M["steel"], "Z", 16, 0.002)

    # ------------------------------------------------------------ eletroventilador
    torus("ventoinha-carenagem", (-1.575, 0.585, 0.0), 0.175, 0.016, M["plastic_satin"], "X", 48, 10)
    for index, angle in enumerate((0.0, 2 * math.pi / 3, 4 * math.pi / 3)):
        rod(
            f"ventoinha-suporte-{index}",
            (-1.585, 0.585 + math.cos(angle) * 0.16, math.sin(angle) * 0.16),
            (-1.63, 0.585 + math.cos(angle) * 0.13, math.sin(angle) * 0.13),
            0.006,
            M["steel_dark"],
        )
    cyl("ventoinha-motor", (-1.49, 0.585, 0.0), 0.052, 0.09, M["steel_dark"], "X", 32, 0.008)
    cyl("ventoinha-motor-tampa", (-1.438, 0.585, 0.0), 0.038, 0.02, M["steel"], "X", 28, 0.004)
    cyl("ventoinha-cubo", (-1.545, 0.585, 0.0), 0.045, 0.05, M["plastic_satin"], "X", 32, 0.005)
    bolt_circle("ventoinha-hub-parafuso", (-1.522, 0.585, 0.0), 0.026, 3, 0.0035, 0.008, "X", M["zinc"])
    for index in range(7):
        angle = index * 2 * math.pi / 7
        box(
            f"ventoinha-pa-{index}",
            (-1.545, 0.585 + math.cos(angle) * 0.105, math.sin(angle) * 0.105),
            (0.016, 0.115, 0.045),
            M["plastic_satin"],
            0.004,
            (angle, 0, 0),
        )
    box("ventoinha-conector", (-1.435, 0.585, -0.058), (0.03, 0.018, 0.022), M["plastic"], 0.004)
    tube(
        "ventoinha-chicote-positivo",
        [(-1.435, 0.585, -0.064), (-1.46, 0.61, -0.10), (-1.50, 0.67, -0.15)],
        0.004,
        M["cable_red"],
    )
    tube(
        "ventoinha-chicote-negativo",
        [(-1.435, 0.585, -0.054), (-1.45, 0.60, -0.085), (-1.47, 0.64, -0.11)],
        0.0035,
        M["cable_black"],
    )

    # ------------------------------------------------------------ mangueiras
    tube(
        "arrefecimento-mangueira-superior",
        [(-1.63, 0.80, 0.28), (-1.47, 0.91, 0.28), (-1.29, 0.89, 0.25), (-1.17, 0.825, 0.23)],
        0.026,
        M["rubber"],
    )
    tube(
        "arrefecimento-mangueira-inferior",
        [(-1.63, 0.365, -0.18), (-1.42, 0.34, -0.2), (-1.2, 0.38, -0.15), (-1.06, 0.46, -0.12)],
        0.024,
        M["rubber"],
    )
    tube(
        "arrefecimento-mangueira-bypass",
        [(-1.11, 0.73, 0.17), (-1.16, 0.65, 0.1), (-1.11, 0.57, 0.04)],
        0.014,
        M["rubber"],
    )
    for name, center, radius in (
        ("radiador-superior", (-1.61, 0.80, 0.28), 0.029),
        ("motor-superior", (-1.19, 0.82, 0.235), 0.029),
        ("radiador-inferior", (-1.61, 0.365, -0.18), 0.027),
        ("motor-inferior", (-1.07, 0.46, -0.12), 0.027),
    ):
        torus(
            f"arrefecimento-abracadeira-{name}",
            center,
            radius,
            0.0042,
            M["zinc"],
            "X",
            28,
            8,
        )

    # ------------------------------------------------------------ reservatório de expansão
    box(
        "arrefecimento-reservatorio",
        (-1.36, 0.86, -0.55),
        (0.16, 0.11, 0.13),
        M["label_white"],
        0.028,
    )
    box(
        "arrefecimento-reservatorio-cinta",
        (-1.36, 0.86, -0.55),
        (0.166, 0.014, 0.136),
        M["label_white"],
        0.006,
    )
    for index, z in enumerate((-0.595, -0.56, -0.525)):
        box(
            f"arrefecimento-reservatorio-nervura-{index}",
            (-1.442, 0.86, z),
            (0.008, 0.082, 0.01),
            M["label_white"],
            0.002,
        )
    for index, y in enumerate((0.897, 0.88, 0.863, 0.846)):
        box(
            f"arrefecimento-reservatorio-marca-{index}",
            (-1.444, y, -0.523),
            (0.004, 0.005, 0.032 if index in (0, 3) else 0.018),
            M["steel_dark"],
            0.0008,
        )
    box(
        "arrefecimento-reservatorio-tampa",
        (-1.36, 0.923, -0.55),
        (0.125, 0.022, 0.10),
        M["plastic_satin"],
        0.01,
    )
    for index, dx in enumerate((-0.04, 0.0, 0.04)):
        box(
            f"arrefecimento-reservatorio-tampa-grip-{index}",
            (-1.36 + dx, 0.937, -0.55),
            (0.01, 0.012, 0.086),
            M["plastic_satin"],
            0.003,
        )
    cyl("arrefecimento-reservatorio-bocal", (-1.36, 0.943, -0.55), 0.02, 0.024, M["plastic_satin"], "Y", 24, 0.004)
    cyl(
        "arrefecimento-reservatorio-saida",
        (-1.36, 0.80, -0.49),
        0.012,
        0.022,
        M["plastic_satin"],
        "Y",
        16,
        0.003,
    )
    tube(
        "arrefecimento-reservatorio-mangueira",
        [(-1.36, 0.79, -0.49), (-1.44, 0.79, -0.45), (-1.6, 0.79, -0.34), (-1.68, 0.80, -0.25)],
        0.007,
        M["rubber"],
    )
    box(
        "arrefecimento-reservatorio-suporte",
        (-1.36, 0.795, -0.55),
        (0.175, 0.016, 0.07),
        M["steel_dark"],
        0.004,
    )
    for dx in (-0.06, 0.06):
        bolt("arrefecimento-reservatorio-parafuso", (-1.36 + dx, 0.795, -0.55), 0.0045, 0.02, M["zinc"], "Y")

    # ------------------------------------------------------------ válvula termostática
    cyl("arrefecimento-termostato-flange", (-1.032, 0.815, 0.21), 0.052, 0.012, M["alu"], "X", 36, 0.004)
    cyl("arrefecimento-termostato-corpo", (-1.075, 0.815, 0.21), 0.043, 0.075, M["alu"], "X", 36, 0.008)
    cyl("arrefecimento-termostato-tampa", (-1.119, 0.815, 0.21), 0.039, 0.014, M["steel_dark"], "X", 32, 0.004)
    torus("arrefecimento-termostato-vedacao", (-1.127, 0.815, 0.21), 0.035, 0.0035, M["rubber"], "X", 32, 8)
    cyl("arrefecimento-termostato-bocal", (-1.145, 0.815, 0.218), 0.025, 0.05, M["alu"], "X", 28, 0.004)
    tube(
        "arrefecimento-termostato-cotovelo",
        [(-1.165, 0.815, 0.22), (-1.187, 0.825, 0.238)],
        0.023,
        M["alu"],
    )
    torus(
        "arrefecimento-termostato-abracadeira",
        (-1.172, 0.82, 0.229),
        0.026,
        0.0035,
        M["zinc"],
        "X",
        24,
        6,
    )
    tube(
        "arrefecimento-termostato-desvio",
        [(-1.075, 0.785, 0.185), (-1.095, 0.74, 0.155), (-1.105, 0.69, 0.12)],
        0.011,
        M["alu"],
    )
    torus(
        "arrefecimento-termostato-desvio-abracadeira",
        (-1.094, 0.745, 0.158),
        0.013,
        0.0025,
        M["zinc"],
        "X",
        20,
        6,
    )
    cyl("arrefecimento-termostato-sensor", (-1.06, 0.872, 0.20), 0.013, 0.032, M["plastic_satin"], "Y", 24, 0.003)
    cyl("arrefecimento-termostato-sensor-pino", (-1.06, 0.893, 0.20), 0.007, 0.012, M["copper"], "Y", 16, 0.002)
    box(
        "arrefecimento-termostato-sensor-conector",
        (-1.06, 0.858, 0.185),
        (0.028, 0.018, 0.032),
        M["plastic_satin"],
        0.004,
    )
    for index, (dy, dz) in enumerate(((-0.042, 0.01), (0.042, 0.01))):
        py, pz = 0.815 + dy, 0.21 + dz
        rod(
            f"arrefecimento-termostato-prisioneiro-{index}",
            (-1.026, py, pz),
            (-1.052, py, pz),
            0.0045,
            M["zinc"],
        )
        cyl(
            f"arrefecimento-termostato-porca-{index}",
            (-1.038, py, pz),
            0.0085,
            0.012,
            M["zinc"],
            "X",
            6,
            0.001,
        )

    # lavador (fica em system.cooling.rest; pertence ao catálogo de limpadores)
    box("arrefecimento-lavador-reservatorio", (-1.36, 0.82, 0.56), (0.13, 0.15, 0.11), M["label_white"], 0.025)
    box("arrefecimento-lavador-cinta", (-1.36, 0.82, 0.56), (0.136, 0.012, 0.116), M["label_white"], 0.005)
    for idx, dx in enumerate((-0.038, 0.0, 0.038)):
        box(f"arrefecimento-lavador-nervura-{idx}", (-1.36 + dx, 0.82, 0.626), (0.012, 0.095, 0.004), M["label_white"], 0.002)
    for idx, y in enumerate((0.862, 0.845, 0.828, 0.811)):
        box(f"arrefecimento-lavador-marca-{idx}", (-1.315, y, 0.627), (0.022, 0.004, 0.002), M["steel_dark"], 0.0005)
    box("arrefecimento-lavador-tampa", (-1.36, 0.902, 0.56), (0.095, 0.022, 0.085), M["plastic_satin"], 0.009)
    for idx, dx in enumerate((-0.03, 0.0, 0.03)):
        box(f"arrefecimento-lavador-tampa-grip-{idx}", (-1.36 + dx, 0.918, 0.56), (0.008, 0.008, 0.064), M["plastic_satin"], 0.002)
    cyl("arrefecimento-lavador-bocal", (-1.36, 0.924, 0.56), 0.019, 0.024, M["plastic_satin"], "Y", 24, 0.004)
    box("arrefecimento-lavador-suporte", (-1.36, 0.742, 0.56), (0.15, 0.014, 0.065), M["steel_dark"], 0.004)
    for dx in (-0.055, 0.055):
        bolt("arrefecimento-lavador-parafuso", (-1.36 + dx, 0.742, 0.56), 0.0045, 0.02, M["zinc"], "Y")
    tube(
        "lavador-mangueira",
        [(-1.36, 0.79, 0.61), (-1.25, 0.77, 0.63), (-1.12, 0.78, 0.58), (-1.0, 0.84, 0.5)],
        0.006,
        M["rubber"],
    )


# ---------------------------------------------------------------- LUBRICATION
def build_lubrication():
    set_group("lubrication")
    # oil pan (cast/stamped) with flange, ribs, drain plug and fasteners
    box("lubrificacao-carter", (-1.0, 0.255, 0.0), (0.52, 0.105, 0.34), M["steel_dark"], 0.034)
    box("lubrificacao-carter-fundo", (-1.0, 0.195, 0.0), (0.38, 0.055, 0.25), M["alu"], 0.028)
    box("lubrificacao-carter-aba", (-1.0, 0.315, 0.0), (0.58, 0.016, 0.40), M["steel_dark"], 0.009)
    for z in (-0.135, -0.07, 0.07, 0.135):
        box("lubrificacao-carter-nervura", (-1.0, 0.205, z), (0.42, 0.012, 0.014), M["alu_light"], 0.004)
    for side in (-1, 1):
        for x in (-1.23, -1.11, -0.99, -0.87, -0.77):
            bolt("lubrificacao-carter-parafuso", (x, 0.322, side * 0.18), 0.0058, 0.022, M["zinc"], "Y")
        for z in (-0.18, 0.18):
            for x in (-1.19, -1.0, -0.81):
                bolt("lubrificacao-carter-parafuso", (x, 0.322, z), 0.0058, 0.022, M["zinc"], "Y")
    cyl("lubrificacao-bujao-rosca", (-1.14, 0.178, 0.08), 0.02, 0.022, M["steel"], "Y", 24, 0.003)
    bolt("lubrificacao-bujao", (-1.14, 0.155, 0.08), 0.013, 0.03, M["zinc"], "Y")
    torus("lubrificacao-bujao-anel", (-1.14, 0.18, 0.08), 0.019, 0.0035, M["copper"], "Y", 24, 6)
    # oil filter canister, base, seal and lines
    cyl("lubrificacao-filtro-base", (-0.655, 0.43, 0.27), 0.068, 0.055, M["alu"], "X", 36, 0.007)
    cyl("lubrificacao-filtro-corpo", (-0.755, 0.43, 0.27), 0.076, 0.145, M["oil_filter"], "X", 40, 0.012)
    for x in (-0.705, -0.775, -0.825):
        torus("lubrificacao-filtro-ressalto", (x, 0.43, 0.27), 0.078, 0.0035, M["oil_filter"], "X", 32, 6)
    torus("lubrificacao-filtro-vedacao", (-0.675, 0.43, 0.27), 0.071, 0.0045, M["rubber"], "X", 32, 6)
    cyl("lubrificacao-filtro-tampa", (-0.835, 0.43, 0.27), 0.056, 0.016, M["alu_light"], "X", 28, 0.003)
    tube(
        "lubrificacao-linha-filtro",
        [(-0.65, 0.43, 0.30), (-0.7, 0.5, 0.30), (-0.95, 0.55, 0.22)],
        0.009,
        M["line"],
    )
    # dipstick tube with yellow handle
    tube(
        "lubrificacao-vareta-tubo",
        [(-0.97, 0.52, 0.23), (-0.9, 0.65, 0.23), (-0.78, 0.78, 0.2), (-0.72, 0.9, 0.17)],
        0.006,
        M["steel"],
    )
    torus("lubrificacao-vareta-puxador", (-0.705, 0.935, 0.165), 0.026, 0.007, M["yellow_handle"], "X", 28, 8)
    cyl("lubrificacao-vareta-grip", (-0.735, 0.91, 0.168), 0.009, 0.055, M["yellow_handle"], "Y", 20, 0.003)
    rod("lubrificacao-vareta-haste", (-0.705, 0.935, 0.165), (-0.73, 0.9, 0.168), 0.005, M["steel"])
    tube(
        "lubrificacao-vareta-guia",
        [(-0.97, 0.52, 0.23), (-1.1, 0.45, 0.2), (-1.18, 0.34, 0.15)],
        0.012,
        M["alu"],
    )
    # interruptor de pressão de óleo: rosca, corpo sextavado, crimpagem,
    # conector plástico com trava e chicote (o chicote fica em system.lubrication.rest)
    cyl("lubrificacao-sensor-rosca", (-1.125, 0.37, -0.22), 0.012, 0.03, M["steel"], "X", 24, 0.001)
    for index, x in enumerate((-1.136, -1.126, -1.116)):
        torus(
            f"lubrificacao-sensor-filete-{index}",
            (x, 0.37, -0.22),
            0.0125,
            0.0018,
            M["zinc"],
            "X",
            20,
            6,
        )
    cyl("lubrificacao-sensor-corpo", (-1.17, 0.37, -0.22), 0.026, 0.052, M["copper"], "X", 6, 0.003)
    cyl("lubrificacao-sensor-crimp", (-1.202, 0.37, -0.22), 0.027, 0.014, M["steel"], "X", 28, 0.002)
    torus("lubrificacao-sensor-crimp-anel", (-1.21, 0.37, -0.22), 0.026, 0.0025, M["steel_dark"], "X", 28, 6)
    cyl("lubrificacao-sensor-conector", (-1.232, 0.37, -0.22), 0.016, 0.036, M["plastic_satin"], "X", 24, 0.003)
    box(
        "lubrificacao-sensor-conector-trava",
        (-1.236, 0.37, -0.2),
        (0.024, 0.012, 0.008),
        M["plastic_satin"],
        0.002,
    )
    box("lubrificacao-sensor-terminal", (-1.254, 0.37, -0.22), (0.008, 0.007, 0.012), M["zinc"], 0.001)
    torus("lubrificacao-sensor-borracha", (-1.213, 0.37, -0.22), 0.02, 0.004, M["rubber"], "X", 24, 6)
    tube(
        "lubrificacao-chicote-sensor",
        [(-1.26, 0.37, -0.22), (-1.3, 0.45, -0.3), (-1.35, 0.55, -0.37)],
        0.0045,
        M["cable_black"],
    )


# ---------------------------------------------------------------- IGNITION / ELECTRICAL
def build_ignition():
    set_group("ignition")
    # ------------------------------------------------------------ bateria (fica em system.ignition.rest)
    box("ignicao-bateria-bandeja", (-1.42, 0.60, -0.54), (0.27, 0.028, 0.20), M["steel_dark"], 0.008)
    box("ignicao-bateria-caixa", (-1.42, 0.705, -0.54), (0.235, 0.18, 0.17), M["battery"], 0.018)
    box("ignicao-bateria-tampa", (-1.42, 0.801, -0.54), (0.225, 0.018, 0.16), M["plastic_satin"], 0.007)
    box("ignicao-bateria-etiqueta", (-1.42, 0.712, -0.456), (0.11, 0.075, 0.004), M["label_white"], 0.002)
    for z, cable in ((-0.595, "cable_red"), (-0.485, "cable_black")):
        cyl("ignicao-bateria-terminal", (-1.42, 0.822, z), 0.013, 0.022, M["zinc"], "Y", 24, 0.003)
        cyl("ignicao-bateria-terminal-porca", (-1.42, 0.837, z), 0.0065, 0.008, M["zinc"], "Y", 6, 0.001)
        cyl("ignicao-bateria-conector", (-1.42, 0.806, z), 0.017, 0.012, M["copper"], "Y", 24, 0.003)
        box("ignicao-bateria-abracadeira", (-1.42, 0.806, z + (0.02 if z < -0.54 else -0.02)), (0.036, 0.024, 0.045), M["steel_dark"], 0.004)
        tube(
            f"ignicao-cabo-{cable}",
            [(-1.42, 0.806, z), (-1.31, 0.82, z - 0.04), (-1.18, 0.74, z - 0.08), (-1.12, 0.58, -0.33)],
            0.008,
            M[cable],
        )
    for col, cx in enumerate((-1.49, -1.42, -1.35)):
        for row, cz in enumerate((-0.565, -0.515)):
            cyl(
                f"ignicao-bateria-celula-{col}-{row}",
                (cx, 0.812, cz),
                0.011,
                0.006,
                M["plastic_satin"],
                "Y",
                18,
                0.0015,
            )
    box("ignicao-bateria-cinta", (-1.42, 0.655, -0.54), (0.242, 0.016, 0.176), M["steel_dark"], 0.004)
    for idx, (cable, dz) in enumerate((("cable_red", 0.012), ("cable_black", -0.012))):
        box(f"ignicao-cabo-{cable}-olhal", (-1.112, 0.58, -0.33 + dz), (0.032, 0.024, 0.018), M["copper"], 0.004)
        cyl(f"ignicao-cabo-{cable}-olhal-furo", (-1.095, 0.58, -0.33 + dz), 0.006, 0.02, M["steel_dark"], "X", 12, 0.001)
    box("ignicao-bateria-fixador", (-1.42, 0.82, -0.65), (0.21, 0.015, 0.025), M["steel"], 0.003)
    for z in (-0.645, -0.51):
        bolt("ignicao-bateria-fixador-parafuso", (-1.42, 0.83, z), 0.005, 0.02, M["zinc"], "Y")

    # ------------------------------------------------------------ bobina de ignição
    cyl("ignicao-bobina", (-0.82, 0.88, -0.42), 0.044, 0.14, M["plastic_satin"], "Y", 32, 0.008)
    torus("ignicao-bobina-cinta", (-0.82, 0.855, -0.42), 0.045, 0.004, M["steel"], "Y", 32, 6)
    cyl("ignicao-bobina-topo", (-0.82, 0.955, -0.42), 0.032, 0.035, M["ceramic"], "Y", 24, 0.005)
    torus("ignicao-bobina-topo-aba", (-0.82, 0.94, -0.42), 0.033, 0.004, M["steel"], "Y", 24, 6)
    cyl("ignicao-bobina-conector", (-0.82, 0.975, -0.42), 0.013, 0.022, M["copper"], "Y", 20, 0.003)
    box("ignicao-bobina-conector-baixa", (-0.872, 0.885, -0.42), (0.022, 0.03, 0.028), M["plastic_satin"], 0.004)
    for idx, y in enumerate((0.892, 0.878)):
        cyl(f"ignicao-bobina-conector-pino-{idx}", (-0.886, y, -0.42), 0.004, 0.015, M["copper"], "X", 12, 0.001)
    box("ignicao-bobina-etiqueta", (-0.82, 0.87, -0.376), (0.046, 0.03, 0.003), M["label_white"], 0.001)
    box("ignicao-bobina-suporte", (-0.82, 0.805, -0.42), (0.065, 0.085, 0.028), M["steel_dark"], 0.005)
    bolt("ignicao-bobina-parafuso", (-0.82, 0.80, -0.405), 0.0055, 0.022, M["zinc"], "Y")
    tube(
        "ignicao-cabo-bobina",
        [(-0.82, 0.975, -0.42), (-0.86, 0.98, -0.35), (-0.93, 0.94, -0.25), (-1.02, 0.98, -0.18)],
        0.005,
        M["cable_red"],
    )
    cyl("ignicao-cabo-bobina-bota-bobina", (-0.825, 0.978, -0.418), 0.009, 0.024, M["rubber"], "Y", 16, 0.002)
    cyl("ignicao-cabo-bobina-bota-distribuidor", (-1.016, 0.982, -0.182), 0.008, 0.024, M["rubber"], "Y", 16, 0.002)

    # ------------------------------------------------------------ distribuidor eletrônico
    cyl("ignicao-distribuidor-corpo", (-1.02, 0.885, -0.18), 0.056, 0.085, M["alu"], "Y", 36, 0.007)
    cyl("ignicao-distribuidor-tampa", (-1.02, 0.95, -0.18), 0.062, 0.042, M["plastic_satin"], "Y", 36, 0.006)
    torus("ignicao-distribuidor-aba", (-1.02, 0.93, -0.18), 0.061, 0.004, M["steel"], "Y", 32, 6)
    torus("ignicao-distribuidor-tampa-aba", (-1.02, 0.958, -0.18), 0.052, 0.003, M["steel"], "Y", 32, 6)
    cyl("ignicao-distribuidor-vacuo", (-0.945, 0.88, -0.12), 0.028, 0.075, M["alu"], "X", 24, 0.004)
    box("ignicao-distribuidor-pressilha", (-1.02, 0.835, -0.18), (0.055, 0.012, 0.075), M["steel_dark"], 0.003)
    bolt("ignicao-distribuidor-parafuso", (-0.965, 0.845, -0.18), 0.0045, 0.018, M["zinc"], "Y")
    for idx, z in enumerate((-0.236, -0.124)):
        box(f"ignicao-distribuidor-presilha-{idx}", (-1.075, 0.945, z), (0.022, 0.026, 0.012), M["steel"], 0.003)
    box("ignicao-distribuidor-conector", (-1.088, 0.868, -0.18), (0.022, 0.03, 0.03), M["plastic_satin"], 0.004)
    for idx, z in enumerate((-0.188, -0.172)):
        cyl(f"ignicao-distribuidor-conector-pino-{idx}", (-1.102, 0.868, z), 0.003, 0.014, M["copper"], "X", 10, 0.0008)
    plug_positions = [
        (-1.17, 0.985, 0.05),
        (-1.05, 0.99, 0.10),
        (-0.93, 0.985, 0.05),
        (-0.81, 0.975, 0.00),
    ]
    for index, plug in enumerate(plug_positions):
        angle = index * math.pi / 2 + 0.4
        tower = (-1.02 + math.cos(angle) * 0.043, 0.965, -0.18 + math.sin(angle) * 0.043)
        cyl(f"ignicao-distribuidor-torre-{index}", tower, 0.009, 0.03, M["ceramic"], "Y", 16, 0.002)
        # cabo de vela com botas de borracha nas duas pontas
        tube(
            f"ignicao-cabo-vela-{index}",
            [
                tower,
                (tower[0] - 0.04, 1.03, tower[2] + 0.07),
                (plug[0], plug[1] + 0.15, plug[2] + 0.08),
                (plug[0], plug[1] + 0.08, plug[2] + 0.02),
                (plug[0], plug[1] + 0.058, plug[2]),
            ],
            0.0048,
            M["cable_red"],
        )
        cyl(f"ignicao-cabo-vela-bota-torre-{index}", tower, 0.0075, 0.024, M["rubber"], "Y", 16, 0.002)
        cyl(
            f"ignicao-cabo-vela-bota-vela-{index}",
            (plug[0], plug[1] + 0.058, plug[2]),
            0.008,
            0.026,
            M["rubber"],
            "Y",
            16,
            0.003,
        )
        # vela detalhada: terminal, cerâmica com anéis, sextavado, rosca e eletrodos
        cyl(f"ignicao-vela-{index}-terminal", (plug[0], plug[1] + 0.052, plug[2]), 0.0055, 0.016, M["zinc"], "Y", 16, 0.001)
        cyl(f"ignicao-vela-{index}-ceramica", (plug[0], plug[1] + 0.018, plug[2]), 0.009, 0.054, M["ceramic"], "Y", 24, 0.002)
        for rib, y in enumerate((0.035, 0.027, 0.019)):
            torus(f"ignicao-vela-{index}-isolante-{rib}", (plug[0], plug[1] + y, plug[2]), 0.0098, 0.0018, M["ceramic"], "Y", 20, 6)
        cyl(f"ignicao-vela-{index}-sextavado", (plug[0], plug[1] - 0.016, plug[2]), 0.014, 0.014, M["steel"], "Y", 6, 0.002)
        cyl(f"ignicao-vela-{index}-rosca", (plug[0], plug[1] - 0.036, plug[2]), 0.010, 0.028, M["steel_dark"], "Y", 20, 0.002)
        for t in range(3):
            torus(
                f"ignicao-vela-{index}-rosca-filete-{t}",
                (plug[0], plug[1] - 0.026 - t * 0.009, plug[2]),
                0.0105,
                0.0014,
                M["steel"],
                "Y",
                20,
                6,
            )
        cyl(f"ignicao-vela-{index}-eletrodo", (plug[0], plug[1] - 0.056, plug[2]), 0.0028, 0.014, M["steel"], "Y", 12, 0.0005)
        box(
            f"ignicao-vela-{index}-eletrodo-massa",
            (plug[0] + 0.006, plug[1] - 0.06, plug[2]),
            (0.01, 0.004, 0.004),
            M["steel"],
            0.001,
        )

    # ------------------------------------------------------------ central EEC-IV
    box("ignicao-central-carcaca", (-0.56, 0.56, -0.32), (0.18, 0.085, 0.06), M["alu"], 0.008)
    box("ignicao-central-tampa", (-0.56, 0.605, -0.32), (0.172, 0.018, 0.052), M["alu_light"], 0.005)
    for idx, x in enumerate((-0.62, -0.59, -0.56, -0.53, -0.50)):
        box(f"ignicao-central-nervura-{idx}", (x, 0.617, -0.32), (0.012, 0.012, 0.052), M["alu"], 0.003)
    box("ignicao-central-conector-a", (-0.61, 0.555, -0.28), (0.07, 0.036, 0.03), M["plastic_satin"], 0.006)
    box("ignicao-central-conector-b", (-0.51, 0.555, -0.28), (0.055, 0.03, 0.026), M["plastic"], 0.005)
    for idx in range(5):
        box(
            f"ignicao-central-pino-a-{idx}",
            (-0.64 + idx * 0.014, 0.555, -0.264),
            (0.006, 0.012, 0.004),
            M["copper"],
            0.001,
        )
    for idx in range(3):
        box(
            f"ignicao-central-pino-b-{idx}",
            (-0.53 + idx * 0.014, 0.553, -0.266),
            (0.006, 0.012, 0.004),
            M["copper"],
            0.001,
        )
    tube(
        "ignicao-central-chicote-a",
        [(-0.61, 0.54, -0.272), (-0.62, 0.50, -0.29), (-0.66, 0.47, -0.34), (-0.72, 0.45, -0.38)],
        0.008,
        M["cable_black"],
    )
    tube(
        "ignicao-central-chicote-b",
        [(-0.51, 0.54, -0.272), (-0.50, 0.50, -0.29), (-0.47, 0.46, -0.33), (-0.42, 0.43, -0.36)],
        0.007,
        M["cable_black"],
    )
    for idx, x in enumerate((-0.65, -0.47)):
        box(f"ignicao-central-aba-{idx}", (x, 0.555, -0.348), (0.032, 0.04, 0.012), M["steel_dark"], 0.003)
        bolt(f"ignicao-central-parafuso-{idx}", (x, 0.56, -0.352), 0.0045, 0.018, M["zinc"], "Z")

    # ------------------------------------------------------------ sensor MAP
    box("ignicao-map-corpo", (-0.84, 0.67, 0.08), (0.06, 0.045, 0.032), M["plastic_gray"], 0.008)
    box("ignicao-map-tampa", (-0.84, 0.693, 0.08), (0.055, 0.008, 0.028), M["plastic_satin"], 0.003)
    box("ignicao-map-etiqueta", (-0.84, 0.698, 0.08), (0.034, 0.002, 0.015), M["label_white"], 0.0005)
    box("ignicao-map-aba", (-0.88, 0.675, 0.08), (0.024, 0.02, 0.02), M["steel"], 0.003)
    bolt("ignicao-map-parafuso", (-0.885, 0.675, 0.08), 0.004, 0.016, M["zinc"], "Y")
    cyl("ignicao-map-bocal-vacuo", (-0.835, 0.655, 0.104), 0.007, 0.022, M["plastic_satin"], "Z", 16, 0.002)
    tube(
        "ignicao-map-mangueira",
        [(-0.835, 0.655, 0.115), (-0.84, 0.64, 0.14), (-0.85, 0.62, 0.17)],
        0.005,
        M["rubber"],
    )
    box("ignicao-map-conector", (-0.815, 0.675, 0.062), (0.02, 0.022, 0.026), M["plastic_satin"], 0.004)
    for idx, z in enumerate((0.055, 0.062, 0.069)):
        cyl(f"ignicao-map-pino-{idx}", (-0.80, 0.675, z), 0.0025, 0.012, M["copper"], "X", 8, 0.0005)
    tube(
        "ignicao-map-chicote",
        [(-0.80, 0.675, 0.062), (-0.78, 0.685, 0.068), (-0.76, 0.69, 0.085), (-0.74, 0.685, 0.11)],
        0.0045,
        M["cable_black"],
    )

    # ------------------------------------------------------------ relé EEC-IV
    box("ignicao-rele-corpo", (-0.59, 0.735, -0.45), (0.042, 0.044, 0.036), M["plastic_gray"], 0.008)
    box("ignicao-rele-tampa", (-0.59, 0.761, -0.45), (0.038, 0.008, 0.032), M["plastic_satin"], 0.003)
    box("ignicao-rele-base", (-0.59, 0.708, -0.45), (0.048, 0.01, 0.042), M["plastic_satin"], 0.004)
    for idx, dx in enumerate((-0.014, 0.0, 0.014)):
        box(f"ignicao-rele-terminal-{idx}", (-0.59 + dx, 0.69, -0.45), (0.006, 0.026, 0.004), M["zinc"], 0.001)
    box("ignicao-rele-aba", (-0.628, 0.742, -0.45), (0.026, 0.018, 0.022), M["steel_dark"], 0.003)
    bolt("ignicao-rele-parafuso", (-0.633, 0.742, -0.45), 0.004, 0.016, M["zinc"], "Y")
    tube(
        "ignicao-rele-chicote-a",
        [(-0.57, 0.707, -0.455), (-0.555, 0.685, -0.465), (-0.54, 0.665, -0.48)],
        0.005,
        M["cable_black"],
    )
    tube(
        "ignicao-rele-chicote-b",
        [(-0.57, 0.707, -0.44), (-0.55, 0.68, -0.44), (-0.53, 0.66, -0.435)],
        0.0045,
        M["cable_red"],
    )

    # ------------------------------------------------------------ caixa de fusíveis e terra (ficam em rest)
    box("ignicao-caixa-fusiveis", (-0.72, 0.79, -0.52), (0.13, 0.085, 0.11), M["plastic_satin"], 0.014)
    box("ignicao-caixa-fusiveis-tampa", (-0.72, 0.838, -0.52), (0.125, 0.012, 0.105), M["plastic"], 0.008)
    for idx, z in enumerate((-0.56, -0.49)):
        box(f"ignicao-caixa-fusiveis-nervura-{idx}", (-0.72, 0.846, z), (0.095, 0.004, 0.012), M["plastic_satin"], 0.001)
    box("ignicao-caixa-fusiveis-etiqueta", (-0.70, 0.8465, -0.525), (0.062, 0.002, 0.018), M["label_white"], 0.0005)
    for idx, x in enumerate((-0.79, -0.65)):
        box(f"ignicao-caixa-fusiveis-trava-{idx}", (x, 0.815, -0.52), (0.014, 0.03, 0.045), M["plastic"], 0.004)
    box("ignicao-caixa-fusiveis-conector", (-0.642, 0.785, -0.505), (0.022, 0.032, 0.045), M["plastic_satin"], 0.005)
    for idx, dz in enumerate((-0.014, 0.0, 0.014)):
        cyl(
            f"ignicao-caixa-fusiveis-conector-pino-{idx}",
            (-0.628, 0.785, -0.505 + dz),
            0.0035,
            0.02,
            M["copper"],
            "X",
            10,
            0.0008,
        )
    for x in (-0.762, -0.678):
        for z in (-0.56, -0.48):
            bolt("ignicao-caixa-fusiveis-parafuso", (x, 0.846, z), 0.004, 0.014, M["zinc"], "Y")
    tube(
        "ignicao-chicote-principal",
        [(-0.72, 0.79, -0.52), (-0.66, 0.72, -0.48), (-0.55, 0.62, -0.42), (-0.38, 0.6, -0.32)],
        0.011,
        M["cable_black"],
    )
    box("ignicao-malha-terra", (-0.92, 0.72, -0.3), (0.014, 0.018, 0.19), M["steel_dark"], 0.002)
    tube(
        "ignicao-malha-terra-trancado",
        [(-0.92, 0.72, -0.38), (-0.922, 0.728, -0.30), (-0.92, 0.72, -0.22)],
        0.006,
        M["copper"],
    )
    tube(
        "ignicao-malha-terra-motor",
        [(-0.80, 0.55, -0.25), (-0.85, 0.60, -0.27), (-0.92, 0.68, -0.29)],
        0.006,
        M["copper"],
    )
    for z in (-0.39, -0.21):
        bolt("ignicao-malha-terra-parafuso", (-0.92, 0.72, z), 0.0045, 0.018, M["zinc"], "Z")


def build_all():
    build_floor()
    build_exhaust()
    build_fuel()
    build_transmission()
    build_suspension()
    build_brakes()
    build_cooling()
    build_lubrication()
    build_ignition()


build_all()

# eleva o assoalho para ~0,285 m (altura real do piso do Gol) — os componentes
# ficam pendurados abaixo dele e deixam de ser cobertos por uma chapa lisa.
for obj in GROUPS.get("body", []):
    obj.location.y += 0.145

# subconjuntos que recebem sub-explosão/rótulos próprios no viewer
SUBGROUP_PREFIXES = {
    "suspension": [
        ("suspension.front", ("subchassi-", "bandeja-", "manga-", "mcpherson-")),
        ("suspension.antiroll", ("barra-",)),
        ("suspension.steering", ("direcao-",)),
        ("suspension.rear", ("traseira-",)),
    ],
    "brakes": [
        (
            "brakes.hydraulic",
            (
                "freio-booster",
                "freio-cilindro-mestre",
                "freio-cilindro-tampa",
                "freio-reservatorio",
            ),
        ),
        (
            "brakes.front",
            (
                "freio-disco",
                "freio-pastilha",
                "freio-pinca",
                "freio-escudo-dianteiro",
                "freio-sangria",
            ),
        ),
        (
            "brakes.rear",
            (
                "freio-tambor",
                "freio-lona",
                "freio-espelho",
                "freio-cilindro-roda",
                "freio-alavanca",
            ),
        ),
        (
            "brakes.lines",
            (
                "freio-linha",
                "freio-mangueira-dianteira",
                "freio-mangueira-traseira",
                "freio-cabo-mao",
                "freio-valvula",
            ),
        ),
    ],
}

# peças do catálogo já modeladas dentro de um sistema, isoladas por nó `part.*`
# para reutilizar a mesma malha na prévia da ficha e no carro completo.
PART_PREFIXES: dict[str, list[tuple[str, tuple[str, ...]]]] = {
    "cooling": [
        ("part.cooling.radiator", ("radiador-",)),
        ("part.cooling.radiator-fan", ("ventoinha-",)),
        (
            "part.cooling.radiator-hoses",
            ("arrefecimento-mangueira-", "arrefecimento-abracadeira-"),
        ),
        ("part.cooling.coolant-reservoir", ("arrefecimento-reservatorio",)),
        ("part.cooling.thermostat", ("arrefecimento-termostato",)),
        ("part.wipers.washer-reservoir", ("arrefecimento-lavador-",)),
    ],
    "lubrication": [
        (
            "part.lubrication.oil-pressure-switch",
            ("lubrificacao-sensor-",),
        ),
    ],
    "ignition": [
        ("part.electrical.battery", ("ignicao-bateria-",)),
        ("part.electrical.fuse-box", ("ignicao-caixa-fusiveis",)),
        (
            "part.electrical.ground-cables",
            (
                "ignicao-cabo-cable_",
                "ignicao-malha-terra",
                "ignicao-cabo-alternador",
                "ignicao-cabo-partida",
            ),
        ),
        ("part.ignition.control-unit", ("ignicao-central-",)),
        ("part.ignition.distributor", ("ignicao-distribuidor-",)),
        ("part.ignition.coil", ("ignicao-bobina",)),
        (
            "part.ignition.spark-plug-wires",
            ("ignicao-cabo-vela-", "ignicao-cabo-bobina"),
        ),
        ("part.ignition.spark-plug", ("ignicao-vela-",)),
        ("part.ignition.lambda-sensor", ("ignicao-sonda-lambda-",)),
        ("part.ignition.map-sensor", ("ignicao-map-",)),
        ("part.ignition.eec-relay", ("ignicao-rele-",)),
    ],
    "fuel": [
        ("part.fuel-exhaust.fuel-pump", ("combustivel-bomba-",)),
        ("part.fuel-exhaust.tank", ("tanque-",)),
        ("part.fuel-exhaust.fuel-filter", ("combustivel-filtro",)),
        ("part.fuel-exhaust.canister", ("combustivel-canister-",)),
        (
            "part.fuel-exhaust.fuel-lines",
            ("combustivel-linha-", "combustivel-clipe"),
        ),
    ],
    "exhaust": [
        ("part.fuel-exhaust.catalyst", ("catalisador-",)),
        ("part.ignition.lambda-sensor", ("ignicao-sonda-lambda-",)),
    ],
    "transmission": [
        ("part.transmission.clutch-disc", ("embreagem-disco-",)),
        ("part.transmission.clutch-pressure-plate", ("embreagem-plato-",)),
        (
            "part.transmission.differential",
            ("cambio-diferencial-", "cambio-saida-flange", "cambio-flange-parafusos"),
        ),
        ("part.transmission.half-shafts", ("homocinetica-", "semi-eixo")),
        (
            "part.transmission.gearbox",
            (
                "cambio-campanula",
                "cambio-carcaca",
                "cambio-nervura-",
                "cambio-parafuso",
                "cambio-cauda",
                "cambio-bujao-",
                "cambio-suporte-traseiro",
                "cambio-coxim",
            ),
        ),
        (
            "part.transmission.shift-linkage",
            ("cambio-torre-seletora", "cambio-alavanca", "cambio-marcha-"),
        ),
    ],
    "suspension": [
        ("part.suspension.front-spring", ("mcpherson-mola",)),
        ("part.suspension.front-strut", ("mcpherson-",)),
        ("part.suspension.front-control-arm", ("bandeja-",)),
        ("part.suspension.rear-shock", ("traseira-amortecedor",)),
        ("part.suspension.rear-beam", ("traseira-",)),
        (
            "part.suspension.tie-rod-ends",
            (
                "direcao-tirante-esq",
                "direcao-rotula-esq",
                "direcao-fole-esq",
            ),
        ),
        (
            "part.suspension.steering-rack",
            ("direcao-carcaca", "direcao-pinhao", "direcao-suporte"),
        ),
        ("part.suspension.steering-column", ("direcao-coluna", "direcao-junta")),
    ],
    "brakes": [
        ("part.brakes.front-disc", ("freio-disco-esq-",)),
        ("part.brakes.front-pad", ("freio-pastilha-esq-",)),
        ("part.brakes.rear-drum", ("freio-tambor-esq-",)),
        ("part.brakes.rear-shoe", ("freio-lona-esq-",)),
        (
            "part.brakes.master-cylinder",
            ("freio-cilindro-mestre", "freio-cilindro-tampa", "freio-reservatorio"),
        ),
        ("part.brakes.brake-booster", ("freio-booster",)),
        (
            "part.brakes.brake-lines",
            ("freio-linha-", "freio-mangueira-", "freio-valvula-"),
        ),
        ("part.brakes.rear-wheel-cylinder", ("freio-cilindro-roda-esq-",)),
    ],
}


# Peças com instâncias simétricas nos dois lados: a prévia usa só uma
# instância representativa (lado esquerdo) e o carro mantém o restante em rest.
PART_SIDE_FILTER = {
    "part.suspension.front-strut": -1,
    "part.suspension.front-spring": -1,
    "part.suspension.front-control-arm": -1,
    "part.suspension.rear-shock": -1,
}


def world_center_z(obj):
    corners = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    return sum(corner.z for corner in corners) / 8.0

# join each system (or subconjunto), bake coordinates to Blender Z-up (glTF export goes back to Y-up)
TO_BLENDER = Matrix.Rotation(math.pi / 2, 4, "X")
exported = []


def join_bucket(objects, name):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    obj.data.transform(TO_BLENDER)
    obj.location = (0, 0, 0)
    return obj


for sys_id, objects in GROUPS.items():
    if not objects:
        continue
    part_prefixes = PART_PREFIXES.get(sys_id)
    subparts = SUBGROUP_PREFIXES.get(sys_id)
    if part_prefixes:
        parent = bpy.data.objects.new(f"system.{sys_id}", None)
        bpy.context.collection.objects.link(parent)
        exported.append(parent)
        bpy.context.view_layer.update()

        def match_part(obj):
            for part_id, prefixes in part_prefixes:
                if not obj.name.startswith(prefixes):
                    continue
                required_side = PART_SIDE_FILTER.get(part_id)
                if required_side is not None and world_center_z(obj) * required_side <= 0:
                    return None
                return part_id
            return None

        if subparts:
            subpart_nodes = {}
            for sub_id, _ in subparts:
                node = bpy.data.objects.new(sub_id, None)
                bpy.context.collection.objects.link(node)
                node.parent = parent
                exported.append(node)
                subpart_nodes[sub_id] = node
            buckets = {}
            for obj in objects:
                sub_match = next(
                    (sub_id for sub_id, prefixes in subparts if obj.name.startswith(prefixes)),
                    None,
                )
                if sub_match is None:
                    raise RuntimeError(f"Objeto sem subconjunto em {sys_id}: {obj.name}")
                part_match = match_part(obj)
                bucket_name = part_match or f"{sub_match}.rest"
                buckets.setdefault((sub_match, bucket_name), []).append(obj)
            for (sub_id, bucket_name), bucket_objects in buckets.items():
                mesh = join_bucket(bucket_objects, bucket_name)
                mesh.parent = subpart_nodes[sub_id]
                exported.append(mesh)
        else:
            buckets: dict[str, list[bpy.types.Object]] = {}
            for obj in objects:
                bucket = match_part(obj) or f"system.{sys_id}.rest"
                buckets.setdefault(bucket, []).append(obj)
            for bucket_name, bucket_objects in buckets.items():
                mesh = join_bucket(bucket_objects, bucket_name)
                mesh.parent = parent
                exported.append(mesh)
        continue
    if not subparts:
        exported.append(join_bucket(objects, f"system.{sys_id}"))
        continue
    parent = bpy.data.objects.new(f"system.{sys_id}", None)
    bpy.context.collection.objects.link(parent)
    exported.append(parent)
    buckets = {sub_id: [] for sub_id, _ in subparts}
    for obj in objects:
        match = next(
            (sub_id for sub_id, prefixes in subparts if obj.name.startswith(prefixes)),
            None,
        )
        if match is None:
            raise RuntimeError(f"Objeto sem subconjunto em {sys_id}: {obj.name}")
        buckets[match].append(obj)
    for sub_id, _ in subparts:
        sub_objects = buckets[sub_id]
        if not sub_objects:
            continue
        mesh = join_bucket(sub_objects, sub_id)
        mesh.parent = parent
        exported.append(mesh)

bpy.ops.object.select_all(action="DESELECT")
for obj in exported:
    obj.select_set(True)
bpy.context.view_layer.objects.active = exported[0]
bpy.ops.export_scene.gltf(
    filepath=str(OUT / "underbody.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
)
print(f"[UNDERBODY] exportado {OUT / 'underbody.glb'}", flush=True)

if os.environ.get("UNDERBODY_SKIP_PREVIEW"):
    print("[UNDERBODY] preview ignorado", flush=True)
    raise SystemExit(0)

# Preview Cycles: vista de baixo 3/4 e traseira inferior
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.render.resolution_x = 1400
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.world.color = (0.07, 0.07, 0.07)
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
for name, loc, power, size in [
    ("key", (-1.8, -2.2, -1.9), 800, 1.4),
    ("fill", (1.9, -1.4, -1.2), 500, 1.2),
    ("rim", (0.5, 1.5, -2.0), 650, 1.2),
]:
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.shape = "DISK"
    data.size = size
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (Vector((0, 0, -0.2)) - obj.location).to_track_quat("-Z", "Y").to_euler()
cam_data = bpy.data.cameras.new("preview")
cam = bpy.data.objects.new("preview", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam_data.type = "ORTHO"
cam_data.ortho_scale = 4.9
cam.location = (-2.1, -3.1, -2.2)
cam.rotation_euler = (Vector((0, 0, -0.2)) - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.render.filepath = "/tmp/opencode/underbody-preview.png"
bpy.ops.render.render(write_still=True)
print("[UNDERBODY] preview", flush=True)
