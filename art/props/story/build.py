"""Build the story props. blender -b -P build.py -- GLB_DIR BLEND_DIR [IDs...]"""

from collections import defaultdict
from pathlib import Path
from sys import argv, path

import bpy

source = Path(__file__).resolve().parent
path.insert(0, str(source))
from instruments import drives, guidebook, lamp, verdict
from organic import foil_hat, noodles, spirit

builders = {
    "verdict-chart": verdict,
    "fault-lamp": lamp,
    "summer-spirit": spirit,
    "guidebook": guidebook,
    "foil-hat": foil_hat,
    "foil-hat-burnt": lambda: foil_hat(True),
    "clam-noodles": noodles,
    "drive-30tb": drives,
}
args = argv[argv.index("--") + 1 :]
glbs, blends = map(Path, args[:2])
for dest in (glbs, blends):
    dest.mkdir(parents=True, exist_ok=True)
for asset in args[2:] or builders:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.context.scene.name = asset
    builders[asset]()
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.wm.save_as_mainfile(
        filepath=str((blends / (asset + ".blend")).resolve()), compress=True
    )
    groups = defaultdict(list)
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH":
            continue
        world = obj.matrix_world.copy()
        obj.parent = None
        obj.matrix_world = world
        groups[obj.data.materials[0].name].append(obj)
    for name, objects in groups.items():
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.convert(target="MESH")
        if len(objects) > 1:
            bpy.ops.object.join()
        bpy.context.object.name = name
    for obj in list(bpy.context.scene.objects):
        if obj.type == "EMPTY":
            bpy.data.objects.remove(obj, do_unlink=True)
    bpy.ops.export_scene.gltf(
        filepath=str((glbs / (asset + ".glb")).resolve()),
        export_format="GLB",
        export_animations=False,
    )
    print("DELIVERED", asset, flush=True)
