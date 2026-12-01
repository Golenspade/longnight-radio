"""Rebuild the campaign cats with Blender 5.3.

    blender -b -P art/build-cosmic-cats.py -- OUTPUT_DIRECTORY [--blend-dir SOURCE_DIRECTORY]

Three.js coordinates are +Z forward and +Y up. Coordinates below use (x, height,
forward). The jelly profiles and face paint are sampled in the same coordinates
so all markings follow the mantle, including its scalloped leading edge.
"""

import math
import runpy
import struct
import sys
import tempfile
import zlib
from math import cos, pi, sin
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

expressions = runpy.run_path(str(Path(__file__).with_name("cat-expressions.py")))
TAU = 2 * pi
OUT = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
TMP = tempfile.TemporaryDirectory()
MATS = {}
PARTS = {}
PIVOTS = {}
CURRENT = None
FACE_PATCHES = []


def xyz(p):
    x, h, d = p
    return x, -d, h


def mesh(name, points, faces, material, smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata([xyz(p) for p in points], [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    for f in data.polygons:
        f.use_smooth = smooth
    PARTS[CURRENT].append(obj)
    return obj


def srgb(v):
    v /= 255
    return v / 12.92 if v < 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def mat(name, color, rough=0.45, metal=0, alpha=1):
    if name in MATS:
        return MATS[name]
    rgb = tuple(srgb(int(color[i : i + 2], 16)) for i in (0, 2, 4))
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, alpha)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*rgb, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Alpha"].default_value = alpha
    if alpha < 1 and hasattr(m, "blend_method"):
        m.blend_method = "BLEND"
    MATS[name] = m
    return m


def grad(a, b, v):
    t = np.clip(v, 0, 1)[..., None]
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def mask(distance, edge=0.003):
    return np.clip(0.5 - distance / edge, 0, 1)


# Width, front and rear reach, belly height, vertical radius and paired ear peaks.
# The mechanic is compact and full-cheeked; the older cat carries more weight
# behind the jaw. These are design coordinates of the mantle, excluding equipment.
BELLS = {
    "rookie": (0.492, 0.472, 0.525, 0.493, 0.427, 0.132, 0.079),
    "mentor": (0.501, 0.483, 0.539, 0.489, 0.430, 0.118, 0.073),
    "tech": (0.502, 0.468, 0.505, 0.482, 0.405, 0.136, 0.100),
}


def surface(theta, lat, role):
    rx, fore, hind, center, rise, left, right = BELLS[role]
    sn, cs = np.sin(lat), np.cos(lat)
    face = np.cos(theta)
    # Roll the lower bell toward its axis before the scallops take over. Keeping
    # the crown broad while reducing the old outward rim gives a round profile.
    rim = 0.135 * np.exp(-(((sn + 0.80) / 0.24) ** 2)) * np.minimum(1, cs / 0.26)
    shoulder = 0.040 * np.exp(-(((sn - 0.46) / 0.40) ** 2))
    radial = cs * (1 - 0.043 * sn + shoulder) + rim
    # A single skin folds into the hanging skirt. Broad rounded lobes flank
    # narrow valleys around an inset sole; there is no horizontal joint.
    count = 9 if role == "rookie" else (8 if role == "mentor" else 10)
    scallop = 0.5 + 0.5 * np.cos(count * theta + 0.31 + 0.24 * np.sin(2 * theta))
    curl = np.exp(-(((sn + 0.88) / 0.145) ** 2)) * np.minimum(1, cs / 0.19)
    radial += curl * (0.035 + 0.190 * scallop**0.70)
    x = rx * np.sin(theta) * radial
    # The occiput swells above the equator and turns underneath at the nape.
    rear = (1 - face) * 0.5
    nape = 1 + 0.065 * rear * np.exp(-(((sn - 0.36) / 0.46) ** 2))
    depth = (fore + (hind - fore) * rear) * face * radial * nape
    h = center + rise * sn
    # Viewed from the side, the cranial roof rounds into the occiput before
    # meeting the small ear crests. Bring up the upper shoulder behind them.
    upper = np.maximum(sn, 0)
    h += 0.050 * upper**1.25 * (1 - sn * sn) + (
        0.057 if role == "tech" else 0.074
    ) * upper**1.25 * np.exp(-(((depth + 0.23) / 0.20) ** 2))
    # Shallow malar pads and a soft muzzle sit on the lower quarter of the dome.
    cheeks = np.exp(-(((np.abs(x) - 0.247) / 0.121) ** 2) - ((h - 0.36) / 0.123) ** 2)
    muzzle = np.exp(-((x / 0.123) ** 2) - ((h - 0.325) / 0.095) ** 2)
    depth += np.maximum(0, face) ** 2 * (0.026 * cheeks + 0.026 * muzzle)
    # The asymmetrical ear ridges run into the crown instead of just rising
    # at the frontal silhouette. They taper down the back of the head.
    ear = np.maximum(sn, 0) ** 1.42 * np.exp(-(((depth + 0.014) / 0.295) ** 2))
    h += ear * (
        left * np.exp(-(((x + 0.227) / 0.113) ** 2))
        + right * np.exp(-(((x - 0.230) / 0.108) ** 2))
    )
    # The front hangs lower than the quarter and side in front view. Varying
    # phase and tilt around the back preserves that arc in oblique views.
    drape = np.exp(-(((sn + 0.84) / 0.28) ** 2)) * np.minimum(1, cs / 0.22)
    h += drape * (
        0.035 * np.sin(theta) ** 2 - 0.019 * face + 0.012 * np.sin(2 * theta + 0.3)
    )
    h -= curl * (0.024 + 0.101 * scallop**0.80)
    h += 0.058 * np.exp(-(((sn + 1) / 0.065) ** 2))
    return x, h, depth


def paint(role, file):
    w, h = 1536, 768
    u, v = np.meshgrid((np.arange(w) + 0.5) / w, 1 - (np.arange(h) + 0.5) / h)
    theta, lat = (u - 0.5) * TAU, (v - 0.5) * pi
    x, height, _ = surface(theta, lat, role)
    # Keep the checker hem and forehead glints tied to anatomical height.
    center, rise = BELLS[role][3:5]
    z = 0.450 + (height - center) * (0.358 / rise)
    hem_lat = 0.450 + 0.358 * np.sin(lat)
    blue = role == "tech"
    low = [193, 216, 255] if blue else [208, 246, 200]
    mid = (
        [115, 153, 221]
        if blue
        else ([144, 196, 118] if role == "mentor" else [144, 208, 132])
    )
    hi = [200, 217, 254] if blue else [206, 247, 174]
    edge = [227, 245, 255] if blue else [242, 255, 223]
    img = grad(low, mid, (z - 0.17) / 0.46)
    img = grad(img, hi, (z - 0.64) / 0.24)

    def overlay(color, amount):
        nonlocal img
        img = grad(img, color, amount)

    # Broad internal layers and a continuous, optically dense lip. These wrap
    # around the back as well as the face, with no painted camera silhouette.
    wave = 0.704 + 0.032 * np.sin(theta * 2 + 0.4) + 0.010 * np.sin(theta * 4)
    overlay(hi, mask(wave - z, 0.019) * 0.65)
    band = hem_lat - 0.232 - 0.009 * np.cos(2 * theta + 0.4)
    blue_ink = [107, 147, 207] if blue else [118, 176, 108]
    overlay(blue_ink, np.exp(-((band / 0.0065) ** 2)) * 0.66)
    overlay(edge, np.exp(-(((band + 0.011) / 0.008) ** 2)) * 0.86)
    # The checker and pearl seam run down the same mesh as the jelly. As a
    # ray turns to a lower or rear lobe it sees a continuous diamond pattern.
    tile_u = theta * 15 / pi + (hem_lat - 0.17) * 21
    tile_v = theta * 15 / pi - (hem_lat - 0.17) * 21
    checker = 0.5 + 0.5 * np.tanh(3.0 * np.sin(pi * tile_u) * np.sin(pi * tile_v))
    skirt = np.clip((-band - 0.014) / 0.018, 0, 1) * np.clip(
        (hem_lat - 0.101) / 0.027, 0, 1
    )
    overlay(edge, skirt * 0.37)
    overlay([242, 249, 255] if blue else [243, 255, 226], skirt * checker * 0.68)
    overlay(blue_ink, skirt * (1 - checker) * 0.58)
    sideLight = np.maximum(0, np.sin(theta - 0.4)) ** 7
    overlay(edge, sideLight * np.exp(-(((z - 0.48) / 0.32) ** 2)) * 0.22)
    glint = ((x + 0.095) / 0.147) ** 2 + ((z - 0.750 - 0.15 * x) / 0.034) ** 2
    front = np.cos(theta) > 0.02
    overlay(edge, mask(glint - 1, 0.11) * front * 0.76)
    overlay(
        edge,
        np.exp(-(((x + 0.239) / 0.035) ** 2) - ((z - 0.719) / 0.022) ** 2)
        * front
        * 0.78,
    )
    rng = np.random.default_rng(114)
    for i in range(58):
        t = -pi + TAU * (i + rng.uniform(-0.30, 0.30)) / 58
        dz = z - (0.150 + rng.uniform(-0.019, 0.025))
        dt = (theta - t + pi) % TAU - pi
        rad = rng.uniform(0.005, 0.011)
        r = (dt * 0.41 / rad) ** 2 + (dz / rad) ** 2
        overlay(edge, mask(r - 1, 0.40) * 0.73)

    if blue:
        for cx, cz, radius in [(-0.121, 0.642, 0.045), (0.069, 0.611, 0.092)]:
            # Distance to the ten straight sides of a five-pointed star.
            a = np.arctan2(z - cz, x - cx) - pi / 2
            sec = a % (TAU / 5)
            sec = np.minimum(sec, TAU / 5 - sec)
            r0, r1 = radius, radius * 0.46
            k = (
                r0
                * r1
                * sin(pi / 5)
                / (r1 * np.sin(pi / 5 - sec) + r0 * np.sin(sec) + 1e-10)
            )
            s = np.hypot(x - cx, z - cz) - k
            overlay([113, 151, 212], mask(s) * front * 0.76)
            overlay(edge, mask(abs(s) - 0.0038, 0.003) * front)
    # Write an ordinary embedded sRGB PNG. Blender's Python includes NumPy.
    img = np.rint(np.clip(img, 0, 255)).astype("uint8")

    def chunk(key, data):
        return (
            struct.pack(">I", len(data))
            + key
            + data
            + struct.pack(">I", zlib.crc32(key + data) & 0xFFFFFFFF)
        )

    rows = b"".join(b"\0" + row.tobytes() for row in img)
    file.write_bytes(
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">2I5B", w, h, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(rows, 9))
        + chunk(b"IEND", b"")
    )


def mantle(role, shift=0):
    file = Path(TMP.name) / (role + ".png")
    paint(role, file)
    m = mat("Mantle • " + role, "ffffff", 0.29)
    p = m.node_tree.nodes.get("Principled BSDF")
    im = m.node_tree.nodes.new("ShaderNodeTexImage")
    im.image = bpy.data.images.load(str(file))
    im.image.pack()
    m.node_tree.links.new(im.outputs["Color"], p.inputs["Base Color"])
    sides, rings = 192, 116
    points, faces = [], []
    for j in range(rings + 1):
        for i in range(sides + 1):
            x, h, d = surface((i / sides - 0.5) * TAU, (j / rings - 0.5) * pi, role)
            points.append((x, h + shift, d))
            if j and i:
                k = j * (sides + 1) + i
                faces.append((k - sides - 2, k - sides - 1, k, k - 1))
    o = mesh("Bell • continuous ears and scalloped skirt", points, faces, m)
    uv = o.data.uv_layers.new(name="Mantle")
    for loop in o.data.loops:
        j, i = divmod(loop.vertex_index, sides + 1)
        uv.data[loop.index].uv = (i / sides, j / rings)


def project_features(x, z, relief, role, off):
    """Project each point onto the front of the same analytic mantle surface."""
    lo, hi = np.full_like(x, -1.38), np.full_like(x, 1.55)
    for _ in range(16):
        lat = (lo + hi) * 0.5
        radius = surface(pi / 2, lat, role)[0]
        angle = np.arcsin(np.clip(x / radius, -0.999, 0.999))
        _, height, depth = surface(angle, lat, role)
        lo, hi = np.where(height < z, lat, lo), np.where(height < z, hi, lat)
    return np.column_stack((x, z + off, depth + relief))


def expression_patch(name, role, colors, rings, steps, coordinates, feature):
    angle = np.arange(steps) * TAU / steps
    r = np.repeat(np.array([0, *rings]), steps)
    a = np.tile(angle, len(rings) + 1)
    # A shared central vertex and radial rows give an even smooth curved surface.
    r, a = r[steps - 1 :], a[steps - 1 :]
    faces = [(0, 1 + i, 1 + (i + 1) % steps) for i in range(steps)]
    for row in range(len(rings) - 1):
        for i in range(steps):
            base = 1 + row * steps
            current, following = base + i, base + (i + 1) % steps
            faces.append((current, current + steps, following + steps, following))
    material = mat(name + " pigment", "ffffff", 0.49 if feature == "mouth" else 0.40)
    pigment = material.node_tree.nodes.new("ShaderNodeVertexColor")
    pigment.layer_name = "Tint"
    shader = material.node_tree.nodes.get("Principled BSDF")
    material.node_tree.links.new(pigment.outputs["Color"], shader.inputs["Base Color"])
    poses = list(expressions["EXPRESSIONS"][role])
    base = coordinates(r, a, None)
    obj = mesh(name, base, faces, material)
    obj["catFacePart"] = feature
    # Keep morph buffers local to the face, independent of the hi-res shell.
    PARTS[CURRENT].remove(obj)
    FACE_PATCHES.append(obj)
    attr = obj.data.color_attributes.new(name="Tint", type="BYTE_COLOR", domain="POINT")
    for entry, color in zip(attr.data, colors(r, a), strict=True):
        entry.color_srgb = (*np.clip(color / 255.0, 0.0, 1.0), 1)
    obj.shape_key_add(name="Basis")
    for pose in [*poses, "Speak" if feature == "mouth" else "Blink"]:
        key = obj.shape_key_add(name=pose, from_mix=False)
        key.value = 0
        vertices = coordinates(r, a, pose)
        key.data.foreach_set(
            "co", (vertices[:, [0, 2, 1]] * [1, -1, 1]).astype("float32").ravel()
        )
    return obj


def sculpt_face(role, off):
    blue = role == "tech"
    atlas = expressions["EXPRESSIONS"][role]

    def eye_colors(r, a):
        vertical = (1 - r * np.sin(a)) * 0.5
        shade = grad(
            [97, 132, 191] if blue else [104, 170, 103],
            [170, 197, 231] if blue else [171, 214, 154],
            vertical,
        )
        boundary = np.clip((r - 0.932) / 0.046, 0, 1)
        return grad(shade, [221, 238, 253] if blue else [232, 251, 216], boundary)

    for side in (-1, 1):

        def eye(r, a, pose, side=side):
            style = (
                "rest"
                if pose is None
                else "wink"
                if pose == "Blink"
                else atlas[pose][(side + 1) // 2]
            )
            width, opening, tilt, arch, flat, lift = expressions["EYES"][style]
            u, v = r * np.cos(a), r * np.sin(a)
            x_axis = u * (0.147 if blue else 0.150) * width
            z_axis = v * 0.089 * opening * (1 - flat * np.maximum(0.0, v))
            z_axis += arch * (1 - u * u)
            angle = tilt * side
            x = (
                (0.247 if blue else 0.252) * side
                + x_axis * cos(angle)
                - z_axis * sin(angle)
            )
            z = (
                BELLS[role][3]
                - 0.049
                + lift
                + x_axis * sin(angle)
                + z_axis * cos(angle)
            )
            relief = 0.0038 + 0.0015 * (1 - r * r)
            return project_features(x, z, relief, role, off)

        expression_patch(
            "Aperture_" + ("L" if side > 0 else "R"),
            role,
            eye_colors,
            [0.14, 0.32, 0.52, 0.72, 0.88, 0.93, 0.96, 0.982, 1],
            48,
            eye,
            "eye",
        )

    def mouth(r, a, pose):
        style = (
            "quiet" if pose is None else "call" if pose == "Speak" else atlas[pose][2]
        )
        width, opening, lift, cleft, twist = expressions["MOUTHS"][style]
        u, v = r * np.cos(a), r * np.sin(a)
        x = width * u
        line = lift * u * u + cleft * (np.cos(pi * u * 2) + 1) * 0.5 + twist * u
        z = BELLS[role][3] - 0.137 + line + opening * v
        return project_features(x, z, 0.004 + 0.001 * (1 - r * r), role, off)

    def lip_colors(r, a):
        v = r * np.sin(a)
        inside = grad(
            [59, 69, 91] if blue else [53, 79, 64],
            [124, 119, 131] if blue else [115, 136, 104],
            -0.6 - v,
        )
        return grad(
            inside,
            [92, 103, 119] if blue else [81, 107, 75],
            np.clip((r - 0.83) * 4, 0, 1) * 0.55,
        )

    expression_patch(
        "Cat_Lips", role, lip_colors, [0.24, 0.5, 0.73, 0.86, 1], 40, mouth, "mouth"
    )


def pivot(name, p):
    global CURRENT
    CURRENT = name
    PARTS[name] = []
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    o.location = xyz(p)
    PIVOTS[name] = o


def ball(name, center, size, m, rotation=0, sides=36, rings=20):
    pts, faces = [], []
    for j in range(rings + 1):
        lat = (j / rings - 0.5) * pi
        for i in range(sides):
            th = i / sides * TAU
            x, h, d = (
                sin(th) * cos(lat) * size[0],
                sin(lat) * size[1],
                cos(th) * cos(lat) * size[2],
            )
            pts.append(
                (
                    center[0] + cos(rotation) * x - sin(rotation) * h,
                    center[1] + sin(rotation) * x + cos(rotation) * h,
                    center[2] + d,
                )
            )
            if j:
                a = (j - 1) * sides + i
                b = (j - 1) * sides + (i + 1) % sides
                faces.append((a, b, b + sides, a + sides))
    return mesh(name, pts, faces, m)


def loft(name, rows, m, sides=40, folds=0):
    """Ellipse cross sections (height, center x, center depth, radius x, radius d)."""
    pts, faces = [], []
    for j, (z, x, d, rx, rd) in enumerate(rows):
        for i in range(sides):
            t = i * TAU / sides
            f = 1 + folds * (
                0.48 * sin(5 * t + 0.7 * j)
                + 0.30 * cos(7 * t - 0.32 * j)
                + 0.22 * sin(3 * t + 0.82 * j)
            )
            pts.append((x + rx * f * sin(t), z, d + rd * f * cos(t)))
            if j:
                a = (j - 1) * sides + i
                b = (j - 1) * sides + (i + 1) % sides
                faces.append((a, b, b + sides, a + sides))
    faces.extend(
        [
            tuple(reversed(range(sides))),
            tuple(range((len(rows) - 1) * sides, len(rows) * sides)),
        ]
    )
    return mesh(name, pts, faces, m)


def tube(name, path, radius, m, sides=9, closed=False):
    # Rotation-minimizing cross sections remain continuous along curved leads.
    points = [Vector(p) for p in path]
    if closed:
        points = points + [points[0]]
    verts, faces = [], []
    prev = None
    for j, p in enumerate(points):
        t = (points[min(j + 1, len(points) - 1)] - points[max(0, j - 1)]).normalized()
        n = t.cross(Vector((0, 0, 1))) if prev is None else prev - t * prev.dot(t)
        if n.length < 0.001:
            n = t.cross(Vector((0, 1, 0)))
        n.normalize()
        b = t.cross(n).normalized()
        prev = n
        for i in range(sides):
            a = i * TAU / sides
            verts.append(p + radius * (cos(a) * n + sin(a) * b))
            if j:
                a = (j - 1) * sides + i
                bidx = (j - 1) * sides + (i + 1) % sides
                faces.append((a, bidx, bidx + sides, a + sides))
    faces.extend(
        [
            tuple(reversed(range(sides))),
            tuple(range((len(points) - 1) * sides, len(points) * sides)),
        ]
    )
    return mesh(name, verts, faces, m)


def panel(name, points, m, thickness=0.009, bevel=0.003):
    n = len(points)
    if (
        sum(
            points[i][0] * points[(i + 1) % n][1]
            - points[(i + 1) % n][0] * points[i][1]
            for i in range(n)
        )
        < 0
    ):
        points = list(reversed(points))
    verts = points + [(x, h, d - thickness) for x, h, d in points]
    faces = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    faces += [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    obj = mesh(name, verts, faces, m, False)
    if bevel:
        mod = obj.modifiers.new("Rolled edge", "BEVEL")
        mod.width = bevel
        mod.segments = 3
    return obj


def arc(name, cx, cz, cd, rx, rz, depth_tilt, radius, m):
    path = []
    for i in range(60):
        a = i * TAU / 60
        path.append((cx + rx * cos(a), cz + rz * sin(a), cd + depth_tilt * sin(a)))
    return tube(name, path, radius, m, 10, True)


def tint(name, hexcode):
    return mat(name, hexcode, 0.29)


def crown_height(x, forward):
    low, high = 0.26, pi / 2
    for _ in range(24):
        lat = (low + high) / 2
        radius = surface(pi / 2, lat, "rookie")[0]
        a = np.arcsin(np.clip(x / radius, -0.99999, 0.99999))
        _, height, depth = surface(a, lat, "rookie")
        if depth > forward:
            low = lat
        else:
            high = lat
    return height


def antenna():
    wire = mat("Sprung wire", "789040", 0.31, 0.35)
    cobalt = mat("Cobalt socket", "424f91", 0.27, 0.35)
    gold = mat("Star enamel", "ffd960", 0.30, 0.15)
    leaf = tint("Leaf ceramic", "8bce62")
    edge = tint("Leaf vein", "d2f39d")
    before = set(PARTS[CURRENT])
    for side in [-1, 1]:
        ball(
            "Antenna shoe",
            (side * 0.171, 0.844 if side < 0 else 0.814, 0.083),
            (0.045, 0.028, 0.040),
            cobalt,
            sides=20,
            rings=12,
        )
        path = [
            (
                side * (0.169 + 0.128 * t + 0.014 * sin(t * pi)),
                0.816
                + 0.168 * t
                + 0.023 * sin(t * pi)
                + (0.034 * (1 - t) if side < 0 else 0),
                0.084 - 0.023 * t,
            )
            for t in np.linspace(0, 1, 14)
        ]
        tube("Braided antenna", path, 0.009, wire)
    cx, cz = -0.309, 0.992
    pts = []
    for i in range(10):
        a = pi / 2 + i * TAU / 10
        r = 0.071 if i % 2 == 0 else 0.034
        pts.append((cx + r * cos(a), cz + r * sin(a), 0.080))
    panel("Enamel star", pts, gold, 0.027, 0.006)
    ball(
        "Star gleam",
        (cx - 0.011, cz + 0.015, 0.082),
        (0.013, 0.007, 0.002),
        tint("Polished highlight", "fffbd6"),
        -0.50,
    )
    pts = []
    faces = []
    start = Vector((0.294, 0.967, 0.064))
    end = Vector((0.424, 1.063, 0.061))
    for j in range(15):
        t = j / 14
        v = start.lerp(end, t)
        w = 0.035 * sin(pi * t) ** 0.85
        for i in range(9):
            s = i / 4 - 1
            pts.append(
                (
                    v.x - 0.60 * s * w,
                    v.y + 0.80 * s * w,
                    v.z + 0.010 * (1 - s * s) * sin(t * pi),
                )
            )
            if i and j:
                k = j * 9 + i
                faces.append((k - 10, k - 9, k, k - 1))
    for side in (-1, 1):
        for base in (0.19, 0.37, 0.56, 0.72):
            branch = []
            for t in np.linspace(0, 1, 8):
                along = base + 0.12 * t
                point = start.lerp(end, along)
                width = side * 0.026 * sin(pi * along) * t
                branch.append(
                    (
                        point.x - 0.60 * width,
                        point.y + 0.80 * width,
                        point.z + 0.010 * sin(pi * along) + 0.002,
                    )
                )
            tube("Etched leaf vein", branch, 0.0016, edge, 6)
    o = mesh("Glazed leaf", pts, faces, leaf)
    m = o.modifiers.new("Leaf thickness", "SOLIDIFY")
    m.thickness = 0.006
    tube(
        "Leaf midrib",
        [
            (start.x + (end.x - start.x) * t, start.y + (end.y - start.y) * t, 0.074)
            for t in np.linspace(0.05, 0.91, 8)
        ],
        0.0028,
        edge,
        7,
    )

    offset = {
        s: crown_height(0.171 * s, 0.083) + 0.006 - h
        for s, h in [(-1, 0.844), (1, 0.814)]
    }
    for obj in set(PARTS[CURRENT]) - before:
        side = 1 if sum(v.co.x for v in obj.data.vertices) > 0 else -1
        obj.location.z += offset[side]


def goggles():
    bronze = mat("Brushed brass", "c69a5b", 0.29, 0.60)
    bronzeLit = mat("Bright brass", "eed498", 0.23, 0.64)
    leather = mat("Saddle leather", "735041", 0.56)
    lens = mat("Cobalt optical glass", "788daa", 0.16, 0.44)
    shade = mat("Blue glass shade", "546888", 0.22, 0.40)
    stitch = tint("Waxed thread", "e1ba85")

    # Crown rig follows the egg, including the closed riveted back strap.
    def strap(t, height_offset=0):
        z = 0.710 + 0.096 * cos(t) + height_offset
        low, high = 0.0, pi / 2
        for _ in range(20):
            mid = (low + high) / 2
            if surface(t, mid, "tech")[1] < z:
                low = mid
            else:
                high = mid
        x, _, d = surface(t, (low + high) / 2, "tech")
        return x, z, d

    n = 72
    pts = []
    faces = []
    for j in range(4):
        for i in range(n):
            a = i * TAU / n
            x, zz, d = strap(a, [-0.023, -0.020, 0.022, 0.026][j])
            bulge = 1.013 + 0.008 * (j in (1, 2))
            pts.append((bulge * x, zz, bulge * d))
            if j and not cos((i + 0.5) * TAU / n) > 0.855:
                k = (j - 1) * n + i
                b = (j - 1) * n + (i + 1) % n
                faces.append((k, b, b + n, k + n))
    mesh("Goggle strap", pts, faces, leather)
    for i in range(32):
        a = i * TAU / 32
        if cos(a) > 0.53:
            continue
        path = []
        for t in (0, 0.055):
            x, z, d = strap(a + t, 0.013)
            path.append((x * 1.026, z, d * 1.026))
        tube("Saddle stitch", path, 0.0023, stitch, 5)
    before_optics = set(PARTS[CURRENT])
    for side in [-1, 1]:
        cx = side * 0.126
        z = 0.741
        d = 0.269
        # Facing up and forward: the top edge recedes into the curved dome.
        arc("Cast optical bezel", cx, z, d, 0.098, 0.057, -0.058, 0.017, bronze)
        arc(
            "Fine retaining ring",
            cx,
            z,
            d + 0.010,
            0.085,
            0.049,
            -0.049,
            0.006,
            bronzeLit,
        )
        # Milled notches track the true tilt of the retaining ring.
        for k in range(18):
            a = TAU * k / 18
            tube(
                "Bezel knurl",
                [
                    (
                        cx + 0.091 * cos(a),
                        z + 0.054 * sin(a),
                        d + 0.010 - 0.053 * sin(a),
                    ),
                    (
                        cx + 0.100 * cos(a + 0.014),
                        z + 0.059 * sin(a + 0.014),
                        d + 0.010 - 0.059 * sin(a + 0.014),
                    ),
                ],
                0.0028,
                bronzeLit,
                6,
            )
        path = []
        faces = []
        for j in range(10):
            r = j / 9
            for i in range(32):
                a = i * TAU / 32
                path.append(
                    (
                        cx + 0.087 * r * cos(a),
                        z + 0.053 * r * sin(a),
                        d + 0.020 * (1 - r * r) - 0.053 * r * sin(a),
                    )
                )
                if j:
                    k = (j - 1) * 32 + i
                    b = (j - 1) * 32 + (i + 1) % 32
                    faces.append((k, k + 32, b + 32, b))
        mesh("Convex smoked objective", path, faces, lens)
        tube(
            "Coating reflection",
            [
                (cx - 0.052, z + 0.014, d + 0.004),
                (cx - 0.025, z + 0.031, d - 0.019),
                (cx + 0.005, z + 0.037, d - 0.020),
            ],
            0.004,
            shade,
        )
        ball(
            "Temple fastener",
            (side * 0.393, 0.651, 0.183),
            (0.025, 0.025, 0.023),
            bronzeLit,
        )
    tube(
        "Adjustable nose bridge",
        [
            (-0.041, 0.755, 0.245),
            (-0.024, 0.772, 0.250),
            (0.024, 0.772, 0.250),
            (0.041, 0.755, 0.245),
        ],
        0.011,
        bronze,
    )
    # Small mechanic's spanner hanging from the temple.
    points = [
        (0.365, 0.650, 0.210),
        (0.369, 0.628, 0.213),
        (0.387, 0.613, 0.214),
        (0.400, 0.582, 0.212),
        (0.421, 0.574, 0.209),
        (0.435, 0.585, 0.208),
        (0.414, 0.600, 0.210),
        (0.420, 0.610, 0.210),
        (0.439, 0.610, 0.208),
        (0.431, 0.626, 0.208),
        (0.415, 0.629, 0.211),
        (0.397, 0.652, 0.210),
        (0.393, 0.672, 0.209),
        (0.378, 0.678, 0.210),
    ]
    panel("Temple wrench", points, bronze, 0.010, 0.002)

    for obj in set(PARTS[CURRENT]) - before_optics:
        co = np.array([v.co[:] for v in obj.data.vertices])
        x, z, d = co[:, 0], co[:, 2], -co[:, 1]
        z_new = z + 0.074
        on_head = project_features(x, z_new, 0, "tech", 0)[:, 2]
        # The raised frames, their knurling, lenses and bridge share the same
        # tangent chart. Fittings on the temple wrap around the lateral surface.
        if obj.name.startswith(("Temple fastener", "Temple wrench")):
            depth = on_head + 0.016 + (d - 0.21) * 0.62
        else:
            depth = on_head + 0.015 + d - (0.269 - (z - 0.741))
        for v, new_z, new_d in zip(obj.data.vertices, z_new, depth):
            v.co.y = -new_d
            v.co.z = new_z


def arms(role):
    blue = role == "tech"
    for side, suffix in [(1, "L"), (-1, "R")]:
        pivot("Arm_" + suffix, (side * 0.398, 0.304, 0.153))
        matArm = tint("Opaline fringe", "c3dbff" if blue else "c9edb1")
        ball(
            "Floating fin",
            (side * 0.413, 0.282, 0.201),
            (0.079, 0.104, 0.083),
            matArm,
            -side * 0.45,
        )
        ball(
            "Fin gleam",
            (side * 0.428, 0.309, 0.275),
            (0.022, 0.018, 0.006),
            tint("Trapped light", "eff9ff" if blue else "f2ffe1"),
            -side * 0.45,
            sides=14,
            rings=8,
        )


def suit():
    wool = mat("Ink worsted", "25314b", 0.87)
    pant = mat("Trouser twill", "293449", 0.83)
    satin = mat("Grosgrain", "35405a", 0.59)
    shoe = mat("Polished Oxford", "252938", 0.32)
    glove = mat("Glove leather", "323646", 0.49)
    shadow = mat("Brogue sole", "1c1e28", 0.58)
    collar = mat("Oxford cotton", "e5e9ea", 0.81)
    vest = mat("Waistcoat", "3a4151", 0.76)
    thread = mat("Slate piping", "546078", 0.75)
    tie = mat("Silk tie", "353443", 0.42)
    brass = mat("Antique metal", "c8ac78", 0.31, 0.59)
    steel = mat("Brushed gasket", "9bafb2", 0.30, 0.66)
    olive = mat("Folded linen", "bace8b", 0.80)
    for s in [-1, 1]:
        c = s * 0.15
        loft(
            "Oxford sole",
            [
                (0.002, c, 0.048, 0.113, 0.19),
                (0.018, c, 0.053, 0.115, 0.198),
                (0.032, c, 0.059, 0.110, 0.194),
            ],
            shadow,
        )
        loft(
            "Laced Oxford",
            [
                (0.030, c, 0.057, 0.112, 0.19),
                (0.055, c, 0.064, 0.112, 0.194),
                (0.078, c, 0.052, 0.105, 0.181),
                (0.109, c, 0.007, 0.096, 0.140),
                (0.153, c, -0.006, 0.082, 0.102),
            ],
            shoe,
        )
        for j in range(4):
            tube(
                "Oxford lace",
                [
                    (c - 0.050, 0.104 + j * 0.010, 0.130 - j * 0.022),
                    (c, 0.115 + j * 0.011, 0.138 - j * 0.023),
                    (c + 0.050, 0.105 + j * 0.010, 0.124 - j * 0.022),
                ],
                0.0035,
                thread,
                7,
            )
        loft(
            "Turned trouser",
            [
                (0.126, c, -0.004, 0.099, 0.096),
                (0.139, c, 0.000, 0.107, 0.098),
                (0.164, c, 0.009, 0.112, 0.100),
                (0.187, c, 0.006, 0.108, 0.094),
                (0.207, c, 0.008, 0.100, 0.096),
                (0.293, c, 0.005, 0.100, 0.102),
                (0.482, c + 0.003 * s, 0.003, 0.109, 0.099),
                (0.540, c + 0.009 * s, -0.012, 0.115, 0.108),
                (0.568, c - 0.006 * s, -0.019, 0.110, 0.105),
                (0.604, c - 0.004 * s, -0.010, 0.122, 0.121),
                (0.757, c, -0.013, 0.132, 0.136),
                (0.965, c, -0.010, 0.153, 0.154),
                (1.054, c, -0.015, 0.147, 0.159),
            ],
            pant,
            36,
            0.048,
        )
        tube(
            "Pressed crease",
            [
                (c, 0.172, 0.105),
                (c, 0.292, 0.105),
                (c, 0.492, 0.106),
                (c, 0.555, 0.101),
                (c, 0.601, 0.108),
                (c, 0.767, 0.121),
            ],
            0.0029,
            thread,
            6,
        )
    loft(
        "Tailored jacket",
        [
            (0.856, 0, -0.017, 0.316, 0.171),
            (0.876, 0, -0.011, 0.321, 0.174),
            (0.981, 0, -0.006, 0.315, 0.163),
            (1.119, 0, -0.002, 0.290, 0.148),
            (1.248, 0, 0, 0.279, 0.143),
            (1.413, 0, -0.004, 0.302, 0.161),
            (1.570, 0, -0.003, 0.348, 0.177),
            (1.669, 0, -0.015, 0.345, 0.160),
            (1.716, 0, -0.012, 0.304, 0.148),
            (1.747, 0, -0.012, 0.177, 0.134),
            (1.761, 0, -0.012, 0.11, 0.121),
        ],
        wool,
        52,
        0.020,
    )
    # Front waistcoat, tailored break line, shirt with two separately folded leaves.
    panel(
        "Waistcoat",
        [
            (-0.166, 1.703, 0.124),
            (0.166, 1.703, 0.124),
            (0.129, 1.398, 0.167),
            (0.09, 1.16, 0.161),
            (0.052, 0.99, 0.161),
            (0, 1.025, 0.166),
            (-0.064, 0.988, 0.161),
            (-0.125, 1.126, 0.153),
        ],
        vest,
    )
    panel(
        "Shirt front",
        [
            (-0.139, 1.75, 0.121),
            (0.138, 1.75, 0.121),
            (0.10, 1.57, 0.167),
            (0, 1.370, 0.179),
            (-0.092, 1.57, 0.166),
        ],
        collar,
    )
    panel(
        "Tie blade",
        [
            (-0.035, 1.670, 0.187),
            (0.026, 1.670, 0.187),
            (0.020, 1.605, 0.191),
            (0.044, 1.418, 0.185),
            (0.001, 1.364, 0.194),
            (-0.038, 1.419, 0.189),
            (-0.021, 1.608, 0.193),
        ],
        tie,
    )
    panel(
        "Tie knot",
        [
            (-0.045, 1.700, 0.183),
            (0.043, 1.700, 0.183),
            (0.025, 1.646, 0.198),
            (-0.025, 1.646, 0.198),
        ],
        tie,
    )
    panel(
        "Tie clip",
        [
            (-0.026, 1.478, 0.197),
            (0.034, 1.482, 0.197),
            (0.034, 1.492, 0.198),
            (-0.026, 1.489, 0.198),
        ],
        brass,
        0.007,
        0.002,
    )
    for s in [-1, 1]:

        def panel_s(name, coords, m, thick=0.009, side=s):
            return panel(name, [(side * x, h, d) for x, h, d in coords], m, thick)

        panel_s(
            "Notched peak lapel",
            [
                (0.132, 1.747, 0.112),
                (0.285, 1.685, 0.101),
                (0.256, 1.601, 0.132),
                (0.207, 1.595, 0.149),
                (0.247, 1.559, 0.146),
                (0.054, 1.239, 0.167),
                (0.025, 1.203, 0.167),
                (0.106, 1.526, 0.177),
            ],
            satin,
            0.012,
        )
        panel_s(
            "Collar leaf",
            [
                (0.032, 1.714, 0.186),
                (0.115, 1.754, 0.140),
                (0.135, 1.690, 0.167),
                (0.082, 1.604, 0.185),
            ],
            collar,
        )
        tube(
            "Lapel edge",
            [
                (s * 0.279, 1.679, 0.106),
                (s * 0.253, 1.606, 0.137),
                (s * 0.204, 1.596, 0.153),
                (s * 0.243, 1.559, 0.150),
                (s * 0.052, 1.244, 0.169),
            ],
            0.0028,
            thread,
            6,
        )
        for k in range(15):
            a = k / 15
            b = a + 0.031
            tube(
                "Lapel pick stitch",
                [
                    (s * (0.233 - 0.177 * t), 1.552 - 0.301 * t, 0.156 + 0.017 * t)
                    for t in (a, b)
                ],
                0.002,
                thread,
                5,
            )
        panel_s(
            "Flapped pocket",
            [
                (0.165, 1.084, 0.135),
                (0.286, 1.101, 0.081),
                (0.286, 1.052, 0.087),
                (0.163, 1.039, 0.139),
            ],
            satin,
        )
        tube(
            "Side dart",
            [
                (s * 0.204, 1.389, 0.130),
                (s * 0.184, 1.260, 0.130),
                (s * 0.198, 1.113, 0.126),
            ],
            0.0022,
            thread,
            6,
        )
    panel(
        "Pocket square",
        [
            (0.145, 1.492, 0.142),
            (0.162, 1.527, 0.147),
            (0.174, 1.514, 0.145),
            (0.205, 1.541, 0.139),
            (0.226, 1.503, 0.130),
        ],
        olive,
    )
    panel(
        "Breast welt",
        [
            (0.138, 1.494, 0.152),
            (0.245, 1.514, 0.126),
            (0.245, 1.498, 0.132),
            (0.139, 1.480, 0.155),
        ],
        satin,
    )
    for j in range(4):
        ball(
            "Horn button",
            (0.018, 1.095 + j * 0.061, 0.173),
            (0.014, 0.014, 0.006),
            brass,
            sides=14,
            rings=8,
        )
    tube(
        "Center back vent",
        [
            (0, 0.858, -0.197),
            (0, 1.030, -0.172),
            (0, 1.16, -0.15),
            (0, 1.412, -0.172),
            (0, 1.698, -0.166),
        ],
        0.0032,
        thread,
        6,
    )
    for s in [-1, 1]:
        tube(
            "Back shoulder seam",
            [
                (0, 1.706, -0.164),
                (s * 0.152, 1.681, -0.155),
                (s * 0.292, 1.633, -0.125),
            ],
            0.0028,
            thread,
            6,
        )
    loft(
        "Sealed helmet socket",
        [
            (1.751, 0, 0, 0.117, 0.119),
            (1.776, 0, 0, 0.147, 0.129),
            (1.802, 0, 0, 0.161, 0.145),
            (1.827, 0, 0, 0.165, 0.153),
            (1.854, 0, 0, 0.173, 0.163),
            (1.879, 0, 0, 0.182, 0.173),
            (1.909, 0, 0, 0.179, 0.170),
            (1.929, 0, 0, 0.154, 0.147),
        ],
        steel,
    )
    for h, rx, c in [
        (1.735, 0.135, collar),
        (1.780, 0.146, shadow),
        (1.803, 0.161, steel),
        (1.825, 0.175, shadow),
        (1.875, 0.18, steel),
    ]:
        loft(
            "Pressure gasket",
            [
                (h, 0, 0, rx, 0.126),
                (h + 0.020, 0, 0, rx + 0.003, 0.130),
                (h + 0.027, 0, 0, rx - 0.003, 0.124),
            ],
            c,
        )
    for s, suffix in [(1, "L"), (-1, "R")]:
        pivot("Arm_" + suffix, (s * 0.338, 1.652, 0))
        loft(
            "Shaped suit sleeve",
            [
                (1.032, s * 0.391, 0.065, 0.069, 0.071),
                (1.050, s * 0.394, 0.061, 0.076, 0.075),
                (1.146, s * 0.399, 0.049, 0.080, 0.082),
                (1.245, s * 0.409, 0.025, 0.085, 0.089),
                (1.302, s * 0.414, 0.016, 0.091, 0.100),
                (1.330, s * 0.407, 0.009, 0.087, 0.092),
                (1.397, s * 0.405, -0.011, 0.094, 0.102),
                (1.536, s * 0.380, -0.003, 0.108, 0.116),
                (1.607, s * 0.364, -0.005, 0.112, 0.118),
                (1.670, s * 0.350, -0.005, 0.098, 0.104),
                (1.696, s * 0.338, -0.008, 0.067, 0.075),
                (1.705, s * 0.333, -0.010, 0.025, 0.040),
            ],
            wool,
            32,
            0.038,
        )
        loft(
            "French cuff",
            [
                (1.000, s * 0.390, 0.069, 0.070, 0.069),
                (1.036, s * 0.394, 0.063, 0.073, 0.071),
                (1.048, s * 0.394, 0.061, 0.072, 0.070),
            ],
            collar,
            28,
        )
        ball(
            "Cufflink",
            (s * 0.456, 1.02, 0.089),
            (0.009, 0.014, 0.014),
            brass,
            sides=12,
            rings=8,
        )
        for j in range(3):
            ball(
                "Sleeve button",
                (s * 0.466, 1.065 + 0.031 * j, 0.059),
                (0.006, 0.010, 0.011),
                brass,
                sides=12,
                rings=8,
            )
        # Sculpted relaxed glove with four articulated fingers and thumb.
        ball(
            "Gloved palm",
            (s * 0.39, 0.944, 0.079),
            (0.067, 0.099, 0.052),
            glove,
            s * 0.045,
        )
        for j in range(4):
            x = 0.347 + j * 0.027
            length = [0.069, 0.084, 0.080, 0.064][j]
            ball(
                "Curled gloved finger",
                (s * x, 0.878 - length * 0.23, 0.096 + 0.009 * sin(j)),
                (0.017, length * 0.72, 0.024),
                glove,
                -s * 0.085,
                sides=16,
                rings=10,
            )
            tube(
                "Glove stitching",
                [(s * x, 0.971, 0.124), (s * x, 0.934, 0.131), (s * x, 0.913, 0.129)],
                0.0017,
                thread,
                5,
            )
        ball(
            "Opposed thumb",
            (s * 0.335, 0.94, 0.118),
            (0.027, 0.049, 0.025),
            glove,
            -s * 0.42,
            sides=16,
            rings=10,
        )


def visor(off):
    center = off + 0.470
    shell_x, shell_h, shell_d, shell_bias = 0.571, 0.593, 0.611, -0.020
    glass = mat("Clear pressure helmet", "c8f6ee", 0.16, 0.12, 0.096)
    points, faces = [], []
    sides, rings = 112, 72

    def glass_radius(elevation):
        exponent = 4.5 if elevation < 0 else 2
        return math.sqrt(max(0, 1 - abs(elevation) ** exponent)) * (
            1 + 0.045 * math.exp(-(((elevation - 0.84) / 0.18) ** 2))
        )

    for j in range(rings + 1):
        lat = (j / rings - 0.5) * pi
        z = sin(lat)
        # A rounded lower bowl keeps the skirt behind the glass where the
        # neck opening draws in on the suit's collar.
        radius = glass_radius(z)
        for i in range(sides):
            angle = i * TAU / sides
            points.append(
                (
                    shell_x * radius * sin(angle),
                    center + shell_h * z,
                    shell_bias + shell_d * radius * cos(angle),
                )
            )
            if j:
                a = (j - 1) * sides + i
                b = (j - 1) * sides + (i + 1) % sides
                faces.append((a, b, b + sides, a + sides))
    mesh("Blown glass shell", points, faces, glass)
    glint = tint("Visor reflection", "effbf6")
    for x0, z0, dx, dz, r in [
        (-0.367, 0.227, 0.076, 0.098, 0.006),
        (-0.329, 0.312, 0.043, 0.036, 0.003),
        (0.369, 0.251, 0.048, -0.094, 0.0045),
    ]:
        path = []
        for t in np.linspace(0, 1, 16):
            x = x0 + dx * t
            h = z0 + dz * t
            depth = (
                shell_bias
                + shell_d
                * math.sqrt(
                    max(0.001, glass_radius(h / shell_h) ** 2 - (x / shell_x) ** 2)
                )
                + 0.002
            )
            path.append((x, center + h, depth))
        tube("Glass catchlight", path, r, glint, 7)
    for s in [-1, 1]:
        ball(
            "Visor lug",
            (s * 0.137, 1.838, 0.067),
            (0.031, 0.027, 0.035),
            MATS["Brushed gasket"],
            sides=16,
            rings=10,
        )


def merge_export(role):
    # Keep the source objects, materials and modifiers in the editable .blend.
    # Export a joined duplicate for each pivot to avoid drawing each bead alone.
    bpy.context.view_layer.update()
    for obj in FACE_PATCHES:
        obj.parent = PIVOTS["Head"]
        obj.matrix_parent_inverse = obj.parent.matrix_world.inverted()
    if "--blend-dir" in sys.argv:
        dest = Path(sys.argv[sys.argv.index("--blend-dir") + 1])
        dest.mkdir(parents=True, exist_ok=True)
        for name, objects in PARTS.items():
            for obj in objects:
                obj.parent = PIVOTS[name]
                obj.matrix_parent_inverse = PIVOTS[name].matrix_world.inverted()
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str((dest / (role + ".blend")).resolve()))
    selection = list(FACE_PATCHES)
    for name, objects in PARTS.items():
        parent = PIVOTS[name]
        bpy.ops.object.select_all(action="DESELECT")
        joined = []
        for original in objects:
            ob = original.copy()
            ob.data = original.data.copy()
            bpy.context.collection.objects.link(ob)
            matrix = original.matrix_world.copy()
            ob.parent = None
            ob.matrix_world = matrix
            bpy.context.view_layer.objects.active = ob
            for modifier in list(ob.modifiers):
                bpy.ops.object.modifier_apply(modifier=modifier.name)
            ob.select_set(True)
            joined.append(ob)
        bpy.context.view_layer.objects.active = joined[0]
        bpy.ops.object.join()
        combined = bpy.context.view_layer.objects.active
        combined.name = name + " surface"
        combined.parent = parent
        combined.matrix_parent_inverse = parent.matrix_world.inverted()
        selection.extend([parent, combined])
    # Exclude all editable originals; Blender exporters may include child
    # geometry when a parent is selected, so unlink originals from this scene.
    for objects in PARTS.values():
        for original in objects:
            bpy.context.collection.objects.unlink(original)
    bpy.ops.object.select_all(action="DESELECT")
    for ob in selection:
        ob.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / (role + ".glb")),
        export_format="GLB",
        use_selection=True,
        export_animations=False,
        export_morph_normal=False,
        export_extras=True,
        export_texcoords=True,
        export_normals=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
    )


def build(role):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    PARTS.clear()
    FACE_PATCHES.clear()
    MATS.clear()
    PIVOTS.clear()
    off = 1.900 if role == "mentor" else 0
    if role == "mentor":
        pivot("Body", (0, 0, 0))
        suit()
    pivot("Head", (0, off + 0.448, 0))
    mantle(role, off)
    sculpt_face(role, off)
    if role == "mentor":
        visor(off)
    elif role == "tech":
        goggles()
        arms(role)
    else:
        antenna()
        arms(role)
    merge_export(role)


for role in ["rookie", "tech", "mentor"]:
    build(role)
