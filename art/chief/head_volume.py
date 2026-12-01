"""Sagittal anatomy of the chief and the layered bob, in drawing coordinates."""

from math import cos, exp, sin


def ramp(value):
    t = max(0, min(1, value))
    return t * t * (3 - 2 * t)


def bell(value, center, width):
    return exp(-(((value - center) / width) ** 2))


def skull_profile(x, y, depth, angle):
    front = cos(angle)
    back = (1 - front) / 2
    # At the rear the vault extends past the ear. The same arc narrows again
    # above the nape. The painted central brow and the eye line stay in place.
    neck = ramp((211 - y) / 32)
    vault = (
        31.5 * bell(y, 119, 64)
        + 6.5 * bell(y, 155, 41)
        + 8.0 * bell(y, 79, 27)
        + 3.2 * bell(y, 176, 29)
    )
    depth -= back * vault * ramp((y - 49) / 35) * neck
    # The zygomatic plane turns into the side of the jaw, ahead of the ear.
    lateral = abs(x - 276)
    malar = 4.8 * bell(lateral, 41, 16) * bell(y, 172, 18)
    masseter = 2.9 * bell(lateral, 43, 18) * bell(y, 186, 13)
    return depth + max(0, front) ** 0.8 * (malar + masseter)


def bob_point(p, around_ear=False):
    x, y, d = p
    dx = x - 276
    posterior = ramp((48 - d) / 122)
    side = ramp((abs(dx) - 42) / 39)
    # Rear and upper side panels ride the same curved cap, including the ink
    # strokes and the underside of each lock. The centre fringe is untouched.
    vault = 28.8 * bell(y, 121, 75) + 13.0 * bell(y, 80, 46) + 4.5 * bell(y, 64, 30)
    nape = 4.0 * bell(y, 185, 29)
    rear_depth = posterior * (vault + nape)
    # At the temple the front curtain bends around the ear. The loose tips
    # take up their old direction again as they reach the neckline.
    turn = (
        0.36
        * ramp((abs(dx) - 26) / 27)
        * ramp((y - 93) / 56)
        * ramp((d - 6) / 27)
        * (1 - 0.65 * ramp((y - 182) / 53))
    )
    if not around_ear:
        turn = 0.0
    curved_radius = abs(dx) * cos(turn) + (d + 10) * sin(turn)
    # The published front outline is long and vertical. Sweep in depth
    # around the ear while retaining that projected width.
    radial = abs(dx) + 0.16 * (curved_radius - abs(dx))
    combed_depth = (d + 10) * cos(turn) - abs(dx) * sin(turn) - 10
    width = side * (3.2 * bell(y, 110, 55) - 1.2 * bell(y, 194, 29))
    elevation = posterior * (6.0 * bell(y, 72, 55) + 1.8 * bell(y, 120, 33))
    return (
        276 + (radial + width if dx > 0 else -radial - width),
        y - elevation,
        combed_depth - rear_depth,
    )


def seat_barrette(vertices, hair, head, world):
    """Fit the enamel and bar together on a local tangent to the new temple."""
    import numpy as np
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    tree = BVHTree.FromPolygons(
        [v.co for v in hair.data.vertices], [p.vertices[:] for p in hair.data.polygons]
    )
    unit = (world((276, 227, 1)) - head.pivot).length
    samples, depths = [], []
    for x in (310, 315, 320, 325, 330, 334):
        for y in (90, 94, 98, 102, 106):
            start = world((x, y, 160)) - head.pivot
            hit = tree.ray_cast(start, Vector((0, 1, 0)))[3]
            if hit is not None:
                samples.append((1, x - 321, y - 96))
                depths.append(160 - hit / unit)
    a = np.array(samples)
    b = np.array(depths)
    plane = np.linalg.lstsq(a, b, rcond=None)[0]
    allowance = np.percentile(b - a @ plane, 90) + 0.35
    for vertex in vertices:
        x = vertex.x / unit + 276
        y = 227 - vertex.z / unit
        original_seat = 73.3 - 0.14 * (x - 321) - 0.18 * (y - 96)
        new_seat = plane[0] + plane[1] * (x - 321) + plane[2] * (y - 96) + allowance
        vertex.y -= (new_seat - original_seat) * unit
