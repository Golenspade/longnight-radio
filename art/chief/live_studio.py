"""A native Eevee illustration look using the same painted, portable model materials."""

import bpy
from mathutils import Vector


def illustrated_materials():
    """Keep each original PBR output for interchange. Eevee gets a second output."""
    for material in bpy.data.materials:
        if not material.use_nodes:
            continue
        tree = material.node_tree
        shader = next((n for n in tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if shader is None or tree.nodes.get("Live portrait • Eevee"):
            continue
        name = material.name.lower()
        if any(
            s in name
            for s in (
                "metal",
                "nickel",
                "radio",
                "lashes",
                "lass pigment",
                "brow pigment",
            )
        ):
            continue
        skin = "complexion" in name or "warm skin" in name
        hair = "pearl silver" in name or "hair edges" in name
        glass = "sea glass" in name or "milk glass" in name
        eye = "iris" in name or "sclera" in name
        if not (
            skin
            or hair
            or glass
            or eye
            or any(
                s in name
                for s in (
                    "mint enamel",
                    "receiver",
                    "collar",
                    "cotton",
                    "twill",
                    "jersey",
                    "webbing",
                    "lining",
                    "thread",
                    "skin and painted",
                    "lip",
                    "oral",
                )
            )
        ):
            continue
        original = next((n for n in tree.nodes if n.type == "OUTPUT_MATERIAL"), None)
        if original:
            original.target = "ALL"
        out = tree.nodes.new("ShaderNodeOutputMaterial")
        out.target = "EEVEE"
        out.name = "Live portrait • Eevee"
        out.location = (730, -300)
        if hair:
            # White diffuse irradiance contains the actual scene lamps' colour,
            # direction and shadows. A short ramp keeps the illustrated bands.
            diffuse = tree.nodes.new("ShaderNodeBsdfDiffuse")
            diffuse.inputs["Color"].default_value = (1, 1, 1, 1)
            diffuse.inputs["Roughness"].default_value = 0.75
            diffuse.location = (-950, -450)
            received = tree.nodes.new("ShaderNodeShaderToRGB")
            received.location = (-760, -450)
            tree.links.new(diffuse.outputs[0], received.inputs["Shader"])
            luma = tree.nodes.new("ShaderNodeRGBToBW")
            luma.location = (-560, -450)
            tree.links.new(received.outputs["Color"], luma.inputs["Color"])
            intensity = luma.outputs[0]
        else:
            geometry = tree.nodes.new("ShaderNodeNewGeometry")
            geometry.location = (-650, -420)
            dot = tree.nodes.new("ShaderNodeVectorMath")
            dot.operation = "DOT_PRODUCT"
            dot.location = (-440, -420)
            dot.inputs[1].default_value = Vector((-0.40, -0.76, 0.57)).normalized()
            tree.links.new(geometry.outputs["Normal"], dot.inputs[0])
            intensity = dot.outputs["Value"]
        ramp = tree.nodes.new("ShaderNodeValToRGB")
        ramp.label = "Soft-edged cel shadows"
        ramp.location = (-220, -420)
        ramp.color_ramp.interpolation = "EASE"
        if hair:
            colors = [
                (0.00, (0.50, 0.45, 0.45)),
                (0.19, (0.58, 0.52, 0.54)),
                (0.33, (0.78, 0.74, 0.75)),
                (0.49, (0.94, 0.92, 0.91)),
                (0.85, (1.0, 0.99, 0.98)),
            ]
        elif skin:
            colors = [
                (0.00, (0.72, 0.52, 0.48)),
                (0.13, (0.87, 0.71, 0.66)),
                (0.28, (0.98, 0.91, 0.86)),
                (0.46, (1.0, 0.98, 0.96)),
            ]
        elif eye:
            colors = [(0.00, (0.82, 0.80, 0.88)), (0.25, (1.0, 1.0, 1.0))]
        elif glass:
            colors = [
                (0.00, (0.64, 0.65, 0.81)),
                (0.23, (0.81, 0.82, 0.92)),
                (0.39, (0.98, 0.98, 1.0)),
            ]
        else:
            colors = [
                (0.00, (0.62, 0.56, 0.59)),
                (0.2, (0.75, 0.71, 0.75)),
                (0.37, (0.94, 0.90, 0.91)),
                (0.72, (1.0, 0.99, 0.98)),
            ]
        for e in list(ramp.color_ramp.elements)[1:]:
            ramp.color_ramp.elements.remove(e)
        for i, (position, col) in enumerate(colors):
            e = (
                ramp.color_ramp.elements[0]
                if i == 0
                else ramp.color_ramp.elements.new(position)
            )
            e.position = position
            e.color = (*col, 1)
        tree.links.new(intensity, ramp.inputs["Fac"])
        multiply = tree.nodes.new("ShaderNodeMixRGB")
        multiply.blend_type = "MULTIPLY"
        multiply.inputs[0].default_value = 1
        multiply.location = (30, -280)
        base = shader.inputs["Base Color"]
        if base.is_linked:
            tree.links.new(base.links[0].from_socket, multiply.inputs[1])
        else:
            multiply.inputs[1].default_value = base.default_value
        tree.links.new(ramp.outputs["Color"], multiply.inputs[2])
        lit = tree.nodes.new("ShaderNodeEmission")
        lit.location = (240, -260)
        shaded = multiply.outputs["Color"]
        if hair:
            # Divide out luminance before adding a restrained tint. Exposure and
            # colour temperature can then vary independently in an Eevee studio.
            safe = tree.nodes.new("ShaderNodeMath")
            safe.operation = "MAXIMUM"
            safe.inputs[1].default_value = 0.045
            tree.links.new(intensity, safe.inputs[0])
            chroma = tree.nodes.new("ShaderNodeMixRGB")
            chroma.blend_type = "DIVIDE"
            chroma.inputs[0].default_value = 1
            tree.links.new(received.outputs["Color"], chroma.inputs[1])
            tree.links.new(safe.outputs[0], chroma.inputs[2])
            tint = tree.nodes.new("ShaderNodeMixRGB")
            tint.blend_type = "MULTIPLY"
            tint.inputs[0].default_value = 0.42
            tree.links.new(shaded, tint.inputs[1])
            tree.links.new(chroma.outputs["Color"], tint.inputs[2])
            shaded = tint.outputs["Color"]
        tree.links.new(shaded, lit.inputs["Color"])
        result = lit.outputs[0]
        alpha = shader.inputs["Alpha"]
        if alpha.is_linked or alpha.default_value < 0.999:
            transparent = tree.nodes.new("ShaderNodeBsdfTransparent")
            transparent.location = (230, -600)
            blend = tree.nodes.new("ShaderNodeMixShader")
            blend.location = (475, -380)
            if alpha.is_linked:
                tree.links.new(alpha.links[0].from_socket, blend.inputs[0])
            else:
                blend.inputs[0].default_value = alpha.default_value
            tree.links.new(transparent.outputs[0], blend.inputs[1])
            tree.links.new(result, blend.inputs[2])
            result = blend.outputs[0]
        tree.links.new(result, out.inputs["Surface"])


def native_portrait_scene():
    """Give the editable master a working transparent portrait camera and lights."""
    scene = bpy.context.scene
    # The exported lash/brow atlas uses straight alpha. Eevee's dithered
    # depth pass otherwise outlines the transparent orbital skin at oblique
    # angles. Match the forward blending used by the glTF reader.
    for name in ("Lash pigment", "Brow pigment"):
        bpy.data.materials[name].surface_render_method = "BLENDED"
    illustrated_materials()
    try:
        scene.render.engine = "BLENDER_EEVEE"
    except TypeError:
        scene.render.engine = "BLENDER_EEVEE_NEXT"
    look_at = Vector((0, 0, 2.70))
    camera_data = bpy.data.cameras.new("Live portrait camera")
    camera = bpy.data.objects.new("Live portrait camera", camera_data)
    scene.collection.objects.link(camera)
    camera.location = (0.05, -5.0, 2.75)
    camera.rotation_euler = (
        (look_at - camera.location).to_track_quat("-Z", "Y").to_euler()
    )
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = 1.03
    scene.camera = camera
    for name, position, color, power, size in (
        ("Warm softbox", (-2.5, -3.3, 5.3), (1, 0.94, 0.89), 170, 3),
        ("Return card", (2.8, -2.1, 3.1), (0.88, 0.88, 1), 85, 2.5),
    ):
        lamp = bpy.data.lights.new(name, "AREA")
        lamp.energy = power
        lamp.color = color
        lamp.shape = "DISK"
        lamp.size = size
        ob = bpy.data.objects.new(name, lamp)
        scene.collection.objects.link(ob)
        ob.location = position
        ob.rotation_euler = (look_at - ob.location).to_track_quat("-Z", "Y").to_euler()
    if scene.world is None:
        scene.world = bpy.data.worlds.new("Live studio")
    scene.world.color = (0.20, 0.19, 0.21)
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = 768
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                area.spaces.active.region_3d.view_perspective = "CAMERA"
                area.spaces.active.shading.color_type = "MATERIAL"


def install_pose_library(presets):
    """Make all authored poses available on the native timeline without external files."""
    import json

    from facial_rig import apply_expression

    scene = bpy.context.scene
    catalog = bpy.data.texts.new("羽啾 · 直播表情.json")
    catalog.write(json.dumps(presets, ensure_ascii=False, indent=2))
    scene["Native expression catalog"] = catalog.name
    scene["Pose timeline"] = (
        "1—40. Timeline markers contain the script ID and display name."
    )
    scene.frame_start = 1
    scene.frame_end = len(presets)
    preference = bpy.context.preferences.edit
    previous = preference.keyframe_new_interpolation_type
    preference.keyframe_new_interpolation_type = "CONSTANT"
    faces = [o for o in scene.objects if getattr(o.data, "shape_keys", None)]
    try:
        for frame, (name, preset) in enumerate(presets.items(), 1):
            scene.frame_set(frame)
            apply_expression(faces, preset)
            label = preset.get("label", name)
            scene.timeline_markers.new(f"{name} · {label}", frame=frame)
            for surface in faces:
                for key in surface.data.shape_keys.key_blocks[1:]:
                    key.keyframe_insert(
                        data_path="value", frame=frame, group=surface.name
                    )
    finally:
        preference.keyframe_new_interpolation_type = previous
    scene.frame_set(1)
    bpy.context.view_layer.update()
