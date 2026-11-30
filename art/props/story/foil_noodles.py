"""Hand pinched two-sheet boat, Manila clams, and bundles of mung bean vermicelli."""

import random
from math import atan2, cos, exp, pi, sin, tau

import bpy
from geometry import (
    TEXTURE_DIR,
    color,
    ell,
    mat,
    mesh,
    mix,
    object_names,
    pack_group,
    tube,
)


def foil_material():
    m = mat("Wrinkled aluminium from the two hats", "94a1a9", 0.30, 0.79, tint=True)
    texture = bpy.data.images.load(str(TEXTURE_DIR / "noodles-folds-normal.jpg"))
    texture.colorspace_settings.name = "Non-Color"
    texture.pack()
    node = m.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = texture
    bump = m.node_tree.nodes.new("ShaderNodeNormalMap")
    bump.inputs["Strength"].default_value = 0.76
    m.node_tree.links.new(node.outputs["Color"], bump.inputs["Color"])
    m.node_tree.links.new(
        bump.outputs["Normal"],
        m.node_tree.nodes.get("Principled BSDF").inputs["Normal"],
    )
    return m


def hull(rng):
    silver = foil_material()
    silver_edge = mat("Bright turned cut edge", "c0c8cb", 0.29, 0.80)
    seam = mat("Crease shadow under overlapping foil", "55616a", 0.39, 0.69)
    count = 84
    angle = [tau * (i + rng.uniform(-0.20, 0.20)) / count for i in range(count)]
    ridge = [rng.uniform(-0.038, 0.040) for _ in angle]
    top_shift = [rng.uniform(-0.043, 0.046) for _ in angle]
    wave = [rng.uniform(-1, 1) for _ in angle]

    def shape(i, t, ang=None):
        a = angle[i] if ang is None else ang
        cs, sn = cos(a), sin(a)
        tip = abs(cs) ** 7
        # The two reused hats have differently pulled ends and a flatter front rim.
        x = (0.91 + 0.23 * t + 0.045 * t**4 * tip) * cs
        y = (0.504 + 0.156 * (1 - (1 - t) ** 1.30)) * sn * (1 - 0.20 * abs(cs) ** 2.3)
        y += 0.018 * sin(3 * a + 0.6) * (0.3 + 0.7 * t)
        x += t * t * 0.018 * sin(4 * a - 0.9)
        f = ridge[i] * (0.56 + 0.44 * t) * (0.45 + 0.55 * cos(2.2 * t + 2.45 * a) ** 2)
        x += f * cs
        y += f * sn
        z = (
            -0.458
            + 0.609 * t
            + 0.125 * tip * t**1.7
            + 0.020 * sn * t
            + top_shift[i] * t**2
        )
        z += 0.018 * sin(3 * a + 2 * t) * t
        return x, y, z

    def pigment(i, t):
        a = angle[i]
        patch = exp(
            -(
                (atan2(sin(a + 1.97), cos(a + 1.97)) / 0.24) ** 2
                + ((t - 0.47) / 0.31) ** 2
            )
        )
        patch += 0.73 * exp(
            -(
                (atan2(sin(a - 0.11), cos(a - 0.11)) / 0.31) ** 2
                + ((t - 0.88) / 0.44) ** 2
            )
        )
        q = (
            0.37
            + 0.15 * wave[i]
            + 0.17 * sin(7 * a + 4 * t)
            + 0.08 * sin(17 * a - 4 * t)
        )
        silver_color = mix("77818e", "c4cace", q)
        burn = mix(
            "27282c", "916b42", 0.22 + 0.32 * sin(a * 18 + t * 8) + 0.20 * wave[i]
        )
        k = max(0, min(1, (patch - 0.15) * 1.40))
        return tuple(x + (y - x) * k for x, y in zip(silver_color, burn))

    grid = []
    uv = []
    cs = []
    faces = []
    rows = (0, 0.17, 0.36, 0.55, 0.76, 0.90, 1.0)
    for k, t in enumerate(rows):
        for j, a in enumerate(angle):
            twist = (0.046 * sin(3 * a + 0.4) + 0.028 * wave[j]) * sin(pi * t)
            x, y, z = shape(j, t, a + twist)
            grid.append((x, y, z))
            cs.append(pigment(j, t))
            uv.append(((x + 0.45 * y) * 1.36, (z + 0.33 * y) * 1.76))
            if k:
                n = (j + 1) % count
                p = (k - 1) * count + j
                q = (k - 1) * count + n
                r = k * count + n
                s = k * count + j
                faces.extend(
                    [(p, q, s), (q, r, s)] if (j + k) % 3 else [(p, q, r), (p, r, s)]
                )
    mesh("Pleated sidewalls • original cap foil", grid, faces, silver, rgb=cs, uv=uv)
    # Inner turned lining starts below the stock and continues into the hem.
    inner = []
    inside_uv = []
    inside_color = []
    inside_faces = []
    for k, t in enumerate((0.48, 0.69, 0.87, 1.0)):
        for j in range(count):
            x, y, z = shape(j, t)
            inner.append((x * 0.972, y * 0.962, z - 0.019))
            inside_uv.append((1.37 * x, 0.88 * y + z))
            inside_color.append(mix("697379", "bfc6c5", 0.57 + 0.18 * wave[j]))
            if k:
                n = (j + 1) % count
                p = (k - 1) * count + j
                q = (k - 1) * count + n
                r = k * count + n
                s = k * count + j
                inside_faces.append((s, r, q, p))
    mesh(
        "Lining folded from second hat",
        inner,
        inside_faces,
        silver,
        rgb=inside_color,
        uv=inside_uv,
    )
    bottom = [shape(i, 0) for i in range(count)]
    v = [(0.02, -0.01, -0.461), *bottom]
    mesh(
        "Broad flattened foil base",
        v,
        [(0, (i + 1) % count + 1, i + 1) for i in range(count)],
        silver,
        rgb=[color("aab1b1")] + [pigment(i, 0) for i in range(count)],
        uv=[(x * 1.2, y * 1.2) for x, y, z in v],
    )
    # The torn opening is a slightly crushed flat ribbon with breaks and flipped
    # corners, not a cylindrical pot lip.
    hem = []
    hc = []
    hu = []
    hf = []
    for j in range(count):
        x, y, z = shape(j, 1.0)
        a = angle[j]
        w = 0.026 + 0.028 * (0.5 + 0.5 * sin(4 * a + 1)) + 0.012 * wave[j]
        off = 0.013 + 0.014 * wave[j]
        for px, py, pz, shade in [
            (x * 0.971, y * 0.962, z - 0.021, "7c898d"),
            (x - 0.48 * w * cos(a), y - 0.48 * w * sin(a), z + off, "cbd3d5"),
            (x + w * 0.42 * cos(a), y + w * 0.62 * sin(a), z + off * 0.25, "bbc3c5"),
            (x, y, z - 0.025, "7d898a"),
        ]:
            hem.append((px, py, pz))
            hc.append(color(shade))
            hu.append((px * 1.37, py * 1.37 + pz))
        if j in (12, 40, 66):
            continue
        k = (j + 1) % count
        for h in range(3):
            hf.append((4 * j + h, 4 * k + h, 4 * k + h + 1, 4 * j + h + 1))
    mesh("Worn hand turned rim", hem, hf, silver, rgb=hc, uv=hu)
    # Each pinched hat crown bends upwards, forms a narrow shoulder, then folds
    # back over itself. Horizontal front and rear sections open into the boat.
    for side in (-1, 1):
        if side > 0:
            profile = [
                (0.88, 0.03, 0.10, 0.34, 0.24),
                (1.016, 0.055, 0.21, 0.26, 0.17),
                (1.091, 0.11, 0.35, 0.19, 0.136),
                (1.104, 0.14, 0.48, 0.132, 0.110),
                (1.147, 0.16, 0.555, 0.096, 0.079),
                (1.236, 0.17, 0.57, 0.060, 0.060),
                (1.316, 0.17, 0.524, 0.032, 0.040),
                (1.33, 0.169, 0.465, 0.003, 0.004),
            ]
        else:
            profile = [
                (0.88, -0.03, 0.10, 0.35, 0.24),
                (1.02, -0.055, 0.20, 0.247, 0.174),
                (1.088, -0.09, 0.308, 0.164, 0.127),
                (1.084, -0.103, 0.420, 0.102, 0.079),
                (1.046, -0.117, 0.497, 0.061, 0.061),
                (1.063, -0.127, 0.546, 0.030, 0.031),
                (1.091, -0.137, 0.550, 0.003, 0.004),
            ]
        sides = 10
        pts = []
        cols = []
        uvs = []
        faces = []
        for i, (x, y, z, ry, rd) in enumerate(profile):
            prev = profile[max(0, i - 1)]
            nxt = profile[min(i + 1, len(profile) - 1)]
            dx = nxt[0] - prev[0]
            dz = nxt[2] - prev[2]
            length = (dx * dx + dz * dz) ** 0.5
            ux, uz = -dz / length, dx / length
            for j in range(sides):
                a = tau * j / sides + 0.14 * sin(i * 1.41) + 0.06 * sin(j * 2.1 + i)
                dent = 1 + 0.13 * cos(3 * a + i * 0.64) + 0.08 * sin(2 * a - i * 0.51)
                px = side * (x + ux * rd * cos(a) * dent)
                py = y + ry * sin(a) * dent
                pz = z + uz * rd * cos(a) * dent
                pts.append((px, py, pz))
                uvs.append((px * 1.43 + py * 0.38, 0.73 * py + 1.37 * pz))
                cols.append(
                    mix(
                        "74818a",
                        "c6cbd0",
                        0.56 + 0.19 * cos(4 * a + i * 0.47) + 0.13 * sin(7 * a + 0.4),
                    )
                )
                if i:
                    a0 = (i - 1) * sides + j
                    a1 = (i - 1) * sides + (j + 1) % sides
                    b0 = a0 + sides
                    b1 = a1 + sides
                    tri = (
                        [(a0, a1, b1), (a0, b1, b0)]
                        if (i + j) % 2
                        else [(a0, a1, b0), (a1, b1, b0)]
                    )
                    faces.extend(tri if side < 0 else [face[::-1] for face in tri])
        # Closed ends are tucked under the lapped sides.
        faces.append(tuple(range(sides)))
        faces.append(tuple(range(len(pts) - 1, len(pts) - sides - 1, -1)))
        mesh("Upturned former hat crown", pts, faces, silver, rgb=cols, uv=uvs)
        for j in (1, 4, 6, 9):
            crease = [pts[i * sides + j] for i in range(1, len(profile))]
            tube(
                "Raised edge on crown fold",
                crease,
                lambda t: 0.0018 + 0.0038 * (1 - t),
                silver_edge,
                5,
            )
    # Lapped joint between the two original hats crosses bottom and climbs the
    # near-side wall. Two narrow sheets and a lifted corner are visible on rotation.
    for a0, span in [(-1.99, 0.24), (0.70, 0.27)]:
        start = int(((a0 % tau) / tau) * count)
        pts = []
        cols = []
        uvs = []
        faces = []
        for k in range(8):
            t = k / 7
            a = a0 + 0.24 * t
            j = (start + round(0.24 * t / tau * count)) % count
            for h in (0, 1):
                x, y, z = shape(j, t, a + span * h * (0.50 + 0.50 * t))
                fac = 1.006 + 0.032 * (1 - t) * h
                p = (x * fac, y * fac, z + 0.004)
                pts.append(p)
                uvs.append((x * 1.4, y + z))
                cols.append(
                    mix("727a85", "c4c6c6", 0.38 + 0.16 * h + 0.17 * sin(6 * t))
                )
            if k:
                faces.append((2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k))
        mesh("Lapped recycled hat panel", pts, faces, silver, rgb=cols, uv=uvs)
        tube("Shadow of overlapping sheet", pts[::2], 0.005, seam, 5)
    # Pinched overlaps and compression ridges on the front apron meet the rim at
    # different angles. Their relief catches light when the whole dish is turned.
    for ii in (51, 54, 58, 61, 65, 68, 72, 75):
        ridgepts = []
        for k in range(6):
            t = 0.09 + 0.88 * k / 5
            a = angle[ii] + (0.11 if ii % 2 else -0.11) * (1 - t)
            x, y, z = shape(ii, t, a)
            ridgepts.append((x * 1.010, y * 1.016, z + 0.002))
        tube(
            "Sharp vertical compression fold",
            ridgepts,
            lambda t: 0.001 + 0.0038 * sin(pi * t),
            silver_edge,
            5,
        )


