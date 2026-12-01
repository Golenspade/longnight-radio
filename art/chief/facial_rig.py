"""Animate the original station chief portrait on the curved facial surface."""

from bisect import bisect_right
from functools import lru_cache
from math import asin, cos, exp, pi, sin, sqrt
from pathlib import Path

import bpy


def clamp(value):
    return min(1, max(0, value))


def interpolate(x, axis, values):
    i = min(len(axis) - 2, max(0, bisect_right(axis, x) - 1))
    t = clamp((x - axis[i]) / (axis[i + 1] - axis[i]))
    return values[i] + t * (values[i + 1] - values[i])


def make_face(head, sections, facial_shape, world, curve, rgb, skin, cloth):
    @lru_cache(maxsize=32768)
    def section(y):
        lo, hi = 0.0, 1.0
        for _ in range(15):
            t = (lo + hi) * 0.5
            if curve(sections, t)[0] < y:
                lo = t
            else:
                hi = t
        return curve(sections, (lo + hi) * 0.5)

    def cheek(x, y):
        _, cx, depth, rx, rd = section(round(y, 3))
        a = asin(min(0.99999, max(-0.99999, (x - cx) / rx)))
        return facial_shape(x, y, depth + rd * cos(a), 0, a)[2]

    def pos(x, y, d):
        return world((x, y, d)) - head.pivot

    source = Path(__file__).resolve().parent

    def atlas_x(sx):
        return 276 + (sx - 276) * 176 / 188

    def face_uv(x, y):
        return ((x - 188) / 176, 1 - (y - 38) / 188)

    def ink_material(name, file, alpha):
        # Reuse exactly the illumination response of the hand-painted face.
        m = skin.copy()
        m.name = name
        tree = m.node_tree
        tex = next(n for n in tree.nodes if n.type == "TEX_IMAGE")
        tex.image = bpy.data.images.load(str(source / file), check_existing=True)
        tex.image.pack()
        if alpha:
            p = tree.nodes.get("Principled BSDF")
            tree.links.new(tex.outputs["Alpha"], p.inputs["Alpha"])
            m.alpha_threshold = 0.26
            m.blend_method = "CLIP"
        return m

    iris_ink = ink_material("Painted iris on cornea", "iris.png", False)
    lashes = ink_material("Lash pigment", "face-lashes.png", True)
    brows = ink_material("Brow pigment", "face-brows.png", True)
    # The bottom edge of the upper lid tracks the underside of the lash wing.
    # Both rims meet at the tear duct and the temporal canthus.
    xs = (220, 225.7, 227.5, 230, 234, 239, 245.8, 251, 256, 259.5, 262.6, 267)
    upper_art = (
        154.8,
        155,
        153.6,
        151.1,
        148.1,
        146.2,
        145.6,
        146.1,
        147.7,
        149.5,
        153.1,
        153.1,
    )
    lower_art = (
        154.8,
        155,
        162.8,
        165.1,
        167.0,
        168.0,
        168.4,
        167.5,
        165.8,
        163.7,
        153.1,
        153.1,
    )

    # The live neutral eye has a broad, nearly horizontal upper shelf. Keep
    # the full-sized round iris behind it (the lid, not the iris, narrows).
    upper = (
        152.8,
        152.8,
        151.4,
        149.8,
        148.6,
        147.8,
        147.7,
        147.9,
        148.7,
        150.4,
        153.3,
        153.3,
    )
    lower = (
        152.8,
        152.8,
        159.6,
        162.2,
        164.0,
        164.8,
        165.2,
        165.0,
        164.6,
        162.5,
        153.3,
        153.3,
    )

    def build_eye(left):
        side = "L" if left else "R"
        upper_key, close_key, brow_key = "Upper" + side, "Close" + side, "Brow" + side
        sign = 1 if left else -1

        def coord(sx):
            return 276 + sign * (atlas_x(sx) - 276)

        def depth(sx, y):
            # Convex cornea, inset under a raised tarsal rim. One continuous
            # profile also defines the tracking paths of both lids and iris.
            x = coord(sx)
            dome = exp(-(((sx - 244.5) / 16.8) ** 2) - ((y - 156) / 12.8) ** 2)
            return cheek(x, y) + 0.58 + 1.75 * dome

        def marks(sx, k):
            u = clamp((sx - 225.7) / 36.9)
            arc = sin(pi * u) ** 0.66
            wing = clamp((sx - 219) / 7) * clamp((268 - sx) / 5)
            top = interpolate(sx, xs, upper)
            bottom = interpolate(sx, xs, lower)
            rest_top, rest_bottom = top, bottom
            if k == upper_key:
                top -= 6.0 * arc
            elif k == close_key:
                # The upper lid slides over the intact iris. The lower eyelid
                # rises toward it. A small overlap seals even the tilted eye.
                line = 155.0 - 2.15 * sin(pi * u) + 0.75 * u
                top += (line - top) * wing + 0.36 * wing
                bottom += (line - bottom) * wing - 0.36 * wing
            elif k == "Lower":
                bottom -= 4.9 * arc
            elif k == "Slant":
                tilt = (u - 0.50) * 7.4 * wing
                top += tilt
                bottom += tilt
            elif k == "Cheek":
                bottom -= 2.05 * arc
                top -= 0.57 * arc
            return top, bottom, rest_top, rest_bottom

        # Sclera and iris are stationary under blinks. The iris only has gaze
        # morphs and moves across a 3D cornea independently of the two rims.
        globe = Surface()

        def white(u, v, k):
            sx = 225.7 + 36.9 * u
            top, bottom, _, _ = marks(sx, None)
            arc = sin(pi * u) ** 0.58
            y = top - 7.65 * arc + (bottom - top + 11.7 * arc) * v
            x = coord(sx)
            shade = grad_rgb(rgb("d9bdc0"), rgb("fff3e8"), clamp((v - 0.03) * 2.1))
            return pos(x, y, depth(sx, y)), None, shade

        globe.grid(32, 15, white, reverse=left)
        globe.finish(head, "Sclera " + side, cloth)
        iris = Surface(["GazeX", "GazeY"])

        def pupil(u, v, k):
            a = 2 * pi * u
            r = v
            ax = 12.08 * r * cos(a)
            ay = 14.45 * r * sin(a)
            sx = 246 + ax + (sign * 4.65 if k == "GazeX" else 0)
            y = 155.6 + ay + (3.25 if k == "GazeY" else 0)
            uv = ((246 + ax - 233.8) / 24.4, 1 - (155.6 + ay - 140.6) / 30.8)
            return pos(coord(sx), y, depth(sx, y) + 0.13 + 0.10 * (1 - r * r)), uv, None

        iris.grid(48, 10, pupil, reverse=not left)
        iris.finish(head, "Iris " + side, iris_ink)

        lid_keys = [upper_key, close_key, "Lower", "Slant", "Cheek"]
        lids = Surface(lid_keys)
        fringe = Surface(lid_keys)

        def build_lid(is_upper):

            def lid(u, v, k):
                sx = 219 + 49 * u
                top, bottom, bt, bb = marks(sx, k)
                base = bt if is_upper else bb
                rim = top if is_upper else bottom
                cap = 124 if is_upper else 184.8
                baseline = cap + (base - cap) * v
                # Anchor orbital skin outside whilst the final rings wrap over
                # the corneal bulge; no translated cutout or tiny eye scale.
                y = baseline + (rim - base) * (v * v * (3 - 2 * v))
                x = coord(sx)
                outside = max(0, (abs(sx - 244) - 18) / 5)
                rel = clamp(v * 1.65) * clamp(1 - outside)
                d = cheek(x, y) + 0.29 + rel * (depth(sx, y) - cheek(x, y) + 0.55)
                d += 0.32 * sin(pi * v) * rel
                if not is_upper:
                    d -= 0.12 * rel
                return pos(x, y, d), face_uv(x, baseline), None

            lids.grid(40, 12, lid, reverse=(left == is_upper))

            def lash(u, v, k):
                sx = 219 + 49 * u
                top, bottom, bt, bb = marks(sx, k)
                bt = interpolate(sx, xs, upper_art)
                bb = interpolate(sx, xs, lower_art)
                # Split the two lash drawings at a blank ordinate inside the
                # aperture; the reference lines keep their original thickness.
                division = bt * 0.38 + bb * 0.62
                sy = (
                    (137 + (division - 137) * v)
                    if is_upper
                    else (division + (173 - division) * v)
                )
                rim = top if is_upper else bottom
                base = bt if is_upper else bb
                y = sy + (rim - base)
                if is_upper and k == close_key and sy < base:
                    # The lash fan folds toward the closed tarsal edge.
                    y += 0.47 * (base - sy)
                x = coord(sx)
                d = depth(sx, y) + 0.99 + 0.08 * cos((sy - base) * 0.32)
                if k == close_key:
                    d += (2.25 if is_upper else -0.62) * sin(pi * u)
                return pos(x, y, d), face_uv(x, sy), None

            fringe.grid(43, 9, lash, reverse=left)

        build_lid(True)
        build_lid(False)
        lids.finish(head, "Painted eye " + side, skin)
        fringe.finish(head, "Moving lash " + side, lashes)

        # The thickness of the tarsal margin is actual geometry. It preserves
        # the continuous dark contour when the two skin surfaces overlap.
        margin = Surface(lid_keys)

        def margin_art(u, v, k):
            sx = 225.45 + 37.25 * u
            top = marks(sx, k)[0]
            arc = sin(pi * u) ** 0.58
            thickness = (0.47 + (1.56 if k == close_key else 0)) * arc
            sy = top - v * thickness
            d = (
                depth(sx, sy)
                + 1.14
                + (0.15 * sin(pi * v) + (2.52 if k == close_key else 0)) * arc
            )
            return (
                pos(coord(sx), sy, d),
                None,
                grad_rgb(rgb("362d34"), rgb("51424a"), v),
            )

        margin.grid(39, 3, margin_art, reverse=not left)

        # Two tapered fibers grow from the temporal upper rim, including the
        # short upturned offshoot visible underneath the side of the fringe.
        def fiber(u, v, k, root, length, lift, thickness):
            sx = root - u * length
            top = marks(root, k)[0]
            sy = top - lift * u**1.35 - (1 - u * u) * thickness * v
            d = depth(sx, sy) + 1.28 + 0.52 * u
            if k == close_key:
                sy += 0.30 * lift * u
                d += 2.07 * sin(pi * (root - 225.7) / 36.9)
            return (
                pos(coord(sx), sy, d),
                None,
                grad_rgb(rgb("3d3139"), rgb("5c4650"), v),
            )

        for dimensions in [(232.6, 6.65, 3.45, 1.55), (235.0, 4.2, 3.91, 1.02)]:
            margin.grid(
                8,
                2,
                lambda u, v, k, dims=dimensions: fiber(u, v, k, *dims),
                reverse=left,
            )
        margin.finish(head, "Tarsal rim " + side, cloth)
        brow = Surface([brow_key, "BrowKnit", "Arch"])

        def brow_art(u, v, k):
            sx = 222 + 37 * u
            sy = 122 + 15 * v
            rise = 0
            if k == brow_key:
                rise = -6.2
            if k == "BrowKnit":
                rise = -7.1 * (u - 0.25)
            if k == "Arch":
                rise = -4.5 * sin(pi * u)
            px = coord(sx)
            arch_x = 240 + (sx - 240) * 1.10
            x = coord(arch_x)
            y = sy + 4.2 + rise
            # Brow lies on the supraorbital surface in front of the upper
            # lid's fixed outer row, including when pulled down for a frown.
            return pos(x, y, depth(arch_x, y) + 1.42), face_uv(px, sy), None

        brow.grid(23, 5, brow_art, reverse=left)
        brow.finish(head, "Brow " + side, brows)

    build_eye(True)
    build_eye(False)
    build_mouth(head, cheek, pos, skin, cloth, rgb, face_uv)


