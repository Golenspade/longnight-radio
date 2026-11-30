"""Formed foil, nacre, seafood and broth. All topology is native, editable mesh."""

import random
from math import atan2, cos, exp, pi, sin, sqrt, tau

from geometry import (
    ell,
    mat,
    mix,
    object_names,
    pack_group,
    ring,
    surface,
    tube,
)


def foil_hat(burnt=False):
    from geometry import mesh

    silver = mat("Hand folded aluminium", "b8c4d6", 0.3, 0.77, tint=True)
    lining = mat("Unpolished reverse of foil", "50536d", 0.45, 0.48, tint=True)
    lip = mat("Pressed bright fold", "bcc4d2", 0.29, 0.73)
    # Cross sections follow the bent tip. A ring at the point is perpendicular
    # to the turned-over sheet, so the neck under the beak remains visible.
    profile = [
        # height along sheet, centre X, Z, X radius, Y radius, ring tilt
        (0.00, 0.01, 0.05, 0.82, 0.68, 0.00),
        (0.15, -0.02, 0.29, 0.76, 0.62, 0.04),
        (0.32, -0.08, 0.53, 0.63, 0.50, 0.12),
        (0.52, -0.17, 0.83, 0.46, 0.34, 0.23),
        (0.67, -0.27, 1.06, 0.32, 0.23, 0.30),
        (0.79, -0.37, 1.26, 0.20, 0.15, 0.38),
        (0.86, -0.42, 1.39, 0.14, 0.10, 0.54),
        (0.92, -0.50, 1.46, 0.10, 0.077, 1.13),
        (0.96, -0.60, 1.46, 0.058, 0.045, 1.65),
        (1.00, -0.78, 1.41, 0.002, 0.002, 1.87),
    ]

    def section(t):
        for p, q in zip(profile, profile[1:]):
            if t <= q[0]:
                s = (t - p[0]) / (q[0] - p[0])
                return tuple(a + (b - a) * s for a, b in zip(p[1:], q[1:]))
        return profile[-1][1:]

    def shell(t, a, inside=False):
        cx, z, rx, ry, tilt = section(t)
        # Wide diagonal hand creases change direction along the taper.
        pleat = 0.037 * sin(7 * a + 3.7 * t + 0.62 * sin(3 * a - 8 * t))
        pleat += 0.024 * cos(13 * a - 6.8 * t + 0.45 * cos(2 * a))
        pleat += 0.080 * (1 - abs(sin(5 * a + 5 * t))) ** 6
        pleat += 0.034 * sin(15 * a + 21 * t + 1.7 * sin(5 * a - 7 * t))
        pleat += 0.029 * cos(9 * a - 28 * t + 1.3 * cos(11 * a + 4 * t))
        radius = 1 + pleat - (0.024 if inside else 0.0)
        x = cx + rx * radius * cos(a) * cos(tilt)
        y = ry * radius * sin(a) + 0.065 * t
        z += rx * radius * cos(a) * sin(tilt)
        # The opening tips towards the viewer and slightly to one side.
        z += (0.42 * x - 0.54 * y) * (1 - t) ** 1.2
        z += 0.018 * (1 - t) * sin(5 * a + 3 * t)
        return x, y, z

    def scorch(t, a):
        da = atan2(sin(a + 0.95), cos(a + 0.95))
        return (
            sqrt((da / 0.58) ** 2 + ((t - 0.29) / 0.185) ** 2)
            + 0.075 * sin(13 * a + 26 * t)
            + 0.085 * cos(19 * t - 5 * a)
        )

    def field(t, a, inside):
        angular = (
            0.50
            + 0.18 * cos(3 * a - 3.5 * t)
            + 0.15 * sin(10 * a + 7 * t)
            + 0.16 * cos(6 * a - 12 * t)
        )
        c = (
            mix("50475f", "a29db1", angular)
            if inside
            else mix("626b85", "f5f3f3", angular)
        )
        if burnt:
            d = scorch(t, a)
            if d < 1.14:
                c = mix("26232a", "69504b", max(0, (d - 0.69) * 2.2))
            elif d < 1.52:
                c = mix("a16c48", "867b78", (d - 1.14) / 0.38)
            elif d < 1.75:
                c = mix("6f6d80", "adb1ba", (d - 1.52) / 0.23)
        return c

    # Stagger the triangulation, including its diagonals. Broad irregular
    # facets reflect the softbox as discrete folded patches even at HUD size.
    rows, facets = 27, 51
    torn = []
    for inside in (False, True):
        vs, fs, colors = [], [], []
        for i in range(rows + 1):
            for j in range(facets):
                t = i / rows
                a = tau * j / facets
                stagger = sin(pi * t)
                a += stagger * (0.035 * sin(j * 7.3 + i * 3.9) + 0.029 * sin(i * 5.2))
                t += stagger * 0.012 * sin(1.9 * j + 4.2 * i)
                vs.append(shell(t, a, inside))
                colors.append(field(t, a, inside))
        for i in range(rows):
            for j in range(facets):
                a = (j + 0.5) * tau / facets
                t = (i + 0.5) / rows
                if burnt and scorch(t, a) < 0.83:
                    if not inside:
                        # Split four-sided hole cells against sound neighbours.
                        # This gives the cut a continuous metal thickness.
                        for di, dj, side in (
                            (-1, 0, 0),
                            (0, 1, 1),
                            (1, 0, 2),
                            (0, -1, 3),
                        ):
                            if scorch(t + di / rows, a + dj * tau / facets) >= 0.83:
                                corners = (
                                    (i, j),
                                    (i, j + 1),
                                    (i + 1, j + 1),
                                    (i + 1, j),
                                )
                                pa, pb = corners[side], corners[(side + 1) % 4]
                                torn.append(
                                    (
                                        vs[pa[0] * facets + pa[1] % facets],
                                        vs[pb[0] * facets + pb[1] % facets],
                                    )
                                )
                    continue
                k = i * facets + j
                n = i * facets + (j + 1) % facets
                quad = (k, n, n + facets, k + facets)
                if (i + 2 * j) % 3:
                    tris = (quad[:3], (quad[0], quad[2], quad[3]))
                else:
                    tris = ((quad[0], quad[1], quad[3]), quad[1:])
                fs.extend(face[::-1] if inside else face for face in tris)
        # Close the sheet at its final pinched point.
        fs.append(
            tuple(reversed(range(rows * facets, (rows + 1) * facets)))
            if inside
            else tuple(range(rows * facets, (rows + 1) * facets))
        )
        mesh(
            "Shadowed interior" if inside else "Bent and pinched crown",
            vs,
            fs,
            lining if inside else silver,
            rgb=colors,
        )

    if torn:
        copper = mat("Heat coloured tear edge", "8f654c", 0.55, 0.47, tint=True)
        vs, fs, colors = [], [], []
        for i, (a, b) in enumerate(torn):
            k = len(vs)
            # Inward curl exposes a second oxidized surface at the tear.
            m = tuple((p + q) * 0.5 for p, q in zip(a, b))
            curled = (m[0] - 0.015, m[1] + 0.023, m[2] + 0.013 * sin(i * 3.7))
            vs.extend((a, b, curled))
            fs.append((k, k + 1, k + 2))
            colors.extend(("b38965", "664b40", "39333b"))
        mesh("Irregular rolled edges of burn hole", vs, fs, copper, rgb=colors)

    # One continuous doubled sheet turns OUT away from the opening. The
    # outer edge is highest at the two side corners like the folded paper rim.
    def brim(t, a, inside=False):
        base_x, base_y, base_z = shell(0, a)
        side = abs(cos(a - 0.10)) ** 11
        x = base_x + cos(a) * (0.19 + 0.085 * side) * t
        y = base_y + sin(a) * (0.14 + 0.032 * sin(3 * a)) * t
        z = base_z + (0.21 + 0.25 * side) * t - 0.033 * sin(pi * t)
        z += 0.034 * cos(11 * a - 2 * t) * sin(pi * t)
        if inside:
            x -= 0.014 * t * cos(a)
            y -= 0.012 * t * sin(a)
            z -= 0.018
        return x, y, z

    for inside in (False, True):

        def band(t, u, inside=inside):
            a = tau * u
            phase = 0.48 + 0.30 * sin(9 * a + 2.5 * t) + 0.13 * cos(17 * a - 5 * t)
            c = (
                mix("58596e", "afafbf", phase)
                if inside
                else mix("8790a5", "eeeff2", phase)
            )
            if burnt and abs(atan2(sin(a + 0.73), cos(a + 0.73))) < 1.05:
                c = mix("53484e", "a58470", phase)
            return brim(t, a, inside), c

        surface(
            "Reverse of folded brim" if inside else "Out-turned brim",
            6,
            facets,
            band,
            lining if inside else silver,
            colored=True,
            reverse=inside,
            smooth=False,
        )

    for t, r in ((0, 0.006), (1, 0.010)):
        tube(
            "Rolled perimeter",
            [brim(t, tau * i / 100) for i in range(100)],
            r,
            lip,
            6,
            closed=True,
        )


