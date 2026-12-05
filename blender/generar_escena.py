"""
Generador compartido de las escenas Blender del portafolio.

Uso:
  blender --background --python blender/generar_escena.py -- --theme pipeline --preview
  blender --background --python blender/generar_escena.py -- --theme pipeline --frames 45

Temas: pipeline (Services, scroll), trayectoria (Resume, loop),
proyectos (Work, loop). Comparten cámara/luces/materiales (paleta azul/cian
del sitio); cada theme solo cambia el "dressing" geométrico.
"""

import argparse
import math
import os
import sys

import bpy

# ---------------------------------------------------------------------------
# Paleta (mismos valores que tailwind.config.ts del portafolio)
# ---------------------------------------------------------------------------
PRIMARY = (0.008, 0.011, 0.024)  # #0A0E1A aprox en lineal
ACCENT = (0.145, 0.388, 0.965)  # #3B82F6
CYAN = (0.023, 0.514, 0.729)  # #06B6D4
CYAN_LIGHT = (0.086, 0.663, 0.851)  # #22D3EE

RESOLUTION = (960, 540)


# ---------------------------------------------------------------------------
# Utilidades
# ---------------------------------------------------------------------------
def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for item in list(block):
            if item.users == 0:
                block.remove(item)


def setup_world(color=PRIMARY, strength=1.0):
    world = bpy.data.worlds.new("Mundo")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*color, 1.0)
    bg.inputs["Strength"].default_value = strength
    bpy.context.scene.world = world


