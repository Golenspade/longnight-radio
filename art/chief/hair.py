"""Scalp, undercut and overlapping swept sections of Chu2u's silver bob."""

from functools import cache
from itertools import pairwise
from math import cos, pi, sin, sqrt
from pathlib import Path

import bpy
from head_volume import bob_point
from intake import curtain_root, make_intakes
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def make_hair(head, source, curve, world, temple_skin):
    def hair_world(p, around_ear=False):
        x, y, d = bob_point(p, around_ear)
        if around_ear and p[2] > 24 and 81 < y < 205:
            skin = temple_skin(x, y)
            if skin is not None:
                d = max(d, skin + 2.4)
        return world((x, y, d))

    material = bpy.data.materials.new("Pearl silver • longitudinal silk")
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = 0.70
    shader.inputs["Specular IOR Level"].default_value = 0.17
    texture = material.node_tree.nodes.new("ShaderNodeTexImage")
    texture.image = bpy.data.images.load(str(Path(source) / "hair-flow.png"))
    texture.image.pack()
    material.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    material.node_tree.links.new(
        texture.outputs["Color"], shader.inputs["Emission Color"]
    )
    shader.inputs["Emission Strength"].default_value = 0.20
    points, faces, paint = [], [], []

    ink_vertices, ink_faces, ink_tones = [], [], []

    def crown_height(y, *, preserve_flyaway=True):
        if preserve_flyaway and y <= 28:
            return y
        crown = max(0.0, min(1.0, (133 - y) / 96))
        return y + 4.5 * crown * crown

    def pen(path, width, color, end=1.0, start=0.0, *, around_ear=False):
        first = len(ink_vertices)
        steps = 42
        for i in range(steps + 1):
            q = i / steps
            t = start + (end - start) * q
            pt = Vector(path(t))
            along = Vector(path(min(1, t + 0.002))) - Vector(path(max(0, t - 0.002)))
            across = Vector((along[1], -along[0], 0)).normalized()
            r = width * max(0.025, sin(pi * q) ** 0.40)
            for direction in (-1, 1):
                p = pt + across * (direction * r)
                p.y = crown_height(p.y)
                ink_vertices.append(hair_world(p, around_ear) - head.pivot)
                ink_tones.append(color)
            if i:
                j = first + 2 * i
                ink_faces.append((j - 2, j - 1, j + 1, j))

    def panels(path, widthwise, sample, palette, inward=False, *, around_ear=False):
        start = len(points)
        for i in range(path + 1):
            t = i / path
            for j in range(widthwise + 1):
                u = j / widthwise
                pos, fiber = sample(t, u)
                px, py, pd = pos
                # The broadcast bob has a compact crown and long tapered side curtains.
                py = crown_height(py)
                points.append(hair_world((px, py, pd), around_ear) - head.pivot)
                # Inset within each strip so the darker adjacent underside cannot bleed.
                paint.append(((palette + 0.025 + 0.95 * fiber) / 8, 0.989 - 0.978 * t))
        row = widthwise + 1
        for i in range(path):
            for j in range(widthwise):
                a = start + i * row + j
                face = (a, a + row, a + row + 1, a + 1)
                faces.append(face[::-1] if inward else face)

    def ribbon(
        path, outward, pigment, *, roll=0, slender=False, support=None, around_ear=False
    ):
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
            point = center + side * (w * s) + front * (w * shape)
            if support and point.y < 120:
                # Keep the inner and outer faces of this strand together, just
                # above the real fringe, from a pinprick root to full breadth.
                origin = world((point.x, crown_height(point.y), 160)) - head.pivot
                _, _, _, hit = support.ray_cast(origin, Vector((0, 1, 0)))
                if hit is not None:
                    top = 160 - hit / design_unit
                    point.z = max(
                        point.z, top + (0.05 if inner else 0.24 + 0.39 * lentil)
                    )
            return point, u

        if not slender and pigment in (1, 2, 5, 6):
            # An articulated fine contour hugs just one lip of each large lock.
            # The wide inside edge has a second warm-grey cast shadow.
            left = 0.014 if outward < 0 else 0.986
            right = 0.976 if outward < 0 else 0.024

            def tracing(t, u):
                n = min(sections - 1, int(t * sections))
                f = t * sections - n
                pa, _ = sheet(n / sections, u)
                pb, _ = sheet((n + 1) / sections, u)
                p = pa.lerp(pb, f)
                p.z += 0.60
                return p

            pen(
                lambda t: tracing(t, left),
                0.47 if pigment in (1, 2) else 0.31,
                (0.19, 0.145, 0.133, 1),
                start=0.08,
                around_ear=around_ear,
            )
            if pigment in (1, 2):
                pen(
                    lambda t: tracing(t, right),
                    0.32,
                    (0.39, 0.32, 0.29, 1),
                    start=0.41,
                    around_ear=around_ear,
                )
                pen(
                    lambda t: tracing(t, 0.22 if outward < 0 else 0.78),
                    0.21,
                    (0.48, 0.41, 0.38, 1),
                    start=0.13,
                    end=0.82,
                    around_ear=around_ear,
                )
        columns = 5 if slender else 12
        panels(sections, columns, sheet, pigment, around_ear=around_ear)
        panels(
            sections,
            4,
            lambda t, u: sheet(t, u, True),
            7,
            inward=True,
            around_ear=around_ear,
        )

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
            ribbon(
                path,
                a,
                4 if inner else (3, 2, 3, 3, 6)[i % 5],
                roll=sweep * 2,
                around_ear=True,
            )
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
        ribbon(path, a, (3, 6, 2, 3)[i % 4], roll=turn + 0.22, around_ear=True)

    # Soft double-crest at the crown. Each rises from the central whorl and
    # combs continuously over its temple, ending in the outer cheek frame.
    for sign in (-1, 1):
        angle = sign * 0.57

        def side(points, pigment, direction=angle, sign=sign, **kwargs):
            ribbon(
                [(276 + sign * x, y, d, w) for x, y, d, w in points],
                direction,
                pigment,
                around_ear=True,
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
                (65.5, 154, 49, 14.7),
                (57, 190, 46.5, 13.8),
                (47, 212, 44.5, 10.5),
                (36 if sign < 0 else 39, 216 if sign < 0 else 244, 41.5, 4.8),
                (25 if sign < 0 else 40.8, 210 if sign < 0 else 260, 36.5, 0.055),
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
    # The fringe reads as a continuous curtain in the broadcast rig: the
    # major sweeps share their root, splitting into narrow angular ends.
    bounds = [
        (-61, 153),
        (-55, 151),
        (-50, 143),
        (-46, 131),
        (-44, 127),
        (-42, 138),
        (-39, 145),
        (-37, 136),
        (-35, 130),
        (-32, 134),
        (-30, 127),
        (-26, 124),
        (-23, 128),
        (-20, 135),
        (-15, 142),
        (-10, 147),
        (-7, 149),
        (-4, 146),
        (-1, 143),
        (3, 139),
        (7, 139),
        (10, 141),
        (12, 141),
        (15, 135),
        (18, 139),
        (22, 141),
        (25, 140),
        (29, 138),
        (34, 132),
        (37, 127),
        (40, 132),
        (42, 142),
        (45, 144),
        (48, 139),
        (52, 145),
        (57, 149),
        (61, 155),
    ]

    def hem(x):
        for (a, h), (b, k) in pairwise(bounds):
            if x <= b:
                return h + (k - h) * (x - a) / (b - a)
        return bounds[-1][1]

    def lower_fringe(t, sx):
        spread = 0.17 + 0.83 * sin(t * pi / 2)
        x = sx * spread + 1.3 * (1 - t) * sin(sx * 0.09)
        top = 46.5 - 4 * sin(abs(sx) * 0.078)
        # The centre fringe veils the inner brows and breaks into asymmetric
        # points, leaving a small wedge above each outer brow.
        dip = 4.8 * max(0, 1 - abs(sx - 5) / 35)
        y = top + (hem(sx) + dip - top) * t
        depth = 26 + (65 * sqrt(max(0.25, 1 - (x / 86) ** 2)) - 26) * sin(pi * t * 0.54)
        cap = -9 + 74 * sqrt(max(0.0, 1 - (x / 85) ** 2 - ((y - 125) / 85) ** 2))
        depth = max(depth, cap + 2.8) + 5.8 * sin(pi * t) ** 0.88
        depth += 0.8 * sin(sx * 0.19 + t * 0.65) * t**0.9
        return Vector((276 + x, y, depth))

    @cache
    def arch_station(side, sx):
        # The width parameter of the illustrated hair UV and the distance
        # along the combed arch are different. Match them by physical width.
        f = sx / 61
        if f <= 0 or f >= 1:
            return f
        outside = (curtain_root(curve, side, 1)[0] - 276) * side
        goal = outside * (0.88 * f + 0.12 * f**5)
        lo, hi = 0.0, 1.0
        for _ in range(18):
            mid = (lo + hi) * 0.5
            x = (curtain_root(curve, side, mid)[0] - 276) * side
            if x < goal:
                lo = mid
            else:
                hi = mid
        return (lo + hi) * 0.5

    @cache
    def curtain_section(sx):
        # Join the lower fringe at a common image height. The outer arch sits
        # lower than the centre. A fixed row index can fold it back on itself.
        side = -1 if sx < 0 else 1
        at = arch_station(side, abs(sx))
        root = Vector(curtain_root(curve, side, at))
        top = lower_fringe(0, sx).y
        join = (119 - top) / (lower_fringe(1, sx).y - top)
        end = lower_fringe(join, sx)
        dy = end.y - root.y
        tangent = lower_fringe(join + 0.001, sx) - lower_fringe(join - 0.001, sx)
        end_slope = tangent * (dy / tangent.y)
        root_slope = Vector((0, dy, min(0.88 * dy, max(2.0, end.z - root.z + 4))))
        return join, root, end, root_slope, end_slope

    def curtain(t, sx):
        # The same strip runs from the inner arch to the fringe tip. Its lower
        # part keeps the original positions, flow UV and eyebrow silhouette.
        join, root, end, root_slope, end_slope = curtain_section(sx)
        if t >= join:
            return lower_fringe(t, sx)
        u = t / join
        return (
            (1 + 2 * u) * (1 - u) ** 2 * root
            + u * (1 - u) ** 2 * root_slope
            + u * u * (3 - 2 * u) * end
            + u * u * (u - 1) * end_slope
        )

    groups = [
        (-61, -46, 2),
        (-46, -34, 1),
        (-34, -20, 2),
        (-20, 0, 1),
        (0, 16, 1),
        (16, 38, 2),
        (38, 61, 1),
    ]
    first_vertex, first_face = len(points), len(faces)
    stations = {-1: set(), 1: set()}
    for lo, hi, tone in groups:
        for j in range(25):
            sx = lo + (hi - lo) * j / 24
            side = -1 if lo < 0 else 1
            stations[side].add(arch_station(side, abs(sx)))

        def sample(t, u, lo=lo, hi=hi):
            return curtain(t, lo + (hi - lo) * u), u

        panels(52, 24, sample, tone)
    fringe_tree = BVHTree.FromPolygons(
        points[first_vertex:],
        [tuple(i - first_vertex for i in poly) for poly in faces[first_face:]],
    )
    design_unit = (world((276, 227, 1)) - world((276, 227, 0))).length

    for x, start, end, radius in [
        (-48, 0.20, 0.98, 0.31),
        (-40, 0.36, 1, 0.55),
        (-31, 0.21, 0.95, 0.29),
        (-25, 0.57, 1, 0.28),
        (8, 0.10, 0.99, 0.31),
        (14, 0.40, 1, 0.38),
        (30, 0.29, 0.96, 0.41),
        (39, 0.17, 1, 0.52),
        (52, 0.48, 0.95, 0.37),
    ]:

        def traced(t, x=x):
            p = curtain(t, x + 0.9 * sin(pi * t))
            p.z += 0.63
            return p

        pen(traced, radius, (0.24, 0.18, 0.16, 1), start=start, end=end)
    ribbon(
        [
            (*curtain(0.012, -12.2), 0.06),
            (258.3, 68.0, 58.4, 5.8),
            (257.7, 98, 74.8, 10.5),
            (263, 122, 73.7, 8.9),
            (272, 141, 69, 6.4),
            (286.5, 162.8, 62, 0.035),
        ],
        -0.08,
        1,
        roll=-0.11,
        support=fringe_tree,
    )
    # A pair of fine front sweeps follows the parting, one across the
    # glabella and one ending above the outer eyebrow.
    ribbon(
        [
            (250, 69, 51, 0.35),
            (252, 92, 70, 1.6),
            (258, 115, 77, 2.2),
            (264, 137, 72, 1.8),
            (271, 149, 68, 0.82),
            (280, 158, 64, 0.035),
        ],
        -0.12,
        6,
        roll=-0.06,
        slender=True,
    )
    ribbon(
        [
            (239, 81, 37, 0.20),
            (237, 100, 60, 1.2),
            (237, 123, 65, 1.8),
            (242, 140, 61, 0.9),
            (247, 147.8, 57, 0.035),
        ],
        -0.24,
        6,
        roll=0.05,
        slender=True,
    )
    for sign in (-1, 1):
        for k, delta in enumerate((0, 5.3, -4.4)):
            w = 1.15 if k == 0 else 0.82
            path = [
                (276 + sign * 63, 118 + delta, 47, 0.19),
                (276 + sign * 60.8, 145 + delta, 50, w),
                (276 + sign * (53.5 + k), 166 + delta, 52, 1.7 * w),
                (276 + sign * (47.5 + k), 176.7 + delta, 52.5, 1.0 * w),
                (276 + sign * (35.5 + k * 2), 187 + delta, 49.5, 0.03),
            ]
            ribbon(
                path, sign * 0.48, 6, roll=sign * 0.09, slender=True, around_ear=True
            )

            def cheek_line(t, path=path, sign=sign):
                x, y, d, w = curve(path, t)
                return (x + sign * w * 0.62, y, d + 0.34)

            pen(cheek_line, 0.26, (0.25, 0.19, 0.18, 1), start=0.37, around_ear=True)

    make_intakes(
        head,
        curve,
        hair_world,
        crown_height,
        {s: sorted(t) for s, t in stations.items()},
    )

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

    ink = bpy.data.materials.new("Warm grey ink • hair edges")
    ink.use_nodes = True
    shader = ink.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = 0.9
    colors = ink.node_tree.nodes.new("ShaderNodeVertexColor")
    colors.layer_name = "Pigment"
    ink.node_tree.links.new(colors.outputs["Color"], shader.inputs["Base Color"])
    mesh = bpy.data.meshes.new("Hair contour strokes")
    mesh.from_pydata(ink_vertices, [], ink_faces)
    mesh.materials.append(ink)
    col = mesh.color_attributes.new(name="Pigment", type="BYTE_COLOR", domain="POINT")
    for point, color in zip(col.data, ink_tones):
        point.color = color
    obj = bpy.data.objects.new("Warm grey contour strokes", mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = head.node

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
    return obj