def grad_rgb(a, b, t):
    return tuple(v + (w - v) * t for v, w in zip(a, b))


class Surface:
    """Accumulate rest and deformed patches at corresponding sample points."""

    def __init__(self, keys=()):
        self.vertices = []
        self.faces = []
        self.uv = []
        self.colours = []
        self.morphs = {k: [] for k in keys}

    def grid(self, cols, rows, point, reverse):
        start = len(self.vertices)
        for i in range(rows + 1):
            for j in range(cols + 1):
                u, v = j / cols, i / rows
                base, uv, color = point(u, v, None)
                self.vertices.append(base)
                if uv is not None:
                    self.uv.append(uv)
                if color is not None:
                    self.colours.append(color)
                for k, ds in self.morphs.items():
                    ds.append(point(u, v, k)[0] - base)
                if i and j:
                    b = start + i * (cols + 1) + j
                    face = (b - cols - 2, b - cols - 1, b, b - 1)
                    self.faces.append(face[::-1] if reverse else face)

    def finish(self, head, name, material):
        add_surface(
            head,
            name,
            self.vertices,
            self.faces,
            material,
            self.morphs,
            uv=self.uv,
            colours=self.colours,
        )


def build_mouth(head, cheek, pos, skin, cloth, rgb, face_uv):
    keys = [
        "Gap",
        "Smile",
        "Width",
        "Smirk",
        "Shift",
        "Round",
        "Press",
        "Teeth",
        "Cheek",
    ]

    def contours(q, k):
        arc = sqrt(max(0, 1 - q * q))
        width = 5.42 + {
            "Width": 3.50,
            "Gap": 1.15,
            "Round": -2.45,
            "Press": 0.58,
            "Smile": 0.83,
            "Teeth": 0.85,
        }.get(k, 0)
        x = 276 + q * width + (2.12 if k == "Shift" else 0)
        line = 191.3 + 0.54 * q * q
        if k == "Smile":
            line += 0.51 - 2.85 * q * q
        if k == "Smirk":
            line += 2.62 * q + 0.32 * q * q
        if k == "Cheek":
            line -= 0.76 * q * q
        gap = 0.14
        if k == "Gap":
            gap += 8.4
        if k == "Teeth":
            gap += 2.10
        if k == "Round":
            gap += 1.45
        if k == "Press":
            gap -= 0.10
        top = line - 0.25 * gap * arc
        bottom = line + 0.75 * gap * arc
        return x, top, bottom, arc

    cavity = Surface(keys)
    for layer in ("palate", "teeth", "tongue", "upper lip", "lower lip"):

        def oral(u, v, k, layer=layer):
            q = 2 * u - 1
            x, top, bottom, arc = contours(q, k)
            gap = bottom - top
            if layer == "palate":
                h = top + v * gap
                d = 0.19 - 1.85 * arc * sin(pi * v)
                tone = grad_rgb(rgb("a45558"), rgb("d37a73"), v * v)
            elif layer == "teeth":
                h = top + gap * (0.012 + v * 0.070)
                if k == "Teeth":
                    h += 1.86 * v * arc
                d = 0.37 - 0.24 * v
                tone = grad_rgb(rgb("e8c8bd"), rgb("fff0df"), v)
            elif layer == "tongue":
                h = bottom - gap * (0.04 + 0.46 * (1 - v) * arc)
                d = 0.28 + 0.18 * sin(pi * v)
                tone = grad_rgb(rgb("e78e82"), rgb("faa994"), v)
            else:
                upper = layer == "upper lip"
                thickness = (0.56 if upper else 0.69) * arc
                if k == "Round":
                    thickness += 0.50 * arc
                if k == "Press":
                    thickness -= 0.30 * arc
                h = top - thickness * (1 - v) if upper else bottom + thickness * v
                d = 0.45 + 0.54 * arc * sin(pi * v)
                if k == "Round":
                    d += 1.9 * arc
                if k == "Press":
                    d -= 0.23 * arc
                a, b = ("b67978", "995e60") if upper else ("ad6c6a", "e8a59a")
                tone = grad_rgb(rgb(a), rgb(b), v)
            return pos(x, h, cheek(x, h) + d), None, tone

        cavity.grid(28, 5, oral, reverse=True)
    cavity.finish(head, "Lips", cloth)

    # Cheek to lip is a continuous moving ring of skin over the recessed base.
    surround = Surface(keys)

    def border(u, v, k):
        a = 2 * pi * u
        q = cos(a)
        s = sin(a)
        x, top, bottom, arc = contours(q, k)
        upper = s < 0
        h = top - 0.55 * arc if upper else bottom + 0.67 * arc
        margin = 23.5 * q
        vertical = 15.2 * s
        outer_x = 276 + margin
        outer_y = 191.45 + vertical
        if k == "Gap":
            outer_y += 1.20 * max(0, s)
        if k == "Cheek":
            outer_y -= 0.48 * abs(q)
        base_x, bt, bb, barc = contours(q, None)
        bx = base_x + (276 + margin - base_x) * v
        by = (bt - 0.55 * barc if upper else bb + 0.67 * barc) * (1 - v) + (
            191.45 + vertical
        ) * v
        x = x * (1 - v) + outer_x * v
        h = h * (1 - v) + outer_y * v
        d = 0.10 + 0.36 * (1 - v)
        if k == "Round":
            d += 1.56 * arc * (1 - v) ** 2
        if k == "Press":
            d -= 0.13 * arc * (1 - v) ** 2
        return pos(x, h, cheek(x, h) + d), face_uv(bx, by), None

    surround.grid(52, 10, border, reverse=False)
    surround.finish(head, "Perioral skin", skin)