def make_material(name, color, emission_color=None, emission_strength=0.0, roughness=0.6, metallic=0.1):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission_color is not None:
        bsdf.inputs["Emission Color"].default_value = (*emission_color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(name, location, scale, material):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(material)
    return obj


def keyframe_emission(material, frame, strength):
    bsdf = material.node_tree.nodes.get("Principled BSDF")
    inp = bsdf.inputs["Emission Strength"]
    inp.default_value = strength
    inp.keyframe_insert(data_path="default_value", frame=frame)


def add_camera(fov_deg=50):
    cam_data = bpy.data.cameras.new("Camara")
    cam_data.lens_unit = "FOV"
    cam_data.angle = math.radians(fov_deg)
    cam_obj = bpy.data.objects.new("Camara", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj
    return cam_obj


def keyframe_camera(cam_obj, frame, location, rotation_euler):
    cam_obj.location = location
    cam_obj.rotation_euler = rotation_euler
    cam_obj.keyframe_insert(data_path="location", frame=frame)
    cam_obj.keyframe_insert(data_path="rotation_euler", frame=frame)


def add_point_light(name, location, color, energy, radius=0.6):
    light_data = bpy.data.lights.new(name, type="POINT")
    light_data.color = color
    light_data.energy = energy
    light_data.shadow_soft_size = radius
    obj = bpy.data.objects.new(name, light_data)
    obj.location = location
    bpy.context.collection.objects.link(obj)
    return obj


# ---------------------------------------------------------------------------
# Tema: pipeline (Services) — sala de servidores, dolly-in hacia el panel
# ---------------------------------------------------------------------------
def build_pipeline(total_frames):
    dark = make_material("Sala_Oscura", (0.03, 0.035, 0.06), roughness=0.7)
    rack = make_material("Rack", (0.05, 0.06, 0.09), roughness=0.4, metallic=0.4)
    led = make_material(
        "Rack_LED", (0.02, 0.02, 0.03), emission_color=CYAN_LIGHT, emission_strength=1.6
    )
    panel = make_material(
        "Panel_Pantalla", (0.02, 0.02, 0.03), emission_color=ACCENT, emission_strength=0.0
    )

    W = 2.6  # medio ancho de la sala
    Z0, Z1 = -1.4, 1.8  # piso / techo
    ZC = (Z0 + Z1) / 2
    HALF_LEN = 10.0
    Y_BACK = HALF_LEN - 0.4  # donde va la pared/panel del fondo

    # Sala: piso, techo, paredes laterales y de fondo (todas del mismo ancho,
    # para que encajen entre si).
    add_box("Piso", (0, 0, Z0), (2 * W, 2 * HALF_LEN, 0.1), dark)
    add_box("Techo", (0, 0, Z1), (2 * W, 2 * HALF_LEN, 0.1), dark)
    add_box("Pared_Izq", (-W, 0, ZC), (0.1, 2 * HALF_LEN, Z1 - Z0), dark)
    add_box("Pared_Der", (W, 0, ZC), (0.1, 2 * HALF_LEN, Z1 - Z0), dark)
    add_box("Pared_Fondo", (0, Y_BACK + 0.2, ZC), (2 * W, 0.1, Z1 - Z0), dark)

    # Racks en filas a ambos lados, con una tira LED en la cara que da al
    # pasillo central.
    rack_x = W - 0.32
    rack_z = Z0 + 1.0
    for side in (-1, 1):
        for i in range(6):
            y = -7 + i * 2.2
            add_box(f"Rack_{side}_{i}", (side * rack_x, y, rack_z), (0.55, 0.55, 2.0), rack)
            add_box(
                f"Rack_LED_{side}_{i}",
                (side * (rack_x - 0.3), y, rack_z),
                (0.03, 0.32, 1.6),
                led,
            )

    # Panel/pantalla al fondo, de cara a la cámara.
    panel_obj = add_box(
        "Panel", (0, Y_BACK, ZC + 0.1), (2 * W - 1.2, 0.1, 1.6), panel
    )

    # Cámara: dolly-in a lo largo del pasillo, se detiene antes de llegar al
    # panel para que quede encuadrado (no llenando el cuadro) y los racks
    # sigan visibles a los lados.
    cam = add_camera(fov_deg=70)
    keyframe_camera(cam, 1, (0, -HALF_LEN + 1.2, 0.1), (math.radians(90), 0, 0))
    keyframe_camera(cam, total_frames, (0, 2.5, 0.1), (math.radians(90), 0, 0))

    # El panel se enciende cerca del final del recorrido.
    keyframe_emission(panel, 1, 0.0)
    keyframe_emission(panel, int(total_frames * 0.72), 0.0)
    keyframe_emission(panel, total_frames, 1.15)

    add_point_light("Luz_Fria", (0, -3, 1.4), CYAN, 45, radius=1.2)
    add_point_light("Luz_Panel", (0, Y_BACK - 2, 1.0), ACCENT, 20, radius=1.5)
    return panel_obj


# ---------------------------------------------------------------------------
# Tema: trayectoria (Resume) — pasillo con paneles luminosos, paneo lento
# ---------------------------------------------------------------------------
def build_trayectoria(total_frames):
    dark = make_material("Pasillo_Oscuro", (0.03, 0.035, 0.06), roughness=0.7)
    hito = make_material(
        "Hito_Panel", (0.02, 0.02, 0.03), emission_color=ACCENT, emission_strength=1.3
    )

    W = 1.8
    Z0, Z1 = -1.2, 1.6
    ZC = (Z0 + Z1) / 2
    HALF_LEN = 10.0

    add_box("Piso", (0, 0, Z0), (2 * W, 2 * HALF_LEN, 0.1), dark)
    add_box("Techo", (0, 0, Z1), (2 * W, 2 * HALF_LEN, 0.1), dark)
    add_box("Pared_Izq", (-W, 0, ZC), (0.1, 2 * HALF_LEN, Z1 - Z0), dark)
    add_box("Pared_Der", (W, 0, ZC), (0.1, 2 * HALF_LEN, Z1 - Z0), dark)

    for i in range(8):
        y = -HALF_LEN + 1.5 + i * 2.4
        for side in (-1, 1):
            add_box(f"Hito_{side}_{i}", (side * (W - 0.08), y, ZC), (0.05, 0.9, 1.0), hito)

    cam = add_camera(fov_deg=68)
    keyframe_camera(cam, 1, (0, -HALF_LEN + 1.0, ZC - 0.6), (math.radians(88), 0, 0))
    keyframe_camera(
        cam, total_frames, (0, HALF_LEN - 1.0, ZC - 0.6), (math.radians(88), 0, 0)
    )

    add_point_light("Luz_Pasillo_1", (0, -4, 1.0), CYAN_LIGHT, 25, radius=1.0)
    add_point_light("Luz_Pasillo_2", (0, 4, 1.0), ACCENT, 25, radius=1.0)


# ---------------------------------------------------------------------------
# Tema: proyectos (Work) — escritorio/monitor, parallax leve
# ---------------------------------------------------------------------------
def build_proyectos(total_frames):
    dark = make_material("Fondo_Oscuro", (0.03, 0.035, 0.06), roughness=0.7)
    desk = make_material("Escritorio", (0.06, 0.05, 0.05), roughness=0.35, metallic=0.2)
    screen = make_material(
        "Monitor_Pantalla", (0.02, 0.02, 0.03), emission_color=CYAN_LIGHT, emission_strength=1.2
    )
    frame_mat = make_material("Monitor_Marco", (0.04, 0.04, 0.05), roughness=0.5)

    add_box("Fondo", (0, 2, 0.3), (6, 0.1, 3), dark)
    add_box("Piso", (0, 0, -1.1), (6, 4, 0.1), dark)
    add_box("Escritorio", (0, 0.6, -0.55), (3.2, 1.2, 0.08), desk)
    add_box("Monitor_Marco", (0, 1.1, 0.6), (1.8, 0.08, 1.05), frame_mat)
    add_box("Monitor_Pantalla", (0, 1.05, 0.6), (1.6, 0.02, 0.9), screen)
    add_box("Monitor_Base", (0, 0.9, -0.15), (0.3, 0.3, 0.6), frame_mat)

    cam = add_camera(fov_deg=50)
    keyframe_camera(cam, 1, (-0.6, -3.8, 0.15), (math.radians(90), 0, math.radians(3)))
    keyframe_camera(cam, total_frames, (0.6, -3.6, 0.25), (math.radians(90), 0, math.radians(-3)))

    add_point_light("Luz_Monitor", (0, 0.6, 1.2), CYAN_LIGHT, 20, radius=0.8)
    add_point_light("Luz_Ambiente", (-2, -1, 1.5), ACCENT, 30, radius=1.0)


THEMES = {
    "pipeline": build_pipeline,
    "trayectoria": build_trayectoria,
    "proyectos": build_proyectos,
}

DEFAULT_FRAMES = {
    "pipeline": 45,
    "trayectoria": 24,
    "proyectos": 24,
}


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    parser = argparse.ArgumentParser()
    parser.add_argument("--theme", required=True, choices=THEMES.keys())
    parser.add_argument("--frames", type=int, default=None)
    parser.add_argument("--preview", action="store_true")
    parser.add_argument("--preview-frame", type=int, default=None)
    parser.add_argument("--out", default=None)
    return parser.parse_args(argv)


def main():
    args = parse_args()
    total_frames = args.frames or DEFAULT_FRAMES[args.theme]

    clear_scene()
    setup_world()
    THEMES[args.theme](total_frames)

    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = total_frames
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = RESOLUTION[0]
    scene.render.resolution_y = RESOLUTION[1]
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    if args.preview:
        frame = args.preview_frame or max(1, int(total_frames * 0.8))
        scene.frame_set(frame)
        out_dir = os.path.join(root, "blender", "frames_preview")
        os.makedirs(out_dir, exist_ok=True)
        scene.render.image_settings.file_format = "PNG"
        scene.render.filepath = os.path.join(out_dir, f"{args.theme}.png")
        bpy.ops.render.render(write_still=True)
        print(f"PREVIEW_OK {scene.render.filepath}")
        return

    out_dir = args.out or os.path.join(root, "public", "assets", "scenes", args.theme)
    os.makedirs(out_dir, exist_ok=True)
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 82

    for frame in range(1, total_frames + 1):
        scene.frame_set(frame)
        scene.render.filepath = os.path.join(out_dir, f"{frame - 1:03d}.webp")
        bpy.ops.render.render(write_still=True)

    print(f"RENDER_OK {out_dir} ({total_frames} frames)")


main()
