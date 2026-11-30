"""Rasterize the editable complexion and iris masters for Blender and glTF."""

from pathlib import Path

import cairosvg

folder = Path(__file__).resolve().parent
for name in ("face", "iris"):
    cairosvg.svg2png(
        url=str(folder / f"{name}.svg"), write_to=str(folder / f"{name}.png")
    )
