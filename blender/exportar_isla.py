"""
Hornea la luz de Cycles en la isla y la exporta para la Home (r3f).

Uso (después de generar_isla.py):
  blender --background blender/isla.blend --python blender/exportar_isla.py -- --samples 256

- Terreno: la luz se hornea en una textura (UV = vista cenital) y la malla se
  simplifica; la textura guarda el detalle (sombras de palmeras, orilla).
- Zonas y decoración: una pieza por colección, con la luz horneada en colores
  por vértice. En la web se dibujan sin iluminación en tiempo real: lo más
  barato posible, y se ve igual que el render.
- Sale: public/models/isla.glb (Draco) + public/models/isla.json (cámaras y
  centros de cada zona, ya en coordenadas Y-arriba de three.js).
"""

import argparse
import json
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "models")
PIECES = ["Cabana", "Biblioteca", "Bunker", "Muelle", "Decor", "Red"]
CROP_R = 19.0
TERRAIN_SPAN = 2 * CROP_R


def args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--samples", type=int, default=256)
    ap.add_argument("--tex", type=int, default=2048)
    return ap.parse_args(argv)


def yup(v):
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]


def gpu(sc):
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
            try:
                prefs.compute_device_type = backend
            except TypeError:
                continue
            prefs.get_devices()
            devs = [d for d in prefs.devices if d.type == backend]
            if devs:
                for d in devs:
                    d.use = True
                sc.cycles.device = "GPU"
                return
    except Exception:
        pass


def select_only(objs, active=None):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = active or (objs[0] if objs else None)


def main():
    a = args()
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    gpu(sc)
    sc.cycles.samples = a.samples
    os.makedirs(OUT, exist_ok=True)

    # 1) Cámaras → JSON (antes de borrarlas).
    cams = {}
    for o in bpy.data.objects:
        if o.type == "CAMERA" and o.name.startswith("Cam_"):
            fwd = o.matrix_world.to_quaternion() @ Vector((0, 0, -1))
            d = o.data
            hfov = 2 * math.atan(d.sensor_width / 2 / d.lens) if d.type != "ORTHO" else math.radians(30)
            vfov = 2 * math.atan(math.tan(hfov / 2) * 9 / 16)
            cams[o.name[4:]] = {
                "position": yup(o.location),
                "target": yup(o.location + fwd * 8.0),
                "fov": round(math.degrees(vfov), 2),
            }

    # 2) Fuera lo que no va a la web: mar, fondo profundo, nubes, disco del sol, cámaras.
    drop = [o for o in bpy.data.objects if o.name in ("Mar", "Fondo_Marino") or o.name.startswith(("Nube_", "Disco_Sol", "Cam_"))]
    for o in drop:
        bpy.data.objects.remove(o, do_unlink=True)

    # 3) Aplicar modificadores y soltar jerarquías (Red cuelga de un Empty).
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    select_only(meshes)
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.convert(target="MESH")
    for o in [o for o in bpy.data.objects if o.type == "EMPTY"]:
        bpy.data.objects.remove(o, do_unlink=True)

    # 4) Terreno: recorte circular, UV cenital y textura para hornear.
    ter = bpy.data.objects["Terreno"]
    bm = bmesh.new()
    bm.from_mesh(ter.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if math.hypot(v.co.x, v.co.y) > CROP_R], context="VERTS")
    bm.to_mesh(ter.data)
    bm.free()
    me = ter.data
    uv = me.uv_layers.new(name="UV")
    for loop in me.loops:
        co = me.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = (co.x / TERRAIN_SPAN + 0.5, co.y / TERRAIN_SPAN + 0.5)
    img = bpy.data.images.new("TerrenoHorneado", a.tex, a.tex)
    suelo = me.materials[0]
    node = suelo.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = img
    suelo.node_tree.nodes.active = node

    sc.render.bake.margin = 8
    passes = {"EMIT", "DIRECT", "INDIRECT", "DIFFUSE"}
    # Lo que se entierra en el suelo (piedras, estrellas de mar) deja una
    # mancha negra debajo, y al simplificar el terreno esa mancha asoma: se
    # ocultan solo para este horneado.
    buried = [o for o in bpy.data.objects if o.name.startswith(("Roca_", "Bunker_base_", "Estrella_", "Piedra_"))]
    for o in buried:
        o.hide_render = True
    select_only([ter])
    bpy.ops.object.bake(type="COMBINED", pass_filter=passes, target="IMAGE_TEXTURES", use_clear=True)
    for o in buried:
        o.hide_render = False
    img.filepath_raw = os.path.join(ROOT, "blender", "terreno_horneado.png")
    img.file_format = "PNG"
    img.save()
    print("BAKE_OK terreno", flush=True)

    # 5) Una pieza por colección.
    pieces = {}
    for name in PIECES:
        col = bpy.data.collections.get(name)
        objs = [o for o in col.all_objects if o.type == "MESH"] if col else []
        if not objs:
            continue
        select_only(objs)
        bpy.ops.object.join()
        j = bpy.context.active_object
        j.name = f"Zona_{name}"
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        pieces[name] = j

    # 6) Zonas: luz horneada en colores por vértice (por esquina de cara).
    for p in pieces.values():
        attr = p.data.color_attributes.new(name="Horneado", type="BYTE_COLOR", domain="CORNER")
        p.data.color_attributes.active_color = attr
    select_only(list(pieces.values()))
    bpy.ops.object.bake(type="COMBINED", pass_filter=passes, target="VERTEX_COLORS")
    print("BAKE_OK zonas", flush=True)

    # 7) Materiales mínimos para el export: el terreno solo con su textura;
    #    las zonas sin material (en la web usan los colores por vértice).
    tm = bpy.data.materials.new("TerrenoWeb")
    tm.use_nodes = True
    b = tm.node_tree.nodes["Principled BSDF"]
    t = tm.node_tree.nodes.new("ShaderNodeTexImage")
    t.image = img
    tm.node_tree.links.new(t.outputs["Color"], b.inputs["Base Color"])
    me.materials.clear()
    me.materials.append(tm)
    dec = ter.modifiers.new("Simplificar", "DECIMATE")
    dec.ratio = 0.3
    select_only([ter])
    bpy.ops.object.modifier_apply(modifier=dec.name)
    for p in pieces.values():
        p.data.materials.clear()

    # 8) Centros de cada zona (para las etiquetas y el vuelo de cámara).
    anclas = sc["anclas"].to_dict() if hasattr(sc["anclas"], "to_dict") else dict(sc["anclas"])
    zones = {name: {"anchor": yup(Vector(p))} for name, p in anclas.items()}

    select_only([ter] + list(pieces.values()))
    glb = os.path.join(OUT, "isla.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_normals=False,
        export_texcoords=True,
        export_vertex_color="ACTIVE",
        export_image_format="WEBP",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7,
        export_cameras=False,
        export_lights=False,
    )
    with open(os.path.join(ROOT, "src", "data", "isla-escena.json"), "w", encoding="utf-8") as f:
        json.dump({"cameras": cams, "zones": zones, "cropRadius": CROP_R}, f, indent=2)
    print(f"EXPORT_OK {glb} {os.path.getsize(glb) / 1e6:.2f} MB", flush=True)


main()
