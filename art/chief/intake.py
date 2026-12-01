"""Swept left and right root arches of the broadcast fringe."""

from math import exp, pi, sin

import bpy


def pigment(hex_color):
    return tuple(
        ((v / 255 + 0.055) / 1.055) ** 2.4 for v in bytes.fromhex(hex_color)
    ) + (1,)


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def hair_material(name, roughness):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Specular IOR Level"].default_value = 0.19
    color = material.node_tree.nodes.new("ShaderNodeVertexColor")
    color.layer_name = "Pigment"
    material.node_tree.links.new(color.outputs["Color"], shader.inputs["Base Color"])
    return material


# Distance from the part, image height, depth, breadth of outer lock,
# exposed underside height. Both ends taper back into existing hair.
ROOT_PATH = [
    (0.0, 51.1, 36, 0.10, 0.0),
    (7.8, 45.3, 37.5, 3.4, 3.4),
    (14.7, 35.7, 38.0, 5.8, 8.5),
    (23.0, 29.4, 36.4, 8.1, 12.7),
    (30.1, 32.2, 37.0, 9.6, 13.6),
    (37.5, 40.9, 40.5, 10.7, 12.6),
    (45.4, 53.5, 45.4, 10.6, 11.0),
    (52.3, 67.8, 48.8, 9.8, 7.7),
    (57.3, 84.1, 49.0, 7.1, 3.3),
    (60.6, 95.7, 46.3, 4.5, 0.65),
    (63.0, 105.6, 42.3, 0.32, 0.05),
]


def root_section(curve, sign, t):
    dx, y, d, w, h = curve(ROOT_PATH, t)
    d += 4.0 * sin(pi * t) ** 0.75
    y += 1.2 * sin(pi * t)
    # The camera-right root opens slightly narrower and is combed back.
    if sign > 0:
        y += 1.6 * sin(pi * t)
        dx *= 0.95
        d -= 1.2 * sin(pi * t)
        h *= 0.89
    return dx, y, d, max(0.03, 0.86 * w), max(0, h)


def curtain_root(curve, side, t):
    # The curtain and the arch meet exactly at u = 1 of the recessed wall.
    x, y, d, _, h = root_section(curve, side, t)
    return (276 + side * (x - 0.40 * h), y + h, d + 0.77 * h)


def make_intakes(head, curve, world, crown_height, stations):
    rim_material = hair_material("Pearl silver • intake rim", 0.69)
    recess_material = hair_material("Pearl silver • intake recess", 0.78)
    silver, light, warm = map(pigment, ("d6c8c6", "fff8ed", "c6b8b6"))
    deep, inner, silk = map(pigment, ("988b90", "bcafb0", "e2d5d0"))

    def build_side(sign):
        verts, faces, colors, slots = [], [], [], []
        knots = stations[sign]
        rows = len(knots) - 1

        def strip(steps, sample, index):
            start = len(verts)
            for t in knots:
                params = root_section(curve, sign, t)
                for j in range(steps + 1):
                    p, c = sample(t, j / steps, params)
                    x, y, d = p
                    verts.append(
                        world((x, crown_height(y, preserve_flyaway=False), d))
                        - head.pivot
                    )
                    colors.append(c)
            n = steps + 1
            for i in range(rows):
                for j in range(steps):
                    a = start + i * n + j
                    quad = (a, a + n, a + n + 1, a + 1)
                    faces.append(quad if sign < 0 else quad[::-1])
                    slots.append(index)

        def rim(t, u, params):
            x, y, d, w, _h = params
            # Front lip rolls over a swept lock which extends behind the
            # visible root. Its high point is offset towards the outside.
            bell = sin(pi * u)
            xx = x + w * (1 - u) + 0.48 * bell
            yy = y - w * 0.48 * (1 - u) - w * 0.42 * bell
            zz = d - w * 1.48 * (1 - u) + 1.06 * bell
            sheen = 0.25 + 0.68 * exp(-(((u - 0.65) / 0.35) ** 2))
            col = mix(silver, light, sheen)
            fibres = (
                0.19
                * exp(-(((u - 0.26 - 0.035 * sin(t * 9)) / 0.045) ** 2))
                * sin(pi * t) ** 0.7
            )
            col = mix(col, warm, fibres)
            return (276 + sign * xx, yy, zz), col

        def wall(t, u, params):
            x, y, d, _w, h = params
            bow = sin(pi * u)
            # Recess is deepest midway across the pocket. The fold meets the
            # actual face curtain at its lower edge and casts its own shadow.
            xx = x - 0.40 * h * u - 0.10 * h * bow
            yy = y + h * u
            zz = d - 0.44 * h * bow + 0.77 * h * u
            # Layered strands inside a dished surface remain visible in fill.
            arc = u + 0.048 * sin(t * 9) * sin(pi * u)
            tone = 0.38 + 0.56 * u
            col = mix(deep, inner, tone)
            col = mix(
                col,
                silk,
                0.32 * exp(-(((arc - 0.58) / 0.15) ** 2))
                + 0.21 * exp(-(((arc - 0.86) / 0.08) ** 2)),
            )
            col = mix(
                col,
                deep,
                0.49 * exp(-(((arc - 0.30) / 0.065) ** 2))
                + 0.18 * exp(-(((arc - 0.75) / 0.038) ** 2)),
            )
            return (276 + sign * xx, yy, zz), col

        def lining(t, u, params):
            a, _ = rim(t, 0, params)
            b = curtain_root(curve, sign, t)
            x, y, d = ((1 - u) * end + u * start for start, end in zip(a, b))
            # Roll the shell into the skull, behind the cavity and the fringe.
            d -= 33 * sin(pi * u) ** 0.65 * sin(pi * t) ** 0.68
            return (x, y, d), mix(warm, inner, u)

        strip(13, rim, 0)
        strip(25, wall, 1)
        strip(9, lining, 1)
        mesh = bpy.data.meshes.new("Root arch " + ("L" if sign < 0 else "R"))
        mesh.from_pydata(verts, [], faces)
        mesh.materials.append(rim_material)
        mesh.materials.append(recess_material)
        layer = mesh.color_attributes.new(
            name="Pigment", type="BYTE_COLOR", domain="POINT"
        )
        for v, c in zip(layer.data, colors):
            v.color = c
        for face, slot in zip(mesh.polygons, slots):
            face.use_smooth = True
            face.material_index = slot
        mesh.update()
        ob = bpy.data.objects.new(mesh.name, mesh)
        bpy.context.collection.objects.link(ob)
        ob.parent = head.node

    for sign in (-1, 1):
        build_side(sign)
