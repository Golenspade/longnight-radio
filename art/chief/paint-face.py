"""Rasterize the facial expression atlas from its editable vector master."""

from io import BytesIO
from pathlib import Path

import cairosvg
from PIL import Image

source = Path(__file__).resolve().parent
master = (source / "face.svg").read_text()
begin = master.index("    <path", master.index('<g id="eye">'))
end = master.index('    <ellipse cx="232" cy="177"', begin)
closed = """
    <path d="M226 155Q240 165 259 155Q247 169 232 161L226 161L228 159L222 156Z" fill="#564355"/>
    <path d="M228 150Q241 146 256 151" fill="none" stroke="#ddbdb7" stroke-width="1"/>
    <path d="M227 131Q237 124 251 129Q238 128 229 133" fill="#a9989d"/>
"""
variants = [master, master[:begin] + closed + master[end:]]
# The entire eye group deforms around its centre, keeping iris and lash aligned.
for lean, height in [(-7, 0.79), (6, 0.87)]:
    group = f'<g id="eye"><g transform="translate(245 157) rotate({lean}) scale(1 {height}) translate(-245 -157)">'
    variants.append(
        master.replace('<g id="eye">', group).replace(
            "</g>\n</defs>", "</g></g>\n</defs>"
        )
    )
tile = 512
atlas = Image.new("RGB", (2 * tile, 2 * tile))
for index, svg in enumerate(variants):
    data = cairosvg.svg2png(
        bytestring=svg.encode(), output_width=tile, output_height=tile
    )
    atlas.paste(
        Image.open(BytesIO(data)).convert("RGB"), (index % 2 * tile, index // 2 * tile)
    )
atlas.save(source / "face.png", optimize=True)
