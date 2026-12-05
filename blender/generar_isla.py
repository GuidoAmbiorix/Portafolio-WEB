"""
Isla Guido — generador de la escena (v2, pase de detalle, todo por script).

Uso:
  blender --background --python blender/generar_isla.py -- --shot all
  blender --background --python blender/generar_isla.py -- --shot muelle --samples 96

Construye la isla completa, guarda blender/isla.blend y renderiza previews en
blender/previews/<shot>.png con Cycles.
"""

import argparse
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Vector, noise

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
random.seed(7)


def lin(h):
    h = h.lstrip("#")
    srgb = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb)


P = {
    "petroleo": lin("#0B3D3A"),
    "turquesa": lin("#2A9D8F"),
    "turquesa_claro": lin("#5CC4B5"),
    "atardecer": lin("#F4A259"),
    "coral": lin("#E76F51"),
    "arena": lin("#F2E3C2"),
    "arena_fondo": lin("#E3CFA2"),
    "pasto": lin("#6AA85F"),
    "pasto_osc": lin("#4E8A4B"),
    "madera": lin("#9A6A42"),
    "madera_clara": lin("#B8865A"),
    "madera_osc": lin("#5A3A24"),
    "piedra": lin("#9A9C95"),
    "piedra_osc": lin("#6C726E"),
    "tinta": lin("#10201F"),
    "perro_negro": lin("#1E1814"),
    "perro_fuego": lin("#B8702F"),
    "hoja": lin("#3A9A6A"),
    "hoja_osc": lin("#2B7A55"),
    "frio": lin("#5CD6FF"),
    "calida": lin("#FFC98A"),
    "blanco": lin("#FFF8EC"),
}

# ---------------------------------------------------------------------------
# Materiales
# ---------------------------------------------------------------------------
_M = {}


