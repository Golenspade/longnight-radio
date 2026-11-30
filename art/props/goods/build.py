"""Build six CHUXSA shop props with Blender 5.3, from their original printed art.

blender -b --factory-startup --python-exit-code 1 -P build.py -- OUTPUT
Set GOODS_CJK_FONT or GOODS_LATIN_FONT when the OS has different fonts.
Each GLB embeds its textures. The adjacent blends/ retains editable objects.
"""

import math
import os
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
OUT = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
TAU = math.tau
MAT = {}
rng = random.Random(287)


def rgb(color):
    return tuple(
        (x / 255 / 12.92 if x / 255 <= 0.04045 else ((x / 255 + 0.055) / 1.055) ** 2.4)
        for x in bytes.fromhex(color.lstrip("#"))
    )


def mat(name, tint, rough=0.45, metal=0, alpha=1, art=None):
    if name in MAT:
        return MAT[name]
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb(tint), alpha)
    m.use_nodes = True
    shader = m.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb(tint), 1)
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = rough
    if alpha < 1:
        shader.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "BLENDED"
        m.use_backface_culling = True
    if art:
        tex = m.node_tree.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(
            str(HERE / "textures" / art), check_existing=True
        )
        tex.image.pack()
        m.node_tree.links.new(tex.outputs["Color"], shader.inputs["Base Color"])
    MAT[name] = m
    return m


