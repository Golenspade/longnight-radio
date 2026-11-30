"""Portable glTF materials and cross sections used by the station chief's outfit."""

from math import cos, pi, sin

from mathutils import Vector


def costume_materials(source, pigment):
    import bpy

    maps = {}

    def texture(tree, filename):
        if filename not in maps:
            image = bpy.data.images.load(str(source / "fabric" / (filename + ".png")))
            image.colorspace_settings.name = "Non-Color"
            image.pack()
            maps[filename] = image
        node = tree.nodes.new("ShaderNodeTexImage")
        node.image = maps[filename]
        uv = tree.nodes.get("Woven grain coordinates")
        if uv is None:
            uv = tree.nodes.new("ShaderNodeUVMap")
            uv.name = "Woven grain coordinates"
            uv.uv_map = "Paint"
        tree.links.new(uv.outputs["UV"], node.inputs["Vector"])
        return node

    def fabric(label, pattern, tile_m, strength):
        material = pigment(label, 0.70)
        material["fabric_tile_m"] = tile_m
        material.use_backface_culling = True
        tree = material.node_tree
        surface = tree.nodes.get("Principled BSDF")
        normal = tree.nodes.new("ShaderNodeNormalMap")
        normal.inputs["Strength"].default_value = strength
        tree.links.new(
            texture(tree, pattern + "-normal").outputs["Color"], normal.inputs["Color"]
        )
        tree.links.new(normal.outputs["Normal"], surface.inputs["Normal"])
        channels = tree.nodes.new("ShaderNodeSeparateColor")
        tree.links.new(
            texture(tree, pattern + "-orm").outputs["Color"], channels.inputs["Color"]
        )
        tree.links.new(channels.outputs["Green"], surface.inputs["Roughness"])
        tree.links.new(channels.outputs["Blue"], surface.inputs["Metallic"])
        return material

    def printed(label, pattern, tile_m, strength, artwork):
        material = fabric(label, pattern, tile_m, strength)
        material["panel_print"] = True
        tree = material.node_tree
        uv = tree.nodes.new("ShaderNodeUVMap")
        uv.uv_map = "Panel print"
        node = tree.nodes.new("ShaderNodeTexImage")
        node.image = bpy.data.images.load(str(source / "fabric" / artwork))
        node.image.pack()
        tree.links.new(uv.outputs["UV"], node.inputs["Vector"])
        tree.links.new(
            node.outputs["Color"],
            tree.nodes.get("Principled BSDF").inputs["Base Color"],
        )
        return material

    return {
        "printed": printed(
            "Screen-printed coat twill", "twill", 0.106, 0.57, "coat-print.png"
        ),
        "tunic": printed(
            "Printed cotton tunic", "jersey", 0.078, 0.37, "tunic-print.png"
        ),
        "shell": fabric("Ivory diagonal twill", "twill", 0.106, 0.57),
        "cotton": fabric("Soft jersey underlayer", "jersey", 0.078, 0.37),
        "webbing": fabric("Ribbed nylon webbing", "webbing", 0.090, 0.72),
        "quilt": fabric("Diamond-quilted charcoal", "twill", 0.094, 0.42),
        "lining": pigment("Cool graphite satin lining", 0.39),
        "thread": pigment("Topstitch thread", 0.86),
        "metal": pigment("Brushed nickel hardware", 0.31, 0.76),
        "enamel": pigment("Glazed receiver enamel", 0.22, 0.24),
        "jelly": pigment("Orb resin", 0.26, 0.06),
    }


def grain_uvs(verts, offset, rows, cols, stride, wrap, tile_m):
    """Estimate the number of repeats from the physical panel in Blender metres."""

    def at(i, j):
        return verts[offset + i * stride + j]

    mid = rows // 2
    perimeter = sum(
        (at(mid, (j + 1) % stride) - at(mid, j)).length for j in range(cols)
    )
    repeats = max(1, round(perimeter / tile_m)) if wrap else perimeter / tile_m
    stations = (0, cols // 4, cols // 2, 3 * cols // 4)
    v = [0.0]
    for i in range(rows):
        distance = sum((at(i + 1, j) - at(i, j)).length for j in stations) / len(
            stations
        )
        v.append(v[-1] - distance / tile_m)
    return [(repeats * j / cols) for j in range(cols + 1)], v


def ribbon(part, path, width, thickness, color, material, curve, steps=36):
    """Give folded webbing a broad woven face and a thin rounded welt."""

    def section(t, u):
        p = Vector(curve(path, t)[:3])
        axis = (
            Vector(curve(path, min(1, t + 0.001))[:3])
            - Vector(curve(path, max(0, t - 0.001))[:3])
        ).normalized()
        across = Vector((1, 0, 0))
        if abs(across.dot(axis)) > 0.94:
            across = Vector((0, 1, 0))
        across = (across - axis * across.dot(axis)).normalized()
        outward = across.cross(axis).normalized()
        a = 2 * pi * u

        def rounded(z):
            return (1 if z >= 0 else -1) * abs(z) ** 0.34

        return p + across * (0.5 * width * rounded(cos(a))) + outward * (
            0.5 * thickness * rounded(sin(a))
        ), color

    part.surface("Woven ribbon", steps, 16, section, material)
