"""Build the articulated station chief in Blender. See README.md for invocation."""

import sys
from math import cos, exp, pi, sin, sqrt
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
        bsdf.inputs["Emission Strength"].default_value = 0.64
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
        data = self.meshes.setdefault(mat, [[], [], [], []])
        verts, faces, colors, texcoords = data
        offset = len(verts)
        stride = cols if wrap else cols + 1
        for i in range(rows + 1):
            for j in range(stride):
                p, c = vertex(i / rows, j / cols)
                verts.append(world(p) - self.pivot)
                colors.append(rgb(c) if isinstance(c, str) else c)
                if uv:
                    texcoords.append(((p[0] - 188) / 352, 1 - (p[1] - 38) / 376))
        for i in range(rows):
            for j in range(cols):
                a = offset + i * stride + j
                b = offset + i * stride + (j + 1) % stride
                face = (a, b, b + stride, a + stride)
                faces.append(face[::-1] if reverse else face)

    def finish(self):
        for mat, (verts, faces, colors, uvs) in self.meshes.items():
            mesh = bpy.data.meshes.new(self.node.name + " " + mat.name)
            mesh.from_pydata(verts, [], faces)
            mesh.update()
            mesh.materials.append(mat)
            if uvs:
                uv = mesh.uv_layers.new(name="Paint")
                for loop in mesh.loops:
                    uv.data[loop.index].uv = uvs[loop.vertex_index]
            else:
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

    part.surface("oval", 7, 14, sample, mat or cloth, reverse=True)


def stroke(part, points, color, radius, *, mat=None, steps=None, sides=7):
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
            "252634",
            1.8,
        )
        stroke(
            part,
            [(x - w / 2, y + delta * h / 2, d), (x + w / 2, y + delta * h / 2, d)],
            "41404c",
            1.6,
        )
    stroke(part, [(x, y - h / 2, d + 1), (x, y + h / 2, d + 1)], strap, 1.7)


def hair_lock(part, path, shade, back=False):
    # Closed lenticular sections follow the centreline. Bands are painted
    # along the fibres, with a broken specular streak across the middle.
    base = rgb(shade)
    shadow = rgb("9d9ab6" if back else "b2b0c4")
    light = rgb("faf9ff")

    def sample(t, u):
        x, y, d, w = curve(path, t)
        left = curve(path, max(0, t - 0.002))
        right = curve(path, min(1, t + 0.002))
        dx, dy = right[0] - left[0], right[1] - left[1]
        norm = max(0.01, (dx * dx + dy * dy) ** 0.5)
        a = TAU * u
        w = max(0.12, w)
        lateral = w * cos(a)
        p = (x + lateral * dy / norm, y - lateral * dx / norm, d + w * 0.18 * sin(a))
        along = cos(a)
        edge = abs(along) ** 9
        fade = edge * 0.36 + max(0, -sin(a)) * 0.21 + t**3 * 0.14
        c = mix_color(base, shadow, fade)
        # Narrow lavender flow lines and a satin band follow the length of a lock.
        fibre = exp(-(((along - 0.66 - 0.12 * sin(pi * t)) / 0.08) ** 2))
        c = mix_color(c, shadow, fibre * (0.16 + 0.20 * sin(pi * t)))
        gloss = exp(-(((t - 0.38 - 0.08 * along) / 0.15) ** 2)) * max(0, sin(a)) * 0.48
        c = mix_color(c, light, gloss)
        if not back:
            underside = (0.5 + 0.5 * along) ** 3 * sin(pi * t) ** 0.8
            c = mix_color(c, rgb("928ca9"), underside * 0.32)
            edgeInk = exp(-(((along + 0.97) / 0.055) ** 2)) * sin(pi * t) ** 0.6
            c = mix_color(c, rgb("8a8499"), edgeInk * 0.65)
        return p, c

    part.surface("hair", 20, 16, sample, hair, reverse=True)