def mesh(name, points, faces, material, uv=None, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(points, [], faces)
    data.materials.append(material)
    data.update()
    if uv:
        layer = data.uv_layers.new(name="Print")
        for poly, corners in zip(data.polygons, uv):
            for index, xy in zip(poly.loop_indices, corners):
                layer.data[index].uv = xy
    if smooth:
        for poly in data.polygons:
            poly.use_smooth = True
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    return ob


def lathe(name, profile, material, n=80, *, grooves=None, caps=True):
    verts = []
    faces = []
    uv = []
    for i, (z, radius) in enumerate(profile):
        for j in range(n):
            a = TAU * (j / n - 0.5)
            r = radius + (grooves(i, a) if grooves else 0)
            verts.append((r * math.sin(a), -r * math.cos(a), z))
    span = profile[-1][0] - profile[0][0]
    for i in range(len(profile) - 1):
        v = (profile[i][0] - profile[0][0]) / span
        nxt = (profile[i + 1][0] - profile[0][0]) / span
        for j in range(n):
            a = i * n + j
            b = i * n + (j + 1) % n
            faces.append((a, b, b + n, a + n))
            uv.append(((j / n, v), ((j + 1) / n, v), ((j + 1) / n, nxt), (j / n, nxt)))
    if caps:
        for i, reverse in [(0, True), (len(profile) - 1, False)]:
            ids = list(range(i * n, (i + 1) * n))
            if reverse:
                ids.reverse()
            faces.append(ids)
            uv.append(
                [
                    (
                        verts[k][0] / (2 * profile[i][1]) + 0.5,
                        verts[k][1] / (2 * profile[i][1]) + 0.5,
                    )
                    for k in ids
                ]
            )
    ob = mesh(name, verts, faces, material, uv, True)
    if caps:
        for f in ob.data.polygons[-2:]:
            f.use_smooth = False
    return ob


def finish_obj(ob, name, m):
    ob.name = name
    ob.data.materials.append(m)
    return ob


def box(name, loc, dims, m, bevel=0.008):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = finish_obj(bpy.context.object, name, m)
    ob.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = ob.modifiers.new("Rounded edges", "BEVEL")
        mod.width = bevel
        mod.segments = 4
        mod = ob.modifiers.new("Planar highlights", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
    return ob


def ball(name, loc, scale, m, n=20):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=n, ring_count=max(8, n // 2), location=loc
    )
    ob = finish_obj(bpy.context.object, name, m)
    ob.scale = scale
    for f in ob.data.polygons:
        f.use_smooth = True
    return ob


def torus(name, loc, R, r, m, scale=(1, 1, 1), rot=(0, 0, 0), n=80):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=n,
        minor_segments=10,
        major_radius=R,
        minor_radius=r,
        location=loc,
        rotation=rot,
    )
    ob = finish_obj(bpy.context.object, name, m)
    ob.scale = scale
    for f in ob.data.polygons:
        f.use_smooth = True
    return ob


def wire(name, points, rad, m):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    c.resolution_u = 2
    c.bevel_depth = rad
    c.bevel_resolution = 2
    sp = c.splines.new("POLY")
    sp.points.add(len(points) - 1)
    for p, v in zip(sp.points, points):
        p.co = (*v, 1)
    o = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(o)
    c.materials.append(m)
    return o


def face_panel(name, cx, y, cz, w, h, m, back=False):
    verts = [
        (cx - w / 2, y, cz - h / 2),
        (cx + w / 2, y, cz - h / 2),
        (cx + w / 2, y, cz + h / 2),
        (cx - w / 2, y, cz + h / 2),
    ]
    face = (3, 2, 1, 0) if back else (0, 1, 2, 3)
    return mesh(
        name,
        verts,
        [face],
        m,
        [
            ((1, 1), (0, 1), (0, 0), (1, 0))
            if back
            else ((0, 0), (1, 0), (1, 1), (0, 1))
        ],
    )


def axial_disc(name, z, r, m, back=False):
    points = [(0, 0, z)] + [
        (r * math.cos(TAU * j / 96), r * math.sin(TAU * j / 96), z) for j in range(96)
    ]
    faces = []
    uv = []
    for j in range(96):
        ids = (0, (j + 1) % 96 + 1, j + 1) if back else (0, j + 1, (j + 1) % 96 + 1)
        faces.append(ids)
        uv.append(
            [
                (
                    0.5 + (-1 if back else 1) * points[k][0] / (2 * r),
                    0.5 + points[k][1] / (2 * r),
                )
                for k in ids
            ]
        )
    return mesh(name, points, faces, m, uv)


def lettering(name, content, loc, width, material, cjk=False, depth=0.007, offset=0):
    f = bpy.data.curves.new(name, "FONT")
    f.body = content
    f.align_x = "CENTER"
    f.align_y = "CENTER"
    f.resolution_u = 7
    paths = (
        [
            os.getenv("GOODS_CJK_FONT"),
            "C:/Windows/Fonts/msyhbd.ttc",
            "/System/Library/Fonts/Hiragino Sans GB.ttc",
            "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
        ]
        if cjk
        else [
            os.getenv("GOODS_LATIN_FONT"),
            "C:/Windows/Fonts/ariblk.ttf",
            "/System/Library/Fonts/Supplemental/Arial Black.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ]
    )
    found = next((p for p in paths if p and Path(p).is_file()), None)
    if not found:
        raise RuntimeError(
            "Install a CJK/Latin font or supply GOODS_CJK_FONT/GOODS_LATIN_FONT"
        )
    f.font = bpy.data.fonts.load(found, check_existing=True)
    f.extrude = depth
    f.bevel_depth = 0.002
    f.bevel_resolution = 2
    f.offset = offset
    ob = bpy.data.objects.new(name, f)
    bpy.context.collection.objects.link(ob)
    f.materials.append(material)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.convert(target="MESH")
    pts = [v.co for v in ob.data.vertices]
    minimum = Vector(tuple(min(v[i] for v in pts) for i in range(3)))
    maximum = Vector(tuple(max(v[i] for v in pts) for i in range(3)))
    factor = width / (maximum.x - minimum.x)
    center = (maximum + minimum) / 2
    for v in ob.data.vertices:
        v.co = (v.co - center) * factor
    ob.location = loc
    return ob


def small_star(name, cx, cy, z, r, material):
    pts = [
        (
            cx + math.cos(i * math.pi / 4) * (r if i % 2 == 0 else r * 0.29),
            cy + math.sin(i * math.pi / 4) * (r if i % 2 == 0 else r * 0.29),
            z,
        )
        for i in range(8)
    ]
    return mesh(
        name,
        [(cx, cy, z + 0.006)] + pts,
        [(0, i + 1, (i + 1) % 8 + 1) for i in range(8)],
        material,
    )


def electrolyte():
    liquid = mat("Polar electrolyte • filled volume", "7bced4", 0.22, 0.08)
    pet = mat("Clear aqua PET", "aff2ec", 0.14, 0.04, 0.20)
    edge = mat("Refraction at mould seams", "9ed8d3", 0.20, 0.20)
    cap = mat("Dark teal ribbed closure", "123c48", 0.42, 0.12)
    stock = mat("Printed shrink sleeve", "ffffff", 0.43, 0.10, art="electrolyte.png")
    p = [
        (-0.989, 0.26),
        (-0.975, 0.34),
        (-0.94, 0.405),
        (-0.86, 0.426),
        (-0.79, 0.442),
        (-0.72, 0.425),
        (-0.675, 0.416),
        (-0.63, 0.424),
        (-0.59, 0.445),
        (-0.52, 0.447),
        (-0.48, 0.431),
        (0.25, 0.43),
        (0.34, 0.447),
        (0.41, 0.444),
        (0.48, 0.427),
        (0.53, 0.416),
        (0.62, 0.393),
        (0.70, 0.335),
        (0.76, 0.253),
        (0.82, 0.185),
        (0.90, 0.18),
    ]
    lathe(
        "Five lobed moulded body",
        p,
        pet,
        120,
        grooves=lambda i, a: 0.014 * math.cos(5 * a) * max(0, (6 - i) / 6),
    )
    lathe(
        "Electrolyte with curved meniscus",
        [(z + 0.018, r - 0.026) for z, r in p if z < 0.76]
        + [(0.725, 0.296), (0.716, 0.27)],
        liquid,
        88,
    )
    for i in range(5):
        a = TAU * i / 5
        ball(
            "Radial standing foot",
            (0.24 * math.sin(a), 0.24 * math.cos(a), -0.962),
            (0.118, 0.12, 0.036),
            edge,
        )
    for z, r in [
        (-0.789, 0.444),
        (-0.659, 0.421),
        (-0.561, 0.444),
        (0.399, 0.445),
        (0.482, 0.426),
        (0.817, 0.202),
    ]:
        torus("PET ridge", (0, 0, z), r, 0.0055, edge)
    for j in range(12):
        a = TAU * j / 12
        wire(
            "Shoulder fluting",
            [
                (r * math.sin(a + 0.08 * t), -r * math.cos(a + 0.08 * t), z)
                for t, (z, r) in enumerate(
                    [(0.48, 0.427), (0.53, 0.417), (0.62, 0.394), (0.70, 0.336)]
                )
            ],
            0.0038,
            edge,
        )
    lathe(
        "Printed hydration sleeve",
        [
            (-0.484, 0.436),
            (-0.455, 0.440),
            (-0.40, 0.436),
            (0.217, 0.436),
            (0.267, 0.439),
            (0.288, 0.436),
        ],
        stock,
        n=112,
        caps=False,
    )
    lathe(
        "Tamper band",
        [(0.845, 0.199), (0.856, 0.209), (0.914, 0.21), (0.923, 0.196)],
        cap,
    )
    lathe(
        "Fluted screw cap",
        [
            (0.911, 0.197),
            (0.925, 0.214),
            (1.052, 0.214),
            (1.075, 0.204),
            (1.082, 0.185),
        ],
        cap,
        192,
        grooves=lambda i, a: (
            (0.005 * (0.5 + 0.5 * math.cos(48 * a))) if i in (1, 2) else 0
        ),
    )
    torus("Closure stamping", (0, 0, 1.083), 0.155, 0.004, edge)
    axial_disc("Closure top", 1.083, 0.152, cap)
    lettering("Minted cap monogram", "C", (0, 0, 1.086), 0.10, edge, depth=0.002)


def virtual_b():
    gold = mat("Antique champagne brass", "c9984b", 0.34, 0.65)
    bright = mat("Minted gold relief", "ffdc86", 0.28, 0.55)
    dark = mat("Midnight blue enamel", "30314f", 0.28, 0.19)
    reverse = mat(
        "Printed enamel of the station chief",
        "ffffff",
        0.46,
        0.13,
        art="virtual-b-reverse.png",
    )
    lathe(
        "Reeded bimetal planchet",
        [
            (-0.068, 0.903),
            (-0.063, 0.96),
            (-0.05, 0.99),
            (0.045, 0.99),
            (0.058, 0.96),
            (0.065, 0.903),
        ],
        gold,
        336,
        grooves=lambda i, a: (0.005 * math.cos(84 * a)) if i in (2, 3) else 0,
    )
    for sign in (-1, 1):
        for r, bead in [(0.935, 0.022), (0.827, 0.010)]:
            torus("Lathed concentric rim", (0, 0, sign * 0.067), r, bead, bright, n=112)
        for k in range(62):
            a = TAU * k / 62
            cx = 0.885 * math.cos(a)
            cy = 0.885 * math.sin(a)
            pts = [
                (
                    cx + 0.011 * math.cos(TAU * j / 8),
                    cy + 0.011 * math.sin(TAU * j / 8),
                    sign * 0.0705,
                )
                for j in range(8)
            ]
            pts.append((cx, cy, sign * 0.078))
            tri = [(j, (j + 1) % 8, 8) for j in range(8)]
            mesh(
                "Stamped dentil",
                pts,
                tri if sign > 0 else [f[::-1] for f in tri],
                bright,
            )
    axial_disc("Obverse midnight enamel", 0.068, 0.82, dark)
    axial_disc("Reverse portrait under glaze", -0.071, 0.827, reverse, True)
    lettering(
        "Raised denomination", "chu2u", (0, 0.035, 0.086), 1.244, bright, depth=0.030
    )
    lettering("Mint mark", "VIRTUAL  B", (0, -0.38, 0.08), 0.51, bright, depth=0.009)
    for x, y, r in [
        (-0.56, 0.35, 0.053),
        (0.52, 0.31, 0.041),
        (-0.35, 0.52, 0.021),
        (0.36, 0.50, 0.028),
        (0, 0.58, 0.05),
    ]:
        small_star("Minted constellation", x, y, 0.08, r, bright)
    arc = [
        (0.64 * math.cos(a), 0.64 * math.sin(a), 0.076)
        for a in [math.radians(42 + i * 2.4) for i in range(40)]
    ]
    wire("Celestial orbit", arc, 0.008, gold)
    rot = Matrix.Rotation(math.radians(90), 4, "X")
    bpy.context.view_layer.update()
    for ob in list(bpy.context.scene.objects):
        ob.matrix_world = rot @ ob.matrix_world


def ice_fu():
    """A chipped block with a clear central window, denser sides and fissures at depth."""
    import struct
    import zlib

    import numpy as np

    local = random.Random(4873)
    size = 512
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32) / (size - 1)
    noise_rng = np.random.default_rng(4873)

    def clouds(n):
        grid = noise_rng.random((n + 1, n + 1)).astype(np.float32)
        x = xx * (n - 0.001)
        y = yy * (n - 0.001)
        ix, iy = x.astype(int), y.astype(int)
        tx, ty = x - ix, y - iy
        tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
        return (1 - ty) * ((1 - tx) * grid[iy, ix] + tx * grid[iy, ix + 1]) + ty * (
            (1 - tx) * grid[iy + 1, ix] + tx * grid[iy + 1, ix + 1]
        )

    broad, mid, fine, fleck = (clouds(n) for n in (5, 17, 50, 155))
    micro = noise_rng.random(xx.shape)
    # Distorted facets have slightly different transmission and collect rime along
    # only portions of a shared crystal boundary.
    wx, wy = (
        xx + 0.066 * (mid - 0.5) + 0.053 * (broad - 0.5),
        yy + 0.061 * (broad - 0.5) + 0.027 * (fine - 0.5),
    )
    nearest, runner = np.full_like(xx, 10), np.full_like(xx, 10)
    cell = np.zeros_like(xx)
    for py in np.linspace(-0.15, 1.15, 6):
        for px in np.linspace(-0.15, 1.15, 6):
            dx = wx - (px + local.uniform(-0.09, 0.09))
            dy = wy - (py + local.uniform(-0.09, 0.09))
            dist = np.sqrt(dx * dx + dy * dy)
            first = dist < nearest
            runner = np.where(first, nearest, np.minimum(runner, dist))
            nearest = np.minimum(nearest, dist)
            cell = np.where(first, local.random(), cell)
    delta = runner - nearest
    bound = np.exp(-delta * 150) * np.clip((fine + 0.5 * mid - 0.49) * 1.6, 0, 1)
    wide = np.exp(-delta * 31)
    d = np.minimum.reduce((xx, yy, 1 - xx, 1 - yy))
    rime = np.clip((0.17 - d + 0.064 * (mid - 0.5) + 0.035 * (fine - 0.5)) / 0.16, 0, 1)
    rime *= rime
    grain = np.clip((fine * 0.43 + fleck * 0.35 + micro * 0.22 - 0.58) * 2.8, 0, 1)

    def texture_material(name, group):
        if group == "front":
            mist = 0.07 + 0.28 * broad + 0.16 * mid + 0.12 * cell
            glint = np.clip(
                0.06 * wide + 0.17 * bound + 0.56 * rime + 0.46 * rime * grain, 0, 0.98
            )
            opacity = np.clip(
                0.12
                + 0.12 * mid
                + 0.06 * cell
                + 0.14 * wide
                + 0.22 * bound
                + 0.51 * rime
                + 0.32 * grain * rime,
                0.12,
                0.96,
            )
        elif group == "deep":
            mist = 0.14 + 0.28 * broad + 0.20 * mid + 0.16 * cell
            glint = np.clip(
                0.14 * wide + 0.26 * bound + 0.26 * rime + 0.23 * grain, 0, 0.9
            )
            opacity = np.clip(
                0.49 + 0.13 * cell + 0.06 * mid + 0.17 * bound + 0.16 * rime, 0, 0.95
            )
        else:
            mist = 0.03 + 0.24 * broad + 0.23 * mid + 0.36 * cell
            glint = np.clip(
                0.22 * wide + 0.38 * bound + 0.26 * rime + 0.19 * grain, 0, 0.94
            )
            opacity = np.ones_like(xx)
        base = np.array((14, 88, 139)) if group != "front" else np.array((37, 125, 155))
        light = np.array((103, 204, 221))
        color = base + (light - base) * mist[..., None]
        color += (np.array((233, 251, 255)) - color) * glint[..., None]
        color += (micro[..., None] - 0.5) * 5
        rgba = np.concatenate([color / 255, opacity[..., None]], axis=2)
        rgba = np.uint8(np.rint(np.clip(rgba, 0, 1) * 85)) * 3

        def chunk(tag, data):
            return (
                struct.pack(">I", len(data))
                + tag
                + data
                + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
            )

        # PNG bytes keep color and alpha independent and pack into both final formats.
        raw = b"".join(b"\x00" + row.tobytes() for row in rgba)
        blob = (
            b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 8))
            + chunk(b"IEND", b"")
        )
        cache = OUT / "ice-pigments"
        cache.mkdir(exist_ok=True)
        path = cache / ("ice-" + group + ".png")
        path.write_bytes(blob)
        material = mat(name, "ffffff", 0.16 if group == "front" else 0.23, 0.09)
        pic = bpy.data.images.load(str(path), check_existing=True)
        pic.pack()
        node = material.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = pic
        shader = material.node_tree.nodes.get("Principled BSDF")
        material.node_tree.links.new(node.outputs["Color"], shader.inputs["Base Color"])
        if group != "edge":
            material.node_tree.links.new(node.outputs["Alpha"], shader.inputs["Alpha"])
            material.surface_render_method = "BLENDED"
            material.use_backface_culling = True
        return material

    glaze = texture_material("Glassy face • window and rim frost", "front")
    deep = texture_material("Blue ice • deep backscatter", "deep")
    edge = texture_material("Dense blue sidewall • cut planes", "edge")
    frost = mat("Frosted chip • silver blue", "bcecf4", 0.37, 0.1, 0.76)
    veil = mat("Submerged fracture veil", "92dcec", 0.28, 0.10, 0.39)
    white = mat("Fissure reflection", "d0f4fa", 0.27, 0.10, 0.77)
    air = mat("Air pocket wall", "a4dce5", 0.16, 0.04, 0.37)
    red = mat("Cinnabar enamel", "a51d24", 0.27, 0.23)
    gold = mat("Cast gold character", "edbb52", 0.26, 0.62)
    outline = [
        (-0.744, -0.51),
        (-0.642, -0.701),
        (-0.315, -0.754),
        (0.25, -0.751),
        (0.592, -0.724),
        (0.733, -0.551),
        (0.752, -0.17),
        (0.728, 0.265),
        (0.715, 0.563),
        (0.592, 0.737),
        (0.25, 0.753),
        (-0.286, 0.744),
        (-0.592, 0.709),
        (-0.724, 0.557),
        (-0.752, 0.24),
        (-0.749, -0.25),
    ]
    levels = [
        (-0.57, 0.864),
        (-0.49, 0.977),
        (-0.34, 1.00),
        (0.05, 1.00),
        (0.34, 0.992),
        (0.47, 0.954),
        (0.532, 0.852),
    ]
    rings = []
    for y, scale in levels:
        ring = []
        for x, z in outline:
            off = local.uniform(-0.018, 0.018)
            ring.append(
                (
                    scale * x + off,
                    y + local.uniform(-0.015, 0.015),
                    scale * z + local.uniform(-0.015, 0.015),
                )
            )
        rings.append(ring)

    def face_uv(p):
        x, _, z = p
        return (x / 1.42 + 0.5, z / 1.42 + 0.5)

    def face_disk(name, ring, material, reverse=False):
        # A triangle fan preserves the small deviations in the cut surface.
        vertices = [(0, sum(p[1] for p in ring) / len(ring), 0), *ring]
        loops = [(0, j + 1, (j + 1) % len(ring) + 1) for j in range(len(ring))]
        if reverse:
            loops = [f[::-1] for f in loops]
        mesh(
            name,
            vertices,
            loops,
            material,
            [[face_uv(vertices[i]) for i in tri] for tri in loops],
        )

    face_disk("Hand cut front crystal", rings[0], glaze)
    face_disk("Deep blue back wall", rings[-1], deep, True)
    pts = [p for ring in rings for p in ring]
    tris = []
    uvs = []
    for k in range(len(rings) - 1):
        for j, (x, z) in enumerate(outline):
            n = len(outline)
            nxt = (j + 1) % n
            a, b, c, d = k * n + j, (k + 1) * n + j, (k + 1) * n + nxt, k * n + nxt
            side = abs((x + outline[nxt][0]) / 2) > abs((z + outline[nxt][1]) / 2)

            def edge_uv(p, side=side):
                x, y, z = p
                return ((y + 0.595) / 1.18, ((z if side else x) + 0.78) / 1.56)

            faces = [(a, b, c), (c, d, a)] if (k + j) % 2 else [(a, b, d), (b, c, d)]
            for face in faces:
                tris.append(face)
                uvs.append([edge_uv(pts[i]) for i in face])
    mesh("Chipped blue crystal walls", pts, tris, edge, uvs)
    # Shallow angular spalls catch light at the lips. Each is anchored to a
    # corner and narrows to a feather boundary, exposing the central window.
    for reverse, layer in [(False, rings[0]), (True, rings[-1])]:
        sign = 1 if reverse else -1
        for j, (x, y, z) in enumerate(layer):
            if j not in (0, 1, 4, 5, 8, 9, 12, 13):
                continue
            nx, ny, nz = layer[(j + 1) % len(layer)]
            w = local.uniform(0.28, 0.67)
            depth = local.uniform(0.04, 0.105)
            corners = [
                (x, y + sign * 0.004, z),
                (x + (nx - x) * w, y + (ny - y) * w + sign * 0.007, z + (nz - z) * w),
                (
                    (1 - depth) * x + (nx - x) * 0.13,
                    y + sign * 0.014,
                    (1 - depth) * z + (nz - z) * 0.13,
                ),
            ]
            mesh(
                "Chipped milky facet",
                corners,
                [(2, 1, 0) if reverse else (0, 1, 2)],
                frost,
            )

    def fault(name, path, depth, width, side):
        verts = []
        faces = []
        for i, (x, z) in enumerate(path):
            t = i / (len(path) - 1)
            # The back edge of each crack recedes in depth and varies in width.
            wid = (
                width * (0.22 + math.sin(math.pi * t)) * (0.75 + local.random() * 0.35)
            )
            y = depth + 0.024 * math.sin(3.6 * t) + local.uniform(-0.008, 0.008)
            verts.extend(
                [(x, y, z), (x + wid * side, y + 0.035 + 0.45 * wid, z + wid * 0.37)]
            )
            if i:
                h = 2 * i
                faces.append((h - 2, h - 1, h + 1, h))
        mesh(name, verts, faces, veil)
        wire("Glint on fracture lip", verts[::2], 0.0023, white)

    fault(
        "Lower fracture leaf",
        [
            (-0.69, -0.63),
            (-0.53, -0.52),
            (-0.37, -0.48),
            (-0.19, -0.39),
            (0.05, -0.35),
            (0.16, -0.27),
            (0.33, -0.24),
            (0.49, -0.14),
            (0.67, -0.12),
        ],
        -0.365,
        0.07,
        1,
    )
    fault(
        "Upper fracture leaf",
        [
            (-0.65, 0.01),
            (-0.51, 0.14),
            (-0.38, 0.19),
            (-0.30, 0.30),
            (-0.19, 0.37),
            (-0.13, 0.50),
            (0.02, 0.63),
        ],
        -0.26,
        0.056,
        -1,
    )
    fault(
        "Upper fork",
        [(-0.64, 0.52), (-0.48, 0.49), (-0.36, 0.44), (-0.19, 0.37)],
        -0.26,
        0.035,
        1,
    )
    fault(
        "Rear submerged fracture",
        [
            (-0.66, -0.21),
            (-0.49, -0.12),
            (-0.32, -0.14),
            (-0.19, -0.02),
            (0.07, 0.056),
            (0.23, 0.16),
            (0.45, 0.24),
            (0.65, 0.45),
        ],
        0.18,
        0.082,
        -1,
    )
    for i in range(2):
        ob = lettering(
            "Gilded solid fú" if i == 0 else "Cinnabar face of fú",
            "福",
            (0, -0.171 - i * 0.061, -0.015),
            1.08 if i == 0 else 1.026,
            gold if i == 0 else red,
            True,
            depth=0.024 if i == 0 else 0.012,
            offset=0.009 if i == 0 else 0,
        )
        ob.rotation_euler.x = math.pi / 2
    for i in range(73):
        x = local.uniform(-0.61, 0.61)
        z = local.uniform(-0.65, 0.65)
        if abs(x) < 0.43 and abs(z) < 0.42 and i % 4:
            continue
        y = local.uniform(-0.46, 0.39)
        r = local.uniform(0.005, 0.015)
        if i % 15 == 0:
            r *= 2.8
        ball("Trapped bubble", (x, y, z), (r * 0.88, r * 0.83, r), air, 12)
        if r > 0.012:
            arc = [
                (x + r * 0.70 * math.cos(a), y - r * 0.57, z + r * 0.80 * math.sin(a))
                for a in (1.38, 1.67, 2.05, 2.38, 2.72)
            ]
            wire("Bubble highlight", arc, max(0.0015, 0.075 * r), white)


