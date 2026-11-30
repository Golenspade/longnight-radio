"""First-person prop performances, authored in Blender scene coordinates.

blender -b -P story.py -- MODELS_DIR NATIVE_BLEND_DIR OUTPUT_DIR item [item...]
"""

import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import studio

MODELS, NATIVE, OUTPUT = map(
    Path, sys.argv[sys.argv.index("--") + 1 : sys.argv.index("--") + 4]
)
FRAMES = 84
D = math.radians
TAU = math.tau


def empty(label):
    obj = bpy.data.objects.new(label, None)
    bpy.context.collection.objects.link(obj)
    return obj


def color(code):
    def linear(v):
        return v / 12.92 if v < 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    return tuple(linear(int(code[k : k + 2], 16) / 255) for k in (0, 2, 4)) + (1,)


def mat(name, code, rough=0.48, metal=0, emission=0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = color(code)
    b = m.node_tree.nodes.get("Principled BSDF")
    for socket, value in [
        ("Base Color", color(code)),
        ("Roughness", rough),
        ("Metallic", metal),
        ("Emission Color", color(code)),
        ("Emission Strength", emission),
    ]:
        b.inputs[socket].default_value = value
    return m


def objmesh(name, v, f, m, parent=None, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(v, [], f)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(m)
    for p in data.polygons:
        p.use_smooth = smooth
    if parent:
        obj.parent = parent
    return obj


def cube(name, p, size, m, bevel=0.018, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p)
    o = bpy.context.object
    o.name = name
    o.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    if bevel:
        mod = o.modifiers.new("Pressed corner", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod = o.modifiers.new("Sheet normals", "WEIGHTED_NORMAL")
    if parent:
        o.parent = parent
    return o


def orb(name, p, radii, m, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, location=p)
    o = bpy.context.object
    o.name = name
    o.scale = radii
    o.data.materials.append(m)
    for face in o.data.polygons:
        face.use_smooth = True
    if parent:
        o.parent = parent
    return o


def curve(name, coords, width, m, parent=None, cyclic=False):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    c.resolution_u = 3
    c.bevel_depth = width
    c.bevel_resolution = 2
    s = c.splines.new("POLY")
    s.points.add(len(coords) - 1)
    for i, (p, co) in enumerate(zip(s.points, coords)):
        p.co = (*co, 1)
        p.radius = (
            1 if cyclic else (0.70 + 0.30 * math.sin(math.pi * i / (len(coords) - 1)))
        )
    s.use_cyclic_u = cyclic
    o = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def pose(o, f, pos=None, rot=None, scale=None):
    for name, v in [("location", pos), ("rotation_euler", rot), ("scale", scale)]:
        if v is None:
            continue
        setattr(o, name, (v,) * 3 if isinstance(v, (int, float)) else v)
        o.keyframe_insert(data_path=name, frame=f)


def keyed(o, keys):
    for f, p, r, s in keys:
        pose(o, f, p, r, s)
    return o


def show(o, start, end):
    for f, s in [
        (1, 0),
        (max(1, start - 1), 0),
        (start, 1),
        (end, 1),
        (min(FRAMES + 1, end + 1), 0),
    ]:
        o.hide_render = not s
        o.keyframe_insert(data_path="hide_render", frame=f)


def prop(key, size):
    normalized, parts = studio.load_prop(
        MODELS / (key + ".glb"), key, size=size, center=(0, 0, 0)
    )
    root = empty(key + " performance")
    normalized.parent = root
    return root, parts


def native(key):
    with bpy.data.libraries.load(str(NATIVE / (key + ".blend")), link=False) as (
        src,
        dst,
    ):
        dst.objects = list(src.objects)
    objects = [o for o in dst.objects if o]
    for o in objects:
        bpy.context.collection.objects.link(o)
    return objects


def parent_keep(o, root):
    bpy.context.view_layer.update()
    old = o.matrix_world.copy()
    o.parent = root
    o.matrix_world = old


def tent(name, keys, side=-1, rad=0.1):
    # Wrist and elbow remain outside the lower corners. The tip curls over the
    # contact point rather than stopping at the edge of the object.
    poses = []
    for f, (x, y, z) in keys:
        pts = [
            (side * 1.58, -2.00, -0.29),
            (side * 1.09, -1.52, 0.04),
            (x + 0.38 * side, y - 0.32, z - 0.14),
            (x + 0.15 * side, y - 0.076, z - 0.045),
            (x, y, z),
            (x - 0.045 * side, y + 0.040, z + 0.059),
        ]
        poses.append((f, pts))
    return studio.tentacle(name, poses, radius=rad)


def flash(name, keys, power=40, shade=(1, 0.43, 0.13)):
    l = bpy.data.lights.new(name, "POINT")
    l.energy = 0
    l.color = shade
    l.shadow_soft_size = 0.23
    o = bpy.data.objects.new(name, l)
    bpy.context.collection.objects.link(o)
    for frame, loc, strength in keys:
        o.location = loc
        o.keyframe_insert(data_path="location", frame=frame)
        l.energy = power * strength
        l.keyframe_insert(data_path="energy", frame=frame)
    return o


def sparks(name, loc, first, n=12, shade="ffc07b", spread=0.44):
    rng = random.Random(71)
    m = mat(name + " hot fleck", shade, 0.24, 0.18, 3.3)
    for i in range(n):
        v = Vector(
            (rng.uniform(-1, 1), rng.uniform(-0.75, 0.45), rng.uniform(0.30, 1.0))
        ).normalized()
        o = orb(name, loc, (1, 1, 1), m)
        end = first + rng.randint(8, 20)
        s = rng.uniform(0.009, 0.026)
        p = Vector(loc)
        pose(o, first - 1, p, scale=0)
        pose(o, first, p, scale=(s * 0.47, s * 0.4, s * 1.3))
        pose(o, first + 5, p + v * spread * 0.45, scale=(s * 0.7, s * 0.4, s * 1.8))
        pose(o, end, p + v * spread - Vector((0, 0, 0.10)), scale=0)


def machine():
    root = empty("Bay maintenance compressor")
    steel = mat("Dark teal enamel", "344c51", 0.39, 0.59)
    lip = mat("Service hatch seal", "182930", 0.54, 0.12)
    edges = mat("Scuffed metal bead", "899da1", 0.35, 0.72)
    on = mat("Machine cyan displays", "70e1dc", 0.27, 0.06, 2.5)
    off = mat("Unpowered glass", "1b3035", 0.28, 0.17)
    orange = mat("Warning amber", "ffc377", 0.28, 0.16, 2.1)
    cube("Maintenance cabinet", (0, 0, 0.61), (1.30, 0.43, 1.23), steel, 0.072, root)
    cube(
        "Bolted control panel", (0, -0.234, 0.69), (1.15, 0.068, 0.89), lip, 0.035, root
    )
    cube("Console face", (0, -0.276, 0.70), (1.08, 0.028, 0.84), steel, 0.029, root)
    for x in (-0.49, 0.49):
        for z in (0.33, 1.07):
            orb(
                "Captive panel screw",
                (x, -0.298, z),
                (0.019, 0.010, 0.019),
                edges,
                root,
            )
    for i in range(8):
        cube(
            "Air inlet louvre",
            (-0.452 + i * 0.074, -0.296, 0.403),
            (0.037, 0.024, 0.166),
            lip,
            0.014,
            root,
        )
    cube(
        "Phosphor housing",
        (-0.174, -0.301, 0.820),
        (0.561, 0.034, 0.270),
        lip,
        0.018,
        root,
    )
    cube(
        "Black display",
        (-0.174, -0.324, 0.820),
        (0.519, 0.010, 0.212),
        off,
        0.009,
        root,
    )
    waveform = [
        (
            -0.409 + i * 0.014,
            -0.334,
            0.82
            + 0.018 * math.sin(i * 0.37)
            + 0.061 * math.exp(-(((i - 12) / 2.2) ** 2))
            - 0.044 * math.exp(-(((i - 15) / 1.4) ** 2)),
        )
        for i in range(34)
    ]
    trac = curve("Running oscilloscope trace", waveform, 0.008, on, root)
    for i in range(4):
        cube(
            "Bulb socket",
            (0.235 + 0.059 * i, -0.303, 0.962),
            (0.042, 0.025, 0.036),
            off,
            0.008,
            root,
        )
        lit = cube(
            "Power good lamp",
            (0.235 + 0.059 * i, -0.323, 0.962),
            (0.029, 0.012, 0.022),
            orange if i == 0 else on,
            0.004,
            root,
        )
        show(lit, 1, 40 + i % 2)
    cube(
        "Breaker mount", (0.315, -0.311, 0.69), (0.215, 0.056, 0.268), lip, 0.021, root
    )
    breaker = cube(
        "Breaker handle",
        (0.315, -0.363, 0.72),
        (0.159, 0.079, 0.085),
        edges,
        0.017,
        root,
    )
    keyed(
        breaker,
        [
            (1, None, (-0.27, 0, 0), None),
            (39, None, (-0.27, 0, 0), None),
            (42, (0.315, -0.37, 0.654), (0.71, 0, 0), None),
            (46, (0.315, -0.361, 0.662), (0.53, 0, 0), None),
        ],
    )
    show(trac, 1, 41)
    for x in (-0.45, 0.45):
        cube("Anti-vibration foot", (x, 0, 0.02), (0.21, 0.45, 0.095), lip, 0.03, root)
    return root


def fault_lamp():
    rig = machine()
    keyed(
        rig,
        [
            (1, (0.42, 0.56, 0.004), (0, 0, -0.11), 1),
            (37, (0.42, 0.56, 0.004), (0, 0, -0.11), 1),
            (38, (0.435, 0.59, 0.019), (0.056, -0.033, -0.075), 1),
            (40, (0.39, 0.55, 0.007), (-0.048, 0.033, -0.137), 1),
            (42, (0.434, 0.55, 0.009), (0.026, -0.019, -0.088), 1),
            (47, (0.42, 0.56, 0.004), (0, 0, -0.11), 1),
        ],
    )
    o, _ = prop("fault-lamp", 0.85)
    keyed(
        o,
        [
            (1, (-0.48, -0.79, 0.78), (0.06, 0.02, -0.23), 1),
            (13, (-0.37, -0.58, 0.85), (0.00, 0.05, -0.14), 1),
            (22, (-0.83, -0.96, 0.61), (0.24, -0.20, -0.46), 1),
            (25, (-0.76, -0.81, 0.75), (0.12, -0.12, -0.26), 1),
            (32, (-0.14, -0.21, 1.17), (-0.39, 0.29, -0.11), 1),
            (38, (0.37, 0.204, 0.84), (-0.13, 0.17, -0.10), 1),
            (42, (0.18, -0.02, 0.70), (0.41, -0.43, -0.48), 1),
            (49, (-0.05, -0.21, 0.28), (1.01, -0.27, -0.54), 1),
            (55, (-0.16, -0.28, 0.124), (1.48, 0.02, -0.47), 1),
            (64, (-0.18, -0.29, 0.107), (1.56, 0.00, -0.47), 1),
        ],
    )
    tent(
        "Throwing arm",
        [
            (1, (-0.72, -0.72, 0.61)),
            (13, (-0.65, -0.54, 0.70)),
            (22, (-1.07, -0.86, 0.48)),
            (25, (-0.90, -0.77, 0.62)),
            (32, (-0.07, -0.25, 0.96)),
            (40, (-0.50, -0.51, 0.60)),
            (53, (-1.18, -1.27, 0.12)),
            (84, (-1.42, -1.52, -0.10)),
        ],
        -1,
        0.107,
    )
    sparks("Breaker contacts", (0.38, 0.25, 0.91), 38, 12, spread=0.32)
    flash(
        "Contact arc",
        [
            (36, (0.4, 0.24, 0.9), 0),
            (38, (0.4, 0.24, 0.9), 1),
            (40, (0.4, 0.24, 0.9), 0),
            (41, (0.4, 0.24, 0.9), 0.25),
            (43, (0.4, 0.24, 0.9), 0),
        ],
        22,
        (0.52, 0.89, 1),
    )


def tongue_mesh():
    flesh = mat("Cosmic cat • rose tongue", "d98592", 0.39)
    flesh.node_tree.nodes["Principled BSDF"].inputs[
        "Subsurface Weight"
    ].default_value = 0.12
    n = 29
    rings = 16
    vs = []
    faces = []
    for k in range(rings):
        t = k / (rings - 1)
        w = 0.135 * (1 - 0.25 * t) * (min(1, (1 - t) * 5) ** 0.58 + 0.013)
        for j in range(n):
            a = TAU * j / n
            x = w * math.cos(a)
            y = t
            z = 0.038 * math.sin(a) * (1 - 0.36 * t) + 0.019 * math.cos(math.pi * t)
            if math.sin(a) > 0.4:
                z -= 0.009 * math.exp(-((x / 0.018) ** 2))
            vs.append((x, y, z))
            if k:
                lo = (k - 1) * n + j
                hi = (k - 1) * n + (j + 1) % n
                faces.append((lo, hi, hi + n, lo + n))
    faces.append(tuple(reversed(range(n))))
    faces.append(tuple(range((rings - 1) * n, rings * n)))
    return objmesh("Soft tongue with shallow midline", vs, faces, flesh, smooth=True)


def summer_spirit():
    clam, parts = prop("summer-spirit", 1.43)
    keyed(
        clam,
        [
            (1, (0.08, 0.06, 0.70), (0.03, 0, -0.09), 0.88),
            (13, (0.06, -0.03, 0.71), (0.02, 0.02, -0.12), 0.94),
            (30, (0.03, -0.73, 0.96), (0.15, 0.015, -0.06), 1.0),
            (43, (0.03, -0.82, 1.00), (0.17, -0.015, -0.06), 1.0),
            (50, (0.028, -0.77, 0.975), (0.12, 0.018, -0.07), 1.0),
            (58, (0.03, -0.70, 0.91), (0.09, 0, -0.09), 0.96),
            (64, (0.03, -0.64, 0.89), (0.08, 0, -0.10), 0.92),
            (70, (0.03, -0.61, 0.89), (0.08, -0.08, -0.13), 0.00),
            (84, (0.03, -0.61, 0.89), (0.08, -0.08, -0.13), 0),
        ],
    )
    tent(
        "Holding lower oyster valve",
        [
            (1, (-0.39, 0.00, 0.43)),
            (13, (-0.40, -0.05, 0.45)),
            (30, (-0.426, -0.74, 0.68)),
            (43, (-0.412, -0.80, 0.72)),
            (58, (-0.39, -0.73, 0.65)),
            (65, (-0.39, -0.68, 0.65)),
            (77, (-1.22, -1.34, 0.12)),
        ],
        -1,
    )
    bpy.context.scene.frame_set(41)
    meat = next(o for o in parts if "surf clam" in o.name.lower())
    box = [meat.matrix_world @ Vector(c) for c in meat.bound_box]
    center = sum(box, Vector()) / len(box)
    contact = Vector((center.x, min(p.y for p in box) + 0.115, center.z + 0.017))
    tongue = tongue_mesh()
    # Place the root below the operator's lip. The tongue emerges bottom-centre,
    # broad and flattened, and actually lands against the front of the surf clam.
    base = Vector((-0.025, -2.54, 0.61))
    for f, amount, offset in [
        (1, 0.001, -0.08),
        (29, 0.001, -0.08),
        (35, 0.35, -0.06),
        (41, 1.0, 0),
        (45, 1.02, 0.038),
        (49, 0.99, 0.065),
        (56, 0.34, -0.02),
        (60, 0.001, -0.12),
        (84, 0.001, -0.12),
    ]:
        tip = contact + Vector((0.022 * math.sin(f), 0, offset))
        d = tip - base
        rot = d.to_track_quat("Y", "Z").to_euler()
        pose(
            tongue,
            f,
            base,
            rot,
            (
                1.0 if amount > 0.01 else 0,
                d.length * amount,
                0.96 if amount > 0.01 else 0,
            ),
        )
    sparks("Pearl glints", tuple(center), 64, 7, "d0f7e1", 0.21)


def butter_latte():
    cup, _ = prop("butter-latte", 1.35)
    keys = [
        (1, (-0.09, 0.03, 0.70), (-0.05, -0.035, -0.12), 1),
        (13, (-0.06, -0.16, 0.78), (0.07, 0.04, -0.04), 1),
        (23, (-0.03, -0.91, 0.99), (0.26, -0.03, 0.045), 1),
        (31, (0.10, -2.14, 1.28), (0.42, -0.047, 0.03), 1),
        (43, (0.10, -2.65, 1.44), (0.99, -0.025, 0.024), 1),
        (50, (0.10, -2.68, 1.41), (1.10, -0.02, 0.04), 1),
        (56, (0.11, -2.22, 1.18), (0.73, 0.035, 0.06), 1),
        (62, (0.19, -1.18, 0.82), (0.19, 0.06, 0.12), 0.82),
        (68, (0.25, -0.94, 0.63), (0.15, 0.12, 0.16), 0),
        (84, (0.25, -0.94, 0.63), (0.15, 0.12, 0.16), 0),
    ]
    keyed(cup, keys)
    tent(
        "Cup grip",
        [
            (1, (0.233, -0.04, 0.55)),
            (13, (0.28, -0.25, 0.63)),
            (23, (0.324, -1.00, 0.83)),
            (31, (0.47, -2.18, 1.12)),
            (43, (0.50, -2.67, 1.28)),
            (50, (0.50, -2.70, 1.28)),
            (56, (0.47, -2.21, 1.06)),
            (62, (0.44, -1.13, 0.72)),
            (69, (0.55, -0.98, 0.58)),
            (80, (1.32, -1.48, 0.14)),
        ],
        1,
        0.103,
    )
    camera = bpy.context.scene.camera
    orig = camera.location.copy()
    for f, dz in [
        (1, 0),
        (32, 0),
        (43, -0.055),
        (46, -0.074),
        (50, -0.048),
        (54, -0.080),
        (64, 0),
        (84, 0),
    ]:
        pose(camera, f, orig + Vector((0, 0, dz)))


def guidebook():
    original = native("guidebook")
    book = empty("Original guidebook • live binding")
    hinge = empty("Hinge of actual front cover")
    hinge.location = (-0.604, -0.150, 0)
    hinge.parent = book
    for o in original:
        is_front = o.name.startswith("Front cloth artwork") or (
            o.name.startswith(("Linen board", "Pasted endpaper")) and o.location.y < 0
        )
        if o.type == "MESH" and not o.parent:
            parent_keep(o, hinge if is_front else book)
    keyed(
        book,
        [
            (1, (0.07, -0.15, 0.85), (-0.49, 0.02, -0.035), 0.80),
            (19, (0.10, -0.19, 0.83), (-0.58, 0.013, -0.045), 0.83),
            (37, (0.36, -0.19, 0.65), (-0.87, 0.014, -0.03), 0.84),
            (54, (0.41, -0.18, 0.63), (-0.97, 0.004, -0.04), 0.84),
            (84, (0.40, -0.18, 0.63), (-0.97, 0, -0.04), 0.84),
        ],
    )
    for f, a in [
        (1, 0),
        (20, 0),
        (29, -0.57),
        (38, -1.83),
        (48, -2.78),
        (58, -2.89),
        (84, -2.89),
    ]:
        pose(hinge, f, rot=(0, 0, a))
    paper = mat("Field guide • warm paper", "f2e7c9", 0.83)
    ink = mat("Field guide • graphite", "586561", 0.70)
    sepia = mat("Field guide • sea green woodcut", "629689", 0.72)

    def printed_page(label, attach, x, y):
        blade = empty(label)
        blade.parent = attach
        blade.location = (x, y, 0)
        v = []
        faces = []
        for i in range(17):
            t = i / 16
            curve_y = -0.024 * math.sin(math.pi * t) - 0.014 * t * t
            for z in [-0.769, 0.769]:
                v.append((1.10 * t, curve_y, z))
            if i:
                faces.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
        objmesh(label + " sheet", v, faces, paper, blade, True)
        for i in range(10):
            z = 0.61 - i * 0.068
            if i in (2, 5):
                continue
            a = 0.091
            b = 0.88 - 0.05 * (i % 3)
            coords = [
                (
                    a + (b - a) * j / 7,
                    -0.034 - 0.028 * math.sin(math.pi * (a + (b - a) * j / 7)),
                    z,
                )
                for j in range(8)
            ]
            curve(label + " typeset rules", coords, 0.004, ink, blade)
        wave = [
            (
                0.09 + i * 0.027,
                -0.051,
                -0.19
                + 0.102 * math.sin(i * 0.52) * (0.45 + 0.5 * math.sin(i * 0.13) ** 2),
            )
            for i in range(33)
        ]
        curve("Ink waveform", wave, 0.007, sepia, blade)
        for i in range(8):
            a = i * 0.70
            orb(
                "Chart star",
                (0.52 + 0.29 * math.cos(a), -0.050, -0.44 + 0.13 * math.sin(2 * a)),
                (0.011, 0.003, 0.011),
                sepia,
                blade,
            )
        return blade

    base = printed_page("Open right page", book, -0.55, -0.134)
    # The top leaf sweeps across the spine so its leading edge changes silhouette.
    leaf = printed_page("Turning printed leaf", book, -0.55, -0.149)
    for f, a in [
        (1, 0),
        (33, 0),
        (40, -0.63),
        (44, -1.55),
        (49, -2.18),
        (55, -2.77),
        (84, -2.77),
    ]:
        pose(leaf, f, rot=(0, 0, a))
    for page in (base, leaf):
        for ob in page.children_recursive:
            if ob.type in {"MESH", "CURVE"}:
                show(ob, 26, 84)
    # Fold-out optical waveform. The actual result remains selected by gameplay.
    effect = empty("Projected ephemeris")
    sea = mat("Projected mint light", "79edd3", 0.23, 0.02, 3.1)
    sun = mat("Projected golden stars", "f5c989", 0.23, 0.1, 2.6)
    for j in range(3):
        coords = [
            (
                -0.46 + i * 0.023,
                0.005 * j,
                0.030 * j + (0.066 + 0.023 * j) * math.sin(i * 0.34 + 0.7 * j),
            )
            for i in range(42)
        ]
        curve(
            "Ephemeris projected crest", coords, 0.007 if j == 1 else 0.004, sea, effect
        )
    for i in range(8):
        a = i * 0.83
        orb(
            "Ephemeris stars",
            (0.43 * math.cos(a), -0.03, 0.12 * math.sin(a * 2)),
            (0.016, 0.012, 0.016),
            sun,
            effect,
        )
    keyed(
        effect,
        [
            (1, (0, -0.31, 0.64), None, 0),
            (46, (0, -0.31, 0.72), None, 0),
            (51, (0, -0.31, 0.93), None, 0.20),
            (57, (0, -0.40, 1.39), None, 1.25),
            (64, (0, -0.37, 1.48), None, 1.18),
            (68, (0, -0.35, 1.52), None, 0),
            (84, (0, -0.28, 1.39), None, 0),
        ],
    )
    flash(
        "Light reflected by paper",
        [
            (49, (0.02, -0.48, 0.91), 0),
            (56, (0.02, -0.48, 0.99), 1),
            (67, (0.02, -0.48, 1.03), 0),
        ],
        12,
        (0.48, 1, 0.83),
    )
    tent(
        "Right hand holds back board",
        [
            (1, (0.46, -0.18, 0.53)),
            (18, (0.46, -0.20, 0.53)),
            (39, (0.77, -0.21, 0.47)),
            (56, (0.8, -0.22, 0.41)),
            (84, (0.80, -0.22, 0.41)),
        ],
        1,
        0.088,
    )
    tent(
        "Left hand turns the page",
        [
            (1, (-0.20, -0.74, 0.36)),
            (20, (0.48, -0.48, 0.78)),
            (30, (0.14, -0.71, 0.88)),
            (39, (-0.46, -0.64, 0.86)),
            (48, (-0.76, -0.34, 0.71)),
            (60, (-0.83, -0.32, 0.56)),
            (75, (-1.05, -0.74, 0.30)),
        ],
        -1,
        0.080,
    )


def foil_hat():
    hat, _ = prop("foil-hat", 1.63)
    keyed(
        hat,
        [
            (1, (0.05, -0.02, 0.56), (0.08, 0.05, -0.13), 0.91),
            (14, (0.05, -0.12, 0.71), (0.13, 0.04, -0.09), 0.95),
            (25, (0.04, -0.45, 0.91), (0.27, 0.03, -0.07), 1),
            (34, (0.03, -1.28, 1.39), (0.43, 0.02, -0.09), 1),
            (42, (0.01, -2.43, 1.88), (0.40, -0.03, -0.04), 1.06),
            (47, (0, -3.50, 2.45), (0.51, -0.01, -0.02), 1.03),
            (49, (0, -3.79, 2.69), (0.34, 0.015, 0), 1.02),
            (55, (0, -4.21, 2.89), (0.21, 0, 0), 1),
            (84, (0, -4.28, 2.93), (0.21, 0, 0), 1),
        ],
    )
    for s in (-1, 1):
        tent(
            "Hands lift the rim",
            [
                (1, (s * 0.59, -0.12, 0.36)),
                (14, (s * 0.61, -0.23, 0.51)),
                (25, (s * 0.65, -0.53, 0.72)),
                (34, (s * 0.67, -1.34, 1.19)),
                (42, (s * 0.68, -2.45, 1.69)),
                (48, (s * 0.66, -3.50, 2.32)),
                (54, (s * 0.73, -3.48, 2.18)),
                (67, (s * 1.20, -1.92, 0.25)),
                (84, (s * 1.40, -1.62, -0.14)),
            ],
            s,
            0.086,
        )
    # The edge remains just inside the operator's upper field after the hat seats.
    camera = bpy.context.scene.camera
    brim = mat("Worn inside edge of equipped hood", "444751", 0.42, 0.55)
    vs = []
    faces = []
    for i in range(35):
        x = -0.72 + 1.44 * i / 34
        z = 0.268 + 0.032 * math.cos(4.1 * x) + 0.008 * math.cos(i * 0.64)
        vs.extend([(x, z, -1), (x, 0.40, -1)])
        if i:
            faces.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    shadow = objmesh("Equipped hat inside edge", vs, faces, brim, camera)
    pose(shadow, 1, (0, 0.25, 0))
    pose(shadow, 46, (0, 0.25, 0))
    pose(shadow, 50, (0, -0.089, 0))
    pose(shadow, 55, (0, -0.064, 0))
    pose(shadow, 84, (0, -0.064, 0))


def smoke(name, where, start, end, amount=5):
    # Narrow translucent double-sided ribbons taper continuously at both tips.
    vapor = mat(name + " water vapour", "e0efe9", 0.82)
    shader = vapor.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Alpha"].default_value = 0.25
    vapor.surface_render_method = "BLENDED"
    rng = random.Random(35 + start)
    for i in range(amount):
        root = empty(name + " wisp")
        width = rng.uniform(0.013, 0.029)
        pts = []
        faces = []
        for k in range(21):
            t = k / 20
            phase = i * 0.8
            x = 0.046 * math.sin(6.2 * t + phase) + 0.030 * math.sin(10 * t + i)
            y = 0.01 * math.cos(t * 6 + i)
            z = 0.42 * t
            w = width * (math.sin(math.pi * t) ** 0.71)
            pts.extend([(x - w, y, z), (x + w, y, z)])
            if k:
                faces.append((2 * k - 2, 2 * k, 2 * k + 1, 2 * k - 1))
        objmesh("Wisps against RX deck", pts, faces, vapor, root)
        x, y, z = where
        dx = rng.uniform(-0.18, 0.18)
        dy = rng.uniform(-0.06, 0.06)
        for f, zz, s in [
            (1, 0, 0),
            (start + i * 3, 0, 0),
            (start + i * 3 + 7, 0.006, 0.65),
            (end - 7 + i * 0.6, 0.12, 1),
            (end + 3 + i * 0.6, 0.29, 0),
        ]:
            pose(root, int(f), (x + dx, y + dy, z + zz), (0, 0, 0.08 * i), s)


def foil_hat_burnt():
    new, _ = prop("foil-hat", 1.65)
    damaged, damaged_parts = prop("foil-hat-burnt", 1.65)
    move = [
        (1, (0, -0.08, 0.70), (0.13, -0.10, -0.40), 1),
        (25, (0.02, -0.20, 0.75), (0.09, -0.06, -0.30), 1),
        (39, (0.015, -0.26, 0.76), (0.11, -0.07, -0.27), 1),
        (45, (0.025, -0.22, 0.78), (0.17, -0.14, -0.30), 1),
        (62, (0, -0.16, 0.72), (0.125, -0.08, -0.32), 1),
        (84, (0, -0.10, 0.72), (0.095, -0.04, -0.31), 1),
    ]
    for item in (new, damaged):
        keyed(item, move)
    # Both actual surfaces exist in the scene. A luminous advancing boundary
    # conceals the topology change at the instant the centre gives way.
    for o in new.children_recursive:
        if o.type == "MESH":
            show(o, 1, 42)
    for o in damaged.children_recursive:
        if o.type == "MESH":
            show(o, 43, 84)
    ember = mat("Amber curling foil edge", "e69447", 0.32, 0.26, 2.0)
    rim = next(
        o for o in damaged_parts if o.type == "MESH" and "tear edge" in o.name.lower()
    )
    # The incandescent line follows the actual torn mesh, including irregular
    # hinges and folds. Each triangular lip supplies one segment in local space.
    tint = ember.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    for f, v in [(25, 0), (34, 1.0), (43, 5.4), (47, 2.3), (54, 0.41), (60, 0)]:
        tint.default_value = v
        tint.keyframe_insert(data_path="default_value", frame=f)
    boundary = []
    for polygon in rim.data.polygons:
        vertices = [rim.data.vertices[i].co.copy() for i in polygon.vertices]
        if len(vertices) < 3:
            continue
        a, b = max(
            ((v, w) for i, v in enumerate(vertices) for w in vertices[i + 1 :]),
            key=lambda pair: (pair[0] - pair[1]).length,
        )
        boundary.extend([a, b])
        outward = Vector((0.004, -0.011, 0.004))
        stripe = curve(
            "Incandescent torn edge",
            [tuple(a + outward), tuple(b + outward)],
            0.0048,
            ember,
            rim,
        )
        show(stripe, 28, 58)
    bpy.context.scene.frame_set(42)
    site = tuple(rim.matrix_world @ (sum(boundary, Vector()) / len(boundary)))
    flash(
        "Heat shimmer",
        [
            (23, site, 0),
            (34, site, 0.42),
            (43, site, 1),
            (49, site, 0.30),
            (60, site, 0),
        ],
        15,
        (1, 0.33, 0.07),
    )
    sparks("Scorch specks", site, 42, 10, "ea9759", 0.27)
    smoke("Burn smoke", site, 36, 67, 3)
    tent(
        "Holding damaged foil",
        [
            (1, (-0.585, -0.16, 0.45)),
            (28, (-0.61, -0.29, 0.49)),
            (41, (-0.6, -0.33, 0.52)),
            (46, (-0.64, -0.25, 0.49)),
            (65, (-0.59, -0.20, 0.45)),
            (84, (-0.57, -0.15, 0.44)),
        ],
        -1,
        0.093,
    )


def clam_noodles():
    left, _ = prop("foil-hat-burnt", 1.10)
    right, _ = prop("foil-hat-burnt", 1.12)
    bowl, _ = prop("clam-noodles", 2.10)
    for s, hat in [(-1, left), (1, right)]:
        keyed(
            hat,
            [
                (1, (0.67 * s, -0.06, 0.51), (0.21, -0.17 * s, 0.15 * s), 1),
                (16, (0.70 * s, -0.11, 0.59), (0.29, -0.31 * s, 0.25 * s), 1),
                (20, (0.60 * s, -0.14, 0.63), (0.81, -0.51 * s, 0.22 * s), 1),
                (
                    31,
                    (0.45 * s, -0.14, 0.47),
                    (2.28, -0.34 * s, 0.10 * s),
                    (0.99, 0.89, 0.78),
                ),
                (
                    36,
                    (0.30 * s, -0.14, 0.40),
                    (2.78, -0.17 * s, 0.09 * s),
                    (0.94, 0.85, 0.50),
                ),
                (40, (0.22 * s, -0.14, 0.40), (2.90, 0, 0.07 * s), (0.48, 0.43, 0.24)),
                (43, (0.21 * s, -0.14, 0.39), (2.97, 0, 0.09 * s), 0),
                (84, (0.21 * s, -0.14, 0.39), (2.97, 0, 0.09 * s), 0),
            ],
        )
        tent(
            "Joining the two damaged crowns",
            [
                (1, (0.95 * s, -0.19, 0.37)),
                (17, (0.99 * s, -0.22, 0.47)),
                (24, (0.81 * s, -0.24, 0.53)),
                (32, (0.73 * s, -0.23, 0.40)),
                (40, (0.69 * s, -0.23, 0.34)),
                (53, (0.81 * s, -0.22, 0.33)),
                (71, (1.12 * s, -0.91, 0.05)),
            ],
            s,
            0.09,
        )
    keyed(
        bowl,
        [
            (1, (0, -0.09, 0.39), (0.03, 0.00, 0.13), 0),
            (34, (0, -0.09, 0.38), (0.03, 0.00, 0.13), 0),
            (40, (0, -0.09, 0.40), (0.01, 0.00, 0.13), (0.95, 0.89, 0.54)),
            (45, (0, -0.09, 0.43), (0.01, 0.00, 0.13), (1, 1, 0.81)),
            (53, (0, -0.09, 0.47), (0.010, 0, 0.13), 1),
            (84, (0, -0.09, 0.47), (0.010, 0, 0.13), 1),
        ],
    )
    for j in range(3):
        smoke("Broth steam", ((j - 1) * 0.25, -0.10, 0.62), 45 + j * 3, 79 + j, 2)
    amber = mat("Oil bubble meniscus", "d7a351", 0.19, 0.08)
    for j in range(7):
        x = (j - 3) * 0.115
        y = -0.28 + 0.054 * math.cos(j * 2)
        o = orb("Simmering broth bubble", (x, y, 0.54), (1, 1, 1), amber)
        f = 47 + j * 3
        for fr, z, s in [
            (1, 0.53, 0),
            (f, 0.53, 0),
            (f + 7, 0.56, 0.023),
            (f + 9, 0.57, 0),
            (f + 14, 0.55, 0),
        ]:
            pose(o, fr, (x, y, z), scale=(s, s, 0.63 * s))


def drive_30tb():
    objects = native("drive-30tb")
    drives = sorted(
        [o for o in objects if o.type == "EMPTY" and o.name.startswith("Archive disk")],
        key=lambda o: o.name,
    )
    if len(drives) != 2:
        raise RuntimeError(
            "Expected two independently drawn original mechanical drives"
        )
    socket = empty("Operator harness • bonded service dock")
    marine = mat("Rookie cat • yellow-green opaline mantle", "9ccc86", 0.38, 0.045)
    marine.node_tree.nodes.get("Principled BSDF").inputs[
        "Subsurface Weight"
    ].default_value = 0.09
    mint = mat("Rookie • opaline fringe", "c9e8ac", 0.45, 0.035)
    piping = mat("Mantle seam shadow", "628c5e", 0.49, 0.08)
    rim = mat("Service well • satin alloy", "81978d", 0.36, 0.56)
    dark = mat("Hollow service well", "20332f", 0.52, 0.14)
    amber = mat("Physical bay ready pips", "dfa35d", 0.34, 0.10, 0.85)
    green = mat("Socket negotiated", "b7f994", 0.23, 0.08, 3.1)
    navy = mat("Rookie • cobalt fittings", "354779", 0.35, 0.28)
    star = mat("Rookie • star enamel", "f8d65b", 0.31, 0.18)
    leaf = mat("Rookie • antenna leaf", "70ad5e", 0.44, 0.06)
    # The mantle continues under the camera, across the bottom and side edges.
    # The wells are set into this curved surface individually, with no loose tray.
    centre_y = -1.64
    rx, ry, rz = 1.81, 1.96, 0.94

    def skin_z(x, y):
        return -0.37 + rz * math.sqrt(
            max(0.02, 1 - (x / rx) ** 2 - ((y - centre_y) / ry) ** 2)
        )

    orb(
        "Operator belly extending under the viewpoint",
        (0, centre_y, -0.37),
        (rx, ry, rz),
        marine,
        socket,
    )
    for s in (-1, 1):
        for a in (0.0, 0.042):
            coords = []
            for j in range(27):
                t = j / 26
                x = s * (0.66 + 0.79 * t + 0.22 * t * t) + s * a
                y = -0.50 - 1.57 * t
                coords.append((x, y, skin_z(x, y) + 0.009))
            curve(
                "Embroidered mantle seam",
                coords,
                0.012 if a == 0 else 0.005,
                piping if a == 0 else mint,
                socket,
            )

    # The star and paired leaf match the player's two antenna tips.
    def patch(name, xy, radii, material, lift):
        x, y = xy
        rx0, ry0 = radii
        n = 40
        pts = [(x, y, skin_z(x, y) + lift)] + [
            (
                x + rx0 * math.cos(i * TAU / n),
                y + ry0 * math.sin(i * TAU / n),
                skin_z(x + rx0 * math.cos(i * TAU / n), y + ry0 * math.sin(i * TAU / n))
                + lift,
            )
            for i in range(n)
        ]
        return objmesh(
            name,
            pts,
            [(0, i + 1, (i + 1) % n + 1) for i in range(n)],
            material,
            socket,
            True,
        )

    patch("Cobalt crest stitched on mantle", (-0.87, -1.38), (0.20, 0.175), navy, 0.012)
    pts = [(-0.87, -1.38, skin_z(-0.87, -1.38) + 0.032)]
    for i in range(10):
        a = TAU * i / 10 + 0.17
        r = 0.157 if i % 2 == 0 else 0.065
        x = -0.87 + r * math.cos(a)
        y = -1.38 + r * 0.88 * math.sin(a)
        pts.append((x, y, skin_z(x, y) + 0.030))
    objmesh(
        "Operator's five-point antenna badge",
        pts,
        [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)],
        star,
        socket,
    )
    for i in range(12):
        a = i * TAU / 12
        x = -0.87 + 0.176 * math.cos(a)
        y = -1.38 + 0.152 * math.sin(a)
        orb(
            "Crest stitch",
            (x, y, skin_z(x, y) + 0.022),
            (0.007, 0.007, 0.005),
            mint,
            socket,
        )
    for i in range(2):
        x = 0.76 + 0.09 * i
        y = -1.38 + 0.045 * i
        patch("Twin leaves on suit", (x, y), (0.081, 0.032), leaf, 0.016 + 0.005 * i)
    for s in (-1, 1):
        cx = 0.32 * s
        cy = -0.62
        # Seven rounded outlines conform to the cat's belly around each opening.
        for name, size, material, lift in [
            ("Opaline reinforced skin", (0.348, 0.192), mint, 0.013),
            ("Bound socket seam", (0.325, 0.166), piping, 0.020),
            ("Folded mount", (0.303, 0.138), rim, 0.027),
            ("Recessed black mouth", (0.285, 0.097), dark, 0.038),
        ]:
            patch(name, (cx, cy), size, material, lift)
        for side in (-1, 1):
            y = cy + 0.104 * side
            line = [
                (
                    cx - 0.20 + 0.40 * j / 12,
                    y,
                    skin_z(cx - 0.20 + 0.40 * j / 12, y) + 0.043,
                )
                for j in range(13)
            ]
            curve("Keyed belly rail", line, 0.010, rim, socket)
        for i in range(4):
            x = cx - 0.142 + 0.090 * i
            cube(
                "Contact in opening",
                (x, -0.638, skin_z(x, -0.638) + 0.045),
                (0.030, 0.017, 0.009),
                amber,
                0.003,
                socket,
            )
    for i in range(4):
        x = -0.264 + 0.176 * i
        y = -1.03
        patch("Allocated slot window", (x, y), (0.070, 0.038), dark, 0.016)
        o = patch(
            "Body memory light " + str(i + 1),
            (x, y),
            (0.049, 0.024),
            green if i == 3 else amber,
            0.027,
        )
        if i == 3:
            show(o, 64, 84)
    # Lower the gaze from the two drives towards the player's own belly.
    camera = bpy.context.scene.camera
    for f, loc, target in [
        (1, (0, -3.64, 2.48), (0, -0.36, 0.76)),
        (12, (0, -3.58, 2.53), (0, -0.41, 0.73)),
        (28, (0, -3.04, 2.91), (0, -0.74, 0.55)),
        (42, (0, -2.99, 2.99), (0, -0.78, 0.52)),
        (56, (0, -2.91, 3.07), (0, -0.81, 0.49)),
        (72, (0, -2.96, 3.01), (0, -0.80, 0.48)),
        (84, (0, -3.06, 2.94), (0, -0.77, 0.49)),
    ]:
        loc = Vector(loc)
        pose(camera, f, loc, (Vector(target) - loc).to_track_quat("-Z", "Y").to_euler())
    for i, drive in enumerate(drives):
        side = -1 if i == 0 else 1
        x = side * 0.32
        start = (side * 0.64, -0.27, 1.13 if i == 0 else 1.24)
        first, lock = (19, 32) if i == 0 else (40, 57)
        # The tail goes into the slotted harness. The collar occludes the edge;
        # the briefly exposed label and the other disk make both insertions legible.
        key = [
            (1, start, (0.07, side * 0.27, side * 0.16), 0.36),
            (first - 6, start, (0.07, side * 0.27, side * 0.16), 0.36),
            (
                first,
                (side * 0.43, -0.50, 1.00),
                (0.075, side * 0.12, side * 0.05),
                0.36,
            ),
            (lock - 6, (x, -0.62, 0.83), (0, 0, 0), 0.36),
            (lock, (x, -0.62, 0.219), (0, 0, 0), 0.36),
            (lock + 3, (x, -0.62, 0.224), (0, 0, 0), 0.36),
            (84, (x, -0.62, 0.224), (0, 0, 0), 0.36),
        ]
        keyed(drive, key)
        tent(
            "Insert archive drive " + str(i + 1),
            [
                (1, (start[0] + side * 0.18, start[1] - 0.045, start[2] - 0.05)),
                (
                    first - 6,
                    (start[0] + side * 0.18, start[1] - 0.045, start[2] - 0.05),
                ),
                (first, (side * 0.62, -0.54, 0.98)),
                (lock - 6, (x + side * 0.23, -0.67, 0.78)),
                (lock, (x + side * 0.24, -0.68, 0.49)),
                (lock + 7, (side * 0.72, -0.77, 0.52)),
                (lock + 15, (side * 1.20, -1.33, 0.18)),
                (84, (side * 1.4, -1.63, -0.06)),
            ],
            side,
            0.09,
        )
        # The first-person arms share the rookie's mantle colour.
        skin = bpy.data.materials.get("Cosmic cat • deep sea-green chromatophores")
        ridge = bpy.data.materials.get("Cosmic cat • mint ventral stripe")
        for m, code in ((skin, "94c57e"), (ridge, "bfdba2")):
            if m:
                m.diffuse_color = color(code)
                m.node_tree.nodes.get("Principled BSDF").inputs[
                    "Base Color"
                ].default_value = color(code)
        flag = cube(
            "Drive lock latch",
            (x, -0.74, skin_z(x, -0.74) + 0.050),
            (0.172, 0.043, 0.047),
            amber,
            0.008,
            socket,
        )
        for f, dx in [(1, 0.086), (lock - 1, 0.086), (lock + 2, 0), (84, 0)]:
            pose(flag, f, (x + dx, -0.74, skin_z(x + dx, -0.74) + 0.050))
    flash(
        "Fourth slot activation",
        [
            (60, (0, -0.96, 0.32), 0),
            (65, (0, -0.96, 0.32), 1),
            (74, (0, -0.96, 0.32), 0),
        ],
        9,
        (0.34, 1, 0.72),
    )


def chopstick(name):
    wood = mat("Bamboo chopstick tips", "d5ac71", 0.45)
    polish = mat("Chestnut lacquer", "7a4535", 0.31, 0.06)
    gold = mat("Chopstick binding band", "c79156", 0.37, 0.42)
    root = empty(name)
    for lo, hi, r0, r1, m in [
        (0, 0.43, 0.009, 0.016, wood),
        (0.43, 0.79, 0.016, 0.023, polish),
        (0.786, 0.807, 0.0234, 0.0234, gold),
        (0.807, 0.90, 0.023, 0.024, polish),
    ]:
        n = 10
        verts = []
        faces = []
        for z, r in [(lo, r0), (hi, r1)]:
            for j in range(n):
                a = TAU * j / n
                verts.append((r * math.cos(a), r * math.sin(a), z))
        for j in range(n):
            faces.append((j, (j + 1) % n, n + (j + 1) % n, n + j))
        faces.extend([tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))])
        objmesh("Tapered bamboo shaft", verts, faces, m, root, True)
    return root


