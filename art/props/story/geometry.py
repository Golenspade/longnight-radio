"""Small Blender mesh tools for the physical, inspectable story props."""

import math
from pathlib import Path

import bpy
from mathutils import Vector

TEXTURE_DIR = Path(__file__).with_name("textures")


def linear(a):
    return a / 12.92 if a <= 0.04045 else ((a + 0.055) / 1.055) ** 2.4


def color(code):
    return tuple(linear(int(code[i : i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


def mat(name, hue, rough=0.5, metal=0.0, *, ink=None, tint=False, glow=0.0, coat=0.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = color(hue)
    m.diffuse_color = color(hue)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if glow:
        b.inputs["Emission Color"].default_value = color(hue)
        b.inputs["Emission Strength"].default_value = glow
    if coat:
        b.inputs["Coat Weight"].default_value = coat
    if ink:
        img = bpy.data.images.load(str(TEXTURE_DIR / ink), check_existing=True)
        img.pack()
        node = m.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = img
        m.node_tree.links.new(node.outputs["Color"], b.inputs["Base Color"])
    elif tint:
        node = m.node_tree.nodes.new("ShaderNodeVertexColor")
        node.layer_name = "Pigment"
        m.node_tree.links.new(node.outputs["Color"], b.inputs["Base Color"])
    return m


def mesh(name, vs, faces, m, *, rgb=None, uv=None, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vs, [], faces)
    data.update()
    o = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(o)
    data.materials.append(m)
    for f in data.polygons:
        f.use_smooth = smooth
    if rgb:
        c = data.color_attributes.new(name="Pigment", type="BYTE_COLOR", domain="POINT")
        for i, v in enumerate(rgb):
            c.data[i].color = color(v) if isinstance(v, str) else v
    if uv:
        layer = data.uv_layers.new(name="Print")
        for loop in data.loops:
            layer.data[loop.index].uv = uv[loop.vertex_index]
    return o


def surface(
    name,
    along,
    around,
    fn,
    m,
    *,
    wrap=True,
    reverse=False,
    smooth=True,
    colored=False,
    print_uv=False,
    skip=None,
):
    vs = []
    cs = []
    uvs = []
    fs = []
    stride = around if wrap else around + 1
    for i in range(along + 1):
        for j in range(stride):
            t = i / along
            u = j / around
            value = fn(t, u)
            if colored:
                point, c = value
                cs.append(c)
            else:
                point = value
            vs.append(point)
            if print_uv:
                uvs.append((u, t))
    for i in range(along):
        for j in range(around):
            if skip and skip((i + 0.5) / along, (j + 0.5) / around):
                continue
            a = i * stride + j
            b = i * stride + (j + 1) % stride
            face = (a, b, b + stride, a + stride)
            fs.append(face[::-1] if reverse else face)
    return mesh(name, vs, fs, m, rgb=cs, uv=uvs, smooth=smooth)


def box(name, location, dimensions, m, bev=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    o = bpy.context.object
    o.name = name
    o.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    if bev:
        mod = o.modifiers.new("Rounded cut", "BEVEL")
        mod.width = bev
        mod.segments = 3
        mod = o.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return o


def ell(name, loc, scale, m, sides=24, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=sides, ring_count=rings, radius=1, location=loc
    )
    o = bpy.context.object
    o.name = name
    o.scale = scale
    o.data.materials.append(m)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def cylinder(name, loc, radius, depth, m, segments=32, axis="Z"):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=segments, radius=radius, depth=depth, location=loc
    )
    o = bpy.context.object
    o.name = name
    o.data.materials.append(m)
    if axis == "Y":
        o.rotation_euler.x = math.pi / 2
    if axis == "X":
        o.rotation_euler.y = math.pi / 2
    for f in o.data.polygons:
        f.use_smooth = len(f.vertices) == 4
    return o


def tube(name, points, r, m, sides=7, closed=False):
    points = [Vector(p) for p in points]
    vs = []
    fs = []
    plane = None
    for i, p in enumerate(points):
        a = points[i - 1] if i or closed else p
        b = points[(i + 1) % len(points)] if (i + 1 < len(points) or closed) else p
        tangent = (b - a).normalized()
        if plane is None or abs(plane.dot(tangent)) > 0.96:
            plane = Vector((0, 0, 1)) if abs(tangent.z) < 0.9 else Vector((0, 1, 0))
        plane = (plane - tangent * plane.dot(tangent)).normalized()
        second = tangent.cross(plane)
        radius = r(i / (len(points) - 1)) if callable(r) else r
        for j in range(sides):
            a = math.tau * j / sides
            vs.append(p + radius * (plane * math.cos(a) + second * math.sin(a)))
    for i in range(len(points) if closed else len(points) - 1):
        k = (i + 1) % len(points)
        for j in range(sides):
            n = (j + 1) % sides
            fs.append((i * sides + j, i * sides + n, k * sides + n, k * sides + j))
    if not closed:
        fs.extend(
            (
                tuple(reversed(range(sides))),
                tuple((len(points) - 1) * sides + j for j in range(sides)),
            )
        )
    return mesh(name, vs, fs, m, smooth=True)


def ring(name, xy, z, rx, ry, r, m, count=64):
    p = [
        (
            xy[0] + rx * math.cos(math.tau * i / count),
            xy[1] + ry * math.sin(math.tau * i / count),
            z,
        )
        for i in range(count)
    ]
    return tube(name, p, r, m, closed=True)


def pack_group(name, before, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    children = [
        o for o in bpy.context.scene.objects if o.name not in before and not o.parent
    ]
    group = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(group)
    for o in children:
        o.parent = group
    group.location = loc
    group.rotation_euler = rot
    group.scale = (scale,) * 3
    bpy.context.view_layer.update()
    return group


def object_names():
    return {o.name for o in bpy.context.scene.objects}


def upright_label(name, x, y, z, w, h, m):
    return mesh(
        name,
        [
            (x - w / 2, y, z - h / 2),
            (x + w / 2, y, z - h / 2),
            (x + w / 2, y, z + h / 2),
            (x - w / 2, y, z + h / 2),
        ],
        [(0, 1, 2, 3)],
        m,
        uv=[(0, 0), (1, 0), (1, 1), (0, 1)],
    )


def mix(a, b, t):
    t = min(1.0, max(0.0, t))
    aa = color(a)
    bb = color(b)
    return tuple(x + (y - x) * t for x, y in zip(aa, bb))
