"""The two gel bells, their milk-glass skirts and the orbiting signal ribbons."""

from math import cos, exp, pi, sin, sqrt


def shoulder_familiars(body, surface, trim, loft, oval, stroke, rgb, mix, curve):
    def build_one(sign):
        blue = sign == 1
        cx = 276 + sign * 78
        cy = 226 if blue else 235
        rim = "e3e5fc" if blue else "e5efba"
        ink = "7f87ba" if blue else "9fa872"
        base = rgb("9ab7e5" if blue else "cfdb9f")
        edge = rgb("d5dcfb" if blue else "e4e8b6")
        shade = rgb("8483b9" if blue else "99a574")
        profile = [
            (-25, 0.55),
            (-22, 9),
            (-16, 18),
            (-7, 24.8),
            (3, 28.1),
            (13, 29.0),
            (17.9, 27.9),
        ]

        def section(t):
            return curve(profile, t)

        def band(t, a):
            yy, rad = section(t)
            ripple = 1 + 0.021 * cos(6 * a - 1) + 0.011 * sin(3 * a)
            x = cx + sign * (2.2 * t * t) + rad * ripple * sin(a)
            y = cy + yy + (1.25 * cos(7 * a + 0.42) + 0.9 * cos(3 * a)) * t**5
            d = rad * 0.79 * ripple * cos(a) + 0.5
            return (x, y, d)

        def sample(t, u):
            a = 2 * pi * u
            p = band(t, a)
            n = 0.48 * cos(a - 0.40) * sin(pi * t * 0.77)
            glass = max(0, min(1, 0.50 + n - 0.33 * t * t))
            color = mix(shade, base, glass)
            color = mix(color, edge, 0.40 * (1 - abs(cos(a))) ** 3 + 0.24 * t**5)
            # Handpainted jelly caustics sit inside the shell rather than a
            # plastic specular spot. Their wavy contours follow the gel volume.
            arc = t - 0.23 - 0.045 * cos(4 * a + 0.5)
            sheen = 0.24 * exp(-((arc / 0.080) ** 2)) * (0.5 + 0.5 * cos(a + 0.68)) ** 3
            shade_band = 0.16 * exp(-(((t - 0.57 - 0.12 * cos(3 * a)) / 0.16) ** 2))
            color = mix(color, shade, shade_band)
            color = mix(color, edge, sheen)
            return p, color

        body.surface("Asymmetric jelly bell", 42, 88, sample, surface, reverse=True)

        for flank in (-1, 1):
            contour = []
            for k in range(30):
                t = k / 29
                a = flank * 1.52
                x, y, d = band(t, a)
                contour.append(
                    (x + 0.14 * flank, y, d + 0.34, max(0.1, sin(pi * t) ** 0.55))
                )
            stroke(body, contour, ink, 0.7, mat=trim, steps=44, sides=6)

        def front(dx, dy):
            lo, hi = 0.0, 1.0
            for _ in range(13):
                md = (lo + hi) / 2
                if section(md)[0] < dy:
                    lo = md
                else:
                    hi = md
            t = (lo + hi) / 2
            radius = section(t)[1]
            nx = min(0.99, max(-0.99, (dx - sign * 2.2 * t * t) / max(1, radius)))
            return (cx + dx, cy + dy, 0.5 + 0.79 * radius * sqrt(1 - nx * nx) + 0.42)

        def line(points, tint, r=0.55):
            path = [(*front(x, y), weight) for x, y, weight in points]
            stroke(body, path, tint, r, mat=trim, steps=3 * (len(path) - 1), sides=5)

        # A scalloped band with alternating long/short semitranslucent petals.
        def skirt(t, u):
            a = 2 * pi * u
            bulb = 0.5 + 0.5 * cos(8 * a + 0.27)
            radius = 28.7 + 2.6 * sin(pi * t) + 1.8 * bulb * t - 1.1 * t * t
            x = cx + 2.3 * sign + radius * sin(a)
            yy = cy + 15.4 + 1.8 * cos(7 * a + 0.42) + t * (4.7 + 3.9 * bulb)
            d = 0.79 * radius * cos(a) + 0.44
            color = mix(edge, base, 0.1 + 0.38 * t + 0.16 * (1 - bulb))
            if t > 0.91:
                color = mix(color, rgb(ink), 0.42)
            return (x, yy, d), color

        body.surface("Scalloped veil", 10, 112, skirt, surface, reverse=True)
        for i in range(9):
            a = 2 * pi * i / 9 + 0.15
            px = cx + 2.2 * sign + 22.2 * sin(a)
            y = cy + 19.4 + 1.3 * cos(3 * a) + 1.75 * cos(5 * a)
            oval(
                body,
                px,
                y,
                17.6 * cos(a),
                5.55,
                5.15 + 1.35 * cos(i * 2),
                4.4,
                rim,
                trim,
            )
        # Clear cheek callouts sit on the dome surface, with two different
        # identifying motifs drawn at constant distance above the curved shell.
        if blue:
            oval_points = [
                (-13 + 11 * cos(2 * pi * i / 28), 5 + 10 * sin(2 * pi * i / 28), 0.72)
                for i in range(29)
            ]
            line(oval_points, "d9e5ff", 0.64)
            for dx, dy, radius, lean in [
                (10, -8, 9.35, -0.14),
                (-8, -15, 2.65, 0.23),
                (19, 5, 2.7, -0.4),
            ]:
                path = []
                for k in range(11):
                    a = k * pi / 5 - pi / 2 + lean
                    rr = radius * (1 if k % 2 == 0 else 0.49)
                    path.append((dx + rr * cos(a), dy + rr * sin(a), 0.82))

                def star_fill(t, u, path=path, dx=dx, dy=dy):
                    x, y, _ = path[round(10 * u) % 10]
                    px, py, pd = front(dx + (x - dx) * t, dy + (y - dy) * t)
                    return (px, py, pd + 0.10), "aac3ea"

                body.surface("Star under glass", 3, 10, star_fill, surface)
                line(path, "e0eaff", 0.8 if radius > 4 else 0.44)
            line(
                [
                    (-1, 6, 0.65),
                    (0.2, 8, 1),
                    (2.1, 8.6, 1),
                    (4.6, 7.1, 0.9),
                    (6.1, 8.8, 0.85),
                    (7.6, 8.3, 0.4),
                ],
                "7b81b1",
                0.7,
            )
        else:
            line(
                [
                    (-20, -7, 0.4),
                    (-15, -8, 1),
                    (-7, -5.4, 1),
                    (0, -3.1, 1),
                    (2.4, -2, 1),
                    (1.6, 0.8, 1),
                    (-0.8, 4, 1),
                    (-3.7, 4.1, 1),
                    (-12, -0.1, 1),
                    (-19, -1.3, 1),
                    (-23, -1, 0.5),
                ],
                "98ab72",
                0.75,
            )
            line([(-10, -2, 0.3), (-3, 0.5, 0.65), (0, 1, 0.3)], "dae4a9", 0.62)
            line([(7, 6, 0.6), (8.6, 7.2, 0.85), (10.5, 6.1, 0.55)], "9ca980", 0.51)
        lip = [band(1, 2 * pi * i / 68) for i in range(69)]
        stroke(body, lip, rim, 0.68, mat=trim, steps=80, sides=5)
        highlight = [
            (-15, -13, 0.05),
            (-12, -16, 1),
            (-8, -18.7, 0.9),
            (-4.5, -19.8, 0.08),
        ]
        line(highlight, "ececfd" if blue else "eef3cd", 0.8)
        # The frill's dark scalloped outline and milky inner fold distinguish
        # the soft translucent bell from a smooth spherical pendant.
        for t, tint, r in ((0.52, rim, 0.37), (1.0, ink, 0.57)):
            lobe = []
            for k in range(97):
                pt, _ = skirt(t, k / 96)
                lobe.append(pt)
            stroke(body, lobe, tint, r, mat=trim, steps=105, sides=5)
        # Ribbons orbit from behind the ear to below the free edge of the bell.
        # They swing up and down the shoulder instead of circling one latitude.
        paths = [
            [
                (-18, -32, -10, 0.3),
                (0, -31, -26, 0.75),
                (29, -25, -27, 1),
                (47, -16, -16, 1),
                (55, -4, -3, 1),
                (48, 9, 15, 1),
                (23, 17, 27, 0.9),
                (8, 22, 24, 0.55),
            ],
            [
                (-16, 8, 16, 0.2),
                (-3, 19, 27, 0.62),
                (17, 31, 29, 1),
                (37, 36, 17, 1),
                (46, 31, 1, 0.96),
                (39, 18, -18, 0.9),
                (22, 8, -22, 0.35),
            ],
        ]
        for pts in paths:
            chain = [(cx + sign * x, cy + y, d, w) for x, y, d, w in pts]
            stroke(body, chain, ink, 1.8, mat=trim, steps=45, sides=8)
            stroke(
                body,
                [(x, y - 0.38, d + 0.65, w) for x, y, d, w in chain],
                rim,
                1.35,
                mat=trim,
                steps=45,
                sides=8,
            )

    for sign in (-1, 1):
        build_one(sign)