def oyster_profile(r, a, top):
    irregular = (
        1
        + 0.085 * sin(3 * a + 0.5)
        + 0.056 * cos(7 * a + 1.3)
        + 0.035 * sin(11 * a + 1.9)
    )
    scallop = 0.024 * sin(29 * a + 2 * r) * r**1.4
    w = 0.76 * (1 + 0.20 * sin(a)) * irregular
    x = (w * r + scallop) * cos(a) + 0.11 * r * r
    y = 0.90 * irregular * r * sin(a)
    z = 0.28 * (r**2.2) - 0.10 + 0.025 * sin(6 * a + 0.5) * r * r
    if top:
        return x, y, z
    return x, y, z


def oyster_valve(top=False):
    outer = mat("Mineral lamellae of oyster", "726d62", 0.84, 0.02, tint=True)
    pearl = mat("Striated nacre", "dbd5d5", 0.26, 0.12, tint=True, coat=0.24)
    ca = mat("Calcified rim", "b8ad9d", 0.69, 0.02)
    start = object_names()

    def outer_fn(t, u):
        a = tau * u
        x, y, z = oyster_profile(t, a, top)
        layers = (0.5 + 0.5 * cos(35 * t + 1.8 * sin(5 * a) + 0.6 * cos(13 * a))) ** 2.8
        z -= (
            0.055
            + 0.08 * (1 - t * t)
            + 0.045 * layers
            + 0.016 * sin(17 * a + 5 * t) * t
        )
        c = mix(
            "525850",
            "a19a83",
            0.20
            + 0.41 * layers
            + 0.15 * sin(11 * a + 12 * t)
            + 0.12 * cos(24 * t - 0.3),
        )
        return (x, y, z), c

    def pearl_fn(t, u):
        a = tau * u
        x, y, z = oyster_profile(t, a, top)
        z += (
            0.017 * sin(26 * t + 0.4 * sin(4 * a)) * t
            + 0.013 * (0.5 + 0.5 * cos(22 * a)) ** 2 * t * t
        )
        c = mix(
            "a5aaa6",
            "f5ece0",
            0.76
            - 0.33 * t * t
            + 0.13 * sin(a * 2 + 3 * t)
            + 0.06 * cos(30 * t + 4 * a),
        )
        if 0.62 < t < 0.84:
            c = mix("a8a3b6", "eee4d8", 0.53 + 0.31 * cos(a * 3 + 7 * t))
        return (x, y, z), c

    surface(
        "Exterior growth shelves", 27, 100, outer_fn, outer, colored=True, reverse=False
    )
    surface(
        "Pearlescent inner valve", 25, 100, pearl_fn, pearl, colored=True, reverse=True
    )
    for r in (0.69, 0.77, 0.89, 0.96):
        pts = [outer_fn(r, j / 120)[0] for j in range(120)]
        tube("Growth-line rim", pts, 0.009 if r < 0.9 else 0.013, ca, 5, True)
    surface(
        "Chalky chipped shell flange",
        2,
        100,
        lambda t, u: (
            tuple(
                a + (b - a) * t for a, b in zip(outer_fn(1, u)[0], pearl_fn(1, u)[0])
            ),
            mix("92877b", "dcd3c2", t),
        ),
        outer,
        colored=True,
        smooth=False,
    )
    return start