def head_and_hair(head, lips):
    facial = [
        (51, 276, -6, 2, 2),
        (72, 276, -7, 51, 44),
        (108, 276, -4, 72, 56),
        (138, 276, -3, 74, 59),
        (157, 276, -2, 67, 58),
        (178, 276, 0, 56.5, 54),
        (196, 276, 3, 39, 44),
        (211, 276, 10, 17, 26),
        (217, 276, 15, 0.3, 0.4),
    ]

    def shape(x, y, d, t, a):
        front = max(0, cos(a))
        nose = 3.8 * exp(-(((x - 276) / 6.7) ** 2) - ((y - 175) / 7) ** 2)
        bridge = 1.6 * exp(-(((x - 276) / 6) ** 2) - ((y - 164) / 13) ** 2)
        sockets = -0.9 * exp(-(((abs(x - 276) - 29) / 13) ** 2) - ((y - 154) / 7) ** 2)
        return x, y, d + front**3 * (nose + bridge + sockets)

    loft(head, facial, "ffffff", sides=68, steps=40, sculpt=shape, mat=paint)
    for sign in (-1, 1):
        oval(head, 276 + sign * 66, 158, -0.5, 10, 16, 8, "f1ccbf")
        oval(head, 276 + sign * 69, 158, 6, 4.8, 9, 3, "e6b6b2")
    # Separate expressive lip under the curved face.
    stroke(
        lips,
        [
            (272, 194.9, 49.6, 0.12),
            (274.8, 194.1, 50.7, 1),
            (278, 194.3, 50.8, 0.85),
            (280, 195, 49.6, 0.12),
        ],
        "ac7d7f",
        0.85,
    )

    # Fitted scalp drops from a short hairline in front to the nape behind.
    def cap(t, u):
        a = TAU * u
        end = 1.58 + 0.65 * (1 - cos(a))
        v = max(0.002, t * end)
        return (
            276 + 88 * sin(v) * sin(a),
            123 - 89 * cos(v),
            -8 + 68 * sin(v) * cos(a),
        ), mix_color(rgb("f1f0f6"), rgb("a5a3b8"), t * t * 0.75)

    head.surface("scalp", 20, 48, cap, hair, reverse=True)
    # Back bob tapers into separate inward-turned and flipped ends.
    for i in range(19):
        a = 1.20 + i * (TAU - 2.40) / 18
        s, c = sin(a), cos(a)
        tip = 216 + 13 * cos(a * 3) + 5 * sin(i * 2.32)
        hair_lock(
            head,
            [
                (276 + 30 * s, 41, -9 + 18 * c, 5),
                (276 + 72 * s, 76, -11 + 53 * c, 15),
                (276 + 88 * s, 131, -12 + 65 * c, 16),
                (276 + 85 * s, 185, -14 + 62 * c, 14),
                (276 + 74 * s + 6 * sin(i), tip, -12 + 46 * c, 0.25),
            ],
            "dddde9",
            True,
        )
    for s in (-1, 1):

        def strand(points, shade, s=s):
            hair_lock(head, [(276 + s * x, y, d, w) for x, y, d, w in points], shade)

        strand(
            [
                (15, 43, 0, 4),
                (66, 74, 3, 17),
                (91, 127, 4, 17),
                (97, 170, 7, 9),
                (120, 181, 11, 0.3),
            ],
            "e0dfeb",
        )
        strand(
            [
                (15, 40, 3, 6),
                (63, 77, 20, 18),
                (80, 150, 27, 18),
                (71, 193, 29, 16),
                (45, 224, 31, 0.3),
            ],
            "efedf4",
        )
        strand(
            [
                (23, 43, 12, 4),
                (58, 81, 35, 15),
                (66, 137, 44, 13),
                (62, 179, 42, 13),
                (55, 210, 40, 10),
                (36, 220 if s < 0 else 255, 37, 0.18),
            ],
            "eeecf4",
        )
        strand(
            [
                (20, 44, 17, 2),
                (50, 80, 42, 11),
                (61, 125, 48, 12),
                (56, 158, 49, 11),
                (48, 178, 49, 5),
                (39, 189, 46, 0.1),
            ],
            "e7e5ee",
        )
        strand(
            [
                (18, 45, 21, 2),
                (44, 77, 45, 8),
                (53, 116, 52, 8),
                (48, 152, 55, 6),
                (43, 169, 52, 4),
                (35, 180, 48, 0.15),
            ],
            "f3f2f6",
        )
        # The fringe opens at the temples, just above the outside lashes.
        strand(
            [
                (8, 46, 26, 2),
                (26, 64, 46, 10),
                (38, 95, 56, 10),
                (44, 126, 57, 6),
                (47, 151, 53, 0.13),
            ],
            "f0edf4",
        )
        strand(
            [
                (6, 48, 30, 2),
                (19, 65, 52, 8),
                (27, 93, 61, 8),
                (31, 125, 60, 6),
                (29, 143, 61, 0.12),
            ],
            "f8f6fa",
        )
    hair_lock(
        head,
        [
            (271, 48, 34, 2),
            (260, 69, 53, 9),
            (252, 99, 64, 10),
            (249, 127, 65, 5),
            (246, 146, 60, 0.15),
        ],
        "f4f2f7",
    )
    hair_lock(
        head,
        [
            (273, 46, 27, 3),
            (269, 63, 53, 11),
            (263, 92, 65, 12),
            (265, 123, 67, 10),
            (275, 146, 68, 5.6),
            (290, 161, 61, 0.16),
        ],
        "f9f6fa",
    )
    hair_lock(
        head,
        [
            (276, 47, 25, 3),
            (286, 67, 53, 9),
            (291, 100, 64, 10),
            (292, 128, 65, 7),
            (288, 147, 64, 0.13),
        ],
        "efedf3",
    )
    # Two narrow roots cross, defining the parted crown against the scalp.
    for s in (-1, 1):
        hair_lock(
            head,
            [
                (276 + s * 3, 51, 37, 0.5),
                (276 + s * 12, 33, 30, 3.2),
                (276 + s * 23, 39, 26, 4),
                (276 + s * 36, 59, 31, 0.3),
            ],
            "e2dfeb",
        )
    # Asymmetric high loop forelock distinct from the two radio aerials.
    hair_lock(
        head,
        [
            (266, 50, 33, 3.1),
            (280, 24, 28, 3.4),
            (298, 5, 26, 2.4),
            (305, 34, 48, 2.6),
            (298, 82, 72, 2.9),
            (279, 115, 77, 2.5),
            (259, 135, 72, 0.2),
        ],
        "f6f6fd",
    )
    for x, v in [(229, 45), (325, 45)]:
        oval(head, x, v, -2, 8, 5.2, 7, "4848aa")
    stroke(
        head,
        [(229, 44, -3), (204, 39, -4), (178, 43, -8), (152, 56, -10)],
        "b5d780",
        1.45,
    )
    star = [
        (
            151 + (12 if i % 2 == 0 else 6.5) * sin(i * pi / 5),
            58 - (12 if i % 2 == 0 else 6.5) * cos(i * pi / 5),
        )
        for i in range(10)
    ]
    badge(head, star, -10, "ffd776", 3)
    stroke(
        head,
        [(325, 44, -3), (339, 25, -6), (355, 11, -9), (373, 3, -10)],
        "bde177",
        1.5,
    )
    badge(
        head,
        [(352, 15), (358, 6), (369, 1), (378, 2), (374, 7), (364, 12)],
        -9,
        "d6f387",
        2,
    )
    badge(
        head,
        [
            (312, 95),
            (314, 89),
            (317, 91),
            (322, 86),
            (326, 91),
            (329, 93),
            (329, 98),
            (315, 102),
        ],
        75,
        "93c870",
        1.8,
    )
    stroke(head, [(320, 109, 72), (332, 104, 70)], "383343", 2)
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

    loft(arm, sleeve, fabric, 32, 44, sculpt=folds)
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
        "514c57",
        30,
        8,
        sculpt=lambda x, y, d, t, a: (x, y + 11 * s * sin(a), d),
    )
    for y, x, rx, rd in [(521, 141, 35, 34), (661, 166, 53, 40)]:
        band = rows(
            [
                (y - 12, x - 2, 6, rx - 1, rd - 1),
                (y - 10, x - 2, 6, rx, rd),
                (y + 9, x + 1, 6, rx + 1, rd + 1),
                (y + 12, x + 1, 6, rx, rd),
            ]
        )
        loft(
            arm,
            band,
            lambda t, a, p: (
                "282c32"
                if t < 0.15 or t > 0.85 or abs(sin(a * 4 + 0.6)) < 0.17
                else "6aa46f"
            ),
            40,
            16,
            sculpt=lambda x, y, d, t, a: (x, y + 9 * s * sin(a), d),
        )
        buckle(arm, 276 + s * x, y, rd + 8, 17, 18, "83b485")
        badge(
            arm,
            [
                (276 + s * (x + rx - 3), y - 8),
                (276 + s * (x + rx + 15), y - 11),
                (276 + s * (x + rx + 16), y + 4),
                (276 + s * (x + rx + 2), y + 8),
            ],
            8,
            "76ae78",
            3,
        )
    for i, (off, length) in enumerate([(-42, 40), (1, 55), (40, 32)]):
        x = 276 + s * (171 + off)
        d = 8 + 39 * sqrt(1 - (off / 66) ** 2)
        path = [
            (x, 742, d, 1),
            (x + 2 * s, 762, d + 3, 1),
            (x - 2 * s, 762 + length, d + 1, 0.7),
            (x - 7 * s, 769 + length, d - 6, 0.55),
            (x - 12 * s, 765 + length, d - 13, 0.25),
        ]
        hair_lock(arm, [(a, b, c, r * 4.7) for a, b, c, r in path], "34303b", True)