def lotus_sticks():
    green = mat("Spruce green carton", "164448", 0.53)
    edge = mat("Forest folded edges", "31524d", 0.6)
    paper = mat("Cream board and letterpress", "e8daab", 0.68)
    foil = mat("Gold foil food liner", "c7a66d", 0.34, 0.62)
    gold = mat("Lotus gold embossing", "eac67f", 0.28, 0.47)
    back = mat("Typeset ingredient panel", "ffffff", 0.59, art="lotus-back.png")
    face = mat("Lotus illustrated panel", "ffffff", 0.49, art="lotus-front.png")
    w = 0.99
    dep = 0.44
    bot = -0.9
    top = 0.46
    for y, material in [(-dep / 2, green), (dep / 2, green)]:
        box(
            "Front and rear boards",
            (0, y, (bot + top) / 2),
            (w, 0.028, top - bot),
            material,
            0.013,
        )
    for s in (-1, 1):
        box(
            "Side gusset",
            (s * (w / 2 - 0.01), 0, (bot + top) / 2),
            (0.027, dep, top - bot),
            edge,
            0.009,
        )
    box("Carton bottom", (0, 0, bot), (w, dep, 0.025), paper)
    face_panel(
        "Original lotus / station crest",
        0,
        -0.236,
        (bot + top) / 2,
        w - 0.035,
        top - bot - 0.038,
        face,
    )
    face_panel(
        "Biscuit pack back",
        0,
        0.236,
        (bot + top) / 2,
        w - 0.035,
        top - bot - 0.038,
        back,
        True,
    )
    for s in (-1, 1):
        for i in range(3):
            box(
                "Foil-stamped spine band",
                (s * 0.497, 0, -0.48 + 0.048 * i),
                (0.005, 0.345, 0.006),
                gold,
                0.001,
            )
    # Hinged paper lid is open, with board thickness, score and a folded top lip.
    hinge = Vector((0, 0.21, 0.44))
    tilt = Matrix.Rotation(math.radians(-19), 4, "X")

    def flap(name, p, dims, m):
        ob = box(name, hinge + tilt @ Vector(p), dims, m)
        ob.rotation_euler.x = math.radians(-19)
        return ob

    flap("Raised hinged top cover", (0, 0, 0.275), (0.99, 0.047, 0.55), green)
    flap("Cream lid lining", (0, -0.027, 0.271), (0.944, 0.009, 0.49), paper)
    flap("Gold interior rule", (0, -0.035, 0.47), (0.85, 0.008, 0.012), gold)
    flap("Tucked rounded top lip", (0, -0.084, 0.532), (0.94, 0.154, 0.029), green)
    # Crinkled open foil pocket, with a scooped lip in front revealing the contents.
    seg = 80
    points = []
    faces = []
    for row in range(3):
        for j in range(seg):
            a = TAU * j / seg
            sn, cs = math.sin(a), math.cos(a)
            x = 0.451 * math.copysign(abs(sn) ** 0.27, sn)
            y = -0.177 * math.copysign(abs(cs) ** 0.55, cs)
            crimp = 0.011 * math.sin(a * 19 + row)
            lip = (
                0.566
                + 0.062 * (1 - cs)
                - 0.054 * max(0, cs) ** 3
                + 0.016 * math.cos(15 * a)
            )
            points.append(
                (x + (crimp * sn), y - crimp * cs, [0.335, lip - 0.06, lip][row])
            )
    for row in range(2):
        for j in range(seg):
            a = row * seg + j
            b = row * seg + (j + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    mesh("Open crimped foil liner", points, faces, foil, smooth=True)
    biscuit = mat("Golden baked biscuit", "d6a969", 0.70)
    chocolate = mat("Dark chocolate couverture", "623d35", 0.49)
    chocolate2 = mat("Milk chocolate", "88554a", 0.53)
    for i, (x, y, h) in enumerate(
        [
            (-0.34, 0.02, 0.86),
            (-0.232, 0.069, 0.98),
            (-0.13, -0.024, 0.814),
            (-0.046, 0.047, 1.063),
            (0.058, -0.027, 0.928),
            (0.142, 0.08, 0.831),
            (0.216, -0.042, 0.986),
            (0.325, 0.046, 0.905),
        ]
    ):
        lower = 0.37
        ob = lathe(
            "Baked biscuit stick",
            [(lower, 0.033), (lower + 0.018, 0.035), (h - 0.016, 0.035), (h, 0.030)],
            biscuit,
            24,
        )
        ob.location.x = x
        ob.location.y = y
        coat_start = h - (0.25 if i % 3 else 0.15)
        ob = lathe(
            "Chocolate-dipped tip",
            [
                (coat_start, 0.034),
                (coat_start + 0.018, 0.044),
                (h - 0.030, 0.044),
                (h - 0.005, 0.04),
                (h + 0.008, 0.025),
            ],
            chocolate if i % 3 else chocolate2,
            24,
        )
        ob.location.x = x
        ob.location.y = y
        for j in range(2):
            ball(
                "Biscuit toasted fleck",
                (x + 0.003 * j, y - 0.033, coat_start - 0.025 - j * 0.03),
                (0.006, 0.002, 0.004),
                chocolate2,
                10,
            )


def pulltab(metal, dark):
    # Tapered opening through the tab; unlike a filled badge, the deck shows through.
    points = []
    faces = []
    n = 64
    for z in (0.811, 0.83):
        for inner in (False, True):
            for j in range(n):
                a = TAU * j / n
                px = (
                    (0.135 if not inner else 0.079)
                    * math.cos(a)
                    * (1 - 0.15 * math.sin(a))
                )
                py = (0.192 if not inner else 0.091) * math.sin(a) + (
                    0.012 if not inner else 0.071
                )
                points.append((px, py, z))
    for j in range(n):
        k = (j + 1) % n
        faces.extend(
            [
                (2 * n + j, 2 * n + k, 3 * n + k, 3 * n + j),
                (n + j, n + k, k, j),
                (j, k, 2 * n + k, 2 * n + j),
                (n + k, n + j, 3 * n + j, 3 * n + k),
            ]
        )
    mesh("Punched aluminium pull tab", points, faces, metal, smooth=True)
    ball("Tab rivet", (0, -0.083, 0.839), (0.038, 0.038, 0.009), dark)


def friends_chu():
    alloy = mat("Satin aluminium", "c6cfc9", 0.32, 0.61)
    bright = mat("Bright rolled aluminium", "e9eadd", 0.26, 0.52)
    dark = mat("Stamped recessed opening", "34454b", 0.34, 0.22)
    paper = mat("Silver and lime can ink", "ffffff", 0.38, 0.23, art="friends-chu.png")
    lathe(
        "Drawn aluminium can",
        [
            (-0.835, 0.256),
            (-0.823, 0.316),
            (-0.801, 0.335),
            (-0.755, 0.343),
            (-0.706, 0.373),
            (-0.664, 0.392),
            (0.625, 0.392),
            (0.675, 0.383),
            (0.712, 0.356),
            (0.753, 0.341),
            (0.80, 0.34),
        ],
        alloy,
        96,
    )
    lathe(
        "Wraparound lime artwork",
        [(-0.682, 0.391), (-0.659, 0.3935), (0.622, 0.3935), (0.655, 0.389)],
        paper,
        112,
        caps=False,
    )
    torus("Bottom rolled foot", (0, 0, -0.822), 0.291, 0.015, bright)
    torus("Top rolled double seam", (0, 0, 0.803), 0.337, 0.022, bright)
    lathe(
        "Recessed beverage lid", [(0.765, 0.307), (0.774, 0.323), (0.795, 0.328)], alloy
    )
    torus("Lid press channel", (0, 0, 0.797), 0.272, 0.009, bright)
    ball(
        "Deliberately opened drinking aperture",
        (0, -0.164, 0.798),
        (0.113, 0.104, 0.0045),
        dark,
        48,
    )
    torus(
        "Scored aperture",
        (0, -0.163, 0.801),
        0.104,
        0.0048,
        bright,
        scale=(1.14, 0.96, 1),
        n=56,
    )
    pulltab(bright, alloy)


def butter_latte():
    shell = mat("Ivory paperboard", "f1e5c9", 0.61)
    wrap = mat(
        "Butter yellow printed paper", "ffffff", 0.57, 0.02, art="butter-latte.png"
    )
    lid = mat("Molded ivory lid", "f6f0df", 0.42)
    lid_hi = mat("Pale lid rim", "fffbed", 0.37)
    espresso = mat("Sip opening", "463946", 0.47)
    lathe(
        "Tapered double-walled coffee cup",
        [
            (-0.86, 0.316),
            (-0.841, 0.355),
            (-0.809, 0.362),
            (0.59, 0.508),
            (0.628, 0.51),
            (0.652, 0.524),
        ],
        shell,
        96,
    )
    lathe(
        "Original antler mascot sleeve",
        [(-0.781, 0.367), (-0.766, 0.37), (0.563, 0.508), (0.594, 0.511)],
        wrap,
        112,
        caps=False,
    )
    torus("Bottom paper fold", (0, 0, -0.814), 0.348, 0.018, shell)
    torus("Cup curled paper top", (0, 0, 0.634), 0.513, 0.024, shell)
    lathe(
        "Lid locking flange",
        [
            (0.617, 0.507),
            (0.626, 0.534),
            (0.65, 0.547),
            (0.679, 0.545),
            (0.697, 0.528),
            (0.707, 0.506),
            (0.746, 0.503),
            (0.769, 0.486),
            (0.775, 0.452),
        ],
        lid,
        96,
    )
    lathe(
        "Raised lid crown",
        [
            (0.765, 0.454),
            (0.776, 0.462),
            (0.852, 0.427),
            (0.88, 0.402),
            (0.884, 0.379),
            (0.865, 0.357),
        ],
        lid_hi,
        96,
    )
    # Recess in the lid and an oval sip aperture by the drinker's edge.
    torus("Crown press crease", (0, 0, 0.871), 0.336, 0.008, lid, n=96)
    ball("Open oval sip port", (0, -0.32, 0.881), (0.083, 0.040, 0.008), espresso, 48)
    torus("Sip lip", (0, -0.321, 0.885), 0.059, 0.007, lid, scale=(1.40, 0.71, 1), n=56)
    ball("Air relief pinhole", (0, 0.18, 0.872), (0.013, 0.013, 0.004), espresso)
    for i in range(28):
        a = TAU * i / 28
        wire(
            "Molded grip notch",
            [
                (0.504 * math.sin(a), -0.504 * math.cos(a), 0.705),
                (0.498 * math.sin(a), -0.498 * math.cos(a), 0.735),
            ],
            0.004,
            lid_hi,
        )


GOODS = {
    "electrolyte": electrolyte,
    "virtual-b": virtual_b,
    "ice-fu": ice_fu,
    "lotus-sticks": lotus_sticks,
    "friends-chu": friends_chu,
    "butter-latte": butter_latte,
}


def export_item(key, build):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MAT.clear()
    bpy.context.scene.name = key
    build()
    bpy.context.view_layer.update()
    (OUT / "blends").mkdir(parents=True, exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(
        filepath=str(OUT / "blends" / (key + ".blend")), compress=True
    )
    # Export evaluated render geometry. Grouping by material gives portable,
    # economical draw calls; the .blend retains the separate original pieces.
    bpy.ops.object.select_all(action="DESELECT")
    objects = [
        ob for ob in bpy.context.scene.objects if ob.type in {"CURVE", "FONT", "MESH"}
    ]
    for ob in objects:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.convert(target="MESH")
    groups = {}
    for ob in bpy.context.selected_objects:
        if ob.type == "MESH":
            groups.setdefault(ob.data.materials[0].name, []).append(ob)
    for group, obs in groups.items():
        bpy.ops.object.select_all(action="DESELECT")
        for ob in obs:
            ob.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]
        bpy.ops.object.join()
        joined = bpy.context.object
        joined.name = group
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / (key + ".glb")),
        export_format="GLB",
        export_animations=False,
        export_cameras=False,
        export_lights=False,
    )
    print("BUILT", key, flush=True)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for k, fn in GOODS.items():
        export_item(k, fn)