def spirit():
    oyster_valve()
    upper = oyster_valve(True)
    # Rotate the second bowl around the back hinge, exposing both nacre faces.
    pack_group("Open upper valve", upper, (0.01, 1.05, 0.97), (1.39, 0, -0.08), 0.94)
    meat = mat("Red-tipped Arctic surf clam", "ea724b", 0.39, 0.0, tint=True, coat=0.19)

    def flesh(t, u):
        a = tau * u
        centre_x = -0.13 + 0.19 * t + 0.06 * sin(pi * t)
        centre_y = -0.49 + 0.98 * t
        w = 0.011 + 0.44 * sin(pi * t) ** 0.74 * (1.09 - 0.43 * t)
        deep = 0.024 + 0.23 * sin(pi * t) ** 0.62
        x = centre_x + w * cos(a)
        y = centre_y + 0.033 * sin(4 * a + 2 * t) * sin(pi * t)
        z = 0.15 + 0.20 * t + 0.21 * t * t + deep * sin(a)
        stain = (
            0.76 * t + 0.24 * (0.5 + 0.5 * cos(a - 0.7)) + 0.034 * sin(6 * t + 5 * a)
        )
        k = max(0, min(1, (stain - 0.36) * 3.5))
        c = mix("f6efdc", "df5644", k)
        if k > 0.55:
            c = mix("e96b50", "991e29", (k - 0.55) * 2.0 + 0.13 * cos(t * 27 + 2 * a))
        return (x, y, z), c

    surface("Two-tone surf clam foot", 50, 48, flesh, meat, colored=True)
    for i in range(3):
        u = 0.12 + i * 0.086
        pts = [
            flesh(0.24 + 0.53 * j / 25, u + 0.015 * sin(j / 25 * pi))[0]
            for j in range(26)
        ]
        tube(
            "Natural lamellar ridges",
            pts,
            lambda t: 0.001 + 0.003 * sin(pi * t),
            mat("Flesh ridges", "cc7869", 0.44),
            5,
        )
    ligament = mat("Hinge ligament", "51483e", 0.77)
    ell("Hinge", (0.03, 0.62, 0.23), (0.28, 0.11, 0.10), ligament)


