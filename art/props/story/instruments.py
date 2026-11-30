"""Stationery, instrument telltales and two detachable enterprise disk assemblies."""

from math import cos, pi, sin, tau

from geometry import (
    box,
    cylinder,
    ell,
    mat,
    mesh,
    object_names,
    pack_group,
    surface,
    tube,
    upright_label,
)


def screw(name, x, y, z, r, metal, cut, axis="Y"):
    cylinder(name, (x, y, z), r, 0.012, metal, 16, axis=axis)
    # Six-lobe recess, printed into the face as actual dark geometry.
    shape = []
    for j in range(24):
        a = tau * j / 24
        rr = r * (0.32 + 0.12 * cos(6 * a))
        shape.append(
            (x + rr * cos(a), y - 0.007, z + rr * sin(a))
            if axis == "Y"
            else (x + rr * cos(a), y + rr * sin(a), z + 0.007)
        )
    mesh("Six-lobe drive", shape, [tuple(range(24))], cut)


def verdict():
    paper = mat("Warm repeatedly handled forms", "ded9cc", 0.86)
    ink = mat(
        "Verdict form with graphite overwriting",
        "ffffff",
        0.85,
        ink="verdict-print.jpg",
    )
    nickel = mat("Bent nickel wire", "aeb6b8", 0.30, 0.65)

    def page(x, z, i):
        # Rolled lower right and uneven paper edges cast shadows on the leaves below.
        ox = x - 0.007 * i
        oz = z - 0.010 * i
        curl = 0.115 * max(0, (x + 0.01) / 0.74) ** 2 * max(0, (-z - 0.22) / 0.7) ** 2
        bow = 0.018 * sin(2.6 * z + 0.5 * x) + 0.014 * x * z
        return (ox + 0.006 * sin(3 * z + i), -0.023 + i * 0.011 + curl + bow, oz)

    for i in reversed(range(5)):
        surface(
            "Handled form leaf",
            20,
            16,
            lambda t, u, i=i: page((u - 0.5) * 1.52, (t - 0.5) * 1.83, i),
            ink if i == 0 else paper,
            wrap=False,
            print_uv=i == 0,
        )
    # A rolled paperclip is offset from the scrawled questions.
    pts = [
        (-0.54, -0.056, 0.79),
        (-0.54, -0.063, 0.88),
        (-0.53, -0.047, 0.934),
        (-0.50, 0.004, 0.94),
        (-0.492, 0.046, 0.918),
        (-0.492, 0.046, 0.78),
        (-0.474, 0.046, 0.756),
        (-0.454, 0.043, 0.78),
        (-0.454, 0.042, 0.905),
        (-0.441, 0.012, 0.949),
        (-0.420, -0.035, 0.949),
        (-0.410, -0.054, 0.917),
        (-0.410, -0.056, 0.76),
    ]
    tube("Wire paperclip", pts, 0.008, nickel, 8)


def guidebook():
    cloth = mat("Tea-brown cloth binding", "71503d", 0.87)
    gold = mat("Worn foil stamp", "b49866", 0.50, 0.24)
    end = mat("Brown lining paper", "ae8c68", 0.89)
    leaves = mat("Ivory paper block", "ddd0aa", 0.87)
    textile = mat("Woven ribbon marker", "9b594f", 0.76)
    cover = mat("Linen cover lettering", "ffffff", 0.82, ink="guide-cover.jpg")
    box("Closed sewn paper block", (0.015, 0, 0.01), (1.12, 0.26, 1.59), leaves, 0.032)
    for y, hue in [(-0.154, cloth), (0.154, cloth)]:
        box("Linen board", (0.001, y, 0), (1.25, 0.035, 1.73), hue, 0.022)
        box(
            "Pasted endpaper",
            (0.015, y + (0.021 if y < 0 else -0.021), 0),
            (1.19, 0.009, 1.665),
            end,
            0.005,
        )
    upright_label("Front cloth artwork", 0, -0.1725, 0, 1.197, 1.682, cover)
    # The rounded back spine is subtly thicker than the closed fore-edge.
    surface(
        "Rounded cloth spine",
        1,
        30,
        lambda t, u: (
            -0.598 - 0.105 * sin(pi * u),
            0.173 * cos(pi * u),
            -0.86 + 1.72 * t,
        ),
        cloth,
        wrap=False,
    )
    for z in (-0.70, -0.67, 0.64, 0.67):
        tube(
            "Stamped spine line",
            [
                (-0.600 - 0.106 * sin(pi * i / 22), 0.174 * cos(pi * i / 22), z)
                for i in range(23)
            ],
            0.004,
            gold,
            5,
        )
    for i in range(29):
        y = -0.126 + i * 0.009
        line = mat("Gather edges", "aa997f" if i % 5 == 1 else "c1b39b", 0.86)
        tube(
            "Paper signature edge",
            [(0.578, y, -0.75), (0.579, y + 0.001, 0.10), (0.577, y, 0.754)],
            0.0014,
            line,
            4,
        )
    for i in range(11):
        y = -0.113 + i * 0.023
        tube(
            "Folded leaves",
            [(-0.50, y, 0.807), (-0.22, y + 0.002, 0.807), (0.51, y, 0.808)],
            0.0018,
            end,
            4,
        )
    mesh(
        "Notched cloth bookmark",
        [
            (0.21, -0.025, -0.79),
            (0.3, -0.025, -0.79),
            (0.316, -0.027, -1.0),
            (0.265, -0.035, -0.972),
            (0.232, -0.032, -1.008),
        ],
        [(4, 3, 2, 1, 0)],
        textile,
    )


