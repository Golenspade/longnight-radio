"""Render the 36 transparent dialogue portraits from the shipped facial rig.

blender -b -P art/chief/render-portraits.py -- chief.glb src/chief-expression-presets.json OUTPUT_DIR [POSE ...]
"""

import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1 :]
glb, config, directory = map(Path, args[:3])
directory.mkdir(parents=True, exist_ok=True)
presets = json.loads(config.read_text(encoding="utf-8"))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(glb))
scene = bpy.context.scene
scene.world = bpy.data.worlds.new("Pearl cyclorama")
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (0.84, 0.85, 1, 1)
bg.inputs["Strength"].default_value = 0.33
target = Vector((0, 0, 2.71))
camera_data = bpy.data.cameras.new("Portrait")
camera = bpy.data.objects.new("Portrait", camera_data)
bpy.context.collection.objects.link(camera)
camera.location = (0.11, -5.2, 2.76)
camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
camera_data.type = "ORTHO"
camera_data.ortho_scale = 1.065
scene.camera = camera

for name, loc, power, size, tint in [
    ("Beauty dish", (-2.1, -3.8, 5.1), 190, 3.8, (1, 0.93, 0.89)),
    ("Silk fill", (2.2, -2.2, 3.2), 62, 2.9, (0.80, 0.86, 1)),
    ("Silver rim", (1.5, 1.5, 4.1), 150, 2, (0.91, 0.88, 1)),
]:
    light = bpy.data.lights.new(name, "AREA")
    light.energy, light.shape, light.size, light.color = power, "DISK", size, tint
    ob = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (target - ob.location).to_track_quat("-Z", "Y").to_euler()
scene.render.engine = "CYCLES"
devices = bpy.context.preferences.addons["cycles"].preferences
for backend in ("OPTIX", "CUDA"):
    try:
        devices.compute_device_type = backend
        devices.get_devices()
        selected = [d for d in devices.devices if d.type == backend]
    except (TypeError, RuntimeError):
        continue
    if selected:
        for d in devices.devices:
            d.use = d in selected
        scene.cycles.device = "GPU"
        break
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_percentage = 100
scene.render.resolution_x = scene.render.resolution_y = 512
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 97
scene.view_settings.view_transform = "Khronos PBR Neutral"
scene.view_settings.exposure = -0.58
sys.path.insert(0, str(Path(__file__).resolve().parent))
from facial_rig import apply_expression

for id in args[3:] or presets:
    p = presets[id]
    apply_expression(scene.objects, p)
    # Each portrait follows the same underlying eye/lip state as in-game.
    # Secondary head/shoulder acting follows the direction of attention.
    gaze_x, gaze_y = p["gaze"]
    asymmetry = p["eyes"][0] - p["eyes"][1]
    mood = p["mouth"][1]
    head = bpy.data.objects["Head"]
    head.rotation_euler = (
        math.radians(-gaze_y * 8 - mood * 3),
        math.radians(-asymmetry * 8 - p["mouth"][3] * 4),
        math.radians(gaze_x * 13 + p["mouth"][4] * 6),
    )
    bpy.data.objects["Chief"].rotation_euler.z = math.radians(
        -gaze_x * 5 - p["mouth"][3] * 4
    )
    for sign, id_arm in ((-1, "Arm_L"), (1, "Arm_R")):
        arm = bpy.data.objects[id_arm]
        arm.rotation_euler = (
            math.radians(-5 - max(0, -mood) * 14),
            math.radians(sign * (3 + p["mouth"][0] * 7)),
            0,
        )
    scene.render.filepath = str(directory / ("chief-" + id + ".webp"))
    bpy.ops.render.render(write_still=True)
    print("PORTRAIT", id, flush=True)