def attach_face_tissue(head, world):
    """Bind small matching cheek and mandibular deformations to the actual head."""
    ob = next(
        o
        for o in head.node.children
        if o.type == "MESH"
        and any(m and m.name == "Hand-painted complexion" for m in o.data.materials)
    )
    scale = (world((277, 227, 0)) - world((276, 227, 0))).length
    # Keep the substrate behind the lips and oral cavity at full aperture.
    active = []
    for v in ob.data.vertices:
        x = v.co.x / scale
        y = 227 - v.co.z / scale
        d = -v.co.y / scale
        if d < 0 or y < 159:
            continue
        pocket = exp(-((x / 13.8) ** 4) - ((y - 191.9) / 7.3) ** 4)
        if pocket > 0.001:
            v.co.y += scale * 4.7 * pocket
        cheek_weight = exp(-(((abs(x) - 29) / 15) ** 2) - ((y - 178) / 11.0) ** 2)
        jaw = clamp((y - 185.8) / 22) * (1 - clamp((abs(x) - 18) / 29))
        active.append((v.index, x, y, cheek_weight, jaw))
    ob.shape_key_add(name="Basis")
    for k in ("Gap", "Cheek", "Smile", "Press"):
        block = ob.shape_key_add(name=k, from_mix=False)
        block.slider_min = -2
        block.slider_max = 2
        for i, x, y, c, j in active:
            v = block.data[i].co
            if k == "Gap":
                v.z -= 1.62 * j * scale
                v.y -= 0.32 * j * scale
            if k == "Smile":
                v.z += 0.55 * c * scale
            if k == "Press":
                v.z += 0.50 * j * scale
                v.y -= 0.26 * j * scale
            if k == "Cheek":
                v.z += 1.81 * c * scale
                v.y -= 1.20 * c * scale