def lamp():
    body = mat("Black automotive ABS", "333940", 0.62)
    rubber = mat("Compression gasket", "252a2e", 0.81)
    bezel = mat("Anodised instrument bezel", "57616a", 0.35, 0.26)
    lens = mat("Smoked instrument glass", "272e36", 0.20, 0.13, coat=0.28)
    amber = mat("Amber warning LED", "ffae29", 0.35, glow=0.75)
    red = mat("Red lift LED", "eb5545", 0.35, glow=0.65)
    steel = mat("Instrument fixings", "9da4a3", 0.37, 0.58)
    box("Sealed ABS module", (0, 0, 0), (1.74, 0.43, 1.17), body, 0.115)
    box("Silicone lens gasket", (0, -0.220, 0), (1.69, 0.075, 1.10), rubber, 0.09)
    box("Silver graphite bezel", (0, -0.25, 0), (1.63, 0.085, 1.05), bezel, 0.078)
    box("Smoked polycarbonate face", (0, -0.293, 0), (1.51, 0.046, 0.922), lens, 0.062)
    for side in (-1, 1):
        box(
            "Ear joining web",
            (side * 0.894, 0.029, -0.033),
            (0.15, 0.13, 0.20),
            body,
            0.038,
        )
        surface(
            "Mounting eye",
            1,
            40,
            lambda t, u, side=side: (
                side * 0.976 + (0.096 - 0.038 * t) * cos(u * tau),
                -0.041,
                -0.033 + (0.096 - 0.038 * t) * sin(u * tau),
            ),
            bezel,
        )
        surface(
            "Bolt clearance",
            1,
            40,
            lambda t, u, side=side: (
                side * 0.976 + 0.058 * cos(u * tau),
                -0.041 + 0.099 * t,
                -0.033 + 0.058 * sin(u * tau),
            ),
            body,
        )
        surface(
            "Ear outer rim",
            1,
            40,
            lambda t, u, side=side: (
                side * 0.976 + 0.096 * cos(u * tau),
                -0.041 + 0.095 * t,
                -0.033 + 0.096 * sin(u * tau),
            ),
            body,
        )

    def led(name, path, m, r=0.014, closed=False):
        return tube(name, [(x, -0.321, z) for x, z in path], r, m, 7, closed)

    cx = -0.29
    cz = 0.0
    outline = []
    for i in range(12):
        for f, r in [
            (0, 0.231),
            (0.16, 0.232),
            (0.21, 0.285),
            (0.56, 0.285),
            (0.63, 0.232),
            (0.96, 0.231),
        ]:
            a = tau * (i + f) / 12
            outline.append((cx + cos(a) * r, cz + sin(a) * r))
    led("Gear telltale", outline, amber, 0.021, True)
    led("Temperature probe", [(cx, cz - 0.072), (cx, cz + 0.115)], amber, 0.020)
    for y in (0.054, 0.092):
        led(
            "Temperature dial notch", [(cx, cz + y), (cx + 0.058, cz + y)], amber, 0.012
        )
    ell("Thermometer bulb", (cx, -0.323, cz - 0.09), (0.054, 0.013, 0.055), amber)
    led("Vertical separator", [(0.102, -0.342), (0.102, 0.34)], bezel, 0.007)
    led(
        "Lifted vehicle outline",
        [
            (0.18, 0.173),
            (0.20, 0.233),
            (0.284, 0.247),
            (0.329, 0.302),
            (0.474, 0.306),
            (0.529, 0.25),
            (0.60, 0.233),
            (0.616, 0.177),
            (0.553, 0.161),
            (0.526, 0.191),
            (0.492, 0.19),
            (0.467, 0.162),
            (0.306, 0.162),
            (0.279, 0.193),
            (0.246, 0.195),
            (0.231, 0.165),
            (0.18, 0.173),
        ],
        red,
        0.011,
    )
    for x in (0.344, 0.457):
        led("Lift arm", [(x, 0.141), (x, 0.092)], red, 0.009)
    led("Lift sill", [(0.259, 0.087), (0.547, 0.087)], red, 0.011)
    coil = [(0.178, -0.148), (0.218, -0.147)]
    for i in range(65):
        t = i / 64
        coil.append(
            (
                0.229 + 0.316 * t + 0.047 * sin(t * 4 * pi),
                -0.204 + 0.059 * cos(t * 4 * pi),
            )
        )
    coil.extend([(0.571, -0.143), (0.629, -0.143)])
    led("Coil telltale", coil, amber, 0.012)
    for x in (-0.694, 0.694):
        for z in (-0.394, 0.393):
            screw("Face retainers", x, -0.318, z, 0.022, steel, rubber)
    for i in range(9):
        box(
            "Rear rib",
            (-0.58 + i * 0.145, 0.231, 0.059),
            (0.035, 0.034, 0.57),
            body,
            0.008,
        )
    box("Plug shroud", (0, 0.276, -0.31), (0.58, 0.17, 0.25), rubber, 0.036)
    box("Keyed socket opening", (0, 0.362, -0.31), (0.49, 0.016, 0.17), body, 0.020)
    for i in range(6):
        box(
            "Connector blade",
            (-0.181 + 0.071 * i, 0.375, -0.31),
            (0.026, 0.036, 0.070),
            steel,
            0.003,
        )