def mat(name, color, rough=0.7, metal=0.0, emit=None, strength=0.0):
    if name in _M:
        return _M[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit is not None:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    _M[name] = m
    return m


def mat_agua():
    m = bpy.data.materials.new("Agua")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.9, 1.0, 0.97, 1)
    b.inputs["Roughness"].default_value = 0.05
    b.inputs["IOR"].default_value = 1.33
    b.inputs["Transmission Weight"].default_value = 1.0
    # Ondulación: ruido como bump (brillos del sol en el agua, sin geometría).
    tex = nt.nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = 2.2
    tex.inputs["Detail"].default_value = 3
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.12
    nt.links.new(tex.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def mat_suelo():
    """Un solo material para todo el terreno, por altura (con ruido para que las
    orillas sean curvas y no sigan la cuadrícula de la malla):
    fondo marino (turquesa claro → petróleo según profundidad) · espuma ·
    arena · pasto. El color del agua lo pone el fondo: control total de la
    paleta (la absorción de volumen se iba a oliva)."""
    m = bpy.data.materials.new("Suelo")
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.92

    geo = N.new("ShaderNodeNewGeometry")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(geo.outputs["Position"], sep.inputs[0])
    nz = N.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.9
    L.new(geo.outputs["Position"], nz.inputs["Vector"])
    # zc = z + (ruido - 0.5) * 0.1
    sub = N.new("ShaderNodeMath"); sub.operation = "SUBTRACT"; sub.inputs[1].default_value = 0.5
    L.new(nz.outputs["Fac"], sub.inputs[0])
    mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 0.1
    L.new(sub.outputs[0], mul.inputs[0])
    zc = N.new("ShaderNodeMath"); zc.operation = "ADD"
    L.new(sep.outputs["Z"], zc.inputs[0])
    L.new(mul.outputs[0], zc.inputs[1])

    rm = N.new("ShaderNodeMapRange")
    rm.inputs["From Min"].default_value = -1.6
    rm.inputs["From Max"].default_value = 0.0
    L.new(sep.outputs["Z"], rm.inputs["Value"])
    deep = N.new("ShaderNodeValToRGB")
    r = deep.color_ramp
    r.elements[0].color = (*P["petroleo"], 1)
    r.elements[1].color = (*lin("#BFEBDD"), 1)
    r.elements.new(0.45).color = (*P["turquesa"], 1)
    r.elements.new(0.8).color = (*P["turquesa_claro"], 1)
    L.new(rm.outputs["Result"], deep.inputs["Fac"])

    nz2 = N.new("ShaderNodeTexNoise")
    nz2.inputs["Scale"].default_value = 0.45
    L.new(geo.outputs["Position"], nz2.inputs["Vector"])
    grass = N.new("ShaderNodeValToRGB")
    grass.color_ramp.interpolation = "CONSTANT"
    grass.color_ramp.elements[0].color = (*P["pasto_osc"], 1)
    grass.color_ramp.elements[1].position = 0.52
    grass.color_ramp.elements[1].color = (*P["pasto"], 1)
    L.new(nz2.outputs["Fac"], grass.inputs["Fac"])

    def layer(prev, color_socket_or_value, threshold):
        gt = N.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = threshold
        L.new(zc.outputs[0], gt.inputs[0])
        mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"
        L.new(gt.outputs[0], mix.inputs[0])
        L.new(prev, mix.inputs[6])
        if isinstance(color_socket_or_value, tuple):
            mix.inputs[7].default_value = (*color_socket_or_value, 1)
        else:
            L.new(color_socket_or_value, mix.inputs[7])
        return mix.outputs[2]

    c = layer(deep.outputs["Color"], P["blanco"], -0.012)       # espuma
    c = layer(c, P["arena"], 0.03)                               # arena
    c = layer(c, grass.outputs["Color"], 0.5)                    # pasto
    L.new(c, b.inputs["Base Color"])
    return m


def mat_codigo(name, c1, c2):
    """Pantalla con 'líneas de código': un Brick texture hace de renglones."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL":
            nt.nodes.remove(n)
    coord = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.inputs["Color1"].default_value = (*c1, 1)
    brick.inputs["Color2"].default_value = (*c2, 1)
    brick.inputs["Mortar"].default_value = (*lin("#0E2A28"), 1)
    brick.inputs["Scale"].default_value = 2.0
    brick.inputs["Mortar Size"].default_value = 0.045
    brick.inputs["Brick Width"].default_value = 0.34
    brick.inputs["Row Height"].default_value = 0.16
    brick.offset = 0.37
    emi = nt.nodes.new("ShaderNodeEmission")
    emi.inputs["Strength"].default_value = 2.2
    # La pantalla es delgada en X: los renglones se arman con (Y, Z).
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(coord.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Y"], comb.inputs["X"])
    nt.links.new(sep.outputs["Z"], comb.inputs["Y"])
    nt.links.new(comb.outputs["Vector"], brick.inputs["Vector"])
    nt.links.new(brick.outputs["Color"], emi.inputs["Color"])
    nt.links.new(emi.outputs["Emission"], nt.nodes["Material Output"].inputs["Surface"])
    return m


def mat_rayas(name, c1, c2, scale=6):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.9
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = scale
    wave.inputs["Distortion"].default_value = 0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    ramp.color_ramp.elements[0].color = (*c1, 1)
    ramp.color_ramp.elements[1].position = 0.5
    ramp.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    return m


# ---------------------------------------------------------------------------
# Primitivas
# ---------------------------------------------------------------------------
def _fin(o, material, bevel=0.0, seg=2, smooth=False):
    if material:
        o.data.materials.append(material)
    if bevel > 0:
        md = o.modifiers.new("Bisel", "BEVEL")
        md.width = bevel
        md.segments = seg
        md.limit_method = "ANGLE"
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def box(name, loc, size, material, bevel=0.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return _fin(o, material, bevel)


def cyl(name, loc, r, depth, material, verts=12, bevel=0.0, rot=(0, 0, 0), smooth=False):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    return _fin(o, material, bevel, smooth=smooth)


def cone(name, loc, r1, r2, depth, material, verts=8, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    return _fin(o, material)


def ico(name, loc, r, material, scale=(1, 1, 1), sub=1, jitter=0.0, smooth=False):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    if jitter:
        for v in o.data.vertices:
            v.co *= 1 + random.uniform(-jitter, jitter)
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return _fin(o, material, smooth=smooth)


def torus(name, loc, R, r, material, rot=(0, 0, 0), maj=24, mino=8):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot,
                                     major_segments=maj, minor_segments=mino)
    o = bpy.context.active_object
    o.name = name
    return _fin(o, material)


def from_bmesh(name, bm, material):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return _fin(o, material)


def between(name, a, b, r, material, verts=8):
    """Cilindro de a a b (cuerdas, patas, postes inclinados)."""
    a, b = Vector(a), Vector(b)
    d = b - a
    o = cyl(name, (a + b) / 2, r, d.length, material, verts=verts)
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    return o


def look_at(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat("-Z", "Y").to_euler()


# ---------------------------------------------------------------------------
# Terreno: un campo de alturas con meseta de pasto, playa y fondo marino
# ---------------------------------------------------------------------------
PH1, PH2 = random.uniform(0, 6), random.uniform(0, 6)
PLATEAU = 0.62


def height(x, y):
    a = math.atan2(y, x)
    wob = 1 + 0.1 * math.sin(3 * a + PH1) + 0.05 * math.sin(5 * a + PH2)
    r = math.hypot(x, y) / wob
    n = noise.noise(Vector((x * 0.35, y * 0.35, 0.3)))

    def smooth(t):
        t = max(0.0, min(1.0, t))
        return t * t * (3 - 2 * t)

    if r < 6.0:
        h = PLATEAU + 0.07 * n
    elif r < 7.2:
        h = PLATEAU + (0.3 - PLATEAU) * smooth((r - 6.0) / 1.2)
    elif r < 9.6:
        h = 0.3 + (0.03 - 0.3) * smooth((r - 7.2) / 2.4)
    elif r < 13.5:
        h = 0.03 + (-0.75 - 0.03) * smooth((r - 9.6) / 3.9)
    else:
        h = -0.75 - min(0.9, 0.05 * (r - 13.5))
    if r > 7.2:
        h += 0.03 * n
    return h


def build_terrain():
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=320, y_subdivisions=320, size=64, location=(0, 0, 0))
    t = bpy.context.active_object
    t.name = "Terreno"
    for v in t.data.vertices:
        v.co.z = height(v.co.x, v.co.y)
    t.data.materials.append(mat_suelo())

    bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, -1.66))
    _fin(bpy.context.active_object, mat("Profundo", P["petroleo"], 0.9))
    bpy.context.active_object.name = "Fondo_Marino"

    # Mar: una caja cerrada (la absorción de volumen necesita volumen).
    box("Mar", (0, 0, -1.0), (400, 400, 2.0), mat_agua(), bevel=0)


# ---------------------------------------------------------------------------
# Cielo, sol y nubes
# ---------------------------------------------------------------------------
SUN_AZ = math.radians(-100)


def build_sky():
    w = bpy.data.worlds.new("Atardecer")
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    coord = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    rm = nt.nodes.new("ShaderNodeMapRange")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(coord.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], rm.inputs["Value"])
    rm.inputs["From Min"].default_value = -0.02
    rm.inputs["From Max"].default_value = 0.6
    nt.links.new(rm.outputs["Result"], ramp.inputs["Fac"])
    r = ramp.color_ramp
    r.elements[0].color = (*P["coral"], 1)
    r.elements[1].color = (*lin("#F7F1E5"), 1)
    r.elements.new(0.18).color = (*P["atardecer"], 1)
    r.elements.new(0.5).color = (*lin("#F9DCB8"), 1)
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 1.0
    bpy.context.scene.world = w

    sd = bpy.data.lights.new("Sol", type="SUN")
    sd.color = (1.0, 0.76, 0.52)
    sd.energy = 3.4
    sd.angle = math.radians(3)
    sun = bpy.data.objects.new("Sol", sd)
    bpy.context.collection.objects.link(sun)
    el = math.radians(12)
    d = Vector((math.cos(el) * math.cos(SUN_AZ), math.cos(el) * math.sin(SUN_AZ), math.sin(el)))
    sun.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()

    # Disco del sol apoyado en el horizonte, del lado del muelle.
    el2 = math.radians(3.5)
    dd = Vector((math.cos(el2) * math.cos(SUN_AZ), math.cos(el2) * math.sin(SUN_AZ), math.sin(el2)))
    s = ico("Disco_Sol", tuple(dd * 170), 5.0, mat("DiscoSol", P["atardecer"], emit=lin("#FFD29A"), strength=2.6), sub=3, smooth=True)
    s.visible_shadow = False

    cloud_m = mat("Nube", lin("#FBE3D0"), 0.9, emit=P["atardecer"], strength=0.35)
    for i in range(9):
        ang = SUN_AZ + random.uniform(-1.4, 1.4)
        dist = random.uniform(70, 110)
        base = Vector((math.cos(ang) * dist, math.sin(ang) * dist, random.uniform(9, 20)))
        for k in range(random.randint(3, 5)):
            off = Vector((random.uniform(-4, 4), random.uniform(-4, 4), random.uniform(-0.6, 0.6)))
            c = ico(f"Nube_{i}_{k}", tuple(base + off), random.uniform(2.4, 4.2), cloud_m,
                    scale=(1.6, 1.1, 0.55), sub=2, jitter=0.12)
            c.visible_shadow = False


# ---------------------------------------------------------------------------
# Vegetación y detalles de playa
# ---------------------------------------------------------------------------
def frond(name, origin, yaw, length, droop, width, material):
    bm = bmesh.new()
    n = 9
    d = Vector((math.cos(yaw), math.sin(yaw), 0))
    side = Vector((-math.sin(yaw), math.cos(yaw), 0))
    spine = []
    for i in range(n + 1):
        t = i / n
        p = Vector(origin) + d * (length * t) + Vector((0, 0, length * (0.32 * t - droop * t * t)))
        spine.append(bm.verts.new(p))
    for i in range(n):
        t = (i + 0.5) / n
        w = width * math.sin(math.pi * min(1, t * 1.1)) * (0.55 + 0.45 * (1 - t))
        mid = spine[i].co.lerp(spine[i + 1].co, 0.75)
        for sgn in (-1, 1):
            tip = bm.verts.new(mid + side * (w * sgn) + d * (w * 0.35) + Vector((0, 0, -w * 0.45)))
            f = (spine[i], spine[i + 1], tip) if sgn > 0 else (spine[i + 1], spine[i], tip)
            bm.faces.new(f)
    return from_bmesh(name, bm, material)


def palm(name, base, height_=4.4, lean=(0.5, 0.2)):
    trunk_m = mat("Tronco", P["madera_clara"], 0.95)
    trunk_d = mat("TroncoOsc", P["madera"], 0.95)
    leaf_ms = [mat("Hoja", P["hoja"], 0.75), mat("HojaOsc", P["hoja_osc"], 0.75)]
    base = Vector(base)
    lean = Vector((lean[0], lean[1], 0))
    segs = 9

    def at(t):
        return base + Vector((0, 0, height_ * t)) + lean * (t * t)

    for i in range(segs):
        t0, t1 = i / segs, (i + 1) / segs
        a, b = at(t0), at(t1)
        r0 = 0.2 * (1 - 0.4 * t0)
        c = cone(f"{name}_anillo_{i}", (a + b) / 2, r0 * 1.12, r0 * 0.9, (b - a).length * 1.04,
                 trunk_m if i % 2 else trunk_d, verts=8)
        c.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    top = at(1.0)
    for k in range(9):
        yaw = k / 9 * math.tau + random.uniform(-0.18, 0.18)
        frond(f"{name}_hoja_{k}", top, yaw, random.uniform(1.9, 2.4), random.uniform(0.55, 0.85),
              random.uniform(0.34, 0.42), random.choice(leaf_ms))
    for k in range(3):
        yaw = k / 3 * math.tau + 0.5
        frond(f"{name}_brote_{k}", top, yaw, 1.1, 0.05, 0.22, leaf_ms[0])
    coco = mat("Coco", P["madera_osc"], 0.6)
    for k in range(3):
        a = k / 3 * math.tau
        ico(f"{name}_coco_{k}", tuple(top + Vector((math.cos(a) * 0.17, math.sin(a) * 0.17, -0.2))), 0.14, coco, sub=2)


def rock(name, loc, size, dark=False):
    m = mat("PiedraOsc", P["piedra_osc"], 0.9) if dark else mat("Piedra", P["piedra"], 0.9)
    return ico(name, loc, size, m, scale=(1.3, 1.0, 0.7), sub=1, jitter=0.25)


def bush(name, loc, flowers=True):
    greens = [mat("Hoja", P["hoja"], 0.75), mat("HojaOsc", P["hoja_osc"], 0.75)]
    x, y, z = loc
    for k in range(4):
        ico(f"{name}_{k}", (x + random.uniform(-0.3, 0.3), y + random.uniform(-0.3, 0.3), z + 0.2 + random.uniform(0, 0.15)),
            random.uniform(0.22, 0.34), random.choice(greens), sub=1, jitter=0.15)
    if flowers:
        fm = random.choice([mat("Flor", P["coral"], 0.6), mat("Flor2", P["atardecer"], 0.6)])
        for k in range(4):
            ico(f"{name}_flor_{k}", (x + random.uniform(-0.35, 0.35), y + random.uniform(-0.35, 0.35), z + 0.42 + random.uniform(0, 0.1)),
                0.06, fm, sub=1)


def starfish(name, loc, yaw):
    m = mat("Estrella", P["coral"], 0.7)
    for k in range(5):
        a = yaw + k / 5 * math.tau
        c = cone(f"{name}_{k}", (loc[0] + math.cos(a) * 0.09, loc[1] + math.sin(a) * 0.09, loc[2] + 0.015),
                 0.045, 0.0, 0.2, m, verts=4)
        c.rotation_euler = (0, math.pi / 2, a)
        c.scale = (0.35, 1, 1)


# ---------------------------------------------------------------------------
# Red — pastor alemán con metaballs (orgánico) → malla facetada
# ---------------------------------------------------------------------------
def _metaball(name, elems, material, decimate=0.35):
    mb = bpy.data.metaballs.new(name)
    mb.resolution = 0.03
    mb.render_resolution = 0.03
    for kind, co, size in elems:
        e = mb.elements.new()
        e.co = co
        if kind == "b":
            e.type = "BALL"
            e.radius = size
        else:
            e.type = "ELLIPSOID"
            e.radius = 1.0
            e.size_x, e.size_y, e.size_z = size
        e.stiffness = 2.0
    o = bpy.data.objects.new(name, mb)
    bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target="MESH")
    o = bpy.context.active_object
    d = o.modifiers.new("LowPoly", "DECIMATE")
    d.ratio = decimate
    bpy.ops.object.modifier_apply(modifier=d.name)
    for p in o.data.polygons:
        p.use_smooth = False
    o.data.materials.append(material)
    return o


def red(base, facing=0.0, sitting=False, name="Red"):
    tan = mat("RedFuego", P["perro_fuego"], 0.85)
    black = mat("RedNegro", P["perro_negro"], 0.8)
    if sitting:
        # Sentado: columna inclinada de la cadera (atrás, abajo) al pecho (adelante, arriba).
        hip, chest = Vector((-0.2, 0, 0.26)), Vector((0.12, 0, 0.56))
        dorsal = Vector((-0.7, 0, 0.7))
        tan_e, black_e = [], []
        for k in range(5):
            t = k / 4
            p = hip.lerp(chest, t)
            tan_e.append(("b", tuple(p), 0.22 - 0.02 * t))
            black_e.append(("b", tuple(p + dorsal * 0.07), 0.18 - 0.02 * t))
        tan_e += [
            ("b", (0.2, 0, 0.75), 0.13),
            ("b", (0.25, 0, 0.88), 0.13),
            ("b", (0.3, 0, 0.98), 0.15),
            ("e", (0.47, 0, 0.94), (0.12, 0.07, 0.07)),
            ("e", (-0.1, 0.17, 0.15), (0.2, 0.07, 0.12)),
            ("e", (-0.1, -0.17, 0.15), (0.2, 0.07, 0.12)),
            ("e", (0.04, 0.17, 0.04), (0.09, 0.05, 0.035)),
            ("e", (0.04, -0.17, 0.04), (0.09, 0.05, 0.035)),
        ]
        for ly in (0.09, -0.09):
            for k in range(5):
                t = k / 4
                tan_e.append(("b", (0.16 + 0.04 * t, ly, 0.46 - 0.4 * t), 0.07 - 0.01 * t))
            tan_e.append(("e", (0.24, ly, 0.04), (0.08, 0.05, 0.035)))
        black_e.append(("e", (0.53, 0, 0.955), (0.06, 0.072, 0.075)))
        for p, r in (((-0.42, 0.02, 0.18), 0.07), ((-0.55, 0.14, 0.08), 0.06), ((-0.6, 0.3, 0.05), 0.05)):
            black_e.append(("b", p, r))
        head = (0.3, 0, 0.98)
    else:
        bz = 0.6
        tan_e = [
            ("e", (0, 0, bz), (0.45, 0.2, 0.2)),
            ("b", (0.3, 0, bz), 0.24),
            ("b", (-0.32, 0, bz + 0.02), 0.22),
            ("b", (0.48, 0, bz + 0.17), 0.14),
            ("b", (0.56, 0, bz + 0.3), 0.13),
            ("b", (0.66, 0, bz + 0.38), 0.15),
            ("e", (0.84, 0, bz + 0.33), (0.12, 0.07, 0.07)),
        ]
        for lx, ly, knee in ((0.3, 0.1, 0.0), (0.3, -0.1, 0.0), (-0.33, 0.11, -0.08), (-0.33, -0.11, -0.08)):
            for k in range(5):
                t = k / 4
                x = lx + (knee * math.sin(math.pi * t))
                tan_e.append(("b", (x, ly, bz - 0.08 - t * (bz - 0.12)), 0.075 - 0.012 * t))
            tan_e.append(("e", (lx + 0.04, ly, 0.05), (0.08, 0.05, 0.035)))
        black_e = [
            ("e", (-0.02, 0, bz + 0.1), (0.46, 0.21, 0.14)),
            ("e", (0.9, 0, bz + 0.35), (0.06, 0.072, 0.075)),
        ]
        for k in range(6):
            t = k / 5
            black_e.append(("b", (-0.55 - 0.3 * t, 0, bz + 0.08 - 0.28 * t * t), 0.07 - 0.02 * t))
        head = (0.66, 0, bz + 0.38)

    body = _metaball(f"{name}Fuego", tan_e, tan)
    saddle = _metaball(f"{name}Silla", black_e, black)
    ears = []
    for side in (-1, 1):
        e = cone(f"{name}_oreja_{side}", (head[0] - 0.03, head[1] + side * 0.075, head[2] + 0.14), 0.048, 0.004, 0.14, black, verts=5)
        e.rotation_euler = (math.radians(-12 * side), math.radians(-8), 0)
        ears.append(e)
    eyes = []
    for side in (-1, 1):
        eyes.append(ico(f"{name}_ojo_{side}", (head[0] + 0.12, head[1] + side * 0.075, head[2] + 0.04), 0.022, black, sub=1))

    parts = [body, saddle] + ears + eyes
    pivot = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(pivot)
    for o in parts:
        o.parent = pivot
    pivot.location = base
    pivot.rotation_euler = (0, 0, facing)
    return pivot


# ---------------------------------------------------------------------------
# Zonas
# ---------------------------------------------------------------------------
def g(x, y):
    return height(x, y)


def zone_cabana(o=(4.6, 1.5)):
    """01 · programar — cabaña-oficina abierta hacia el mar (+X)."""
    ox, oy = o
    z0 = g(ox, oy) + 0.42
    w_m = [mat("Tabla", P["madera"], 0.8), mat("TablaClara", P["madera_clara"], 0.8)]
    dark_w = mat("MaderaOsc", P["madera_osc"], 0.85)
    techo = mat("Techo", P["coral"], 0.75)
    plast = mat("Plastico", P["tinta"], 0.35)

    W, D, H = 3.2, 2.6, 2.0
    for dx in (-W / 2 + 0.1, W / 2 - 0.1):
        for dy in (-D / 2 + 0.1, D / 2 - 0.1):
            cyl("Cab_pilote", (ox + dx, oy + dy, z0 - 0.25), 0.08, 0.7, dark_w, verts=8)
    n = 12
    for i in range(n):
        x = ox - W / 2 + (i + 0.5) * W / n
        box(f"Cab_piso_{i}", (x, oy, z0), (W / n * 0.92, D, 0.08), random.choice(w_m), bevel=0.012)
    # Paredes de tablones verticales: fondo completo, laterales hasta la mitad.
    for i in range(14):
        y = oy - D / 2 + (i + 0.5) * D / 14
        box(f"Cab_fondo_{i}", (ox - W / 2 + 0.06, y, z0 + H / 2), (0.08, D / 14 * 0.94, H), random.choice(w_m), bevel=0.01)
    for sgn in (-1, 1):
        for i in range(9):
            x = ox - W / 2 + (i + 0.5) * (W * 0.62) / 9
            box(f"Cab_lado_{sgn}_{i}", (x, oy + sgn * (D / 2 - 0.05), z0 + H / 2), ((W * 0.62) / 9 * 0.94, 0.08, H),
                random.choice(w_m), bevel=0.01)
        box(f"Cab_baranda_{sgn}", (ox + W * 0.2, oy + sgn * (D / 2 - 0.05), z0 + 0.55), (W * 0.55, 0.07, 0.07), dark_w, bevel=0.01)
        cyl(f"Cab_poste_{sgn}", (ox + W / 2 - 0.08, oy + sgn * (D / 2 - 0.08), z0 + H / 2), 0.07, H, dark_w, verts=8)
    r = cone("Cab_techo", (ox, oy, z0 + H + 0.55), 2.75, 0.05, 1.15, techo, verts=4)
    r.rotation_euler = (0, 0, math.radians(45))
    r.scale = (1.2, 1.0, 1)
    md = r.modifiers.new("Grosor", "SOLIDIFY")
    md.thickness = 0.08
    box("Cab_alero_f", (ox + W / 2 + 0.25, oy, z0 + H + 0.02), (0.12, D + 0.9, 0.1), dark_w, bevel=0.01)
    for k in range(2):
        box(f"Cab_escalon_{k}", (ox + W / 2 + 0.35 + k * 0.3, oy, z0 - 0.15 - k * 0.2), (0.32, 1.1, 0.07), w_m[0], bevel=0.01)

    # Setup: escritorio, 2 monitores, PC, teclado y mouse inalámbricos, silla.
    dx = ox - W / 2 + 0.75
    box("Escritorio", (dx, oy, z0 + 0.78), (0.85, 2.0, 0.06), dark_w, bevel=0.015)
    for sy in (-0.9, 0.9):
        for sx in (-0.35, 0.35):
            box("Escritorio_pata", (dx + sx, oy + sy, z0 + 0.4), (0.05, 0.05, 0.74), plast, bevel=0.008)
    screens = [mat_codigo("Codigo_A", P["turquesa_claro"], P["atardecer"]), mat_codigo("Codigo_B", P["coral"], P["turquesa_claro"])]
    for i, sy in enumerate((-0.43, 0.43)):
        ang = math.radians(10 if sy < 0 else -10)
        box(f"Monitor_{i}", (dx - 0.18, oy + sy, z0 + 1.25), (0.04, 0.8, 0.48), plast, bevel=0.012, rot=(0, 0, ang))
        box(f"Monitor_pantalla_{i}", (dx - 0.155, oy + sy, z0 + 1.25), (0.006, 0.74, 0.42), screens[i], bevel=0, rot=(0, 0, ang))
        box(f"Monitor_brazo_{i}", (dx - 0.2, oy + sy, z0 + 0.97), (0.04, 0.05, 0.3), plast, bevel=0.008)
        box(f"Monitor_base_{i}", (dx - 0.15, oy + sy, z0 + 0.82), (0.2, 0.25, 0.02), plast, bevel=0.006)
    box("PC_torre", (dx - 0.1, oy - 1.2, z0 + 0.3), (0.46, 0.22, 0.52), plast, bevel=0.02)
    box("PC_rgb", (dx + 0.135, oy - 1.2, z0 + 0.3), (0.008, 0.17, 0.44), mat("RGB", P["tinta"], emit=P["frio"], strength=4), bevel=0)
    box("Teclado", (dx + 0.12, oy, z0 + 0.82), (0.17, 0.52, 0.022), mat("Teclado", lin("#E9E2D2"), 0.5), bevel=0.008)
    box("Mouse", (dx + 0.14, oy - 0.42, z0 + 0.825), (0.1, 0.062, 0.03), mat("Teclado", lin("#E9E2D2"), 0.5), bevel=0.014)
    cyl("Taza", (dx + 0.15, oy + 0.62, z0 + 0.86), 0.045, 0.1, mat("Taza", P["coral"], 0.4), verts=14)
    # Silla (asiento, respaldo, columna, base en estrella).
    cx = dx + 0.72
    seat = mat("Silla", P["petroleo"], 0.6)
    box("Silla_asiento", (cx, oy, z0 + 0.5), (0.48, 0.5, 0.08), seat, bevel=0.03)
    box("Silla_respaldo", (cx + 0.24, oy, z0 + 0.88), (0.08, 0.46, 0.66), seat, bevel=0.04, rot=(0, math.radians(-8), 0))
    cyl("Silla_columna", (cx, oy, z0 + 0.28), 0.03, 0.38, plast, verts=8)
    for k in range(5):
        a = k / 5 * math.tau
        between(f"Silla_pata_{k}", (cx, oy, z0 + 0.1), (cx + math.cos(a) * 0.28, oy + math.sin(a) * 0.28, z0 + 0.06), 0.02, plast)
    # Lámpara colgante cálida.
    between("Lampara_cable", (dx + 0.3, oy, z0 + H), (dx + 0.3, oy, z0 + 1.7), 0.006, plast)
    cone("Lampara", (dx + 0.3, oy, z0 + 1.62), 0.18, 0.06, 0.16, mat("Pantalla_lamp", P["atardecer"], 0.6), verts=12)
    lt = bpy.data.lights.new("Luz_lampara", type="POINT")
    lt.color, lt.energy, lt.shadow_soft_size = P["calida"], 40, 0.2
    lo = bpy.data.objects.new("Luz_lampara", lt)
    lo.location = (dx + 0.3, oy, z0 + 1.52)
    bpy.context.collection.objects.link(lo)
    # Planta en maceta.
    cyl("Maceta", (ox + W / 2 - 0.35, oy + D / 2 - 0.35, z0 + 0.18), 0.14, 0.28, mat("Maceta", P["coral"], 0.8), verts=12)
    bush("Planta_cab", (ox + W / 2 - 0.35, oy + D / 2 - 0.35, z0 + 0.1), flowers=False)
    return Vector((dx, oy, z0 + 1.1))


def zone_biblioteca(o=(-1.0, 4.7)):
    """02 · leer — librero bajo palmeras, hamaca y piedra de meditación con pergaminos."""
    ox, oy = o
    z = g(ox, oy)
    wood = mat("Tabla", P["madera"], 0.8)
    dark_w = mat("MaderaOsc", P["madera_osc"], 0.85)
    cols = [P["coral"], P["atardecer"], P["turquesa"], P["petroleo"], lin("#C9B458"), lin("#F2E3C2")]
    Wb, Hb = 2.4, 2.1
    for sx in (-Wb / 2, Wb / 2):
        box("Lib_lado", (ox + sx, oy + 0.3, z + Hb / 2), (0.08, 0.5, Hb), dark_w, bevel=0.012)
    box("Lib_fondo", (ox, oy + 0.52, z + Hb / 2), (Wb, 0.05, Hb), wood, bevel=0.01)
    box("Lib_techo", (ox, oy + 0.3, z + Hb + 0.03), (Wb + 0.2, 0.56, 0.07), dark_w, bevel=0.012)
    for s in range(4):
        zs = z + 0.08 + s * 0.52
        box(f"Lib_repisa_{s}", (ox, oy + 0.3, zs), (Wb, 0.48, 0.05), dark_w, bevel=0.008)
        x = ox - Wb / 2 + 0.08
        while x < ox + Wb / 2 - 0.2:
            w = random.uniform(0.06, 0.13)
            h = random.uniform(0.3, 0.44)
            tilt = math.radians(random.uniform(-7, 7)) if random.random() < 0.2 else 0
            if random.random() < 0.06:
                for k in range(3):  # pila de libros acostados
                    box("Libro_pila", (x + 0.15, oy + 0.3, zs + 0.05 + k * 0.05), (0.3, 0.3, 0.045),
                        mat(f"Libro_{k}", cols[k], 0.6), bevel=0.006)
                x += 0.36
                continue
            ci = random.randrange(len(cols))
            box("Libro", (x + w / 2, oy + 0.27, zs + 0.025 + h / 2), (w * 0.9, 0.36, h),
                mat(f"Libro_{ci}", cols[ci], 0.6), bevel=0.006, rot=(0, tilt, 0))
            x += w
    # Pergaminos atados sobre la piedra de meditación y partículas de "qi".
    sx, sy = ox + 1.9, oy - 1.3
    sz = g(sx, sy)
    ico("Piedra_meditacion", (sx, sy, sz + 0.2), 0.6, mat("Piedra", P["piedra"], 0.9), scale=(1.25, 1.0, 0.55), sub=2, jitter=0.06)
    perg = mat("Pergamino", lin("#EADBB8"), 0.85)
    cinta = mat("Cinta", P["coral"], 0.6)
    for i in range(3):
        px = sx - 0.3 + i * 0.28
        ang = 0.3 * i
        cyl(f"Pergamino_{i}", (px, sy, sz + 0.58), 0.055, 0.46, perg, verts=10, rot=(math.pi / 2, 0, ang), smooth=True)
        torus(f"Cinta_{i}", (px, sy, sz + 0.58), 0.06, 0.012, cinta, rot=(math.pi / 2, 0, ang), maj=12, mino=4)
    qi = mat("Qi", P["turquesa_claro"], emit=P["turquesa_claro"], strength=6)
    for k in range(14):
        a = random.uniform(0, math.tau)
        r = random.uniform(0.5, 1.1)
        ico(f"Qi_{k}", (sx + math.cos(a) * r, sy + math.sin(a) * r, g(sx, sy) + random.uniform(0.6, 1.6)), random.uniform(0.02, 0.04), qi, sub=1)
    lamp = mat("Farol", P["atardecer"], emit=P["calida"], strength=3)
    cyl("Farol", (ox - Wb / 2 - 0.3, oy - 0.2, z + 0.15), 0.1, 0.26, lamp, verts=6)

    # Palmeras y hamaca colgando entre dos de ellas.
    p1 = (ox - 2.5, oy - 0.3)
    p2 = (ox - 3.9, oy - 3.0)
    palm("Palmera_biblio", (p1[0], p1[1], g(*p1)), 4.6, lean=(0.5, -0.4))
    palm("Palmera_hamaca", (p2[0], p2[1], g(*p2)), 4.1, lean=(-0.6, -0.3))
    palm("Palmera_biblio_2", (ox + 3.1, oy + 0.3, g(ox + 3.1, oy + 0.3)), 3.9, lean=(-0.3, 0.5))
    a = Vector((p1[0], p1[1], g(*p1) + 1.35))
    b = Vector((p2[0], p2[1], g(*p2) + 1.3))
    ax = (b - a).normalized()
    side = Vector((-ax.y, ax.x, 0)).normalized()
    bm = bmesh.new()
    nu, nv = 18, 6
    grid = []
    for i in range(nu + 1):
        u = 0.12 + 0.76 * i / nu
        row = []
        for j in range(nv + 1):
            v = j / nv - 0.5
            wdt = 0.9 * math.sin(math.pi * (u - 0.12) / 0.76) ** 0.6
            p = a.lerp(b, u) + side * (v * wdt) + Vector((0, 0, -0.55 * math.sin(math.pi * (u - 0.12) / 0.76) + 0.12 * (v * v * 4)))
            row.append(bm.verts.new(p))
        grid.append(row)
    for i in range(nu):
        for j in range(nv):
            bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]))
    ends = {e: [grid[e][j].co.copy() for j in range(nv + 1)] for e in (0, nu)}
    ham = from_bmesh("Hamaca", bm, mat_rayas("Hamaca_tela", P["coral"], P["arena"], scale=5))
    md = ham.modifiers.new("Grosor", "SOLIDIFY")
    md.thickness = 0.02
    rope = mat("Cuerda", lin("#D8C29A"), 0.9)
    for end, anchor in ((0, a), (nu, b)):
        for j in (0, nv // 2, nv):
            between("Hamaca_cuerda", ends[end][j], anchor, 0.01, rope, verts=5)
    return Vector((ox, oy, z + 1.1))


def zone_bunker(o=(-4.7, -0.6)):
    """03 · jugar — cabaña nórdica gamer: techo de turba, runas y luz fría."""
    ox, oy = o
    z = g(ox, oy)
    timber = mat("MaderaNordica", lin("#4A3526"), 0.85)
    turf = mat("Turba", P["pasto_osc"], 0.95)
    frio = mat("RunaFria", P["tinta"], emit=P["frio"], strength=5)
    W, D, H = 2.8, 2.8, 1.6
    for i in range(22):
        a = i / 22 * math.tau
        rx, ry = math.cos(a) * 1.55, math.sin(a) * 1.55
        rock(f"Bunker_base_{i}", (ox + rx, oy + ry, z + 0.1), random.uniform(0.28, 0.38), dark=True)
    for i in range(10):
        y = oy - D / 2 + (i + 0.5) * D / 10
        for sx in (-W / 2, W / 2):
            if sx > 0 and abs(y - oy) < 0.5:
                continue  # hueco de la puerta
            box(f"Bunker_tabla_{i}", (ox + sx, y, z + H / 2 + 0.2), (0.1, D / 10 * 0.95, H), timber, bevel=0.012)
    for sy in (-D / 2, D / 2):
        box("Bunker_pared", (ox, oy + sy, z + H / 2 + 0.2), (W, 0.1, H), timber, bevel=0.012)
    # Techo a dos aguas (cumbrera a lo largo de X) con alero y turba encima.
    wall_top = z + H + 0.2
    ang = math.radians(42)
    slope = 2.35  # largo de cada faldón
    ridge = wall_top + math.sin(ang) * slope - 0.18
    for sgn in (-1, 1):
        cy = oy + sgn * math.cos(ang) * slope / 2
        cz = ridge - math.sin(ang) * slope / 2
        nrm = Vector((0, sgn * math.sin(ang), math.cos(ang)))
        box(f"Bunker_techo_{sgn}", (ox, cy, cz), (W + 0.5, slope, 0.12), timber, bevel=0.02, rot=(-sgn * ang, 0, 0))
        tc = Vector((ox, cy, cz)) + nrm * 0.11
        box(f"Bunker_turba_{sgn}", tuple(tc), (W + 0.42, slope - 0.08, 0.12), turf, bevel=0.05, rot=(-sgn * ang, 0, 0))
    # Frontones triangulares (frente y fondo).
    for sx in (-W / 2, W / 2):
        bm = bmesh.new()
        hw = D / 2
        pts = [(-hw, wall_top), (hw, wall_top), (0, ridge - 0.05)]
        vs = [bm.verts.new((ox + sx + dx, oy + py, pz)) for dx in (-0.05, 0.05) for py, pz in pts]
        bm.faces.new(vs[0:3])
        bm.faces.new(vs[3:6][::-1])
        for i in range(3):
            j = (i + 1) % 3
            bm.faces.new((vs[i], vs[j], vs[j + 3], vs[i + 3]))
        from_bmesh("Bunker_fronton", bm, timber)
    # Tablas cruzadas sobre la cumbrera del frente (los "cuernos" nórdicos).
    for sgn in (-1, 1):
        box(f"Bunker_cuerno_{sgn}", (ox + W / 2 + 0.3, oy + sgn * 0.25, ridge + 0.1), (0.08, 0.08, 1.0), timber, bevel=0.01,
            rot=(math.radians(35 * sgn), 0, 0))
    # Puerta entreabierta con luz fría y franjas de runas.
    box("Bunker_puerta", (ox + W / 2 + 0.05, oy - 0.35, z + 0.95), (0.06, 0.4, 1.35), mat("Puerta", lin("#2E2219"), 0.8),
        rot=(0, 0, math.radians(35)))
    box("Bunker_interior", (ox + W / 2 - 0.3, oy, z + 0.95), (0.02, 0.9, 1.35), frio, bevel=0)
    for i in range(5):
        box(f"Runa_{i}", (ox + W / 2 + 0.06, oy - 0.56, z + 0.55 + i * 0.24), (0.01, 0.035, 0.13), frio, bevel=0,
            rot=(math.radians(20 * (-1) ** i), 0, 0))
    # Escudos redondos en la pared.
    for k, (sy, c) in enumerate(((-1.0, P["petroleo"]), (0.95, P["coral"]))):
        cyl(f"Escudo_{k}", (ox + W / 2 + 0.07, oy + sy, z + 1.2), 0.28, 0.05, mat(f"Escudo_{k}", c, 0.7), verts=16,
            rot=(0, math.pi / 2, 0), bevel=0.02)
        cyl(f"Escudo_umbo_{k}", (ox + W / 2 + 0.11, oy + sy, z + 1.2), 0.07, 0.04, mat("Metal", lin("#C8C4B8"), 0.3, 0.9),
            verts=10, rot=(0, math.pi / 2, 0))
    # Hacha de escarcha genérica (no es la de ningún juego) clavada en un tronco.
    tx, ty = ox + W / 2 + 0.7, oy - 1.3
    cyl("Tocón", (tx, ty, g(tx, ty) + 0.22), 0.28, 0.45, mat("Tronco", P["madera_clara"], 0.95), verts=12)
    between("Hacha_mango", (tx, ty, g(tx, ty) + 0.4), (tx - 0.25, ty - 0.1, g(tx, ty) + 1.15), 0.025, timber)
    blade = box("Hacha_hoja", (tx - 0.04, ty, g(tx, ty) + 0.5), (0.3, 0.03, 0.22),
                mat("Escarcha", lin("#CFEFF7"), 0.15, 0.7, emit=P["frio"], strength=1.2), bevel=0.02, rot=(0, math.radians(-20), 0))
    # Piedra rúnica.
    # Piedra rúnica detrás del búnker (se ve en la toma de la isla, no tapa la puerta).
    rx, ry = ox - 2.1, oy + 1.3
    rz = g(rx, ry)
    stone = ico("Piedra_runica", (rx, ry, rz + 0.65), 0.5, mat("PiedraOsc", P["piedra_osc"], 0.9),
                scale=(0.5, 0.42, 1.35), sub=1, jitter=0.12)
    for i in range(4):
        box(f"Runa_piedra_{i}", (rx + 0.25, ry, rz + 0.35 + i * 0.22), (0.012, 0.16, 0.035), frio, bevel=0,
            rot=(math.radians(25 * (-1) ** i), 0, 0))
    lt = bpy.data.lights.new("Luz_RGB", type="POINT")
    lt.color, lt.energy, lt.shadow_soft_size = P["frio"], 180, 0.4
    lo = bpy.data.objects.new("Luz_RGB", lt)
    lo.location = (ox + W / 2 + 0.6, oy, z + 1.0)
    bpy.context.collection.objects.link(lo)
    return Vector((ox + 0.8, oy, z + 1.1))


def zone_muelle(o=(1.4, -6.9)):
    """04 · música — muelle al atardecer: tocadiscos, audífonos, güira, tambora y luces."""
    ox, oy = o
    w_m = [mat("Tabla", P["madera"], 0.8), mat("TablaClara", P["madera_clara"], 0.8)]
    dark_w = mat("MaderaOsc", P["madera_osc"], 0.85)
    L, n = 9.0, 26
    deck = 0.46
    for i in range(n):
        y = oy - i * (L / n)
        box(f"Tabla_{i}", (ox + random.uniform(-0.03, 0.03), y, deck), (1.7, L / n * 0.8, 0.07), random.choice(w_m),
            bevel=0.012, rot=(0, 0, math.radians(random.uniform(-1.5, 1.5))))
    rope = mat("Cuerda", lin("#D8C29A"), 0.9)
    posts = []
    for i in range(0, n + 1, 5):
        y = oy - i * (L / n)
        for dx in (-0.92, 0.92):
            cyl("Poste", (ox + dx, y, 0.1), 0.09, 1.3, dark_w, verts=8)
            torus("Poste_cuerda", (ox + dx, y, 0.5), 0.1, 0.018, rope, maj=12, mino=4)
            posts.append(Vector((ox + dx, y, 0.75)))
    end = oy - L - 0.9
    for i in range(8):  # plataforma final más ancha
        box(f"Plat_{i}", (ox + (i - 3.5) * 0.36, end, deck), (0.33, 2.6, 0.07), random.choice(w_m), bevel=0.012)
    for dx in (-1.35, 1.35):
        for dy in (-1.2, 1.2):
            cyl("Plat_poste", (ox + dx, end + dy, 0.35), 0.09, 1.7, dark_w, verts=8)
    # Guirnalda de luces cálidas entre los postes de la plataforma (catenaria).
    bulb = mat("Bombillo", P["blanco"], emit=P["calida"], strength=12)
    for side in (-1, 1):
        a = Vector((ox + 1.35 * side, end - 1.2, 1.2))
        b = Vector((ox + 1.35 * side, end + 1.2, 1.2))
        prev = a
        for k in range(1, 9):
            t = k / 8
            p = a.lerp(b, t) + Vector((0, 0, -0.35 * math.sin(math.pi * t)))
            between("Guirnalda", prev, p, 0.005, mat("Plastico", P["tinta"], 0.35), verts=4)
            if k < 8:
                ico("Bombillo", tuple(p + Vector((0, 0, -0.05))), 0.035, bulb, sub=1)
            prev = p

    top = deck + 0.035
    plast = mat("Plastico", P["tinta"], 0.35)
    tx = ox + 0.1
    box("Mesita", (tx, end + 0.2, top + 0.42), (0.95, 0.62, 0.05), dark_w, bevel=0.012)
    for dx in (-0.4, 0.4):
        for dy in (-0.25, 0.25):
            box("Mesita_pata", (tx + dx, end + 0.2 + dy, top + 0.2), (0.04, 0.04, 0.4), dark_w, bevel=0.005)
    tt = top + 0.47
    box("Tocadiscos", (tx - 0.1, end + 0.2, tt), (0.52, 0.42, 0.08), mat("TocadiscosM", lin("#E9E2D2"), 0.45), bevel=0.02)
    cyl("Plato", (tx - 0.15, end + 0.2, tt + 0.047), 0.18, 0.015, plast, verts=32, smooth=True)
    cyl("Vinilo", (tx - 0.15, end + 0.2, tt + 0.058), 0.17, 0.006, mat("Vinilo", lin("#161616"), 0.2), verts=32, smooth=True)
    cyl("Vinilo_label", (tx - 0.15, end + 0.2, tt + 0.062), 0.055, 0.003, mat("Label", P["coral"], 0.5), verts=20)
    cyl("Brazo_pivote", (tx + 0.1, end + 0.33, tt + 0.07), 0.025, 0.06, plast, verts=10)
    between("Brazo", (tx + 0.1, end + 0.33, tt + 0.1), (tx - 0.08, end + 0.12, tt + 0.075), 0.007, mat("Metal", lin("#C8C4B8"), 0.3, 0.9))
    # Audífonos over-ear (diadema + copas + almohadillas), apoyados en la mesa.
    hx, hy = tx + 0.3, end + 0.12
    hp_m = mat("Audifonos", lin("#2A2A2A"), 0.45)
    pad_m = mat("Almohadilla", lin("#3A3A3A"), 0.8)
    torus("Audifonos_diadema", (hx, hy, tt + 0.13), 0.14, 0.018, hp_m, rot=(math.pi / 2, 0, math.radians(20)), maj=24, mino=6)
    for sgn in (-1, 1):
        c = Vector((hx + math.cos(math.radians(20)) * 0.14 * sgn, hy + math.sin(math.radians(20)) * 0.14 * sgn, tt + 0.06))
        cyl("Audifonos_copa", tuple(c), 0.075, 0.05, hp_m, verts=16, rot=(0, math.pi / 2, math.radians(20)), bevel=0.012)
        torus("Audifonos_pad", tuple(c - Vector((0.025 * sgn, 0, 0))), 0.05, 0.02, pad_m, rot=(0, math.pi / 2, math.radians(20)), maj=16, mino=6)
    # Caja de discos por género.
    cx, cy = ox - 0.75, end + 0.9
    for sx in (-0.22, 0.22):
        box("Caja_lado", (cx + sx, cy, top + 0.17), (0.03, 0.42, 0.34), mat("Tabla", P["madera"]), bevel=0.006)
    for sy in (-0.2, 0.2):
        box("Caja_frente", (cx, cy + sy, top + 0.12), (0.44, 0.03, 0.24), mat("Tabla", P["madera"]), bevel=0.006)
    for i, col in enumerate((P["coral"], P["atardecer"], P["turquesa"], P["petroleo"], lin("#C9B458"))):
        box(f"Funda_{i}", (cx, cy - 0.15 + i * 0.07, top + 0.24), (0.4, 0.015, 0.38), mat(f"Funda_{i}", col, 0.6),
            bevel=0.004, rot=(math.radians(-8), 0, 0))
    # Güira (cilindro metálico + raspador) y tambora (merengue típico).
    metal = mat("Metal", lin("#C8C4B8"), 0.3, 0.9)
    gx, gy = ox + 0.8, end + 0.95
    cyl("Guira", (gx, gy, top + 0.07), 0.07, 0.42, metal, verts=14, rot=(0, math.pi / 2, 0.3), smooth=True)
    between("Guira_raspador", (gx - 0.2, gy + 0.12, top + 0.03), (gx + 0.15, gy + 0.2, top + 0.03), 0.01, dark_w)
    bx, by = ox + 0.85, end - 0.65
    cyl("Tambora", (bx, by, top + 0.2), 0.2, 0.38, mat("TamboraM", P["coral"], 0.7), verts=16, rot=(0, math.pi / 2, 0.4), bevel=0.02)
    for sgn in (-1, 1):
        torus("Tambora_aro", (bx + math.cos(0.4) * 0.19 * sgn, by + math.sin(0.4) * 0.19 * sgn, top + 0.2), 0.205, 0.022,
              mat("MaderaOsc", P["madera_osc"]), rot=(0, math.pi / 2, 0.4), maj=20, mino=5)
    # Red sentado junto a la mesita, contemplando el atardecer.
    red((tx - 0.8, end - 0.3, top), facing=math.radians(-125), sitting=True, name="RedMuelle")
    return Vector((tx, end + 0.2, tt))


# ---------------------------------------------------------------------------
# Escena, cámaras y render
# ---------------------------------------------------------------------------
def camera(name, loc, target, lens=35, ortho=None):
    d = bpy.data.cameras.new(name)
    if ortho:
        d.type, d.ortho_scale = "ORTHO", ortho
    else:
        d.lens = lens
    d.clip_end = 600
    o = bpy.data.objects.new(name, d)
    o.location = loc
    bpy.context.collection.objects.link(o)
    look_at(o, target)
    return o


def use_collection(name):
    """Todo lo que se cree después cae en esta colección (el export junta cada
    colección en una pieza: así cada zona es clicable por separado en la web)."""
    col = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if col.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(col)
    lc = bpy.context.view_layer.layer_collection.children[col.name]
    bpy.context.view_layer.active_layer_collection = lc


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    use_collection("Terreno")
    build_terrain()
    use_collection("Cielo")
    build_sky()
    use_collection("Cabana")
    cab = zone_cabana()
    use_collection("Biblioteca")
    bib = zone_biblioteca()
    use_collection("Bunker")
    bun = zone_bunker()
    use_collection("Muelle")
    mue = zone_muelle()
    use_collection("Decor")
    for name, (x, y), h, lean in (
        ("Palmera_centro", (0.6, 0.8), 5.0, (0.5, 0.3)),
        ("Palmera_playa_o", (-5.4, -5.9), 3.8, (-0.8, -0.6)),
        ("Palmera_playa_e", (6.9, -4.6), 3.6, (0.7, -0.5)),
        ("Palmera_playa_ne", (7.4, 3.6), 3.9, (0.8, 0.4)),
    ):
        palm(name, (x, y, g(x, y)), h, lean)
    for i in range(16):
        a = random.uniform(0, math.tau)
        r = random.uniform(8.4, 10.2)
        x, y = math.cos(a) * r, math.sin(a) * r
        if abs(x - 1.4) < 1.4 and y < -6:
            continue  # no bloquear el muelle
        rock(f"Roca_{i}", (x, y, g(x, y) + 0.05), random.uniform(0.2, 0.55), dark=random.random() < 0.4)
    for i, (x, y) in enumerate(((2.8, 3.6), (-2.9, -2.4), (3.6, -3.8), (-6.2, 2.6), (1.2, -4.8), (5.3, 4.2))):
        bush(f"Arbusto_{i}", (x, y, g(x, y)))
    for i, (x, y) in enumerate(((3.6, -7.7), (-3.2, -8.1), (7.9, -1.0))):
        starfish(f"Estrella_{i}", (x, y, g(x, y)), random.uniform(0, 6))
    use_collection("Red")
    red((2.1, -2.6, g(2.1, -2.6)), facing=math.radians(25))

    # Punto de referencia de cada zona (etiquetas y vuelo de cámara en la web).
    bpy.context.scene["anclas"] = {
        "Cabana": list(cab + Vector((0.3, 0, 1.9))),
        "Biblioteca": list(bib + Vector((0.6, 0.3, 2.6))),
        "Bunker": list(bun + Vector((-0.8, 0, 2.4))),
        "Muelle": list(mue + Vector((1.9, 3.2, 1.0))),  # a un lado: no tapar a Red
        "Red": [2.1, -2.6, g(2.1, -2.6) + 1.2],
    }

    use_collection("Camaras")
    return {
        "isla": camera("Cam_isla", (28, -28, 24), (0, -3.2, 0.3), ortho=36),
        "cabana": camera("Cam_cabana", tuple(cab + Vector((5.4, -1.3, 0.55))), tuple(cab + Vector((-0.2, 0, 0.1))), lens=28),
        "biblioteca": camera("Cam_biblioteca", tuple(bib + Vector((0.7, -6.4, 0.7))), tuple(bib + Vector((-0.7, 0, -0.1))), lens=30),
        "bunker": camera("Cam_bunker", tuple(bun + Vector((6.0, -2.6, 0.6))), tuple(bun + Vector((0.4, 0, 0.3))), lens=30),
        "muelle": camera("Cam_muelle", tuple(mue + Vector((2.2, 3.4, 0.75))), tuple(mue + Vector((-0.6, -2.4, -0.15))), lens=34),
    }


def setup_render(samples):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.cycles.transmission_bounces = 6
    sc.cycles.volume_bounces = 1
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
            try:
                prefs.compute_device_type = backend
            except TypeError:
                continue
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == backend]
            if gpus:
                for d in gpus:
                    d.use = True
                sc.cycles.device = "GPU"
                print(f"GPU: {backend}")
                break
    except Exception as e:  # sin GPU compatible: CPU
        print("CPU render:", e)
    sc.render.resolution_x, sc.render.resolution_y = 1280, 720
    sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "Medium Contrast"


def parse():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--shot", default="all", choices=["all", "none", "isla", "cabana", "biblioteca", "bunker", "muelle"])
    ap.add_argument("--samples", type=int, default=64)
    ap.add_argument("--percent", type=int, default=100)
    return ap.parse_args(argv)


def main():
    args = parse()
    cams = build()
    setup_render(args.samples)
    sc = bpy.context.scene
    sc.render.resolution_percentage = args.percent
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, "blender", "isla.blend"))
    out = os.path.join(ROOT, "blender", "previews")
    os.makedirs(out, exist_ok=True)
    sc.render.image_settings.file_format = "PNG"
    shots = list(cams) if args.shot == "all" else [] if args.shot == "none" else [args.shot]
    for s in shots:
        sc.camera = cams[s]
        sc.render.filepath = os.path.join(out, f"{s}.png")
        bpy.ops.render.render(write_still=True)
        print(f"PREVIEW_OK {s}", flush=True)


main()