def eat_clam_noodles():
    platter, objects = studio.load_prop(
        NATIVE / "clam-noodles.blend",
        "Foil pot and individual servings",
        size=2.00,
        center=(0, -0.14, 0.53),
    )
    platter.rotation_euler = (0.25, -0.02, 0.14)
    bpy.context.view_layer.update()
    strands = sorted(
        [o for o in objects if o.name.startswith("Skein 06")], key=lambda o: o.name
    )[1:9]
    if len(strands) != 8:
        raise RuntimeError(
            "Eight original vermicelli strands are needed for the lifted serving"
        )
    centre = []
    for ob in strands:
        nring = len(ob.data.vertices) // 7
        centre.append(
            sum(
                (
                    ob.matrix_world @ ob.data.vertices[(nring // 2) * 7 + k].co
                    for k in range(7)
                ),
                Vector(),
            )
            / 7
        )
    grip = sum(centre, Vector()) / len(centre)
    # Three-dimensional folded drapes. Each is a shape key of an actual noodle
    # in the loaded bowl, preserving the topology and material throughout.
    landings = [
        (16, grip, 0),
        (21, grip + Vector((0.02, -0.03, 0.09)), 0.25),
        (29, grip + Vector((0.05, -0.14, 0.44)), 0.89),
        (39, grip + Vector((0.09, -0.71, 0.60)), 1),
        (44, Vector((0.11, -1.86, 1.30)), 0.91),
        (50, Vector((0.07, -2.63, 1.53)), 0.57),
        (55, Vector((0.035, -3.25, 1.71)), 0.21),
        (58, Vector((0.02, -3.59, 1.76)), 0.002),
    ]
    for k, ob in enumerate(strands):
        ob.shape_key_add(name="Resting in broth")
        matrix = ob.matrix_world.copy()
        inv = matrix.inverted()
        segs = len(ob.data.vertices) // 7
        rings = []
        for j in range(segs):
            rings.append(
                sum(
                    (matrix @ ob.data.vertices[j * 7 + h].co for h in range(7)),
                    Vector(),
                )
                / 7
            )
        frames = []
        for idx, (frame, origin, level) in enumerate(landings[1:], start=1):
            key = ob.shape_key_add(name=f"Serving at frame {frame}")
            for j, old in enumerate(rings):
                t = j / (segs - 1)
                d = (t - 0.5) * 2
                spread = 0.064 * d + 0.018 * math.sin(t * 9 + k * 0.48)
                # Near the mouth, suck the free end forward, then the loop.
                if frame >= 50:
                    target = origin + Vector(
                        (
                            0.060 * d * level + 0.009 * (k - 3.5) * level,
                            0.54 * abs(d) * level,
                            -0.26 * abs(d) * level,
                        )
                    )
                else:
                    target = origin + Vector(
                        (
                            (k - 3.5) * 0.009 + spread,
                            d * 0.098 + 0.032 * math.sin(t * 8.0 + 0.47 * k),
                            -(abs(d) ** 0.75) * (0.38 + 0.083 * math.sin(k * 0.68))
                            + 0.011 * math.cos(t * 13 + k),
                        )
                    )
                    if frame == 21:
                        target = old.lerp(target, level)
                for h in range(7):
                    p = matrix @ ob.data.vertices[j * 7 + h].co
                    key.data[j * 7 + h].co = inv @ (
                        target + (p - old) * (0.04 if frame == 58 else 1)
                    )
            frames.append((frame, key))
        for idx, (frame, key) in enumerate(frames):
            key.value = 0
            key.keyframe_insert("value", frame=16 if idx == 0 else frames[idx - 1][0])
            key.value = 1
            key.keyframe_insert("value", frame=frame)
            if idx + 1 < len(frames):
                key.value = 0
                key.keyframe_insert("value", frame=frames[idx + 1][0])
        show(ob, 1, 58)
    points = [
        (1, Vector((0.47, -0.20, 1.17)), 0.13),
        (12, grip + Vector((0.09, -0.02, 0.18)), 0.091),
        (17, grip, 0.015),
        (21, landings[1][1], 0.011),
        (29, landings[2][1], 0.011),
        (39, landings[3][1], 0.012),
        (44, landings[4][1], 0.012),
        (50, landings[5][1], 0.013),
        (55, landings[6][1], 0.036),
        (60, Vector((0.12, -2.37, 1.36)), 0.08),
        (67, Vector((0.30, -0.78, 0.96)), 0.095),
        (74, Vector((0.64, -0.27, 0.22)), 0.044),
        (84, Vector((0.72, -0.20, 0.18)), 0.032),
    ]
    for k in (-1, 1):
        rod = chopstick("Chopstick " + str(k))
        for f, p, open_width in points:
            v = Vector((0.66, -0.37 + k * 0.053, 0.30))
            if f >= 74:
                v = Vector((0.74, -0.22 + k * 0.044, -0.106))
            pose(
                rod,
                f,
                p + Vector((k * open_width, k * 0.008, 0)),
                v.to_track_quat("Z", "Y").to_euler(),
            )
    tent(
        "Right hand · chopstick grip",
        [
            (f, tuple(p + Vector((0.53, -0.32, 0.221 if f < 73 else -0.02))))
            for f, p, w in points
        ],
        1,
        0.090,
    )
    tent(
        "Left hand steadies pot",
        [
            (1, (-0.69, -0.17, 0.46)),
            (22, (-0.68, -0.18, 0.45)),
            (45, (-0.66, -0.20, 0.47)),
            (66, (-0.69, -0.22, 0.44)),
            (84, (-0.77, -0.33, 0.40)),
        ],
        -1,
        0.09,
    )
    smoke("Broth steam", (-0.24, -0.05, 0.73), 2, 45, 2)
    camera = bpy.context.scene.camera
    orig = camera.location.copy()
    for f, dz in [
        (1, 0),
        (37, 0),
        (51, -0.06),
        (60, -0.07),
        (64, -0.103),
        (70, 0),
        (84, 0),
    ]:
        pose(camera, f, orig + Vector((0, 0, dz)))


ACTIONS = {
    "fault-lamp": fault_lamp,
    "summer-spirit": summer_spirit,
    "guidebook": guidebook,
    "butter-latte": butter_latte,
    "foil-hat": foil_hat,
    "foil-hat-burnt": foil_hat_burnt,
    "clam-noodles": clam_noodles,
    "eat-clam-noodles": eat_clam_noodles,
    "drive-30tb": drive_30tb,
}

if __name__ == "__main__":
    for key in sys.argv[sys.argv.index("--") + 4 :]:
        studio.setup(FRAMES)
        ACTIONS[key]()
        studio.save_clip(OUTPUT, key, FRAMES)
