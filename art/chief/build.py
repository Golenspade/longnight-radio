"""Build the articulated station chief in Blender. See README.md for invocation."""

import itertools
import json
import sys
from functools import cache
from math import asin, cos, exp, pi, sin, sqrt
from pathlib import Path

import bpy
from mathutils import Vector

# Construction coordinates are pixels on the frontal design sheet, plus depth
# towards the viewer. The glTF export converts Blender Z up to game Y up.
SCALE = 0.00310
TAU = pi * 2


def world(p):
    x, y, depth = p
    return Vector(((x - 276) * SCALE, -depth * SCALE, (1024 - y) * SCALE))


def rgb(code):
    return tuple(
        ((v / 255 + 0.055) / 1.055) ** 2.4 if v > 10 else v / 3294.6
        for v in bytes.fromhex(code)
    ) + (1,)


def lerp(a, b, t):
    return a * (1 - t) + b * t


def curve(rows, t):
    # Clamped Catmull-Rom interpolation, including radii.
    q = max(0, min(len(rows) - 1, t * (len(rows) - 1)))
    i = min(len(rows) - 2, int(q))
    f = q - i
    return tuple(
        0.5
        * (
            (2 * b)
            + (-a + c) * f
            + (2 * a - 5 * b + 4 * c - d) * f * f
            + (-a + 3 * b - 3 * c + d) * f * f * f
        )
        for a, b, c, d in zip(
            rows[max(0, i - 1)], rows[i], rows[i + 1], rows[min(i + 2, len(rows) - 1)]
        )
    )


def mix_color(a, b, t):
    return tuple(lerp(x, y, t) for x, y in zip(a, b))


