"""Paint the lengthwise silver bob islands. The first row is the root of a lock."""

from pathlib import Path

import numpy as np
from PIL import Image

# Each strip contains a root, an illuminated plane and a tip in sRGB.
PIGMENTS = [
    ((153, 147, 168), (219, 217, 232), (162, 157, 178)),  # scalp
    ((198, 194, 210), (243, 241, 247), (203, 197, 217)),  # ivory fringe
    ((172, 166, 189), (233, 231, 241), (182, 177, 199)),  # face frame
    ((145, 140, 162), (215, 213, 229), (167, 161, 184)),  # rear
    ((119, 115, 138), (181, 178, 200), (141, 135, 160)),  # undercut
    ((185, 181, 198), (241, 239, 248), (191, 185, 207)),  # raised crest
    ((157, 153, 176), (224, 223, 236), (170, 164, 188)),  # fine strands
    ((127, 123, 146), (200, 196, 218), (153, 147, 169)),  # underside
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
    along = shine - shade
    # Handful of broad separation lines and short bleached fibres in each section.
    for k in range(14):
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