def add_surface(head, name, vertices, faces, mat, morphs, uv=None, colours=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(mat)
    mesh.update()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(ob)
    ob.parent = head.node
    if uv:
        layer = mesh.uv_layers.new(name="Paint")
        for loop in mesh.loops:
            layer.data[loop.index].uv = uv[loop.vertex_index]
    if colours:
        layer = mesh.color_attributes.new(
            name="Pigment", type="BYTE_COLOR", domain="POINT"
        )
        for i, c in enumerate(colours):
            layer.data[i].color = c
    for poly in mesh.polygons:
        poly.use_smooth = True
    if not morphs:
        return
    ob.shape_key_add(name="Basis")
    for key, deltas in morphs.items():
        block = ob.shape_key_add(name=key, from_mix=False)
        block.slider_min = -2
        block.slider_max = 2
        block.value = 0
        for v, base, delta in zip(block.data, vertices, deltas):
            v.co = base + delta


channels = {
    "eyes": ["UpperL", "UpperR", "Lower", "Slant"],
    "brows": ["BrowL", "BrowR", "BrowKnit", "Arch"],
    "mouth": ["Gap", "Smile", "Width", "Smirk", "Shift"],
    "gaze": ["GazeX", "GazeY"],
    "articulation": ["Round", "Press", "Teeth", "Cheek"],
}


def apply_expression(objects, preset):
    weights = {
        k: v
        for feature, keys in channels.items()
        for k, v in zip(keys, preset.get(feature, [0] * len(keys)))
    }
    for side in ("L", "R"):
        upper = weights["Upper" + side]
        weights["Close" + side] = max(0, -upper)
        weights["Upper" + side] = max(0, upper)
    for ob in objects:
        keys = getattr(ob.data, "shape_keys", None)
        if keys:
            for key in keys.key_blocks[1:]:
                key.slider_min = -2
                key.slider_max = 2
                key.value = weights.get(key.name, 0)