def soup():
    stock = mat(
        "Garlic and clam stock • oil marbling",
        "995d2b",
        0.22,
        ink="noodles-clam-stock.jpg",
        coat=0.39,
    )
    n = 106
    vs = [(0, 0, -0.030)]
    uv = [(0.5, 0.5)]
    faces = []
    for k in range(1, 12):
        t = k / 11
        for j in range(n):
            a = tau * j / n
            x = 1.02 * t * cos(a)
            y = 0.535 * t * sin(a) * (1 - 0.26 * abs(cos(a)) ** 2)
            z = -0.036 + 0.0035 * sin(9 * a + 2 * t) * t + 0.006 * t**8
            vs.append((x, y, z))
            uv.append((0.5 + x / 2.14, 0.5 + y / 1.09))
            q = 1 + (k - 1) * n + j
            r = 1 + (k - 1) * n + (j + 1) % n
            if k == 1:
                faces.append((0, q, r))
            else:
                faces.append((q - n, q, r, r - n))
    mesh("Amber stock surface", vs, faces, stock, uv=uv, smooth=True)


def vermicelli(rng):
    shades = []
    for name, hue in [
        ("Crystal vermicelli • clear straw", "c1ad8d"),
        ("Crystal vermicelli • hydrated ivory", "decfb1"),
        ("Crystal vermicelli • in stock", "a38764"),
    ]:
        m = mat(name, hue, 0.15, tint=True, coat=0.22)
        shader = m.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Transmission Weight"].default_value = 0.41
        shader.inputs["IOR"].default_value = 1.36
        shades.append(m)
    samples = []
    # Each tuple describes a skein. Adjacent strands follow a common sweep,
    # wind over and under it, then disappear into the stock at both ends.
    skeins = [
        (-0.17, -0.06, 0.52, 0.23, -0.31, 0.035, 0.024, 10, 0.1),
        (0.11, 0.065, 0.49, 0.21, 0.36, 0.052, 0.024, 10, 1.7),
        (0.02, 0.000, 0.54, 0.23, -0.04, 0.085, 0.028, 12, 2.48),
        (-0.04, 0.036, 0.44, 0.19, -0.48, 0.102, 0.040, 10, 0.62),
        (0.035, 0.000, 0.32, 0.156, 0.65, 0.120, 0.031, 8, 2.55),
        (-0.01, -0.018, 0.46, 0.20, -0.06, 0.128, 0.032, 11, 4.17),
    ]
    for b, (cx, cy, ax, ay, yaw, zbase, lift, strands, phase) in enumerate(skeins):
        for j in range(strands):
            v = (j - (strands - 1) / 2) * 0.015
            jitter = rng.uniform(-0.53, 0.53)
            pts = []
            steps = 91
            for k in range(steps):
                t = k / (steps - 1)
                a = (
                    phase
                    + t * tau * (1.09 + 0.085 * (b % 3) + 0.027 * sin(j * 0.83))
                    + 0.027 * j
                    + 0.11 * jitter
                )
                ribbon = (
                    v * cos(0.71 * a + 0.6 * b)
                    + 0.023 * sin(2 * a + 0.65 * j)
                    + 0.011 * sin(3 * a + j * 0.42)
                )
                qx = (
                    (ax + ribbon) * cos(a)
                    + 0.069 * sin(2 * a + phase)
                    + 0.025 * cos(3 * a)
                )
                qy = (
                    (ay + ribbon) * sin(a)
                    + 0.038 * cos(2 * a + phase * 0.7)
                    + 0.013 * sin(4 * a + j * 0.28)
                )
                if b == len(skeins) - 1:
                    # A loose lifted serving of glass noodles makes a broad S
                    # across two lower coils, disappearing at the stock line.
                    qx = (
                        -0.57
                        + 1.14 * t
                        - 0.079 * sin(t * tau + 0.66)
                        + 0.026 * sin(j * 0.49 + t * tau)
                    )
                    qy = (
                        0.17 * sin(t * tau - 0.9)
                        + 0.051 * sin(pi * t)
                        + v
                        + 0.015 * sin(2 * a + j * 0.31)
                    )
                x = 1.04 * (cx + qx * cos(yaw) - qy * sin(yaw))
                y = 1.19 * (cy + qx * sin(yaw) + qy * cos(yaw))
                z = (
                    zbase
                    + lift * (0.5 + 0.5 * sin(2 * a + phase))
                    + 0.023 * cos(1.7 * a + j * 0.58)
                    + 0.018 * sin(0.71 * a + 0.6 * b) * v / 0.11
                    + 0.005 * sin(a * 3 + jitter)
                )
                taper = min(1, min(t, 1 - t) * (4.9 + 0.9 * cos(j * 0.85)))
                z = -0.053 + (z + 0.053) * (taper * taper * (3 - 2 * taper))
                pts.append((x, y, z))
                if k % 2 == 0:
                    samples.append((x, y, z))
            shade = shades[2] if b < 2 and j % 4 == 1 else shades[(j // 3 + b) % 2]
            strand = tube(
                f"Skein {b + 1:02d} • strand {j + 1:02d}",
                pts,
                rng.uniform(0.0065, 0.0096),
                shade,
                7,
            )
            pigment = strand.data.color_attributes.new(
                name="Pigment", type="BYTE_COLOR", domain="POINT"
            )
            light = ("eee1c4", "f5ead0", "ddc297")[shades.index(shade)]
            dark = ("ac916d", "b4a384", "957654")[shades.index(shade)]
            for vertex in strand.data.vertices:
                t = vertex.index // 7 / (steps - 1)
                z = vertex.normal.z
                pigment.data[vertex.index].color = mix(
                    dark,
                    light,
                    0.30
                    + 0.55 * max(0, z)
                    + 0.16 * sin(pi * t) ** 2
                    + 0.09 * cos(t * tau * 1.6 + j * 0.21),
                )
    return samples


def valve(is_upper, opening, index, shell, pearl, rim):
    rings = 14
    segments = 49
    start = object_names()

    # The shell has two thin layers connected by a dark organic lip.
    def point(r, a, inside):
        tx = cos(a)
        ty = sin(a)
        x = 0.040 + 0.217 * tx * (1 + 0.16 * ty) + 0.014 * ty * ty
        y = -0.126 + 0.138 * ty * (1 - 0.14 * tx) - 0.017 * tx
        # The umbo is off-centre, close to the hinge, a Manila clam landmark.
        x = -0.042 + r * (x + 0.042)
        y = -0.008 + r * (y + 0.008)
        depth = (
            0.013
            + 0.078 * (1 - r * r) * (1 - 0.13 * r * sin(a))
            + 0.0025 * r * cos(65 * r + 0.75 * sin(4 * a))
        )
        z = depth - (0.010 + 0.007 * (1 - r)) if inside else depth
        z = (1 if is_upper else -1) * z
        return (x, y, z), (0.5 + x / 0.54, 0.5 + (y + 0.127) / 0.31)

    for inside, m in [(False, shell), (True, pearl)]:
        v = []
        uv = []
        f = []
        for k in range(rings + 1):
            r = max(k / rings, 0.0007)
            for j in range(segments):
                a = tau * j / segments
                p, tc = point(r, a, inside)
                v.append(p)
                uv.append((1 - tc[0] if index % 2 else tc[0], tc[1]))
                if k:
                    k0 = (k - 1) * segments + j
                    k1 = (k - 1) * segments + (j + 1) % segments
                    indices = (k0, k0 + segments, k1 + segments, k1)
                    f.append(indices[::-1] if (inside == is_upper) else indices)
        mesh(
            "Mottled external valve" if not inside else "Iridescent inner valve",
            v,
            f,
            m,
            uv=uv,
            smooth=True,
        )
    line = [point(1, tau * j / 64, False)[0] for j in range(64)]
    tube("Dark conchiolin edge", line, 0.0047, rim, 5, True)
    if is_upper:
        pack_group("Upper valve on tooth hinge", start, (0, 0, 0.005), (-opening, 0, 0))


def clam(rng, index, x, y, z, scale, yaw, opening, roll):
    start = object_names()
    exterior = mat(
        "Manila clam • painted chevrons and growth rings",
        "a79873",
        0.39,
        ink="noodles-manila-shell.jpg",
        coat=0.17,
    )
    pearl = mat(
        "Interior nacre • pallial line",
        "e3cca2",
        0.33,
        ink="noodles-clam-nacre.jpg",
        coat=0.23,
    )
    lip = mat("Clam periostracum at lip", "655448", 0.43)
    flesh = mat("Cooked clam • mantle and adductor", "e5b97a", 0.39, coat=0.21)
    umber = mat("Dark mantle margin", "856043", 0.44)
    pale = mat("Moist adductor", "f3dba6", 0.34, coat=0.24)
    valve(False, 0, index, exterior, pearl, lip)
    valve(True, opening, index, exterior, pearl, lip)
    # Mantle is pinched towards the siphon with two unequal lobes, a dark
    # natural edge and pale connective tissue against the valve.
    ring = []
    v = [(-0.016, -0.133, -0.021)]
    faces = []
    for k in range(1, 7):
        r = k / 6
        for j in range(33):
            a = tau * j / 33
            rr = 0.99 + 0.12 * sin(3 * a + 0.4) + 0.065 * cos(5 * a)
            px = -0.022 + 0.112 * r * rr * cos(a) + 0.011 * r * sin(2 * a)
            py = -0.151 + 0.058 * r * rr * sin(a) + 0.019 * r * cos(a)
            pz = (
                -0.018
                + 0.036 * (1 - r * r)
                + 0.009 * sin(2 * a) * r
                + 0.006 * sin(5 * a) * r
            )
            v.append((px, py, pz))
            if k == 6:
                ring.append((px, py, pz + 0.002))
            lo = 1 + (k - 1) * 33 + j
            hi = 1 + (k - 1) * 33 + (j + 1) % 33
            if k == 1:
                faces.append((0, lo, hi))
            else:
                faces.append((lo - 33, lo, hi, hi - 33))
    mesh("Asymmetric clam flesh", v, faces, flesh, smooth=True)
    tube("Folded mantle edge", ring, 0.0064, umber, 5, True)
    ob = ell(
        "Adductor lobe", (-0.067, -0.116, -0.006), (0.050, 0.033, 0.028), pale, 16, 8
    )
    ob.rotation_euler.z = 0.48
    tube(
        "Siphon fold",
        [
            (0.008, -0.151, 0.011),
            (0.061, -0.144, 0.012),
            (0.087, -0.133, 0.004),
            (0.111, -0.117, -0.004),
        ],
        lambda t: 0.009 + 0.008 * sin(pi * t),
        flesh,
        7,
    )
    ell(
        "Hinge and ligament",
        (-0.045, -0.008, -0.004),
        (0.047, 0.014, 0.017),
        umber,
        14,
        7,
    )
    pack_group(
        f"Manila clam {index + 1:02d}",
        start,
        (x, y, z),
        (roll, rng.uniform(-0.13, 0.13), yaw),
        scale,
    )


def garnish(rng, samples):
    green = mat("Scallion • outer dark leaf", "377b46", 0.41, coat=0.16)
    pale = mat("Scallion • cut lime face", "a4ca6c", 0.45)
    red = mat("Chilli skin", "bc3624", 0.33, coat=0.29)
    redcut = mat("Chilli cut orange edge", "ed7443", 0.43)
    garlic = mat("Chopped golden garlic", "e6cb82", 0.48)
    seed = mat("Garlic and pepper seed highlights", "f7da98", 0.44)
    oil = mat("Caps of chilli oil", "cb812e", 0.20, coat=0.38)

    def top(x, y):
        near = [z for px, py, z in samples if (px - x) ** 2 + (py - y) ** 2 < 0.025**2]
        return max([-0.029, *near]) + 0.008

    def cut_ring(name, x, y, z, r, angle, tint, cut):
        n = 17
        v = []
        faces = []
        faces_cut = []
        for j in range(n):
            a = tau * j / n
            for k, (rad, dz) in enumerate(
                ((r, 0.0), (r * 0.97, 0.021), (r * 0.70, 0.023), (r * 0.68, 0.003))
            ):
                px = rad * cos(a)
                py = rad * 0.78 * sin(a)
                v.append(
                    (
                        x + px * cos(angle) - py * sin(angle),
                        y + px * sin(angle) + py * cos(angle),
                        z + dz + px * 0.19,
                    )
                )
            for k in range(3):
                j1 = (j + 1) % n
                q = (4 * j + k, 4 * j1 + k, 4 * j1 + k + 1, 4 * j + k + 1)
                (faces_cut if k == 1 else faces).append(q)
        mesh(name + " skin", v, faces, tint, smooth=True)
        mesh(name + " oblique cut", v, faces_cut, cut)

    for cx, cy, qty in [
        (-0.35, -0.15, 4),
        (0.13, 0.18, 4),
        (0.37, -0.08, 4),
        (-0.08, -0.21, 3),
        (-0.1, 0.28, 3),
        (0.75, 0.10, 2),
    ]:
        for j in range(qty):
            x = cx + rng.uniform(-0.08, 0.08)
            y = cy + rng.uniform(-0.05, 0.05)
            cut_ring(
                "Chopped spring onion",
                x,
                y,
                top(x, y),
                rng.uniform(0.021, 0.034),
                rng.random() * tau,
                green,
                pale,
            )
    for x, y, r in [
        (-0.19, -0.22, 0.048),
        (0.29, 0.10, 0.047),
        (0.04, 0.23, 0.042),
        (0.47, -0.15, 0.040),
        (-0.46, 0.03, 0.035),
    ]:
        z = top(x, y)
        cut_ring("Bird's eye chilli", x, y, z, r, rng.random() * tau, red, redcut)
        ell(
            "Chilli seed",
            (x + 0.003, y - 0.008, z + 0.015),
            (0.013, 0.007, 0.006),
            seed,
            10,
            6,
        )
    for cx, cy, count in [
        (-0.35, 0.085, 13),
        (0.22, -0.18, 12),
        (0.46, 0.16, 8),
        (-0.60, -0.06, 7),
        (0.08, 0.015, 10),
        (-0.82, 0.07, 6),
    ]:
        for j in range(count):
            x = cx + rng.uniform(-0.079, 0.079)
            y = cy + rng.uniform(-0.068, 0.068)
            r = rng.uniform(0.010, 0.024)
            z = top(x, y)
            phi = rng.random() * tau
            outline = [
                (
                    x + r * (0.8 + 0.25 * rng.random()) * cos(phi + i * tau / 5),
                    y + r * 0.76 * sin(phi + i * tau / 5),
                    z,
                )
                for i in range(5)
            ]
            vs = outline + [
                (px + 0.003, py - 0.002, pz + r * (0.40 + 0.39 * rng.random()))
                for px, py, pz in outline
            ]
            fs = [(0, 4, 3, 2, 1), (5, 6, 7, 8, 9)] + [
                (i, (i + 1) % 5, (i + 1) % 5 + 5, i + 5) for i in range(5)
            ]
            mesh("Hand minced garlic", vs, fs, seed if j % 3 == 0 else garlic)
    for _ in range(50):
        a = rng.random() * tau
        r = rng.uniform(0.51, 0.92)
        x = 1.04 * r * cos(a)
        y = 0.48 * r * sin(a) * (1 - 0.24 * abs(cos(a)) ** 2)
        e = rng.uniform(0.003, 0.013)
        ell("Oil eye", (x, y, -0.027), (e, e * 0.83, 0.0027), oil, 10, 6)


def build_bowl():
    rng = random.Random(66309)
    before = object_names()
    hull(rng)
    soup()
    samples = vermicelli(rng)
    # Orient each hinge separately. Several dark exteriors face the customer
    # while two opened clams expose the meat. The central noodles stay unobstructed.
    specimens = [
        (-0.645, -0.014, 0.044, 0.94, -1.51, 0.94, 0.045),
        (-0.42, 0.230, 0.034, 0.93, -2.03, 1.18, 0.08),
        (-0.42, -0.257, 0.043, 0.89, -1.74, 0.70, -0.02),
        (0.402, 0.235, 0.029, 0.95, 2.24, 1.07, 0.03),
        (0.656, 0.014, 0.046, 0.92, 1.61, 1.12, 0.02),
        (0.38, -0.264, 0.046, 0.88, 1.68, 0.82, 0.04),
    ]
    for i, values in enumerate(specimens):
        clam(rng, i, *values)
    garnish(rng, samples)
    pack_group("Cooked foil boat", before, rot=(0, 0, 0.14))