def clam_leaf(name, scale, rotation, position, m, white):
    start = object_names()

    def shape(t, a):
        # Manila clams have a long, slightly triangular outline and close
        # concentric growth rings; the umbo lies near the hinge on one side.
        rr = t * (1 + 0.026 * sin(3 * a + 0.4) + 0.011 * cos(25 * a))
        return 0.268 * rr * cos(a) * (
            1 - 0.21 * sin(a)
        ) + 0.024 * t * t, 0.173 * rr * sin(a)

    def valve(t, u):
        a = u * tau
        x, y = shape(t, a)
        height = -0.086 * (1 - t * t) - 0.015 - 0.006 * cos(49 * t + 0.84 * cos(a * 7))
        bands = 0.5 + 0.5 * cos(27 * t + 1.4 * cos(a * 3) + 0.48 * cos(a * 10))
        streak = 0.5 + 0.5 * sin(22 * a + 0.55 * sin(33 * t))
        tint = mix("67513f", "d1b28c", 0.11 + 0.53 * bands + 0.24 * streak)
        return (x, y, height), tint

    def nacre(t, u):
        a = tau * u
        x, y = shape(t, a)
        v = 0.92 if t < 0.68 else max(0.17, 0.94 - (t - 0.68) * 2.4)
        if t > 0.86:
            v -= 0.11 * (0.5 + 0.5 * cos(40 * t + 0.76 * cos(a * 6)))
        return (x, y, -0.061 * (1 - t * t) + 0.004 * sin(41 * t) * t), mix(
            "827062", "f7e5c6", v
        )

    def lip(t, u):
        x, y = shape(1, u * tau)
        return (x, y, -0.015 + 0.015 * t), mix("695847", "b39a79", t)

    surface(name, 25, 60, valve, m, colored=True)
    surface("Moist shell interior", 19, 60, nacre, m, colored=True, reverse=True)
    surface(
        "Brown shell lip",
        2,
        60,
        lip,
        m,
        colored=True,
    )
    pts = [nacre(0.91, j / 72)[0] for j in range(72)]
    tube("Hinge growth band", pts, 0.0035, white, 5, True)
    pack_group(name, start, position, rotation, scale)


