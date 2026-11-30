"""Regenerate the seamless tangent normals and roughness maps used on Chu2u's costume."""

from pathlib import Path

import numpy as np
from PIL import Image

out = Path(__file__).resolve().parent / "fabric"
out.mkdir(exist_ok=True)
y, x = np.mgrid[:256, :256] / 256
tau = 2 * np.pi
warp = lambda turns: 0.5 + 0.5 * np.cos(turns * tau)

# Broken diagonal warp of a coated shell, broad grosgrain ribs of a strap,
# and the fine alternating loops on the soft inner shirt.
fields = {
    "twill": (
        0.55 * warp(25 * x - 25 * y + 0.10 * warp(9 * y)) ** 2
        + 0.22 * warp(50 * y) * warp(25 * x - 25 * y + 0.25),
        0.62,
        0.15,
        1.7,
    ),
    "webbing": (
        0.70 * warp(26 * y + 0.11 * warp(12 * x)) ** 1.5
        + 0.28 * warp(16 * x) * warp(26 * y + 0.5),
        0.66,
        0.17,
        2.05,
    ),
    "jersey": (
        0.46 * warp(18 * x + 0.26 * np.sin(tau * 18 * y)) ** 2
        + 0.25 * warp(36 * y) * warp(18 * x),
        0.74,
        0.14,
        1.15,
    ),
}
for name, (height, rough, spread, relief) in fields.items():
    dx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    dy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    normal = np.stack((-dx * relief, dy * relief, np.ones_like(height)), axis=2)
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    Image.fromarray(np.rint((normal * 0.5 + 0.5) * 255).astype("uint8")).save(
        out / (name + "-normal.png"), optimize=True
    )
    roughness = np.clip(rough + spread * (0.5 - height), 0, 1)
    packed = np.stack((np.ones_like(height), roughness, np.zeros_like(height)), axis=2)
    Image.fromarray(np.rint(packed * 255).astype("uint8")).save(
        out / (name + "-orm.png"), optimize=True
    )

# Unwrapped jacket panels. The first and last columns meet the open front.
# Draw the print in garment space so the dark splash, dots and lime mascot
# bend with both fronts and stay printed onto the cloth when viewed in profile.
height, width = 768, 1536
t, u = np.mgrid[:height, :width]
t = (t + 0.5) / height
a = 0.32 + (tau - 0.64) * (u + 0.5) / width
centre = np.linspace(0, 1, 9)
panel_y = np.interp(t, centre, [297, 320, 358, 405, 457, 505, 558, 606, 643])
panel_x = np.interp(t, centre, [99, 103, 91, 84, 87, 100, 117, 128, 134]) * np.sin(a)
front = np.cos(a) > 0.10


def edge(d):
    return np.clip(d + 0.5, 0, 1)


def ellipse(x, y, cx, cy, rx, ry):
    return edge((1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2) * min(rx, ry) * 0.55)


def oval(cx, cy, rx, ry):
    return ellipse(panel_x, panel_y, cx, cy, rx, ry)


def coat_ink(rgb, value, coverage):
    return rgb * (1 - coverage[..., None]) + np.array(value) * coverage[..., None]


shading = (
    0.07
    + 0.12 * (1 - np.cos(a))
    + 0.06 * np.cos(12 * a + t * 4)
    + 0.05 * np.sin(3 * a + t * 8)
)
base = np.array([248, 247, 241]) - shading[..., None] * np.array([62, 63, 64])
hem = edge(panel_y - (576 + 6 * np.cos(5 * a + 0.8) + 9 * np.sin(2 * a)))
for side in (-1, 1):
    for cx, cy, rx, ry in [
        (100, 575, 18, 28),
        (70, 580, 28, 16),
        (111, 550, 5, 7),
        (62, 557, 5, 6),
    ]:
        hem = np.maximum(
            hem, oval(side * cx, cy + (3 if side == -1 else -2), rx, ry) * front
        )
base = coat_ink(base, (53, 52, 57), hem * 0.97)
for side in (-1, 1):
    crest = oval(side * 88, 610, 10, 8)
    for offset, rise in [(-10, 1), (-6, 4), (0, 5), (6, 4), (10, 1)]:
        crest = np.maximum(crest, oval(side * 88 + offset, 612 + rise, 3.7, 2.6))
    base = coat_ink(base, (188, 211, 78), crest * front)
# Small asymmetrical black crest on the right chest, with the shirt showing
# through its centre. The matching front-panel zipper faces remain clear.
crest = np.maximum(
    oval(43, 383, 7.3, 4.6),
    np.maximum(oval(39, 380, 2.3, 3.6), oval(48, 380, 2.3, 3.2)),
)
crest *= 1 - oval(43.4, 383, 2.9, 2.0)
base = coat_ink(base, (54, 54, 59), crest * front)
base = coat_ink(base, (185, 203, 72), edge((t - 0.980) * height))
Image.fromarray(np.uint8(np.clip(base, 0, 255))).save(
    out / "coat-print.png", optimize=True
)


# The cotton tunic has a separate screen pass. Its sage silhouette reads
# through the widening opening between the two overlapping coat panels.
iy, ix = np.mgrid[:512, :1024]
it = (iy + 0.5) / 512
angle = tau * (ix + 0.5) / 1024
levels = np.linspace(0, 1, 8)
py = np.interp(it, levels, [284, 323, 370, 409, 455, 515, 560, 578])
px = np.sin(angle) * np.interp(it, levels, [67, 73, 62, 55, 58, 68, 74, 71])


def mark(cx, cy, rx, ry):
    return ellipse(px, py, cx, cy, rx, ry)


green = mark(5, 488, 27, 34)
for cx, cy, rx, ry in [
    (-7, 459, 8, 13),
    (15, 454, 8, 12),
    (-19, 497, 14, 7),
    (27, 490, 11, 7),
    (-9, 517, 8, 5),
    (9, 518, 10, 5),
]:
    green = np.maximum(green, mark(cx, cy, rx, ry))
face_side = np.cos(angle) > 0
shirt = np.zeros((512, 1024, 3)) + [243, 241, 234]
shirt = coat_ink(shirt, (174, 193, 133), green * face_side)
swirl = mark(2, 409, 12, 19) * (1 - mark(1, 408, 6, 13))
swirl = np.maximum(swirl, mark(-9, 393, 4.5, 6))
shirt = coat_ink(shirt, (67, 66, 70), swirl * face_side)
Image.fromarray(np.uint8(np.clip(shirt, 0, 255))).save(
    out / "tunic-print.png", optimize=True
)
