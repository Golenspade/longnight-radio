"""Scalp, undercut and overlapping swept sections of Chu2u's silver bob."""

from math import cos, pi, sin
from pathlib import Path

import bpy
from mathutils import Vector


def make_hair(head, source, curve, world):
    material = bpy.data.materials.new("Pearl silver • longitudinal silk")
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = 0.50
    shader.inputs["Specular IOR Level"].default_value = 0.29
    texture = material.node_tree.nodes.new("ShaderNodeTexImage")
    texture.image = bpy.data.images.load(str(Path(source) / "hair-flow.png"))
    texture.image.pack()
    material.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    points, faces, paint = [], [], []

    def panels(path, widthwise, sample, palette, inward=False):
        start = len(points)
        for i in range(path + 1):
            t = i / path
            for j in range(widthwise + 1):
                u = j / widthwise
                pos, fiber = sample(t, u)
                points.append(world(pos) - head.pivot)
                # Inset within each strip so the darker adjacent underside cannot bleed.
                paint.append(((palette + 0.025 + 0.95 * fiber) / 8, 0.989 - 0.978 * t))
        row = widthwise + 1
        for i in range(path):
            for j in range(widthwise):
                a = start + i * row + j
                face = (a, a + row, a + row + 1, a + 1)
                faces.append(face[::-1] if inward else face)

    def ribbon(path, outward, pigment, *, roll=0, slender=False):
        # Cache a frame per section. The sheets follow the volume around the back
        # of the skull and twist as they curl at the nape.
        sections = 32 if slender else 38
        frames = []
        for i in range(sections + 1):
            t = i / sections
            x, y, d, width = curve(path, t)
            width = max(0.045, width)
            begin = Vector(curve(path, max(0, t - 0.001))[:3])
            end = Vector(curve(path, min(1, t + 0.001))[:3])
            along = (end - begin).normalized()
            a = outward + roll * (t - 0.5)
            radial = Vector((sin(a), -0.15 * (1 - t), cos(a)))
            side = along.cross(radial).normalized()
            front = side.cross(along).normalized()
            frames.append((Vector((x, y, d)), width, side, front))

        def sheet(t, u, inner=False):
            center, w, side, front = frames[round(t * sections)]
            s = 2 * u - 1
            # A gently folded irregular plane. Both edges end in a fine bevel.
            lentil = 1 - s * s
            fold = (0.12 - 0.055 * s + 0.06 * (1 - abs(s + 0.24))) * lentil
            shape = -0.055 * lentil if inner else fold
            return center + side * (w * s) + front * (w * shape), u

        columns = 5 if slender else 12
        panels(sections, columns, sheet, pigment)
        panels(sections, 4, lambda t, u: sheet(t, u, True), 7, inward=True)

    # A continuous dense scalp is visible in the parting and the narrow spaces
    # between sheets. Its lower edge follows the hairline around to the nape.
    for band in range(16):

        def scalp(t, u, band=band):
            a = 2 * pi * (band + u) / 16
            end = 1.36 + 0.73 * (1 - cos(a))
            v = 0.002 + t * end
            radius = sin(v)
            forward = 1 + 0.105 * max(0, cos(a)) ** 3 * sin(pi * t) ** 1.3
            return (
                276 + 85 * radius * sin(a),
                125 - 85 * cos(v),
                -9 + 67 * forward * radius * cos(a),
            ), u

        panels(35, 6, scalp, 0)

    # A close dark underlayer turns in below the nape. The visible outer bob
    # splits above it; alternate pointed tips overlap in profile and from behind.
    for inner, number in [(True, 12), (False, 15)]:
        for i in range(number):
            a = 1.00 + (2 * pi - 2.00) * (i + 0.5) / number
            size = 0.91 if inner else 1
            sweep = 0.17 * sin(a - 1) + 0.077 * sin(i * 2.2)
            tip = (212 if inner else 217) + 7 * cos(3 * a) + 7 * sin(i * 2.31)

            def around(rx, y, rd, depth, w, turn, a=a, size=size):
                angle = a + turn
                return (
                    276 + size * rx * sin(angle),
                    y,
                    depth + size * rd * cos(angle),
                    w,
                )

            path = [
                around(14, 46, 14, -8, 4, -0.16),
                around(53, 61, 43, -9, 13, -0.12),
                around(85, 103, 64, -11, 17.8, -0.07),
                around(92, 152, 73, -12, 18.1, sweep * 0.15),
                around(86, 188, 68, -13, 15.8, sweep * 0.60),
                around(76, tip - 13, 57, -10, 7, sweep + 0.07),
                around(61, tip, 47, -5, 0.14, sweep + 0.22),
            ]
            ribbon(path, a, 4 if inner else (3, 2, 3, 3, 6)[i % 5], roll=sweep * 2)
    # Shallower overlying sections break up the long mass at the occiput.
    # Their tips sweep away from the whorl in staggered lengths.
    for i in range(9):
        a = 1.20 + i * 0.49
        turn = 0.24 * sin(a + 0.7) + 0.14
        length = 183 + 7 * sin(i * 2.1) + 9 * cos(2 * a)

        def outside(rx, y, rd, w, twist, a=a):
            angle = a + twist
            return (276 + rx * sin(angle), y, -12 + rd * cos(angle), w)

        path = [
            outside(26, 45, 17, 2.5, -0.31),
            outside(65, 68, 49, 10.5, -0.19),
            outside(88, 107, 67, 13.3, -0.056),
            outside(96, 141, 77, 12.8, 0.05),
            outside(95, length - 19, 76, 9.4, turn * 0.65),
            outside(93, length - 7, 74, 4.7, turn),
            outside(91, length, 72, 0.10, turn + 0.080),
        ]
        ribbon(path, a, (3, 6, 2, 3)[i % 4], roll=turn + 0.22)

    # Soft double-crest at the crown. Each rises from the central whorl and
    # combs continuously over its temple, ending in the outer cheek frame.
    for sign in (-1, 1):
        angle = sign * 0.57

        def side(points, pigment, direction=angle, sign=sign, **kwargs):
            ribbon(
                [(276 + sign * x, y, d, w) for x, y, d, w in points],
                direction,
                pigment,
                **kwargs,
            )

        # Outer wing is a shorter layer lifted clear of the bob.
        side(
            [
                (9, 50, 9, 2),
                (34, 37, 0, 8),
                (62, 58, -1, 13),
                (85, 100, 4, 14),
                (91, 150, 9, 12),
                (99, 172, 8, 7),
                (118, 180, 4, 0.12),
            ],
            3,
            direction=sign * 1.00,
            roll=sign * 0.29,
        )
        # Broad over-ear panel and undercurl; fuller on the left at the nape.
        side(
            [
                (8, 52, 17, 2),
                (28, 36, 13, 8),
                (54, 59, 20, 17),
                (73, 103, 28, 17),
                (79, 148, 34, 16),
                (72, 184, 36, 15),
                (59, 207, 37, 10),
                (42, 217 if sign < 0 else 227, 34, 2),
                (33, 214 if sign < 0 else 231, 27, 0.12),
            ],
            2,
            direction=sign * 0.79,
            roll=-sign * 0.21,
        )
        # Principal asymmetric locks: one tucks under the chin, the other
        # continues past the jaw and bends away as it ends.
        side(
            [
                (12, 51, 27, 2),
                (30, 42, 27, 7),
                (51, 66, 41, 13),
                (64, 109, 48, 13),
                (65, 154, 47, 13),
                (57, 190, 45, 12),
                (48, 212, 43, 9),
                (39, 219 if sign < 0 else 241, 40, 4),
                (29 if sign < 0 else 39, 216 if sign < 0 else 255, 36, 0.09),
            ],
            2,
            direction=sign * 0.48,
            roll=-sign * 0.13,
        )
        # A subordinate blade crosses the cheek frame and separates in its
        # final third. Its free tip reverses the inward curl of the main lock.
        side(
            [
                (44, 68, 42, 1),
                (63, 106, 50, 5.5),
                (69, 142, 50, 6.0),
                (66, 170, 49, 5),
                (60, 189, 48, 3),
                (49, 202, 45, 0.08),
            ],
            6,
            direction=sign * 0.42,
            roll=sign * 0.17,
        )
        # Three cheek points branching from one larger swept sheet.
        side(
            [
                (21, 55, 34, 1.8),
                (45, 73, 46, 8),
                (56, 110, 51, 9),
                (55, 143, 51, 9),
                (50, 160, 50, 7),
                (38, 179, 47, 0.10),
            ],
            1,
            direction=sign * 0.35,
        )
        side(
            [
                (51, 111, 51, 2),
                (56, 142, 52, 5.2),
                (53, 160, 51, 6),
                (48, 175, 48, 5.1),
                (38, 187, 47, 0.09),
            ],
            2,
            direction=sign * 0.37,
        )

        # Loose contour fibres at each temple curve back in, separated from the
        # heavy outer layer; this keeps narrow gaps when silhouetted against sky.
        side(
            [
                (24, 48, -7, 0.22),
                (66, 66, -14, 1.0),
                (92, 110, -10, 1.15),
                (99, 157, 0, 1.05),
                (92, 195, 14, 0.69),
                (85, 203, 20, 0.06),
            ],
            6,
            direction=sign * 1.15,
            slender=True,
        )
        side(
            [
                (59, 76, 17, 0.2),
                (82, 117, 25, 0.95),
                (84, 164, 28, 1.35),
                (75, 196, 32, 1.25),
                (58, 219, 33, 0.06),
            ],
            6,
            direction=sign * 0.75,
            slender=True,
        )
        side(
            [
                (75, 148, 8, 0.25),
                (84, 173, 10, 1.15),
                (94, 182, 11, 1.1),
                (106, 183, 9, 0.08),
            ],
            6,
            direction=sign * 0.75,
            slender=True,
        )

    # The bangs split asymmetrically. Keep open triangles above the lashes.
    # Design coordinates here are absolute, to keep the crossover between eyes.
    fringe = [
        (
            2,
            -0.21,
            [
                (261, 53, 28, 2),
                (247, 66, 44, 9),
                (235, 95, 56, 13),
                (230, 121, 57, 9),
                (232, 139, 55, 3),
                (235, 147, 52, 0.09),
            ],
        ),
        (
            1,
            -0.12,
            [
                (268, 50, 30, 3),
                (255, 67, 53, 12),
                (245, 95, 64, 12),
                (244, 118, 64, 8),
                (248, 132, 61, 4),
                (253, 140, 59, 0.09),
            ],
        ),
        (
            2,
            0.19,
            [
                (282, 52, 31, 2),
                (299, 69, 49, 11),
                (310, 97, 58, 12),
                (315, 124, 58, 7),
                (318, 145, 51, 0.12),
            ],
        ),
        (
            1,
            0.11,
            [
                (278, 50, 30, 2),
                (288, 65, 53, 12),
                (298, 94, 64, 13),
                (303, 119, 63, 10),
                (302, 135, 61, 5),
                (298, 142, 58, 0.10),
            ],
        ),
        (
            2,
            0,
            [
                (275, 48, 30, 2),
                (279, 68, 53, 9),
                (285, 99, 61, 8),
                (287, 123, 62, 6),
                (292, 140, 59, 0.10),
            ],
        ),
        (
            1,
            -0.08,
            [
                (272, 48, 31, 2),
                (262, 70, 59, 13),
                (260, 98, 68, 15),
                (265, 124, 69, 12),
                (276, 146, 67, 7),
                (291, 161, 60, 0.10),
            ],
        ),
    ]
    for pigment, normal, path in fringe:
        ribbon(path, normal, pigment, roll=0.10)

    # The high loop crosses the fringe diagonally in the official drawing.
    ribbon(
        [
            (265, 54, 32, 1.8),
            (276, 27, 29, 3.1),
            (298, 4, 26, 2.75),
            (305, 20, 37, 2.4),
            (303, 59, 66, 2.5),
            (287, 99, 76, 2.4),
            (269, 124, 75, 1.8),
            (254, 138, 71, 0.08),
        ],
        -0.08,
        5,
        roll=-0.28,
    )

    mesh = bpy.data.meshes.new("Silver bob • layered sections")
    mesh.from_pydata(points, [], faces)
    mesh.update()
    mesh.materials.append(material)
    uv = mesh.uv_layers.new(name="Hair flow")
    for loop in mesh.loops:
        uv.data[loop.index].uv = paint[loop.vertex_index]
    for face in mesh.polygons:
        face.use_smooth = True
    obj = bpy.data.objects.new("Hair • crown, fringe and nape", mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = head.node