def noodles():
    shellmat = mat("Foil soup basin", "a0a69f", 0.31, 0.6, tint=True)
    soup = mat("Golden clam broth", "a86936", 0.2, coat=0.25)
    glass = mat("Glass noodles", "edcf90", 0.26, coat=0.18)
    paler = mat("Thin vermicelli", "f4dca5", 0.3)

    def basin(t, u):
        a = u * tau
        r = 0.41 + 0.56 * (1 - (1 - t) ** 1.4)
        r += t * (
            0.020 * cos(29 * a + 1.8 * t) + 0.013 * sin(11 * a - 3 * t)
        ) + 0.014 * sin(6 * a + 2 * t)
        z = -0.35 + 0.64 * t + 0.023 * sin(5 * a) * t + 0.018 * cos(11 * a) * t
        return (r * cos(a), 0.88 * r * sin(a), z), mix(
            "65747a",
            "dad7c8",
            0.44 + 0.20 * cos(11 * a + 2 * t) + 0.13 * cos(29 * a + t),
        )

    def inside_bowl(t, u):
        (x, y, z), shade = basin(t, u)
        return (x * 0.971, y * 0.971, z + 0.004), shade

    surface("Crumpled foil basin", 18, 120, basin, shellmat, colored=True, smooth=False)
    surface(
        "Interior foil return",
        14,
        120,
        inside_bowl,
        shellmat,
        colored=True,
        reverse=True,
    )
    surface(
        "Basin foot closure",
        1,
        48,
        lambda t, u: (0.41 * t * cos(tau * u), 0.36 * t * sin(tau * u), -0.35),
        mat("Foil underbase", "99a1a0", 0.42, 0.45),
    )
    tube(
        "Rolled foil edge",
        [basin(1, i / 144)[0] for i in range(144)],
        0.027,
        mat("Rolled foil edge", "bec2ba", 0.28, 0.64),
        7,
        True,
    )
    surface(
        "Broth",
        10,
        96,
        lambda t, u: (
            0.86 * t * cos(tau * u),
            0.74 * t * sin(tau * u),
            0.18 + 0.008 * sin(6 * u * tau + 3 * t) * t,
        ),
        soup,
        reverse=True,
    )
    rng = random.Random(1124)
    for i in range(46):
        a = rng.random() * tau
        cx = 0.45 * sqrt(rng.random()) * cos(a)
        cy = 0.36 * sqrt(rng.random()) * sin(a)
        rx = rng.uniform(0.14, 0.33)
        ry = rng.uniform(0.085, 0.20)
        rot = rng.uniform(-1.1, 1.1)
        phase = rng.random() * tau
        pts = []
        for j in range(64):
            t = j / 63
            q = phase + t * tau * 1.05
            px = rx * cos(q) + 0.03 * sin(2.45 * q + phase)
            py = ry * sin(q) + 0.025 * sin(q * 3 + phase)
            pts.append(
                (
                    cx + px * cos(rot) - py * sin(rot),
                    cy + px * sin(rot) + py * cos(rot),
                    0.204
                    + 0.030 * (0.5 + 0.5 * sin(q * 2 + phase))
                    + 0.025 * sin(pi * t)
                    + 0.0009 * i
                    - 0.044 * (1 - sin(pi * t)) ** 3,
                )
            )
        tube(
            "Translucent vermicelli",
            pts,
            rng.uniform(0.010, 0.014),
            glass if i % 4 else paler,
            6,
        )
    outer = mat("Striped clam shells", "a59882", 0.52, 0.03, tint=True)
    inner = mat("Clam rim", "ae9481", 0.43, 0.08)
    mussel = mat("Cooked clam", "deaf77", 0.41)
    for x, y, yaw, sc in [
        (-0.48, -0.14, 0.4, 1.14),
        (0.36, 0.23, -0.53, 1.03),
        (-0.24, 0.37, -0.3, 0.86),
        (0.40, -0.28, 0.87, 1.05),
    ]:
        clam_leaf(
            "Arched back valve",
            sc,
            (1.18, 0.10, yaw),
            (x - 0.06 * sin(yaw), y + 0.04, 0.43),
            outer,
            inner,
        )
        clam_leaf(
            "Lower valve",
            sc,
            (-0.15, 0.08, yaw),
            (x + 0.04 * sin(yaw), y - 0.10, 0.315),
            outer,
            inner,
        )
        ell(
            "Clam in shell",
            (x, y - 0.105, 0.319),
            (0.113 * sc, 0.074 * sc, 0.045 * sc),
            mussel,
            18,
            10,
        )
        ell(
            "Clam mantle lobe",
            (x + 0.071 * sc, y - 0.076, 0.323),
            (0.061 * sc, 0.044 * sc, 0.030 * sc),
            mat("Mantle accent", "b9864f", 0.46),
            16,
            8,
        )
    oil = mat("Chilli oil droplets", "c38642", 0.21, coat=0.35)
    for i in range(33):
        a = rng.uniform(0, tau)
        r = rng.uniform(0.45, 0.83)
        px = r * cos(a)
        py = 0.84 * r * sin(a)
        e = rng.uniform(0.006, 0.022)
        ell("Floating oil pearl", (px, py, 0.192), (e, e * 0.82, 0.004), oil, 10, 5)
    scallion = mat("Fresh scallion", "729341", 0.56)
    chili = mat("Chilli ring", "c54936", 0.53)
    for i in range(18):
        a = rng.uniform(0, tau)
        rad = 0.70 * sqrt(rng.random())
        x = rad * cos(a)
        y = 0.78 * rad * sin(a)
        ring(
            "Sliced scallion",
            (x, y),
            0.272,
            0.036,
            0.024,
            0.006,
            scallion if i % 5 else chili,
            24,
        )
