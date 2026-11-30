"""Construct the deformable facial features in design-sheet coordinates."""

from functools import lru_cache
from math import asin, cos, exp, pi, sin

import bpy


def make_face(
    head, source, sections, facial_shape, world, curve, rgb, pigment, skin, cloth
):
    @lru_cache(maxsize=16384)
    def section(y):
        lo, hi = 0.0, 1.0
        for _ in range(16):
            t = (lo + hi) * 0.5
            if curve(sections, t)[0] < y:
                lo = t
            else:
                hi = t
        return curve(sections, (lo + hi) * 0.5)

    def cheek(x, y):
        _, cx, center, rx, rd = section(round(y, 3))
        nx = min(0.99999, max(-0.99999, (x - cx) / rx))
        a = asin(nx)
        return facial_shape(x, y, center + rd * cos(a), 0, a)[2]

    iris = pigment("Iris - violet to glacial blue", 0.49, texture=source / "iris.png")
    iris.node_tree.nodes.get("Principled BSDF").inputs[
        "Emission Strength"
    ].default_value = 0.38
    # Stitch profiles into each shader/pivot separately. Only export shape keys
    # which actually displace this surface so the eye rig fits mobile WebGL.
    layers = {}

    def surface(
        name, material, rows, cols, sample, controls, color, uv=None, flip=False
    ):
        vertices, faces, pigments, texcoords, deltas = layers.setdefault(
            name, ([], [], [], [], {})
        )
        start = len(vertices)
        for key in controls:
            if key not in deltas:
                deltas[key] = [(0, 0, 0)] * start
        for row in range(rows + 1):
            for col in range(cols + 1):
                t, u = row / rows, col / cols
                p = sample(t, u, None)
                pos = world(p) - head.pivot
                vertices.append(pos)
                pigments.append(rgb(color(t, u) if callable(color) else color))
                if uv:
                    texcoords.append(uv(t, u, p))
                for key, values in deltas.items():
                    values.append(
                        world(sample(t, u, key)) - head.pivot - pos
                        if key in controls
                        else (0, 0, 0)
                    )
        for row in range(rows):
            for col in range(cols):
                a = start + row * (cols + 1) + col
                f = (a, a + 1, a + cols + 2, a + cols + 1)
                faces.append(f[::-1] if flip else f)
        materials[name] = material

    materials = {}
    for left in (True, False):
        side = "L" if left else "R"
        lift = "Upper" + side
        brow_lift = "Brow" + side

        def eye(t, u, key, element, left=left, side=side, lift=lift):
            # u always runs from the outer canthus to the tear duct.
            x = 225.3 + 37.9 * u
            cen = 153.7 + 3.1 * u
            arc = max(0.0002, sin(pi * u)) ** 0.71
            slant = 14.0 * (u - 0.5) * arc if key == "Slant" else 0
            center = cen + slant
            aperture = 11.5 + (9.5 if key == lift else 0)
            upper = center - arc * aperture
            lower = center + arc * (10.6 - (5.5 if key == "Lower" else 0))
            if key == "Close" + side:
                upper = center + arc * 3.4
                lower = upper
            lash_thickness = (0.42 + 3.20 * max(0, sin(pi * u)) ** 0.65) * (
                1.16 - 0.33 * u
            )
            top = cen - 23 * arc - 0.35
            bottom = cen + 20 * arc + 0.35
            if element == "white":
                y = cen + arc * (-19.0 + t * 34.5)
            elif element == "upper":
                y = top + t * (upper - top)
            elif element == "lower":
                y = lower + t * (bottom - lower)
            elif element == "lash":
                y = upper - (1 - t) * lash_thickness
            elif element == "lowerLine":
                y = lower + (0.56 * t - 0.25) * arc
            elif element == "crease":
                y = upper - 3.7 * arc - 0.7 * t * arc
            else:
                raise ValueError(element)
            # Corneal bulge and compressible lid pads emerge from the face.
            dome = 3.25 * arc * max(0, 1 - ((y - cen) / (23 * arc + 2)) ** 2)
            forward = cheek(x, y) + dome
            if element == "white":
                forward += 0.32
            elif element in ("upper", "lower"):
                edge = t if element == "upper" else 1 - t
                forward += 0.08 + (2.03 + 0.42 * arc) * sin(edge * pi / 2) ** 0.82
            else:
                # Keep the liner above the raised lid pad at its thickest point.
                # The outer skin lip reaches 2.53 units above the corneal dome.
                forward += 3.35 if element == "lash" else 2.8
            if key == "Close" + side and element != "white":
                forward += 1.18 * arc
            return (x if left else 552 - x, y, forward)

        skin_uv = lambda t, u, p: ((p[0] - 188) / 176, 1 - (p[1] - 38) / 188)
        keys = [lift, "Lower", "Slant", "Close" + side]
        # Lacquered sclera, upper/lower eyelid skin, lashline and socket crease.
        for name, mat, element, rows, shade, morph, coord in [
            (
                "Sclera",
                cloth,
                "white",
                12,
                lambda t, u: "fff7f2" if 0.32 < t else "eadde7",
                [],
                None,
            ),
            ("Eyelids", skin, "upper", 9, "ffffff", keys, skin_uv),
            ("Eyelids", skin, "lower", 8, "ffffff", keys, skin_uv),
            ("Lashes and brows", cloth, "lash", 3, "352338", keys, None),
            ("Lashes and brows", cloth, "lowerLine", 2, "b3858b", keys, None),
            ("Lashes and brows", cloth, "crease", 2, "c89597", keys, None),
        ]:
            surface(
                name,
                mat,
                rows,
                40,
                lambda t, u, k, e=element: eye(t, u, k, e),
                morph,
                shade,
                coord,
                left,
            )

        def disc(t, u, k, left=left):
            a = u * 2 * pi
            gaze_x = 0.0 if k != "GazeX" else (2.6 if left else -2.6)
            gaze_y = 2.6 if k == "GazeY" else 0
            x = 245.4 + gaze_x + 11.35 * t * cos(a)
            y = 154.1 + gaze_y + 14.75 * t * sin(a)
            along = (x - 225.3) / 37.9
            arc = max(0.0002, sin(pi * along)) ** 0.71
            cen = 153.7 + 3.1 * along
            d = (
                cheek(x, y)
                + 3.25 * arc * max(0, 1 - ((y - cen) / (23 * arc + 2)) ** 2)
                + 0.68
                + 0.52 * (1 - t * t)
            )
            return (x if left else 552 - x, y, d)

        def iris_uv(t, u, p, left=left):
            # Keep the main catchlight on the same side in both eyes.
            return (
                0.5 + (0.5 if left else -0.5) * t * cos(u * 2 * pi),
                0.5 - 0.5 * t * sin(u * 2 * pi),
            )

        surface(
            "Irides", iris, 9, 64, disc, ["GazeX", "GazeY"], "ffffff", iris_uv, not left
        )

        # Sharp eyelashes project out of the outer corner. On a blink they
        # travel with the moving edge of the upper lid.
        for anchor, width, height in (
            (0.075, 3.8, 2.9),
            (0.16, 2.8, 3.2),
            (0.25, 2, 2.0),
        ):

            def flick(t, u, k, anchor=anchor, width=width, height=height, left=left):
                a = anchor + 0.065 * (u - 0.5) * (1 - t)
                x, y, d = eye(1, a, k, "lash")
                return (
                    x + (-1 if left else 1) * width * t,
                    y - 1 - height * t,
                    d + 0.22 - 0.8 * t,
                )

            surface(
                "Lashes and brows", cloth, 4, 4, flick, keys, "493044", flip=not left
            )

        def brow(t, u, k, left=left, brow_lift=brow_lift):
            x = 226 + 32 * u
            y = 137.2 - 4.8 * sin(pi * u) - 1.7 * u
            if k == brow_lift:
                y -= 7.0
            elif k == "BrowKnit":
                y -= 6.8 * (u - 0.18)
            elif k == "Arch":
                y -= 5.7 * sin(pi * u)
            thickness = 0.40 + 2.32 * sin(pi * u) ** 0.69
            y += t * thickness
            return x if left else 552 - x, y, cheek(x, y) + 0.58

        surface(
            "Lashes and brows",
            cloth,
            3,
            32,
            brow,
            [brow_lift, "BrowKnit", "Arch"],
            "947386",
            flip=left,
        )

    def mouth(t, u, k, element):
        q = 2 * u - 1
        arc = max(0.001, 1 - q * q)
        width = 7.4 + (3.8 if k == "Width" else 0)
        x = 276 + width * q + (2.25 if k == "Shift" else 0)
        y = 195.0
        if k == "Smile":
            y += 1.25 - 4.3 * q * q
        elif k == "Smirk":
            y += 2.8 * q
        opening = 0.56 + (8.8 if k == "Gap" else 0)
        upper = (
            y
            - arc * 0.42
            - arc * 0.17 * opening
            - 0.38 * exp(-(((abs(q) - 0.24) / 0.18) ** 2))
        )
        lower = y + arc * 0.45 + arc * 0.82 * opening
        if element == "opening":
            h = upper + (lower - upper) * t
        elif element == "lip":
            h = lower + (t * 0.86 - 0.22) * arc
        elif element == "tooth":
            h = upper + (0.06 + 0.21 * t) * (lower - upper)
        elif element == "tongue":
            h = lower - (0.07 + 0.22 * t) * (lower - upper)
        else:
            raise ValueError(element)
        depth = cheek(x, h) + 0.4 + 0.28 * arc
        if element != "opening":
            depth += 0.18
        return x, h, depth

    controls = ["Gap", "Width", "Smile", "Smirk", "Shift"]
    for element, shade in [
        ("opening", "854559"),
        ("tooth", "fff1e6"),
        ("tongue", "ec99a5"),
        ("lip", "d6a19a"),
    ]:
        surface(
            "Lips",
            cloth,
            4,
            36,
            lambda t, u, k, e=element: mouth(t, u, k, e),
            controls,
            shade,
            flip=True,
        )

    for name, (verts, faces, colors, uvs, deltas) in layers.items():
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(verts, [], faces)
        mesh.materials.append(materials[name])
        mesh.update()
        ob = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(ob)
        ob.parent = head.node
        if uvs:
            layer = mesh.uv_layers.new(name="Paint")
            for loop in mesh.loops:
                layer.data[loop.index].uv = uvs[loop.vertex_index]
        else:
            layer = mesh.color_attributes.new(
                name="Pigment", type="BYTE_COLOR", domain="POINT"
            )
            for i, rgba in enumerate(colors):
                layer.data[i].color = rgba
        for poly in mesh.polygons:
            poly.use_smooth = True
        if name == "Eyelids":
            # Carry the cheek's smooth normal field across the outer lid margins.
            # This prevents the conforming skin patch from shading like an eye bag.
            normals = []
            for u, v in uvs:
                x, y = 188 + 176 * u, 38 + 188 * (1 - v)
                dx = world((x + 0.2, y, cheek(x + 0.2, y))) - world(
                    (x - 0.2, y, cheek(x - 0.2, y))
                )
                dy = world((x, y + 0.2, cheek(x, y + 0.2))) - world(
                    (x, y - 0.2, cheek(x, y - 0.2))
                )
                normals.append(dy.cross(dx).normalized())
            mesh.normals_split_custom_set_from_vertices(normals)
        if deltas:
            ob.shape_key_add(name="Basis")
        for key, offsets in deltas.items():
            if not any(any(abs(d) > 0.000001 for d in xyz) for xyz in offsets):
                continue
            block = ob.shape_key_add(name=key, from_mix=False)
            block.value = 0
            block.slider_min = -2
            block.slider_max = 2
            for v, base, delta in zip(block.data, verts, offsets):
                v.co = (base[0] + delta[0], base[1] + delta[1], base[2] + delta[2])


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
