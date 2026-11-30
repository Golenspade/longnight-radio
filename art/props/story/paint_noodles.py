"""Paint the clam periostracum, nacre, stock and foil normal map (Python, Pillow, NumPy)."""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).with_name("textures")
N = 640
rng = np.random.default_rng(8237)
yy, xx = np.mgrid[-1 : 1 : complex(N), -1 : 1 : complex(N)]


def noise(size):
    raw = rng.integers(0, 256, (size, size), dtype=np.uint8)
    return (
        np.asarray(
            Image.fromarray(raw).resize((N, N), Image.Resampling.BICUBIC)
        ).astype(float)
        / 255
    )


def blend(a, b, q):
    return np.asarray(a) + (np.asarray(b) - a) * np.clip(q[..., None], 0, 1)


def save(name, data):
    Image.fromarray(np.uint8(np.clip(data, 0, 255))).save(
        OUT / name, quality=92, subsampling=0
    )


def shell():
    # Umbo near the hinge, staggered chevron fields and growth arrests.  Ruditapes
    # shells have a reticulate pattern over the growth lines.
    a = np.arctan2(yy + 0.83, xx + 0.26)
    r = np.hypot((xx + 0.26) * 0.89, (yy + 0.83) * 1.03)
    cloud, fine, tiny = noise(7), noise(33), noise(126)
    grain = rng.normal(0, 1.4, (N, N, 1))
    phase = (
        21 * a
        + 2.0 * np.sin(3.7 * r + 8 * a)
        + 0.6 * np.sin(14 * r + 3 * a)
        + 0.9 * cloud
    )
    blaze = (
        0.49
        + 0.32 * np.sin(phase + 1.50 * np.abs(np.sin(12 * r + 4 * a)))
        + 0.26 * np.sin(37 * a + 5 * r + cloud * 6)
    )
    marks = np.clip((blaze + 0.52 * cloud + 0.27 * fine - 0.87) * 3.0, 0, 1)
    arrest = np.clip(
        (np.cos(61 * r + 1.9 * cloud + 1.2 * np.sin(4 * a)) - 0.60) * 2.4, 0, 1
    )
    linear = np.clip(
        (np.sin(189 * r + 1.1 * np.sin(6 * a) + 2.9 * fine) - 0.63) * 2, 0, 1
    )
    hatches = np.clip(
        (np.sin(115 * a + 2.5 * np.sin(3 * r) + 2 * cloud) - 0.78) * 3, 0, 1
    )
    cream = blend(
        (128, 110, 86), (222, 205, 167), 0.11 + 0.51 * cloud + 0.34 * fine + 0.11 * tiny
    )
    out = blend(cream, (49, 40, 33), marks * (0.53 + 0.38 * cloud))
    out = blend(out, (100, 78, 58), arrest * (0.18 + 0.30 * fine))
    out = blend(out, (225, 210, 180), linear * 0.24 + hatches * 0.11)
    save("noodles-manila-shell.jpg", out + grain)
    # Inverse side has translucent violet-brown pigmentation near the margin,
    # an adductor scar, a pallial line, and a cream central field.
    rim = np.hypot(xx * 0.98, yy * 0.99)
    c = blend((172, 152, 125), (246, 232, 199), 0.44 + 0.40 * cloud + 0.15 * fine)
    c = blend(
        c,
        (98, 83, 91),
        np.clip((rim - 0.65) * 3 + 0.24 * np.sin(a * 4) - 0.09, 0, 1)
        * (0.48 + 0.31 * cloud),
    )
    scar = np.exp(-((xx - 0.50) ** 2 / 0.045 + (yy + 0.04) ** 2 / 0.19))
    c = blend(c, (241, 224, 181), scar * 0.66)
    c = blend(
        c,
        (131, 111, 89),
        np.exp(-(((rim - 0.77 - 0.04 * np.sin(5 * a)) / 0.023) ** 2)) * 0.40,
    )
    c = blend(c, (185, 158, 132), arrest * 0.065 + linear * 0.067)
    save("noodles-clam-nacre.jpg", c)


def stock():
    cloud, veins, fine, tiny = noise(7), noise(20), noise(53), noise(145)
    base = blend((88, 45, 18), (192, 117, 48), 0.18 + 0.52 * cloud + 0.24 * veins)
    convection = veins * 0.66 + fine * 0.24 + np.sin(5 * xx + 3 * yy) * 0.10
    oil = np.clip((convection - 0.48) * 3.3, 0, 1)
    base = blend(base, (225, 147, 53), oil * 0.49)
    base = blend(
        base, (244, 172, 73), np.exp(-(((convection - 0.56) / 0.021) ** 2)) * 0.31
    )
    base += (tiny[..., None] - 0.5) * 9
    im = Image.fromarray(np.uint8(np.clip(base, 0, 255)))
    d = ImageDraw.Draw(im, "RGBA")
    for _ in range(720):
        x, y = rng.uniform(0, N, 2)
        r = rng.uniform(0.45, 2.2) if rng.random() < 0.93 else rng.uniform(2.4, 7)
        d.ellipse(
            (x - r, y - r * 0.72, x + r, y + r * 0.72),
            fill=(188, 102, 32, 65),
            outline=(247, 187, 89, 110),
            width=1,
        )
    im.save(OUT / "noodles-clam-stock.jpg", quality=93, subsampling=0)


def foil():
    # Three scales of dented planes. A ridge is strongest near a Voronoi edge,
    # with an asymmetric gradient on either side of the crease.
    h = np.zeros((N, N))
    for scale, weight in [(5, 0.75), (11, 0.32), (25, 0.13)]:
        x = (xx + 1) * scale / 2 + 0.18 * (noise(8) - 0.5)
        y = (yy + 1) * scale / 2 + 0.14 * (noise(12) - 0.5)
        grid = rng.random((scale + 4, scale + 4, 2))
        ix, iy = np.floor(x).astype(int), np.floor(y).astype(int)
        d1 = np.full((N, N), 8.0)
        d2 = d1.copy()
        for i in [-1, 0, 1]:
            for j in [-1, 0, 1]:
                q = grid[iy + j + 1, ix + i + 1]
                dx = x - (ix + i + q[:, :, 0])
                dy = y - (iy + j + q[:, :, 1])
                dd = np.sqrt(dx * dx + dy * dy)
                d2 = np.where(dd < d1, d1, np.minimum(d2, dd))
                d1 = np.minimum(d1, dd)
        gap = d2 - d1
        h += weight * (0.4 * d1 + np.exp(-gap * 12) * 0.14 + np.exp(-gap * 38) * 0.07)
    h += 0.025 * noise(92)
    gy, gx = np.gradient(h)
    slope = 18
    v = np.stack([-slope * gx, slope * gy, np.ones_like(h)], axis=-1)
    v /= np.linalg.norm(v, axis=-1, keepdims=True)
    save("noodles-folds-normal.jpg", (v * 0.5 + 0.5) * 255)


if __name__ == "__main__":
    shell()
    stock()
    foil()
