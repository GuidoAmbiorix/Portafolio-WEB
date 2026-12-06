"""
Renderiza las secuencias de cada zona (Fase 5) desde blender/isla.blend.

Uso:
  blender --background blender/isla.blend --python blender/render_zonas.py -- --zona all
  blender --background blender/isla.blend --python blender/render_zonas.py -- --zona cabana,muelle --preview

Salida: public/scenes/<zona>/000.webp … y src/data/escenas.json (frames por zona).
Cada zona es un recorrido de cámara con keyframes (Bezier: arranca y frena
suave). En la web se recorren con el scroll (cabaña, biblioteca), en loop de
ida y vuelta (búnker) o una sola vez al enviar el formulario (muelle).
"""

import argparse
import json
import math
import os
import sys

import bpy
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "scenes")


def args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--zona", default="all")
    ap.add_argument("--samples", type=int, default=48)
    ap.add_argument("--width", type=int, default=1920)
    ap.add_argument("--height", type=int, default=1080)
    ap.add_argument("--preview", action="store_true", help="solo primer, medio y último frame en PNG")
    return ap.parse_args(argv)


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


def rig(name, lens):
    """Cámara + objetivo (Empty) con Track To: se animan los dos por separado."""
    tgt = bpy.data.objects.new(f"{name}_objetivo", None)
    bpy.context.scene.collection.objects.link(tgt)
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.clip_end = 600
    cam = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(cam)
    tr = cam.constraints.new("TRACK_TO")
    tr.target = tgt
    tr.track_axis = "TRACK_NEGATIVE_Z"
    tr.up_axis = "UP_Y"
    return cam, tgt


def keys(cam, tgt, path):
    for frame, loc, look in path:
        cam.location = loc
        cam.keyframe_insert("location", frame=frame)
        tgt.location = look
        tgt.keyframe_insert("location", frame=frame)


def key_emission(mat_name, frames_values):
    m = bpy.data.materials.get(mat_name)
    if not m:
        return
    inp = m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    for f, v in frames_values:
        inp.default_value = v
        inp.keyframe_insert("default_value", frame=f)


# ---------------------------------------------------------------------------
# Recorridos (coordenadas de Blender, Z arriba; ver generar_isla.py)
# ---------------------------------------------------------------------------
def zona_cabana():
    cam, tgt = rig("Cam_seq_cabana", 30)
    keys(cam, tgt, [
        (1, (13.5, -3.6, 3.3), (4.2, 1.5, 1.8)),
        (16, (9.8, -0.8, 2.5), (4.0, 1.5, 1.9)),
        (32, (7.0, 1.2, 2.2), (3.8, 1.5, 2.05)),
        (48, (5.05, 1.3, 2.6), (3.57, 1.5, 2.25)),
    ])
    return cam, 48


def zona_biblioteca():
    cam, tgt = rig("Cam_seq_biblioteca", 30)
    path = [
        (1, (-0.3, -1.7, 2.4), (-1.6, 4.7, 1.6)),
        (14, (-2.0, 2.7, 1.9), (-1.9, 4.8, 1.55)),
    ]
    # Travelling a lo largo del librero, con un leve vaivén de altura.
    for i, f in enumerate(range(22, 47, 8)):
        t = i / 3
        x = -2.0 + 2.1 * t
        path.append((f, (x, 3.0, 1.75 + 0.12 * math.sin(t * math.pi)), (x + 0.1, 4.8, 1.5)))
    path.append((56, (0.1, 2.1, 1.55), (0.9, 3.4, 1.1)))
    keys(cam, tgt, path)
    return cam, 56


def zona_bunker():
    cam, tgt = rig("Cam_seq_bunker", 32)
    keys(cam, tgt, [
        (1, (2.2, -3.4, 2.3), (-3.6, -0.6, 1.6)),
        (24, (0.9, -2.5, 2.0), (-3.6, -0.6, 1.55)),
    ])
    # Las runas laten: en el loop de ida y vuelta, suben y bajan solas.
    key_emission("RunaFria", [(1, 4.0), (24, 9.0)])
    return cam, 24


def zona_muelle():
    cam, tgt = rig("Cam_seq_muelle", 34)
    keys(cam, tgt, [
        (1, (3.7, -13.2, 1.72), (0.9, -19.2, 0.82)),
        (24, (2.35, -15.75, 1.45), (1.35, -16.6, 0.98)),
    ])
    # Disco girando (plato, vinilo, etiqueta) a velocidad constante.
    edit = bpy.context.preferences.edit
    prev = edit.keyframe_new_interpolation_type
    edit.keyframe_new_interpolation_type = "LINEAR"
    for name in ("Plato", "Vinilo", "Vinilo_label"):
        o = bpy.data.objects.get(name)
        if not o:
            continue
        o.rotation_euler.z = 0
        o.keyframe_insert("rotation_euler", frame=1)
        o.rotation_euler.z = -math.tau * 1.1
        o.keyframe_insert("rotation_euler", frame=24)
    edit.keyframe_new_interpolation_type = prev
    # La aguja baja al disco.
    arm = bpy.data.objects.get("Brazo")
    piv = bpy.data.objects.get("Brazo_pivote")
    if arm and piv:
        e = bpy.data.objects.new("Brazo_eje", None)
        bpy.context.scene.collection.objects.link(e)
        e.location = piv.location + Vector((0, 0, 0.03))
        mw = arm.matrix_world.copy()
        arm.parent = e
        arm.matrix_world = mw
        e.rotation_euler.z = 0
        e.keyframe_insert("rotation_euler", frame=1)
        e.rotation_euler.z = -0.32
        e.keyframe_insert("rotation_euler", frame=10)
    key_emission("Bombillo", [(1, 12.0), (24, 22.0)])
    return cam, 24


ZONAS = {"cabana": zona_cabana, "biblioteca": zona_biblioteca, "bunker": zona_bunker, "muelle": zona_muelle}


def main():
    a = args()
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    gpu(sc)
    sc.cycles.samples = a.samples
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = a.width, a.height
    sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "Medium Contrast"

    manifest_path = os.path.join(ROOT, "src", "data", "escenas.json")
    manifest = json.load(open(manifest_path, encoding="utf-8")) if os.path.exists(manifest_path) else {}

    todo = list(ZONAS) if a.zona == "all" else a.zona.split(",")
    for z in todo:
        cam, n = ZONAS[z]()
        sc.camera = cam
        sc.frame_start, sc.frame_end = 1, n
        out = os.path.join(OUT, z) if not a.preview else os.path.join(ROOT, "blender", "previews", f"seq_{z}")
        os.makedirs(out, exist_ok=True)
        frames = [1, (n + 1) // 2, n] if a.preview else range(1, n + 1)
        sc.render.image_settings.file_format = "PNG" if a.preview else "WEBP"
        if not a.preview:
            sc.render.image_settings.quality = 82
        for f in frames:
            sc.frame_set(f)
            sc.render.filepath = os.path.join(out, f"{f - 1:03d}.{'png' if a.preview else 'webp'}")
            bpy.ops.render.render(write_still=True)
            print(f"FRAME {z} {f}/{n}", flush=True)
        if not a.preview:
            manifest[z] = {"frames": n, "width": a.width, "height": a.height}
    if not a.preview:
        with open(manifest_path, "w", encoding="utf-8") as fh:
            json.dump(manifest, fh, indent=2)
    print("RENDER_OK", flush=True)


main()