def pigment(name, roughness, metal=0, texture=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metal
    if texture:
        node = nodes.new("ShaderNodeTexImage")
        node.image = bpy.data.images.load(str(texture))
        node.image.pack()
        # Painted complexion retains cheek and eye colour in the night station.
        mat.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 0.42
    else:
        node = nodes.new("ShaderNodeVertexColor")
        node.layer_name = "Pigment"
    mat.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


class Part:
    def __init__(self, name, pivot, parent=None):
        self.pivot = world(pivot)
        self.node = bpy.data.objects.new(name, None)
        bpy.context.collection.objects.link(self.node)
        if parent:
            self.node.parent = parent.node
            self.node.location = self.pivot - parent.pivot
        else:
            self.node.location = self.pivot
        self.meshes = {}

    def surface(
        self, label, rows, cols, vertex, mat, wrap=True, reverse=False, uv=False
    ):
        # Accumulate all pieces with the same rig pivot and shader in one draw.
        data = self.meshes.setdefault(mat, [[], [], [], [], []])
        verts, faces, colors, texcoords, panel_uvs = data
        offset = len(verts)
        stride = cols if wrap else cols + 1
        paint_uvs = []
        for i in range(rows + 1):
            for j in range(stride):
                p, c = vertex(i / rows, j / cols)
                verts.append(world(p) - self.pivot)
                colors.append(rgb(c) if isinstance(c, str) else c)
                if uv:
                    paint_uvs.append(((p[0] - 188) / 176, 1 - (p[1] - 38) / 188))
        tile = mat.get("fabric_tile_m")
        if tile:
            from wardrobe import grain_uvs

            us, vs = grain_uvs(verts, offset, rows, cols, stride, wrap, tile)
        for i in range(rows):
            for j in range(cols):
                a = offset + i * stride + j
                b = offset + i * stride + (j + 1) % stride
                face = (a, b, b + stride, a + stride)
                faces.append(face[::-1] if reverse else face)
                if tile:
                    quad = (
                        (us[j], vs[i]),
                        (us[j + 1], vs[i]),
                        (us[j + 1], vs[i + 1]),
                        (us[j], vs[i + 1]),
                    )
                    texcoords.extend(quad[::-1] if reverse else quad)
                    if mat.get("panel_print"):
                        quad = (
                            (j / cols, 1 - i / rows),
                            ((j + 1) / cols, 1 - i / rows),
                            ((j + 1) / cols, 1 - (i + 1) / rows),
                            (j / cols, 1 - (i + 1) / rows),
                        )
                        panel_uvs.extend(quad[::-1] if reverse else quad)
                elif uv:
                    texcoords.extend(paint_uvs[index - offset] for index in faces[-1])

    def finish(self):
        for mat, (verts, faces, colors, uvs, panel_uvs) in self.meshes.items():
            mesh = bpy.data.meshes.new(self.node.name + " " + mat.name)
            mesh.from_pydata(verts, [], faces)
            mesh.update()
            mesh.materials.append(mat)
            if uvs:
                uv = mesh.uv_layers.new(name="Paint")
                for loop in mesh.loops:
                    uv.data[loop.index].uv = uvs[loop.index]
            if panel_uvs:
                layout = mesh.uv_layers.new(name="Panel print")
                for index, coord in enumerate(panel_uvs):
                    layout.data[index].uv = coord
                mesh.uv_layers[0].active_render = True
            if not uvs or (mat.get("fabric_tile_m") and not panel_uvs):
                col = mesh.color_attributes.new(
                    name="Pigment", type="BYTE_COLOR", domain="POINT"
                )
                for i, v in enumerate(colors):
                    col.data[i].color = v
            for f in mesh.polygons:
                f.use_smooth = True
            ob = bpy.data.objects.new(mesh.name, mesh)
            bpy.context.collection.objects.link(ob)
            ob.parent = self.node


def loft(part, rows, shade, sides=32, steps=None, opening=0, sculpt=None, mat=None):
    # Section fields are height on sheet, centre x/depth, and x/depth radius.
    def sample(t, u):
        y, x, d, rx, rd = curve(rows, t)
        a = opening + (TAU - 2 * opening) * u
        p = (x + max(0.03, rx) * sin(a), y, d + max(0.03, rd) * cos(a))
        if sculpt:
            p = sculpt(*p, t, a)
        return p, shade(t, a, p) if callable(shade) else shade

    part.surface(
        "profile",
        steps or (len(rows) - 1) * 3,
        sides,
        sample,
        mat or cloth,
        wrap=opening == 0,
        reverse=True,
        uv=mat == paint,
    )


def oval(part, x, y, d, rx, ry, rd, color, mat=None):
    def sample(t, u):
        v = (t - 0.5) * pi
        a = TAU * u
        return (
            x + rx * cos(v) * sin(a),
            y + ry * sin(v),
            d + rd * cos(v) * cos(a),
        ), color

    part.surface("oval", 12, 24, sample, mat or cloth, reverse=True)


def stroke(part, points, color, radius, *, mat=None, steps=None, sides=9):
    path = [tuple(p) if len(p) == 4 else (*p, 1.0) for p in points]

    def sample(t, u):
        p = curve(path, t)
        a = Vector(curve(path, max(0, t - 0.001))[:3])
        b = Vector(curve(path, min(1, t + 0.001))[:3])
        axis = (b - a).normalized()
        # Pick a stable frame for curves that double back in the frontal plane.
        cross = axis.cross(Vector((0, 0, 1)))
        if cross.length < 0.01:
            cross = axis.cross(Vector((0, 1, 0)))
        cross.normalize()
        up = axis.cross(cross).normalized()
        w = radius * max(0.015, p[3])
        v = Vector(p[:3]) + w * (cross * cos(TAU * u) + up * sin(TAU * u))
        return v, color

    part.surface(
        "piping",
        steps or (len(points) - 1) * 3,
        sides,
        sample,
        mat or cloth,
        reverse=True,
    )


def badge(part, polygon, depth, color, thickness=1.5, mat=None):
    cx = sum(p[0] for p in polygon) / len(polygon)
    cy = sum(p[1] for p in polygon) / len(polygon)

    def sample(t, u):
        x, y = polygon[round(u * len(polygon)) % len(polygon)]
        k = min(1, t * 3, (1 - t) * 3)
        return (
            lerp(cx, x, k),
            lerp(cy, y, k),
            depth + thickness * (t - 0.5) * 2,
        ), color

    part.surface("badge", 3, len(polygon), sample, mat or cloth)


def buckle(part, x, y, d, w, h, strap):
    for delta in (-1, 1):
        stroke(
            part,
            [(x + delta * w / 2, y - h / 2, d), (x + delta * w / 2, y + h / 2, d)],
            "75808b",
            1.8,
            mat=wardrobe["metal"],
        )
        stroke(
            part,
            [(x - w / 2, y + delta * h / 2, d), (x + w / 2, y + delta * h / 2, d)],
            "aab4bc",
            1.6,
            mat=wardrobe["metal"],
        )
    stroke(
        part,
        [(x, y - h / 2, d + 1), (x, y + h / 2, d + 1)],
        strap,
        1.7,
        mat=wardrobe["enamel"],
    )


def head_and_hair(head, source):
    from head_volume import ramp, seat_barrette, skull_profile

    facial = [
        (49, 276, -22, 0.7, 0.7),
        (52, 276, -18.8, 22, 21.8),
        (60.5, 276, -12.3, 38, 35.5),
        (74, 276, -7.3, 53.6, 45.2),
        (108, 276, -4, 72, 56),
        (138, 276, -3, 74, 59),
        (157, 276, -2.0, 67.0, 57.0),
        (177.3, 276, -0.2, 57.4, 53.6),
        (192.5, 276, 2, 44.2, 46.5),
        (204.3, 276, 10.5, 27.3, 35.1),
        (210.1, 276, 17.6, 15.3, 21.0),
        (212.4, 276, 22.0, 7.0, 10.7),
        (213.0, 276, 25.8, 0.3, 0.4),
    ]

    @cache
    def skull_section(y):
        lo, hi = 0.0, 1.0
        for _ in range(16):
            t = (lo + hi) * 0.5
            if curve(facial, t)[0] < y:
                lo = t
            else:
                hi = t
        return curve(facial, (lo + hi) * 0.5)

    @cache
    def parietal_curve(y):
        # The upper posterior silhouette describes one uninterrupted elliptical
        # arc. Offset the control-ring spline to that arc only on its rear side.
        if y >= 132:
            return 0.0
        _, _, center, _, radius = skull_section(y)
        rear = skull_profile(276, y, center - radius, pi)
        height = min(1.0, max(-1.0, (y - 124.0) / 75.0))
        ellipse = -22.5 + 3.5 * ramp((y - 49) / 40) - 80.4 * sqrt(1 - height * height)
        return (ellipse - rear) * ramp((132 - y) / 23)

    def shape(x, y, d, t, a):
        front = max(0, cos(a))
        d = skull_profile(x, y, d, a) + parietal_curve(y) * ((1 - cos(a)) / 2) ** 1.15
        nose = 5.0 * exp(-(((x - 276) / 6.7) ** 2) - ((y - 175) / 7) ** 2)
        bridge = 1.85 * exp(-(((x - 276) / 6) ** 2) - ((y - 164) / 13) ** 2)
        sockets = -0.9 * exp(-(((abs(x - 276) - 29) / 13) ** 2) - ((y - 154) / 7) ** 2)
        return (
            x,
            y,
            d
            + front**3
            * (
                nose
                + bridge
                + sockets
                + 1.4 * exp(-(((abs(x - 276) - 32) / 15) ** 2) - ((y - 173) / 12) ** 2)
            ),
        )

    loft(head, facial, "ffffff", sides=96, steps=72, sculpt=shape, mat=paint)
    # A narrow warm contour sits on the physical underside of the jaw.
    # Its dark edge remains attached as the head turns into profile.
    for side in (-1, 1):
        path = []
        start = 7.2 / (len(facial) - 1)
        for i in range(27):
            q = i / 26
            yy, xx, dd, rx, rd = curve(facial, start + (1 - start) * q)
            a = side * (pi * 0.5 - 0.078 * sin(pi * q))
            path.append(
                (
                    xx + (rx + 0.21) * sin(a),
                    yy + 0.24 * q,
                    skull_profile(xx + rx * sin(a), yy, dd + rd * cos(a), a),
                    0.3 + 0.67 * sin(pi * q) ** 0.52,
                )
            )
        stroke(head, path, "8b665e", 0.67, mat=wardrobe["head_trim"], steps=45, sides=6)
    for sign in (-1, 1):
        oval(head, 276 + sign * 66, 158, -11.5, 10, 16, 8, "f1ccbf")
        oval(head, 276 + sign * 69, 158, -5, 4.8, 9, 3, "e6b6b2")
    # Conforming facial regions animate the original hand-painted features.
    from facial_rig import make_face

    make_face(head, facial, shape, world, curve, rgb, paint, cloth)

    from hair import make_hair

    def temple_skin(x, y):
        _, cx, center, rx, rd = skull_section(round(y * 4) / 4)
        unit_x = (x - cx) / rx
        if abs(unit_x) >= 1:
            return None
        a = asin(unit_x)
        return shape(x, y, center + rd * cos(a), 0, a)[2]

    hair = make_hair(head, source, curve, world, temple_skin)
    enamel = wardrobe["head_trim"]
    for x, y in ((229, 47), (325, 47)):
        oval(head, x, y, -2, 8, 5.1, 7, "9e9dd9", enamel)
        oval(head, x - 1.6, y - 1.5, 3, 4.7, 1.2, 1.9, "d3d1fc", enamel)
    stroke(
        head,
        [(229, 46, -3), (206, 40, -3), (178, 43, -7), (153, 56, -9)],
        "a2a87a",
        1.37,
        mat=enamel,
    )
    stroke(
        head,
        [(229, 44.9, -1.9), (206, 39.3, -1.9), (178, 42.3, -6.1), (153, 55.4, -8.2)],
        "eff3c5",
        0.92,
        mat=enamel,
    )
    star = [
        (
            151 + (12 if i % 2 == 0 else 6.5) * sin(i * pi / 5),
            58 - (12 if i % 2 == 0 else 6.5) * cos(i * pi / 5),
        )
        for i in range(10)
    ]
    badge(head, star, -9, "d4ae58", 2.1, enamel)
    badge(
        head,
        [(151 + 0.92 * (x - 151), 58 + 0.92 * (y - 58)) for x, y in star],
        -6.5,
        "ffe489",
        1.05,
        enamel,
    )
    stroke(
        head,
        [(145, 54, -5, 0.04), (150, 53, -5, 1), (152, 48, -5, 0.12)],
        "fff2bf",
        0.65,
        mat=enamel,
    )
    stroke(
        head,
        [(325, 46, -3), (339, 25, -6), (355, 11, -9), (373, 3, -10)],
        "bfce88",
        1.4,
        mat=enamel,
    )
    badge(
        head,
        [(352, 15), (358, 6), (369, 1), (378, 2), (374, 7), (364, 12)],
        -8,
        "dbec96",
        1.8,
        enamel,
    )
    stroke(
        head,
        [(354, 13, -6, 0.1), (361, 9, -5, 1), (368, 6, -5, 0.8), (374, 3, -7, 0.08)],
        "f0f4c1",
        0.65,
        mat=enamel,
    )
    # The mint clip is a scalloped jelly silhouette seated on a fine barrette.
    barrette_start = len(head.meshes[enamel][0])
    cx, cy = 320.8, 95.2
    shell = [
        (-9, 2),
        (-8, -0.5),
        (-7, -1.2),
        (-6.8, -4),
        (-4.1, -6.1),
        (-1, -6.5),
        (1, -5.6),
        (3, -6.4),
        (6, -5.5),
        (7.6, -3.4),
        (7.2, -1.6),
        (9, -1.1),
        (9.8, 0.5),
        (9.3, 2.1),
        (7.2, 3),
        (5.4, 2.9),
        (4.1, 4.7),
        (2.2, 4.7),
        (0.75, 3.7),
        (-1.0, 5.1),
        (-3, 4.9),
        (-4.3, 4),
        (-6.2, 4.6),
        (-8.0, 4.1),
    ]

    def outline(scale):
        return [
            (cx + scale * (x + 0.28 * y), cy + scale * (y - 0.28 * x)) for x, y in shell
        ]

    badge(head, outline(1.04), 74.8, "707d55", 1.1, enamel)
    badge(head, outline(0.96), 76.4, "b3ce7d", 0.9, enamel)
    stroke(
        head,
        [
            (314.8, 94.7, 77.5, 0.2),
            (317.8, 91.8, 77.5, 0.85),
            (320.5, 90.9, 77.5, 0.14),
        ],
        "d4e9a1",
        0.55,
        mat=enamel,
    )
    stroke(head, [(320, 108.5, 72.4), (333.5, 102.3, 70.3)], "3c3931", 1.7, mat=enamel)
    for x, y, d in ((321.3, 107.8, 73.9), (332, 103, 71.7)):
        oval(head, x, y, d, 0.51, 0.51, 0.23, "beb694", enamel)
    seat_barrette(head.meshes[enamel][0][barrette_start:], hair, head, world)
    # Fine black radio wires give the silver bob its long side silhouette.
    for s in (-1, 1):
        stroke(
            head,
            [
                (276 + s * 18, 43, -9),
                (276 + s * 67, 78, -26),
                (276 + s * 101, 144, -15),
                (276 + s * 103, 191, -8),
                (276 + s * 92, 200, 3, 0.1),
            ],
            "89849d",
            1,
        )


def leg(part, s):
    rows = [
        (550, 276 + s * 42, 0, 36, 35),
        (597, 276 + s * 44, 2, 37, 34),
        (637, 276 + s * 45, 2, 35, 32),
        (690, 276 + s * 44, 4, 30, 29),
        (726, 276 + s * 43, 4, 28, 27),
        (765, 276 + s * 42, 7, 25, 25),
        (788, 276 + s * 43, 8, 25, 23),
        (820, 276 + s * 44, 1, 27, 26),
        (859, 276 + s * 44, -4, 25, 25),
        (915, 276 + s * 43, -5, 19, 20),
        (963, 276 + s * 42, -2, 17, 17),
        (992, 276 + s * 42, 6, 17.8, 24),
        (1009, 276 + s * 42, 16, 20, 32),
        (1018, 276 + s * 42, 19, 19, 31),
        (1021, 276 + s * 42, 19, 1, 1),
    ]

    def shade(t, a, p):
        y = p[1]
        if 622 < y < 630:
            return "413b47"
        if y < 704:
            return mix_color(rgb("f5ccbd"), rgb("ffeade"), max(0, cos(a)) * 0.80)
        if 718 < y < 725 or 732 < y < 738:
            return "fff3d2"
        return mix_color(
            rgb("dd9568"),
            rgb("f8bb82"),
            0.32 + 0.48 * max(0, cos(a - 0.55)) + 0.12 * cos(t * 21),
        )

    loft(part, rows, shade, 32, 90)
    for line in [
        [(21, 780, 23), (8, 784, 28), (0, 784, 31)],
        [(9, 979, 21), (17, 982, 14), (19, 986, 11)],
    ]:
        stroke(
            part,
            [
                (276 + s * (42 + x), y, z, 0.24 if i != 1 else 1)
                for i, (x, y, z) in enumerate(line)
            ],
            "d99973",
            1.1,
        )
    if s == 1:
        oval(part, 330, 749, 27, 5, 8, 2, "ffe4cf")
        oval(part, 336, 763, 23, 2.3, 3.6, 1.8, "fff0d9")


def parameter_at_height(rows, height):
    lo, hi = 0.0, 1.0
    for _ in range(13):
        mid = (lo + hi) * 0.5
        if curve(rows, mid)[0] < height:
            lo = mid
        else:
            hi = mid
    return (lo + hi) * 0.5


def sleeves(arm, s):
    # Puffed double bell sleeves with constricting webbing, an open bell and dangling tabs.
    def rows(spec):
        return [(y, 276 + s * x, d, rx, rd) for y, x, d, rx, rd in spec]

    sleeve = rows(
        [
            (290, 83, -6, 18, 17),
            (316, 91, -6, 25, 27),
            (363, 103, -3, 29, 31),
            (421, 117, -1, 34, 33),
            (465, 130, 1, 43, 35),
            (482, 134, 1, 43, 37),
            (496, 135, 3, 35, 31),
            (508, 139, 4, 29, 28),
            (536, 146, 5, 34, 32),
            (580, 158, 5, 45, 37),
            (625, 166, 6, 56, 42),
            (642, 164, 6, 53, 37),
            (655, 166, 7, 46, 34),
            (672, 166, 7, 52, 35),
            (720, 169, 8, 60, 41),
            (763, 171, 8, 65, 43),
        ]
    )

    def folds(x, y, d, t, a):
        r = (
            sin(5 * a + 12 * t) * 2.4
            + sin(8 * a - 8 * t) * 1.2
            + sin(7 * a + 20 * t) * exp(-(((y - 491) / 24) ** 2)) * 3
        )
        for level, strength in ((476, 6.4), (502, 5.0), (637, 8.4), (673, 5.2)):
            line = (y - level - 12 * sin(a * 2 + 0.7)) / 8
            r += strength * (exp(-((line - 1) ** 2)) - 1.25 * exp(-(line**2)))
        return x + sin(a) * r, y + sin(a) * s * (4 + 7 * t), d + cos(a) * r

    def fabric(t, a, p):
        creases = sum(
            exp(-(((p[1] - level - 12 * sin(a * 2 + 0.7)) / 7) ** 2))
            for level in (476, 502, 637, 673)
        )
        shadow = (
            0.08
            + 0.19 * creases
            + 0.07 * sin(a * 5 + 11 * t)
            + 0.04 * cos(a * 9 - 19 * t)
            + 0.22 * max(0, -cos(a))
            + 0.13 * exp(-(((p[1] - 499) / 12) ** 2))
        )
        return mix_color(rgb("f4f2eb"), rgb("9c9caa"), min(0.72, max(0, shadow) * 1.7))

    loft(arm, sleeve, fabric, 64, 84, sculpt=folds, mat=wardrobe["shell"])
    # Return the rolled hem inwards to give the hollow cuff actual thickness.
    loft(
        arm,
        rows(
            [
                (762, 171, 8, 65, 43),
                (765, 171, 8, 65, 43),
                (765.6, 171, 8, 61.8, 40.1),
                (756, 170, 8, 59, 37),
                (728, 169, 8, 53, 33),
                (710, 167, 7, 0.4, 0.4),
            ]
        ),
        "625c70",
        60,
        14,
        mat=wardrobe["lining"],
        sculpt=lambda x, y, d, t, a: (x, y + 11 * s * sin(a), d),
    )

    def sleeve_point(height, a, gap):
        # All retaining bands use the same folded outer surface as the sleeve.
        # In particular, the green tape follows the bulge beside each buckle.
        t = parameter_at_height(sleeve, height)
        y, x, d, rx, rd = curve(sleeve, t)
        x, y, d = folds(x + rx * sin(a), y, d + rd * cos(a), t, a)
        return x + gap * sin(a), y, d + gap * cos(a)

    for height, width, green in ((350, 10, False), (521, 19, True), (661, 21, True)):

        def fitted_band(t, u, height=height, width=width, green=green):
            a = TAU * u
            p = sleeve_point(height + (t - 0.5) * width, a, 1.55 + 0.6 * sin(pi * t))
            if not green:
                return p, "424248" if 0.12 < t < 0.88 else "2c2d33"
            return p, "74a67b" if 0.09 < t < 0.91 else "44584b"

        arm.surface(
            "Fitted sleeve band", 9, 96, fitted_band, wardrobe["webbing"], reverse=True
        )
        if not green:
            continue
        for edge in (-0.49, 0.49):
            seam = [
                sleeve_point(height + edge * width, TAU * i / 80, 1.68)
                for i in range(81)
            ]
            stroke(arm, seam, "535e53", 0.47, mat=wardrobe["thread"], steps=90, sides=5)
        bx, by, bd = sleeve_point(height, 0, 3.3)
        buckle(arm, bx, by, bd, 17, width + 1, "83b485")

        def folded_tab(t, u, height=height, width=width):
            a = s * (0.84 + 0.77 * u)
            return sleeve_point(
                height + (t - 0.5) * width * 0.74, a, 2.5 + 1.15 * sin(pi * u)
            ), "83ae82"

        arm.surface(
            "Folded webbing end",
            5,
            17,
            folded_tab,
            wardrobe["webbing"],
            wrap=False,
            reverse=s == 1,
        )
    # Webbing returns inside the cuff. Each loop has two joined ends, as on
    # the reference sleeves; the inside is visible from the side and below.
    from wardrobe import ribbon

    for off, length in ((-42, 32), (1, 42), (40, 27)):
        x = 276 + s * (171 + off)
        d = 8 + 39 * sqrt(1 - (off / 66) ** 2)
        path = [
            (x, 738, d + 1),
            (x, 762, d + 3),
            (x - 2 * s, 762 + length, d),
            (x - 3 * s, 765 + length, d - 8),
            (x - 4 * s, 761 + length, d - 16),
            (x - 3 * s, 754, d - 21),
        ]
        ribbon(arm, path, 9.0, 1.8, "373840", wardrobe["webbing"], curve)
        stroke(
            arm,
            [(x - 3.8, 744, d + 2), (x + 3.8, 744, d + 2)],
            "92938e",
            0.5,
            mat=wardrobe["thread"],
            steps=2,
            sides=5,
        )


def outfit(body):
    shoulders = [
        (203, 276, 2, 17, 14),
        (219, 276, 1, 18, 14),
        (244, 276, 0, 19, 17),
        (251, 276, 0, 47, 24),
        (264, 276, 0, 70, 27),
        (281, 276, 0, 89, 32),
        (298, 276, 1, 89, 36),
        (320, 276, 0, 76, 34),
    ]

    def throat(t, a, p):
        y = p[1]
        under_chin = min(1.0, max(0.0, (244.2 - y) / 4.5)) * (
            0.70 + 0.28 * max(0, cos(a))
        )
        clavicle = 0.16 * exp(
            -(((abs(p[0] - 276) - 26) / 23) ** 2) - (((y - 251) / 5) ** 2)
        )
        return mix_color(rgb("ffe5d2"), rgb("ed9988"), max(under_chin, clavicle))

    loft(body, shoulders, throat, 64, 64, mat=wardrobe["skin"])

    # The white undershirt crosses the bust diagonally, wraps over the left
    # shoulder and returns around the back to the quilted coat neckline.
    neckline = [
        (-pi, 275),
        (-2.7, 264),
        (-2.15, 253),
        (-1.45, 251.5),
        (-0.98, 251.5),
        (-0.66, 252.5),
        (-0.39, 261),
        (-0.16, 272),
        (0.12, 283.5),
        (0.42, 288),
        (1.3, 289),
        (2.2, 289),
        (2.75, 286),
        (pi, 275),
    ]

    def y_at_angle(a):
        for (a0, y0), (a1, y1) in itertools.pairwise(neckline):
            if a <= a1:
                return lerp(y0, y1, (a - a0) / (a1 - a0))
        return neckline[-1][1]

    def shirt(t, a):
        y = lerp(y_at_angle(a), 291.0, t)
        lo, hi = 0.26, 0.88
        for _ in range(15):
            mid = (lo + hi) * 0.5
            if curve(shoulders, mid)[0] < y:
                lo = mid
            else:
                hi = mid
        _, x, d, rx, rd = curve(shoulders, (lo + hi) * 0.5)
        pleat = sin(12 * a - t * 2) ** 6 * t * 1.3
        return (x + (rx + 1.45 + pleat) * sin(a), y, d + (rd + 1.9 + pleat) * cos(a))

    def shirting(t, u):
        a = 2 * pi * u - pi
        return shirt(t, a), mix_color(
            rgb("fffbf4"),
            rgb("c3c2cf"),
            0.1 + 0.29 * t * sin(12 * a - t * 2) ** 6 + 0.13 * (1 - cos(a)) * 0.5,
        )

    body.surface(
        "Single shoulder undershirt",
        15,
        128,
        shirting,
        wardrobe["cotton"],
        reverse=True,
    )
    hem = [shirt(0, -pi + 2 * pi * i / 100) for i in range(101)]
    stroke(body, hem, "c9c1c5", 0.82, mat=wardrobe["thread"], steps=120, sides=7)

    # Choker, translucent-looking enamel winged receiver.
    loft(
        body,
        [
            (228, 276, 0, 24, 21),
            (230, 276, 0, 26, 22),
            (240, 276, 0, 26, 22),
            (242, 276, 0, 24, 20),
        ],
        lambda t, a, p: mix_color(
            rgb("b2a7cf"), rgb("f2c4e0"), 0.18 + 0.60 * t + 0.16 * cos(a - 1) ** 4
        ),
        56,
        12,
        mat=wardrobe["enamel"],
    )
    for s in (-1, 1):
        wing = [
            (8, 231.5),
            (16, 231.5),
            (24.5, 229),
            (24, 232.6),
            (20.7, 235.2),
            (22.4, 234.9),
            (20.5, 237.1),
            (17.4, 238.4),
            (13.2, 239.4),
            (8, 237.8),
        ]
        outline = [(276 + s * x, y) for x, y in wing]
        badge(body, outline, 23.5, "a9b6dc", 1.05)
        badge(
            body,
            [(276 + s * (x * 0.94), 235 + (y - 235) * 0.76) for x, y in wing],
            24.8,
            "f9f3ff",
            0.7,
        )
        for dx, dy in ((0, 0), (-2.1, 2.45)):
            stroke(
                body,
                [
                    (276 + s * (14 + dx), 235 + dy, 25.8),
                    (276 + s * (18 + dx), 234.4 + dy, 25.9),
                    (276 + s * (20.5 + dx), 233.1 + dy, 25.2),
                ],
                "c1c1e8",
                0.46,
                sides=6,
            )
    frame = [
        (-10, -7),
        (-7, -9),
        (7, -9),
        (10, -6.8),
        (10, 5.3),
        (7.5, 7.8),
        (3, 7.8),
        (1.4, 9.2),
        (-1, 8),
        (-7.5, 7.8),
        (-10, 5.5),
    ]
    for scale, depth, color in [
        (1.04, 26.8, "9aa7c5"),
        (1, 28.2, "b5c6ed"),
        (0.84, 29.2, "e1d5f4"),
    ]:
        badge(
            body,
            [(276 + x * scale, 235 + y * scale) for x, y in frame],
            depth,
            color,
            0.85,
            mat=wardrobe["enamel"],
        )
    screen = [
        (-6.2, -4.4),
        (-5, -5.4),
        (-3, -4),
        (3.4, -4),
        (5.1, -5.45),
        (6.4, -4.3),
        (6.4, 3.4),
        (4.8, 5),
        (-4.8, 5),
        (-6.4, 3.4),
    ]
    badge(
        body,
        [(276 + x, 235 + y) for x, y in screen],
        30.2,
        "71bdde",
        0.85,
        mat=wardrobe["enamel"],
    )

    # Enamel face is a flat, legible display inside the beveled receiver.
    def enamel_decal(poly, depth, tint):
        cx = sum(x for x, _ in poly) / len(poly)
        cy = sum(y for _, y in poly) / len(poly)

        def disk(t, u):
            x, y = poly[round(u * len(poly)) % len(poly)]
            return (lerp(cx, x, t), lerp(cy, y, t), depth), tint

        body.surface("Receiver enamel print", 1, len(poly), disk, wardrobe["screen"])

    enamel_decal([(276 + x * 0.93, 235 + y * 0.96) for x, y in screen], 31.28, "98daf0")
    for x in (273, 279):
        oval(body, x, 235.1, 31.4, 0.8, 0.85, 0.4, "406598")
    stroke(
        body,
        [(274.8, 237, 31.35), (276, 237.65, 31.5), (277.1, 237, 31.35)],
        "5b7dac",
        0.27,
        sides=6,
    )
    # Body beneath open coat: printed cotton tunic and ruffled shorts.
    inner = [
        (284, 276, -3, 67, 31),
        (323, 276, -4, 73, 38),
        (370, 276, -3, 62, 32),
        (409, 276, -3, 55, 30),
        (455, 276, -3, 58, 29),
        (515, 276, -3, 68, 33),
        (560, 276, -4, 74, 34),
        (578, 276, -4, 71, 33),
    ]

    def split_hem(x, y, d, t, a):
        gap = max(0, 1 - abs(sin(a)) / 0.55) * max(0, cos(a)) ** 2
        return x, y - 17 * gap**1.14 * t**8, d + 0.85 * gap * t**5

    loft(body, inner, "ffffff", 80, 55, sculpt=split_hem, mat=wardrobe["tunic"])
    for t in (0.989, 0.999):
        edge = []
        yy, xx, dd, rx, rd = curve(inner, t)
        for i in range(89):
            a = TAU * i / 88
            edge.append(
                split_hem(
                    xx + (rx + 0.28) * sin(a), yy, dd + (rd + 0.28) * cos(a), t, a
                )
            )
        stroke(
            body,
            edge,
            "c9c6cb" if t < 0.99 else "ebe9e2",
            0.53,
            mat=wardrobe["thread"],
            steps=96,
            sides=5,
        )
    for s in (-1, 1):
        x = 276 + s * 37
        loft(
            body,
            [
                (535, x, -4, 37, 31),
                (555, x, -4, 40, 34),
                (574, x, -4, 41, 35),
                (589, x, -4, 39, 32),
                (597, x, -4, 42, 34),
            ],
            "f9f3ef",
            36,
            18,
            mat=wardrobe["cotton"],
            sculpt=lambda x, y, d, t, a: (
                x + 2 * sin(9 * a) * t,
                y + 3 * cos(9 * a) * t,
                d,
            ),
        )
    # Closed back and flared, parted front panels cut from one continuous surface.
    rows = [
        (297, 276, 1, 99, 43),
        (320, 276, 2, 103, 48),
        (358, 276, 2, 91, 47),
        (405, 276, 2, 84, 43),
        (457, 276, 1, 87, 44),
        (505, 276, 1, 100, 47),
        (558, 276, 0, 117, 52),
        (606, 276, -1, 128, 55),
        (643, 276, -2, 134, 59),
    ]

    def coat_pos(x, y, d, t, a):
        opening = abs(sin(a / 2))
        fold = 2.5 * sin(a * 13 + 1.7 * t) * t + 2 * cos(a * 8 - t * 8) * (0.38 + t)
        return (
            x + sin(a) * fold,
            y - 18 * opening * t + 3 * cos(8 * a) * t,
            d + cos(a) * fold,
        )

    from wardrobe import ribbon

    def shell(t, a, offset=0):
        y, x, d, rx, rd = curve(rows, t)
        return coat_pos(x + (rx + offset) * sin(a), y, d + (rd + offset) * cos(a), t, a)

    loft(
        body,
        rows,
        "ffffff",
        120,
        84,
        opening=0.32,
        sculpt=coat_pos,
        mat=wardrobe["printed"],
    )

    # Separate underfacing, where the parted fronts and lower hem expose the
    # reverse of the fabric. Keep the original silhouette on the outer edge.
    def inside(t, u):
        a = 0.32 + (TAU - 0.64) * u
        return shell(t, a, -2.2), mix_color(
            rgb("4c4958"), rgb("8a8291"), 0.22 + 0.2 * sin(a * 2 + 0.4) ** 2
        )

    body.surface("Coat lining", 36, 85, inside, wardrobe["lining"], wrap=False)

    def hem_turn(t, u):
        a = 0.32 + (TAU - 0.64) * u
        x, y, d = shell(1, a, -2.2 * t)
        return (x, y + 0.65 * sin(pi * t), d), "a6b653"

    body.surface("Hem return", 4, 100, hem_turn, wardrobe["lining"], wrap=False)

    # Curved tailoring seams run from the shoulder blade toward the back hem.
    for side in (-1, 1):
        seam = [
            shell(i / 44, pi + side * (0.83 + 0.28 * sin(pi * i / 44)), 0.48)
            for i in range(45)
        ]
        stroke(body, seam, "c7c6cc", 0.72, mat=wardrobe["thread"], steps=52, sides=6)
    for side in (-1, 1):
        points = []
        for i in range(41):
            a = pi + side * (1.45 * i / 40)
            t = 0.18 - 0.084 * (i / 40) ** 1.2
            points.append(shell(t, a, 0.62))
        stroke(body, points, "b8b9c0", 0.85, mat=wardrobe["thread"], steps=55, sides=6)

    for s in (-1, 1):
        a = 0.32 if s == 1 else TAU - 0.32
        tape = [shell(i / 40, a, 0.95) for i in range(41)]
        ribbon(body, tape, 5.7, 1.4, "585560", wardrobe["webbing"], curve, steps=75)
        for k in range(1, 75):
            t = k / 76
            x, y, d = shell(t, a, 2.15)
            stroke(
                body,
                [(x - s * 1.4, y - 0.35, d), (x + s * 1.45, y + 0.48, d + 0.5)],
                "a7a9af",
                0.68,
                mat=wardrobe["metal"],
                steps=1,
                sides=5,
            )
        facing = [shell(i / 38, a + s * 0.064, 0.62) for i in range(39)]
        stroke(body, facing, "d8d2c8", 0.51, mat=wardrobe["thread"], steps=58, sides=5)

        # The webbing is a ribbon sewn flat, with a woven face, selvedges
        # and a folded end where it passes through the gunmetal buckle.
        strap = [
            (276 + s * x, y, d)
            for x, y, d in [
                (53, 314, 45),
                (54, 367, 44),
                (60, 417, 41),
                (68, 479, 39),
                (70, 492, 39),
            ]
        ]
        ribbon(body, strap, 8.8, 1.7, "37373f", wardrobe["webbing"], curve, steps=42)
        for delta in (-3.5, 3.5):
            stroke(
                body,
                [(x + delta, y, d + 1) for x, y, d in strap],
                "64636b",
                0.42,
                mat=wardrobe["thread"],
                steps=28,
                sides=5,
            )
        buckle(body, 276 + s * 70, 483, 41.7, 15, 17, "758289")
        # Bound pocket welt follows the flared panel rather than floating in
        # front of it. The right pocket carries the little green receiver.
        a0 = 0.95 if s == 1 else TAU - 0.95
        centre = Vector(shell(0.66, a0, 1.5))
        along = (
            Vector(shell(0.66, a0 + 0.015, 1.5)) - Vector(shell(0.66, a0 - 0.015, 1.5))
        ).normalized()
        if along.x < 0:
            along.negate()
        down = (
            Vector(shell(0.667, a0, 1.5)) - Vector(shell(0.653, a0, 1.5))
        ).normalized()
        outside = along.cross(down).normalized()
        if outside.z < 0:
            outside.negate()

        def place(x, y, z, centre=centre, along=along, down=down, outside=outside):
            return centre + along * x + down * y + outside * z

        if s == 1:

            def housing(t, u):
                shape = [
                    (-8, -21),
                    (-6, -23),
                    (7, -23),
                    (9, -21),
                    (9, 7),
                    (7, 9),
                    (-6, 9),
                    (-8, 7),
                ]
                x, y = shape[round(8 * u) % 8]
                k = min(1, t * 4, (1 - t) * 4)
                return place(
                    x * k,
                    min(-6 + (y + 6) * k, 0.46 * x * k + 1.2),
                    1 + 5 * min(1, max(0, (t - 0.25) * 2)),
                ), "48494c"

            body.surface("Pocket radio housing", 4, 8, housing, wardrobe["lining"])

            def display(t, u):
                return place(lerp(-5.3, 5.3, u), lerp(-18, -10, t), 6.26), "7eac81"

            body.surface(
                "Pocket radio screen", 1, 1, display, wardrobe["enamel"], wrap=False
            )
            for row in range(3):
                stroke(
                    body,
                    [
                        place(-4.6, -7 + row * 1.8, 6.45),
                        place(3.8, -7 + row * 1.8, 6.45),
                    ],
                    "24272c",
                    0.40,
                    mat=wardrobe["lining"],
                    steps=1,
                    sides=5,
                )
            stroke(
                body,
                [place(4, -21, 2), place(4.2, -34, 2), place(3.9, -42, 2)],
                "3f4046",
                1.45,
                mat=wardrobe["lining"],
                steps=8,
                sides=8,
            )

        def welt(t, u, s=s):
            x = s * lerp(-20, 20, u)
            return place(x, lerp(-9.2, 9.2, u) + t * 4.7, 7.0), "c2d55c"

        body.surface(
            "Pocket binding",
            3,
            22,
            welt,
            wardrobe["webbing"],
            wrap=False,
            reverse=s == 1,
        )

        def pocket_turn(t, u, s=s):
            # The seam allowance folds back under the radio, covering its
            # lower case and joining the bound opening to the jacket.
            return place(
                s * lerp(-20, 20, u), lerp(-9.2, 9.2, u) + 4.65 + 2.7 * t, 7 - 5.5 * t
            ), "d4d0c5"

        body.surface(
            "Pocket turned facing",
            4,
            22,
            pocket_turn,
            wardrobe["shell"],
            wrap=False,
            reverse=s == 1,
        )
        for inset, tint in [(-0.65, "393940"), (5.3, "6e7950")]:
            cord = [
                place(s * lerp(-20, 20, k / 15), lerp(-9.2, 9.2, k / 15) + inset, 7.15)
                for k in range(16)
            ]
            stroke(body, cord, tint, 0.65, mat=wardrobe["thread"], steps=19, sides=5)
    # The broadcast collar is one smooth, dropped band. The field coat and
    # its harness start below it, where the art switches to woven fabric.
    collar = [
        (278, 276, 0, 96, 40),
        (281, 276, 0, 101, 42),
        (294, 276, 1, 108, 46),
        (305, 276, 1, 109, 47),
        (308, 276, 1, 106, 44),
    ]

    def drape(x, y, d, t, a):
        return (
            x,
            y - 3.8 + 13.0 * max(0, cos(a)) ** 1.55 + 2.4 * sin(a),
            d + 2.5 * max(0, cos(a)) * t,
        )

    def band_color(t, a, p):
        return mix_color(
            rgb("111d1a"), rgb("2e3a2c"), 0.27 + 0.32 * max(0, cos(a + 0.4)) + 0.16 * t
        )

    loft(body, collar, band_color, 116, 28, sculpt=drape, mat=wardrobe["collar"])

    def edge(t, a, gap):
        yy, xx, dd, rx, rd = curve(collar, t)
        return drape(xx + (rx + gap) * sin(a), yy, dd + (rd + gap) * cos(a), t, a)

    def reflection(t, u):
        a = TAU * u
        value = 0.30 + 0.37 * (0.5 + 0.5 * cos(3 * a - 0.34)) + 0.14 * sin(7 * a) ** 4
        return edge(0.20 + 0.082 * t, a, 0.67), mix_color(
            rgb("3f6240"), rgb("acd48b"), value
        )

    body.surface(
        "Sage reflected stripe", 3, 120, reflection, wardrobe["collar"], reverse=True
    )
    for t, color in ((0.025, "272d27"), (0.956, "202923")):
        stroke(
            body,
            [edge(t, TAU * k / 84, 0.35) for k in range(85)],
            color,
            0.51,
            mat=wardrobe["collar"],
            steps=92,
            sides=5,
        )

    def coat_at_height(height, a, gap):
        return shell(parameter_at_height(rows, height), a, gap)

    # A fitted torso strap runs under the arms; the sleeves carry their own
    # retaining bands so the hardware remains attached when the arms lift.
    def chest_band(t, u):
        a = TAU * u
        y = 345 + 14 * t + 1.25 * cos(3 * a)
        return coat_at_height(
            y, a, 1.75 + sin(pi * t)
        ), "48474c" if 0.14 < t < 0.86 else "2c2d33"

    body.surface(
        "Fitted chest harness", 9, 96, chest_band, wardrobe["webbing"], reverse=True
    )
    for x in (241, 251, 270, 289, 300, 311):
        a = asin((x - 276) / 94)
        _, cy, cd = coat_at_height(352.7 + 1.25 * cos(3 * a), a, 4.9)
        central = x in (270, 289)
        buckle(
            body,
            x,
            cy,
            cd,
            15 if central else 5,
            15 if central else 10,
            "80ae88" if central else "62636b",
        )
    # The blue safety pin fastens the wrapped left shoulder panel.
    pin = [
        (238.3, 272.5),
        (249.2, 255.4),
        (251.5, 253.6),
        (254.1, 254.1),
        (259.4, 257.8),
        (259.6, 260.5),
        (247.1, 278.1),
        (244.7, 278.5),
        (238.7, 274.6),
    ]
    badge(body, pin, 28.95, "8899a6", 1.0, mat=wardrobe["metal"])
    badge(
        body,
        [(249 + (x - 249) * 0.92, 266 + (y - 266) * 0.95) for x, y in pin],
        30.3,
        "bddfed",
        1.0,
        mat=wardrobe["enamel"],
    )
    oval(body, 253.4, 260.2, 31.9, 3.2, 3.25, 1.15, "b8c1c9", mat=wardrobe["metal"])
    oval(body, 253.4, 259.9, 33.1, 2.6, 2.65, 0.85, "323742")
    oval(body, 252.8, 259.15, 33.85, 0.58, 0.52, 0.2, "f6fcf6")
    for offset in (0, 4.1):
        stroke(
            body,
            [
                (239.6 + offset, 270.5 + offset * 0.53, 31.4),
                (237 + offset, 273.4 + offset * 0.53, 31.5),
                (237.2 + offset, 275 + offset * 0.53, 31.5),
                (239 + offset, 275.3 + offset * 0.53, 31.5),
                (240.8 + offset, 273 + offset * 0.53, 31.5),
            ],
            "b1bdc7",
            0.5,
            mat=wardrobe["metal"],
            sides=6,
        )
    # Rear suspender tabs are sewn into the yoke and bartacked at their ends.
    for s in (-1, 1):

        def back_strap(t, u, s=s):
            a = pi + s * (0.74 - 0.54 * t) + 0.07 * (u - 0.5)
            return coat_at_height(319 + 89 * t, a, 1.12), "494951"

        body.surface(
            "Rear stitched webbing",
            36,
            5,
            back_strap,
            wardrobe["webbing"],
            wrap=False,
            reverse=True,
        )
        for t in (0.94, 0.975):
            path = [back_strap(t, i / 5)[0] for i in range(6)]
            stroke(
                body,
                [(x, y, z - 0.36) for x, y, z in path],
                "8b8790",
                0.42,
                mat=wardrobe["thread"],
                steps=7,
                sides=5,
            )
        stroke(
            body,
            [
                (276 + s * 68, 217, -35),
                (276 + s * 100, 290, -46),
                (276 + s * 162, 423, -45),
                (276 + s * 229, 593, -26),
                (276 + s * 261, 717, -4),
            ],
            "c8c6df",
            2.8,
            steps=44,
        )
    stroke(
        body,
        [
            (226, 535, -43),
            (192, 682, -48),
            (173, 767, -41),
            (230, 781, -27),
            (343, 799, -25),
            (408, 824, -13),
            (390, 862, -15),
            (377, 880, -15),
        ],
        "9292b3",
        3.1,
        steps=55,
    )
    badge(body, [(367, 868), (391, 875), (381, 909), (357, 902)], -14, "c7d89f", 5)
    for x in (363, 373):
        stroke(body, [(x, 902, -13), (x - 4, 915, -13)], "aaa8a3", 2.4)


def build(source, output, config):
    global cloth, paint, wardrobe
    if not bpy.app.background:
        raise RuntimeError(
            "Use a dedicated background Blender process to build the station chief."
        )
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.name = "Longnight - Chu2u"
    if str(source) not in sys.path:
        sys.path.insert(0, str(source))
    from wardrobe import costume_materials

    wardrobe = costume_materials(source, pigment)
    wardrobe["collar"] = pigment("Black sage • dropped collar", 0.72)
    wardrobe["screen"] = pigment("Lavender receiver • screen print", 0.69)
    wardrobe["skin"] = pigment("Warm skin • neck and shoulders", 0.84)
    wardrobe["gel"] = pigment("Sea glass • shoulder familiars", 0.46)
    gel_shader = wardrobe["gel"].node_tree.nodes.get("Principled BSDF")
    gel_shader.inputs["Alpha"].default_value = 0.80
    wardrobe["gel"].surface_render_method = "DITHERED"
    wardrobe["gel"].use_backface_culling = True
    wardrobe["gel_trim"] = pigment("Milk glass • star inlay and ribbons", 0.50)
    wardrobe["head_trim"] = pigment("Mint enamel • antennae and clasp", 0.56)
    cloth = pigment("Skin and painted details", 0.73)
    paint = pigment("Hand-painted complexion", 0.86, texture=source / "face-skin.png")
    paint.node_tree.nodes.get("Principled BSDF").inputs[
        "Emission Strength"
    ].default_value = 0.64
    body = Part("Chief", (276, 1024, 0))
    head = Part("Head", (276, 227, 0), body)
    arms = [
        Part("Arm_" + side, (276 + sign * 85, 293, -7), body)
        for sign, side in [(-1, "L"), (1, "R")]
    ]
    outfit(body)
    from familiars import shoulder_familiars

    shoulder_familiars(
        body,
        wardrobe["gel"],
        wardrobe["gel_trim"],
        loft,
        oval,
        stroke,
        rgb,
        mix_color,
        curve,
    )
    for s, arm in zip((-1, 1), arms):
        leg(body, s)
        sleeves(arm, s)
    head_and_hair(head, source)
    for part in [body, head, *arms]:
        part.finish()
    from facial_rig import apply_expression, attach_face_tissue

    attach_face_tissue(head, world)

    apply_expression(
        bpy.context.scene.objects,
        json.loads(config.read_text(encoding="utf-8"))["normal"],
    )
    bpy.context.view_layer.update()
    output.mkdir(parents=True, exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.export_scene.gltf(
        filepath=str(output / "chief.glb"),
        export_format="GLB",
        export_animations=False,
        export_morph_normal=False,
        export_cameras=False,
        export_lights=False,
    )
    from live_studio import install_pose_library, native_portrait_scene

    native_portrait_scene()
    install_pose_library(json.loads(config.read_text(encoding="utf-8")))
    bpy.ops.wm.save_as_mainfile(filepath=str(output / "chief.blend"))


if __name__ == "__main__":
    source = Path(__file__).resolve().parent
    args = sys.argv[sys.argv.index("--") + 1 :]
    config = (
        Path(args[1])
        if len(args) > 1
        else source.parents[1] / "src/chief-expression-presets.json"
    )
    build(source, Path(args[0]).resolve(), config)