def outfit(body):
    loft(
        body,
        [
            (203, 276, 2, 17, 14),
            (219, 276, 1, 18, 14),
            (244, 276, 0, 19, 17),
            (251, 276, 0, 47, 24),
            (264, 276, 0, 70, 27),
            (281, 276, 0, 89, 32),
            (298, 276, 1, 89, 36),
            (320, 276, 0, 76, 34),
        ],
        "f8dacc",
        44,
    )
    # Choker, translucent-looking enamel winged receiver.
    loft(
        body,
        [
            (228, 276, 0, 24, 21),
            (230, 276, 0, 26, 22),
            (240, 276, 0, 26, 22),
            (242, 276, 0, 24, 20),
        ],
        "efb4cc",
        36,
        10,
    )
    for s in (-1, 1):
        badge(
            body,
            [
                (276 + s * 8, 232),
                (276 + s * 26, 229),
                (276 + s * 24, 235),
                (276 + s * 17, 239),
                (276 + s * 8, 237),
            ],
            23,
            "f1ebfa",
            1.2,
        )
    badge(
        body,
        [
            (265, 231),
            (268, 227),
            (284, 227),
            (288, 231),
            (287, 240),
            (280, 243),
            (268, 241),
        ],
        26,
        "b6c9f2",
        1.5,
    )
    badge(
        body,
        [
            (269, 234),
            (270, 230),
            (273, 232),
            (280, 232),
            (282, 229),
            (284, 236),
            (281, 238),
            (271, 238),
        ],
        28,
        "85c1dd",
        1,
    )
    for x in (273, 279):
        stroke(body, [(x - 1, 234, 30), (x + 1, 234, 30)], "668bb9", 0.7)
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
    loft(
        body,
        inner,
        lambda t, a, p: (
            "bad38a"
            if (abs(p[0] - 280) < 26 and 452 + 6 * cos(a * 5) < p[1] < 518)
            else "f0efe9"
        ),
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

    def coat_color(t, a, p):
        if t > 0.981:
            return "bbce4f"
        if t > 0.76 + 0.055 * cos(a * 10 + 0.4):
            return "32333a"
        return mix_color(
            rgb("fcfaf2"),
            rgb("a8a7b0"),
            0.12 + 0.09 * cos(a * 12 + t * 4) + 0.30 * max(0, -cos(a)),
        )

    loft(body, rows, coat_color, 72, 43, opening=0.32, sculpt=coat_pos)
    for s in (-1, 1):
        points = []
        for i in range(25):
            t = i / 24
            y, x, d, rx, rd = curve(rows, t)
            a = 0.32 if s == 1 else TAU - 0.32
            points.append(coat_pos(x + rx * sin(a), y, d + rd * cos(a) + 1.4, t, a))
        stroke(body, points, "39343c", 1.7, steps=64)
        for j in range(len(points) - 1):
            x, y, d = points[j]
            stroke(
                body,
                [(x, y, d + 1), (x + s * 2.6, y + 1.6, d + 1)],
                "bfc0b7",
                0.72,
                steps=1,
            )
        # Shoulder harness hanging down over each coat front.
        strap = [
            (276 + s * x, y, d)
            for x, y, d in [(53, 314, 45), (54, 367, 42), (60, 417, 39), (68, 480, 36)]
        ]
        for delta in [-2, 0, 2]:
            stroke(body, [(x + delta, y, d) for x, y, d in strap], "333136", 2.6)
        buckle(body, 276 + s * 70, 483, 39, 15, 17, "626069")
        badge(
            body,
            [
                (276 + s * 64, 498),
                (276 + s * 98, 515),
                (276 + s * 100, 509),
                (276 + s * 69, 490),
            ],
            42,
            "c0d455",
            1.7,
        )
        # Coat hem's lime jelly-cat insignia on both panels.
        px = 276 + s * 88
        oval(body, px, 610, 47, 11, 9, 2, "c0d653")
        for dx in (-12, -5, 4, 12):
            oval(body, px + dx, 615, 48, 4, 3, 1.7, "c0d653")
    # Broad padded collar and its green inset. Quilting follows the surface.
    collar = [
        (283, 276, 0, 98, 40),
        (287, 276, 0, 104, 43),
        (311, 276, 1, 110, 47),
        (321, 276, 1, 105, 44),
    ]

    def quilting(t, a, p):
        u = a / TAU * 18
        seam = min(abs((u + t) % 1 - 0.5), abs((u - t) % 1 - 0.5))
        if 0.22 < t < 0.32:
            return "7e9e78"
        return mix_color(rgb("282831"), rgb("515057"), min(1, seam * 4.2))

    loft(body, collar, quilting, 100, 19)
    # Parallel stitch lines cross on the padded collar at forty-five degrees.
    for k in range(16):
        for direction in (-1, 1):
            points = []
            for i in range(9):
                t = i / 8
                yy, xx, dd, rx, rd = curve(collar, t)
                a = TAU * (k + direction * 0.56 * t) / 16
                points.append(
                    (xx + (rx + 0.42) * sin(a), yy, dd + (rd + 0.50) * cos(a))
                )
            stroke(body, points, "494951", 0.52, steps=9, sides=4)
    harness = [
        (344, 276, 2, 105, 48),
        (347, 276, 2, 107, 50),
        (356, 276, 2, 108, 51),
        (360, 276, 2, 105, 48),
    ]
    loft(
        body,
        harness,
        lambda t, a, p: "2c2c32" if t < 0.2 or t > 0.8 else "49494c",
        48,
        9,
        sculpt=lambda x, y, d, t, a: (x, y + 2.2 * cos(3 * a) + 1.8 * cos(5 * a), d),
    )
    # Side retention tape continues around each upper arm.
    for s in (-1, 1):
        shoulderStrap = [
            (276 + s * 72, 351, 37),
            (276 + s * 99, 349, 32),
            (276 + s * 119, 352, 21),
            (276 + s * 135, 362, 3),
        ]
        for k in range(-2, 3):
            stroke(
                body, [(x, y + k * 2, d) for x, y, d in shoulderStrap], "45444b", 1.5
            )
    for x in (241, 251, 300, 311):
        buckle(body, x, 354, 50, 5, 9, "58575c")
    buckle(body, 270, 353, 55, 14, 16, "80ae88")
    buckle(body, 289, 353, 55, 16, 16, "80ae88")
    badge(body, [(238, 274), (251, 253), (261, 259), (246, 280)], 34, "b6d8ea", 2)
    oval(body, 254, 262, 38, 3, 3, 2, "33313b")
    # Rear yoke, webbing, and trailing cable with two-prong plug.
    for s in (-1, 1):
        stroke(
            body,
            [
                (276 + s * 56, 317, -37),
                (276 + s * 47, 353, -46),
                (276 + s * 30, 380, -41),
                (276 + s * 18, 410, -39),
            ],
            "4b4a52",
            3,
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


def familiars(body):
    # Small orbiting familiars at the collar belong to Chu2u's costume.
    for s in (-1, 1):
        x, y = 276 + s * 80, 232
        main = "accb87" if s < 0 else "96b8ef"
        rim = "e2eeb6" if s < 0 else "d6e6fb"
        orb = [
            (y - 23, x, 0, 2, 2),
            (y - 18, x, 0, 16, 14),
            (y - 7, x, 0, 26, 20),
            (y + 7, x, 0, 28, 21),
            (y + 17, x, 0, 24, 19),
            (y + 21, x, 0, 14, 13),
        ]
        loft(
            body,
            orb,
            lambda t, a, p, main=main, rim=rim: mix_color(
                rgb(main), rgb(rim), t * 0.69 + 0.08 * cos(a)
            ),
            32,
            20,
        )
        for e in (-1, 1):
            badge(
                body,
                [(x + e * 7, y - 15), (x + e * 16, y - 30), (x + e * 21, y - 11)],
                1,
                main,
                5,
            )

            def lens(t, u, e=e, x=x, y=y, main=main, rim=rim):
                a = TAU * u
                dx = e * 14 + t * 7.5 * cos(a)
                dy = 2 + t * 6 * sin(a) - e * dx * 0.12
                depth = (
                    20.8 * sqrt(max(0.02, 1 - (dx / 28) ** 2 - (dy / 23) ** 2)) + 0.5
                )
                col = (
                    mix_color(rgb(main), rgb(rim), 0.26 + 0.12 * t)
                    if t < 0.92
                    else rgb(rim)
                )
                return (x + dx, y + dy, depth), col

            body.surface("Pupil-free oval", 7, 22, lens, cloth)
        for k in range(10):
            a = TAU * k / 10
            oval(body, x + 20 * sin(a), y + 18 + cos(2 * a), 15 * cos(a), 5, 5, 5, rim)
        stroke(
            body,
            [(x - 3, y + 6, 22, 0.3), (x, y + 5, 23, 1), (x + 3, y + 7, 22, 0.3)],
            "7b879c",
            0.9,
        )
        for radius, tilt in [(34, 10), (57, -14)]:
            pts = []
            for i in range(25):
                a = TAU * i / 24
                pts.append(
                    (
                        x + radius * sin(a),
                        y + tilt * sin(a) + 12 * cos(a),
                        2 + 31 * cos(a),
                    )
                )
            stroke(body, pts, rim, 1.5, steps=40, sides=6)


def build(source, output):
    global cloth, hair, paint
    if not bpy.app.background:
        raise RuntimeError(
            "Use a dedicated background Blender process to build the station chief."
        )
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.name = "Longnight - Chu2u"
    cloth = pigment("Textile and enamel", 0.73)
    hair = pigment("Silver satin", 0.68)
    satin = hair.node_tree.nodes.get("Principled BSDF")
    satin.inputs["Emission Color"].default_value = rgb("d1cbe3")
    satin.inputs["Emission Strength"].default_value = 0.09
    paint = pigment("Hand-painted complexion", 0.86, texture=source / "face.png")
    body = Part("Chief", (276, 1024, 0))
    head = Part("Head", (276, 227, 0), body)
    lips = Part("Mouth", (276, 195, 50), head)
    arms = [
        Part("Arm_" + side, (276 + sign * 85, 293, -7), body)
        for sign, side in [(-1, "L"), (1, "R")]
    ]
    outfit(body)
    familiars(body)
    for s, arm in zip((-1, 1), arms):
        leg(body, s)
        sleeves(arm, s)
    head_and_hair(head, lips)
    for part in [body, head, lips, *arms]:
        part.finish()
    output.mkdir(parents=True, exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(output / "chief.blend"))
    bpy.ops.export_scene.gltf(
        filepath=str(output / "chief.glb"),
        export_format="GLB",
        export_animations=False,
        export_cameras=False,
        export_lights=False,
    )


if __name__ == "__main__":
    build(
        Path(__file__).resolve().parent,
        Path(sys.argv[sys.argv.index("--") + 1]).resolve(),
    )
