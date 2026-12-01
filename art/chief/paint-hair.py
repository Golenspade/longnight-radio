"""Paint the lengthwise silver bob islands. The first row is the root of a lock."""

from pathlib import Path

import numpy as np
from PIL import Image

# Each strip contains a root, an illuminated plane and a tip in sRGB.
PIGMENTS = [
    ((161, 149, 147), (226, 216, 210), (166, 154, 152)),
    ((217, 205, 200), (248, 238, 230), (200, 185, 184)),
    ((193, 177, 176), (234, 224, 218), (177, 163, 162)),
    ((163, 152, 153), (218, 208, 205), (161, 149, 150)),
    ((116, 108, 113), (168, 158, 157), (131, 122, 127)),
    ((204, 191, 191), (250, 241, 237), (197, 179, 179)),
    ((174, 161, 160), (228, 218, 213), (166, 151, 150)),
    ((133, 122, 126), (191, 180, 181), (144, 132, 135)),
]
W, H = 128, 640
u, t = np.meshgrid(np.linspace(-1, 1, W), np.linspace(0, 1, H))
palette = []
for index, (root, mid, tip) in enumerate(PIGMENTS):
    rng = np.random.default_rng(904 + index)
    root, mid, tip = map(np.array, (root, mid, tip))
    root_mix = (0.62 * np.exp(-((t / 0.19) ** 2)))[..., None]
    tip_mix = (0.60 * (t**2.7))[..., None]
    color = mid * (1 - root_mix - tip_mix) + root * root_mix + tip * tip_mix
    flow = u + 0.10 * np.sin(t * 4.6 + index * 0.71) * (1 - u**2)
    # A wide, unbroken pearl reflection and secondary light down one half-plane.
    shine = (
        16
        * np.exp(-(((flow + 0.25) / 0.34) ** 2))
        * np.exp(-(((t - 0.43) / 0.34) ** 2))
    )
    shade = 18 * np.maximum(flow, 0) ** 1.45 + 12 * np.abs(flow) ** 8
    # A reflected band travels across the whole top plane. The shadow below it
    # is softer and wider, which keeps the large clump readable at portrait size.
    crest = 0.34 + 0.075 * flow + 0.028 * np.sin(3.2 * flow + index)
    shine += 11 * np.exp(-(((t - crest) / 0.11) ** 2)) * (1 - 0.5 * flow**2)
    shade += 10 * np.exp(-(((t - crest - 0.22) / 0.19) ** 2)) * (0.5 + 0.5 * flow)
    shade += (
        11
        * np.exp(-(((flow - 0.43 - 0.08 * np.sin(np.pi * t)) / 0.10) ** 2))
        * np.sin(np.pi * t) ** 0.8
    )
    # Painted broad planes and tapered edge ink keep each lock readable at HUD scale.
    broad = (1 + np.tanh(15 * (flow - 0.54 + 0.11 * np.sin(t * 4.2)))) / 2
    edge = np.exp(-(((np.abs(u) - 0.968) / 0.035) ** 2))
    web = 0.32 + 0.68 * np.sin(np.pi * t) ** 0.55
    along = (
        shine * 0.73
        - shade * 0.62
        - 13 * broad * web
        - (31 if index in [1, 2, 6] else 17) * edge * web
    )
    # Handful of broad separation lines and short bleached fibres in each section.
    for k in range(7):
        center = rng.uniform(-0.96, 0.96)
        drift = (
            rng.uniform(-0.07, 0.07) * np.sin((2 + rng.random() * 3) * t + k) * (1 - t)
        )
        span = rng.uniform(0.24, 0.48)
        length = np.exp(-(((t - rng.uniform(0.28, 0.75)) / span) ** 4))
        r = rng.uniform(0.008, 0.028)
        line = np.exp(-(((flow - center - drift) / r) ** 2)) * length
        along += line * rng.choice([-1, 1]) * rng.uniform(5, 18)
    color += along[..., None] * np.array((1, 0.99, 0.92))
    palette.append(np.uint8(np.clip(np.round(color), 0, 255)))
Image.fromarray(np.concatenate(palette, axis=1)).save(
    Path(__file__).with_name("hair-flow.png"), optimize=True
)
