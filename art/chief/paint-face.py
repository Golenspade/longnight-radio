"""Bake the hand-painted face at twice the resolution of the original atlas tile."""

from io import BytesIO
from pathlib import Path
from xml.etree import ElementTree

import cairosvg
from PIL import Image

folder = Path(__file__).resolve().parent
iris = (folder / "iris.svg").read_bytes()
cairosvg.svg2png(bytestring=iris, write_to=str(folder / "iris.png"))
face = ElementTree.parse(folder / "face.svg").getroot()
eye = face.find(".//{http://www.w3.org/2000/svg}image[@id='iris-art']")
# Both drawings share the same design-sheet coordinates. SVG editors follow
# the relative image link. Assemble paths directly for the offline rasterizer.
eye.tag = "{http://www.w3.org/2000/svg}g"
eye.attrib.clear()
eye.extend(ElementTree.fromstring(iris))
# The old square atlas tile letterboxed the original 176:188 drawing.
# Keep that projection so the eye spacing stays correct on the 3D head.
drawing = cairosvg.svg2png(
    bytestring=ElementTree.tostring(face), output_width=1024, output_height=1024
)
Image.open(BytesIO(drawing)).convert("RGB").save(folder / "face.png", optimize=True)
