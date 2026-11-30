"""Animate the original station chief portrait on the curved facial surface."""

from bisect import bisect_right
from functools import lru_cache
from math import asin, cos, pi, sin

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

    # Points on the archived SVG raster define a contoured face patch. Its
    # borders stay welded in screen projection as lashes, brows and iris move.
    knots = (218, 222, 226, 229, 232, 236, 240, 245, 250, 255, 260, 263, 267, 271)
    upper = (
        154,
        153,
        154,
        156.7,
        152.5,
        149.6,
        148.5,
        148.2,
        148.8,
        150.5,
        153.3,
        154.8,
        155.1,
        155.1,
    )
    lower = (
        154.2,
        153.3,
        156.2,
        164,
        167.4,
        169.6,
        170.5,
        170.6,
        169.3,
        166.9,
        160.8,
        155.3,
        155.5,
        155.5,
    )

    for left in (True, False):
        side = "L" if left else "R"
        keys = [
            "Upper" + side,
            "Close" + side,
            "Lower",
            "Slant",
            "Brow" + side,
            "BrowKnit",
            "Arch",
            "GazeX",
            "GazeY",
        ]
        uv, vertices, faces, normals = [], [], [], []
        morphs = {k: [] for k in keys}
        columns = 48
        for col in range(columns + 1):
            sx = 218 + 53 * col / columns
            top = interpolate(sx, knots, upper)
            bottom = interpolate(sx, knots, lower)
            arc = clamp((sx - 221) / 12) * clamp((265 - sx) / 12)
            u = clamp((sx - 226) / 36)
            brow = clamp((sx - 221) / 8) * clamp((262 - sx) / 10)
            cutoff = clamp((sx - 218) / 5) * clamp((271 - sx) / 5)
            # Two rows through the lip of the upper eyelid keep its tapered
            # charcoal edge readable as the painted eye closes.
            heights = [
                115,
                122,
                128.5,
                135,
                top - 6.0,
                top - 2.35,
                top,
                bottom,
                bottom + 2.0,
                178,
                186,
            ]
            divisions = [2, 3, 4, 4, 3, 3, 12, 2, 3, 4]
            rows = []
            for i, n in enumerate(divisions):
                for j in range(n):
                    rows.append(heights[i] + (heights[i + 1] - heights[i]) * j / n)
            rows.append(heights[-1])
            for sy in rows:
                x = 276 + (sx - 276) * (176 / 188)
                if not left:
                    x = 552 - x
                uv.append(((x - 188) / 176, 1 - (sy - 38) / 188))
                depth = cheek(x, sy) + 0.38
                vertices.append(pos(x, sy, depth))
                dx = world((x + 0.2, sy, cheek(x + 0.2, sy))) - world(
                    (x - 0.2, sy, cheek(x - 0.2, sy))
                )
                dy = world((x, sy + 0.2, cheek(x, sy + 0.2))) - world(
                    (x, sy - 0.2, cheek(x, sy - 0.2))
                )
                normals.append(dy.cross(dx).normalized())
                pivot_y = 155.8 + 2.8 * arc + 1.3 * u
                iris_t = clamp((sy - top) / (bottom - top))
                in_iris = (
                    sin(pi * iris_t) ** 0.65
                    * clamp((sx - 226) / 12)
                    * clamp((262 - sx) / 12)
                )
                # Each ordinate maps the complete original painted surface, iris
                # and background included. On closure the interior compresses
                # to a subpixel strip between the upper and lower lash lines.
                for key, delta in morphs.items():
                    dx_art = dy_art = 0.0
                    upper_d = lower_d = brow_d = 0.0
                    if key == "Upper" + side:
                        upper_d = -7.8 * arc
                    elif key == "Lower":
                        lower_d = -5.5 * arc
                    elif key == "Slant":
                        upper_d = lower_d = 9.2 * (u - 0.5) * cutoff
                    elif key == "Close" + side:
                        upper_d = (pivot_y - top) * 0.988 * cutoff
                        lower_d = (pivot_y - bottom) * 0.988 * cutoff
                    elif key == "Brow" + side:
                        brow_d = -6.8 * brow
                    elif key == "BrowKnit":
                        brow_d = -6.2 * (u - 0.18) * brow
                    elif key == "Arch":
                        brow_d = -4.8 * sin(pi * u) * brow
                    elif key == "GazeX":
                        dx_art = (2.65 if left else -2.65) * in_iris
                    elif key == "GazeY":
                        dy_art = 2.55 * in_iris
                    if upper_d or lower_d or brow_d:
                        offsets = [
                            0,
                            brow_d * 0.55,
                            brow_d,
                            brow_d * 0.61,
                            0.72 * upper_d,
                            upper_d,
                            upper_d,
                            lower_d,
                            lower_d * 0.91,
                            lower_d * 0.25,
                            0,
                        ]
                        if key == "Close" + side:
                            # A full blink keeps the narrow painted lash from
                            # spreading into a heavy band across the eyelid.
                            offsets[4] = upper_d + 2.1 * arc
                            offsets[5] = upper_d + 0.55 * arc
                        dy_art = interpolate(sy, heights, offsets)
                    moved_x = x + (dx_art if left else -dx_art) * 176 / 188
                    moved_y = sy + dy_art
                    delta.append(
                        pos(moved_x, moved_y, cheek(moved_x, moved_y) + 0.38)
                        - vertices[-1]
                    )
            if col:
                stride = len(rows)
                for row in range(stride - 1):
                    a = (col - 1) * stride + row
                    f = (a, a + stride, a + stride + 1, a + 1)
                    faces.append(f[::-1] if left else f)
        add_surface(
            head,
            "Painted eye " + side,
            vertices,
            faces,
            skin,
            morphs,
            uv=uv,
            normals=normals,
        )

    # Restore the old eight-pixel rose-coloured mouth and arch at rest.
    # A thin dark inner surface and painted lip fold unfold when she speaks.
    keys = ["Gap", "Smile", "Width", "Smirk", "Shift"]
    vertices, faces, colours = [], [], []
    morphs = {k: [] for k in keys}
    for layer in ("opening", "upper", "lower", "tooth", "tongue"):
        start = len(vertices)
        for i in range(4):
            t = i / 3
            for j in range(29):
                q = j / 14 - 1
                arc = max(0.001, 1 - q * q)

                def sample(k, q=q, t=t, arc=arc, layer=layer):
                    w = 4.0 + (2.7 if k == "Width" else 0) + (0.85 if k == "Gap" else 0)
                    x = 276 + w * q + (1.8 if k == "Shift" else 0)
                    y = 194.23 + 0.70 * q * q
                    if k == "Smile":
                        y += 1.08 - 4.7 * q * q
                    if k == "Smirk":
                        y += 2.9 * q
                    gap = (0.06 + (8.7 if k == "Gap" else 0)) * arc
                    top = y - 0.23 * gap
                    bot = y + 0.77 * gap
                    if layer == "opening":
                        h = top + (bot - top) * t
                    elif layer == "upper":
                        h = top - (1 - t) * 0.73 * arc
                    elif layer == "lower":
                        h = bot + t * 0.63 * arc
                    elif layer == "tooth":
                        h = top + (0.035 + t * 0.16) * gap
                    else:
                        h = bot - (0.05 + t * 0.19) * gap
                    depth = 50.82 - 1.18 * q * q
                    if layer != "opening":
                        depth += 0.09
                    return pos(x, h, depth)

                vertex = sample(None)
                vertices.append(vertex)
                tint = {
                    "opening": "754657",
                    "upper": "a67a7e",
                    "lower": "c49491",
                    "tooth": "fbe9df",
                    "tongue": "d8919d",
                }[layer]
                colours.append(rgb(tint))
                for k in keys:
                    morphs[k].append(sample(k) - vertex)
        for i in range(3):
            for j in range(28):
                a = start + i * 29 + j
                faces.append((a + 29, a + 30, a + 1, a))
    add_surface(head, "Lips", vertices, faces, cloth, morphs, colours=colours)


def add_surface(
    head, name, vertices, faces, mat, morphs, uv=None, normals=None, colours=None
):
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
    if normals:
        mesh.normals_split_custom_set_from_vertices(normals)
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
}


def apply_expression(objects, preset):
    weights = {
        k: v
        for feature, keys in channels.items()
        for k, v in zip(keys, preset[feature])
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