def drive_unit(idx):
    before = object_names()
    chassis = mat("Die-cast disk chassis", "3b4244", 0.54, 0.34)
    plate = mat("Galvanised steel lid", "bdc4c4", 0.39, 0.64)
    rim = mat("Stamped perimeter", "d1d6d2", 0.35, 0.64)
    seam = mat("Disk gasket", "292f30", 0.81)
    ink = mat("Torx recess", "20282b", 0.71)
    m = mat(f"Disk label {idx}", "ffffff", 0.78, ink=f"drive-label-{idx}.jpg")
    # Lid faces -Y, so both unit labels are readable from the inventory camera.
    box("Enterprise 3.5-inch chassis", (0, 0, 0), (1.37, 0.30, 1.92), chassis, 0.063)
    box("Rubber gasket", (0, -0.148, 0), (1.349, 0.034, 1.902), seam, 0.050)
    box("Stamped steel cover", (0, -0.17, 0), (1.326, 0.042, 1.871), plate, 0.055)
    outline = [
        (-0.593, -0.806),
        (-0.593, 0.766),
        (-0.531, 0.848),
        (0.478, 0.848),
        (0.575, 0.756),
        (0.575, 0.42),
        (0.462, 0.314),
        (0.506, 0.198),
        (0.589, 0.14),
        (0.594, -0.658),
        (0.515, -0.823),
        (-0.593, -0.806),
    ]
    tube("Pressed seal bead", [(x, -0.197, z) for x, z in outline], 0.014, rim, 6)
    for rx, rz in ((0.484, 0.466), (0.449, 0.433)):
        points = []
        for i in range(49):
            a = -2.60 + (2.94 * i / 48)
            points.append((0.038 + rx * cos(a), -0.192, -0.305 + rz * sin(a)))
        tube("Pressed platter arc", points, 0.010, rim, 6)
    upright_label("Service label", -0.016, -0.210, 0.237, 0.928, 1.115, m)
    for x, z in [
        (-0.574, -0.767),
        (0.558, -0.754),
        (-0.584, 0.0),
        (0.57, 0.0),
        (-0.571, 0.784),
        (0.566, 0.766),
        (0.421, -0.558),
    ]:
        screw("Lid screw", x, -0.203, z, 0.039, rim, ink)
    brass = mat("Connector gold", "d1b572", 0.4, 0.46)
    pcb = mat("Drive controller PCB", "35665e", 0.54, 0.08)
    cylinder(
        "Spindle bearing housing",
        (0, 0.157, 0.436),
        0.224,
        0.020,
        chassis,
        48,
        axis="Y",
    )
    cylinder("Motor seal", (0, 0.172, 0.436), 0.135, 0.024, plate, 40, axis="Y")
    cylinder("Spindle axle", (0, 0.187, 0.436), 0.055, 0.015, seam, 32, axis="Y")
    for j in range(7):
        a = j * tau / 7
        tube(
            "Die cast spider web",
            [
                (0.17 * cos(a), 0.169, 0.436 + 0.17 * sin(a)),
                (0.37 * cos(a), 0.161, 0.436 + 0.37 * sin(a)),
            ],
            0.012,
            chassis,
            6,
        )
    for x in (-0.48, 0.48):
        cylinder("Chassis pocket", (x, 0.155, 0.69), 0.056, 0.014, seam, 24, axis="Y")
    box("Controller board", (0, 0.158, -0.32), (1.18, 0.028, 0.90), pcb, 0.035)
    for x, z, sw, sh in [
        (-0.22, -0.29, 0.30, 0.33),
        (0.21, -0.43, 0.23, 0.16),
        (0.25, -0.12, 0.12, 0.13),
    ]:
        box("Controller IC", (x, 0.182, z), (sw, 0.035, sh), ink, 0.009)
        for j in range(8):
            for side in (-1, 1):
                box(
                    "Lead",
                    (x + side * (sw / 2 + 0.009), 0.176, z + (j - 3.5) * sh / 9),
                    (0.035, 0.017, 0.009),
                    rim,
                )
    trace = mat("Board solder mask traces", "508077", 0.60, 0.08)
    for lane in range(8):
        d = lane * 0.015
        tube(
            "Copper routing",
            [
                (-0.39 + d, 0.174, 0.094),
                (-0.39 + d, 0.174, -0.019),
                (-0.28 + d, 0.174, -0.13),
                (-0.19 + d, 0.174, -0.13),
            ],
            0.0027,
            trace,
            4,
        )
        tube(
            "Controller signal bus",
            [
                (0.03, 0.175, -0.35 + d),
                (0.078 + d, 0.175, -0.35 + d),
                (0.14 + d, 0.175, -0.41 + d),
            ],
            0.0025,
            trace,
            4,
        )
    for x, z in [(-0.53, -0.60), (0.53, -0.60), (-0.53, 0.047), (0.53, 0.047)]:
        cylinder("Plated through via", (x, 0.175, z), 0.019, 0.007, brass, 12, axis="Y")
        cylinder("Ground via bore", (x, 0.180, z), 0.010, 0.005, ink, 12, axis="Y")
    for i in range(22):
        x = -0.49 + (i % 11) * 0.092
        z = -0.58 + ((i // 11) * 0.1)
        box("Surface components", (x, 0.180, z), (0.043, 0.018, 0.023), brass, 0.003)
    for count, x0 in [(7, -0.457), (15, -0.057)]:
        width = count * 0.041 + 0.036
        box(
            "L-key connector",
            (x0 + width / 2, 0.058, -0.966),
            (width, 0.123, 0.080),
            ink,
            0.011,
        )
        box(
            "Connector tongue",
            (x0 + width / 2, 0.012, -1.002),
            (width - 0.025, 0.026, 0.045),
            chassis,
            0.005,
        )
        for j in range(count):
            box(
                "SATA contacts",
                (x0 + 0.029 + j * 0.041, 0.009, -1.026),
                (0.024, 0.038, 0.014),
                brass,
                0.002,
            )
    for side in (-1, 1):
        for z in (-0.66, 0.52):
            cylinder(
                "Side mounting thread",
                (side * 0.687, 0.03, z),
                0.044,
                0.016,
                ink,
                24,
                axis="X",
            )
    return before


def drives():
    group = drive_unit(2)
    pack_group("Archive disk B", group, (-0.19, 0.17, 0.12), (0.11, -0.12, -0.18))
    group = drive_unit(1)
    pack_group("Archive disk A", group, (0.16, -0.155, -0.06), (0.05, 0.12, 0.03))
