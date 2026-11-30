"""Draw the six packages' original artwork. Pillow, system CJK/Latin fonts.

Run from the game repository; the minted reverse uses the game's finished Chu2u
portrait. The baked prints are provided so Blender can rebuild on any platform.
"""

import os
import random
from functools import lru_cache
from math import cos, pi, sin
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "textures"
OUT.mkdir(exist_ok=True)
FONTS = {
    "heavy": [
        "/System/Library/Fonts/Supplemental/Arial Black.ttf",
        "C:/Windows/Fonts/ariblk.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ],
    "sans": [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ],
    "mono": [
        "/System/Library/Fonts/Menlo.ttc",
        "C:/Windows/Fonts/consola.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    ],
    "cn": [
        "/System/Library/Fonts/Hiragino Sans GB.ttc",
        "C:/Windows/Fonts/msyhbd.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    ],
}


@lru_cache(maxsize=128)
def font(family, size):
    override = os.getenv("PROP_FONT_" + family.upper())
    name = next(
        p for p in ([override] if override else FONTS[family]) if Path(p).is_file()
    )
    return ImageFont.truetype(name, size)


def label(d, xy, value, size, color, family="sans", anc="mm", outline=0, oc=None):
    d.text(
        xy,
        value,
        font=font(family, size),
        fill=color,
        anchor=anc,
        stroke_width=outline,
        stroke_fill=oc or color,
    )


def star(d, x, y, radius, color, rotation=-pi / 2, arms=4):
    pts = []
    for i in range(arms * 2):
        a = rotation + i * pi / arms
        r = radius if i % 2 == 0 else radius * 0.36
        pts.append((x + r * cos(a), y + r * sin(a)))
    d.polygon(pts, fill=color)


def path(d, coords, fill, stroke=None, width=1):
    # Cubic paths use SVG-style control triples and stay editable independently
    # of the resolution at which the label is exported.
    out = [coords[0]]
    for cmd in coords[1:]:
        if len(cmd) == 2:
            out.append(cmd)
            continue
        x, y = out[-1]
        a, b, c, e, f, g = cmd
        for n in range(1, 17):
            t = n / 16
            u = 1 - t
            out.append(
                (
                    u**3 * x + 3 * u * u * t * a + 3 * u * t * t * c + t**3 * f,
                    u**3 * y + 3 * u * u * t * b + 3 * u * t * t * e + t**3 * g,
                )
            )
    if fill:
        d.polygon(out, fill=fill)
    if stroke:
        d.line(
            out + ([out[0]] if fill else []), fill=stroke, width=width, joint="curve"
        )


def mascot(antlers=False):
    im = Image.new("RGBA", (360, 342))
    d = ImageDraw.Draw(im)
    ink = "#242742"
    hair = "#eeeff7"
    shadow = "#b6b5cc"
    if antlers:
        for s in [-1, 1]:

            def side(points, s=s):
                return [(180 + s * x, y) for x, y in points]

            for pts in [
                [(64, 106), (78, 66), (112, 44), (132, 17)],
                [(91, 55), (89, 26), (96, 10)],
                [(110, 43), (144, 42), (155, 31)],
                [(79, 72), (61, 45), (63, 29)],
            ]:
                d.line(side(pts), fill=ink, width=13, joint="curve")
                d.line(side(pts), fill="#c68a50", width=7, joint="curve")
    else:
        path(d, [(122, 90), (104, 38, 76, 35, 40, 50)], None, ink, 6)
        path(d, [(223, 87), (239, 32, 271, 22, 313, 20)], None, ink, 6)
        star(d, 39, 49, 21, "#f2c554", arms=5)
        path(
            d,
            [(281, 27), (288, 4, 310, 3, 321, 10), (309, 29, 299, 32, 281, 27)],
            "#a6c879",
            ink,
            3,
        )
    path(
        d,
        [
            (49, 219),
            (31, 146, 80, 75, 163, 68),
            (235, 48, 307, 99, 313, 183),
            (324, 238, 301, 259, 329, 271),
            (293, 278, 278, 272, 265, 270),
            (248, 289, 221, 299, 178, 301),
            (107, 302, 60, 280, 37, 262),
            (57, 249, 50, 234, 49, 219),
        ],
        hair,
        ink,
        6,
    )
    path(
        d,
        [
            (65, 186),
            (66, 113, 122, 94, 181, 98),
            (246, 90, 300, 125, 295, 193),
            (296, 252, 251, 291, 181, 297),
            (116, 294, 67, 267, 65, 186),
        ],
        "#ffe7db",
        ink,
        5,
    )
    for x in (127, 234):
        d.ellipse((x - 22, 192, x + 22, 239), fill=ink)
        d.ellipse((x - 17, 197, x + 17, 235), fill="#8b72b5")
        d.pieslice((x - 17, 204, x + 17, 235), 0, 180, fill="#9fd6f3")
        d.ellipse((x - 8, 200, x + 4, 214), fill="#fffafa")
        d.ellipse((x + 6, 220, x + 10, 224), fill="#fffafa")
        d.arc((x - 24, 176, x + 24, 223), 187, 347, fill=ink, width=6)
        d.ellipse((x - 28, 244, x - 9, 249), fill="#ecb6bc")
    path(d, [(170, 251), (176, 258, 183, 259, 190, 249)], None, ink, 3)
    path(
        d,
        [
            (64, 204),
            (52, 120, 107, 78, 157, 83),
            (189, 58, 254, 74, 278, 113),
            (299, 135, 304, 167, 295, 205),
            (276, 186, 259, 170, 251, 150),
            (239, 170, 234, 179, 221, 187),
            (215, 173, 205, 165, 198, 148),
            (184, 179, 164, 189, 145, 197),
            (154, 175, 153, 163, 150, 155),
            (136, 176, 119, 180, 110, 193),
            (111, 177, 106, 172, 103, 161),
            (84, 186, 75, 198, 64, 204),
        ],
        hair,
        ink,
        5,
    )
    for pts in [
        [(182, 83), (184, 111, 179, 150, 159, 174)],
        [(210, 87), (224, 101, 233, 119, 236, 141)],
        [(127, 99), (111, 111, 98, 139, 90, 159)],
        [(288, 210), (290, 237, 278, 257, 263, 275)],
        [(58, 219), (61, 245, 72, 262, 85, 270)],
    ]:
        path(d, pts, None, shadow, 3)
    path(
        d,
        [
            (161, 82),
            (171, 57, 190, 17, 205, 29),
            (217, 39, 214, 65, 205, 78),
            (210, 52, 206, 35, 201, 37),
            (190, 39, 180, 65, 175, 83),
        ],
        hair,
        ink,
        3,
    )
    path(
        d,
        [
            (246, 116),
            (251, 110, 260, 110, 264, 113),
            (271, 105, 282, 111, 283, 118),
            (285, 127, 276, 130, 266, 129),
            (262, 135, 252, 133, 246, 126),
        ],
        "#95c76f",
        ink,
        3,
    )
    d.line((263, 139, 283, 132), fill=ink, width=4)
    return im


def stamp(canvas, graphic, cx, cy, width):
    graphic = graphic.resize(
        (width, round(width * graphic.height / graphic.width)), Image.Resampling.LANCZOS
    )
    canvas.paste(
        graphic,
        (round(cx - graphic.width / 2), round(cy - graphic.height / 2)),
        graphic,
    )


def barcode(d, x, y, w, h, color):
    rng = random.Random(92)
    ex = x + w
    while x < ex:
        thickness = rng.randint(2, 5)
        d.rectangle(
            (x, y, min(ex, x + thickness), y + h - rng.choice([0, 0, 4])), fill=color
        )
        x += thickness + rng.randint(1, 4)


def lime(d, cx, cy, r):
    d.ellipse(
        (cx - r, cy - r, cx + r, cy + r), fill="#597f31", outline="#285c44", width=4
    )
    d.ellipse(
        (cx - r * 0.89, cy - r * 0.89, cx + r * 0.89, cy + r * 0.89), fill="#f4efb5"
    )
    for i in range(8):
        d.pieslice(
            (cx - r * 0.80, cy - r * 0.80, cx + r * 0.80, cy + r * 0.80),
            i * 45 + 3,
            i * 45 + 41,
            fill=["#c2d866", "#acd15f"][i % 2],
        )
    d.ellipse(
        (cx - r * 0.07, cy - r * 0.07, cx + r * 0.07, cy + r * 0.07), fill="#fcf4be"
    )


def beverage(kind):
    W, H = 1536, 800
    x = W // 2
    if kind == "electrolyte":
        bg, ink, accent = "#f4f4de", "#02485b", "#28c3ca"
    elif kind == "friends-chu":
        bg, ink, accent = "#e0e5e2", "#143d46", "#99cb37"
    else:
        bg, ink, accent = "#ffe598", "#253f73", "#f1b950"
    im = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(im)
    if kind == "electrolyte":
        for y in range(0, H, 18):
            points = [
                (i, y + 12 * sin(i / 85 + y / 90) + 8 * cos(i / 58))
                for i in range(-20, W + 22, 15)
            ]
            d.line(points, fill="#d4e7dc", width=2)
        for i in range(-200, W, 180):
            d.polygon(
                [(i, 670), (i + 62, 636), (i + 212, 800), (i + 108, 800)], fill=accent
            )
        d.rectangle((0, 0, W, 54), fill=ink)
        for i in range(110, W, 330):
            label(d, (i, 27), "CHUXSA  /  HYDRATION", 19, "#e6f3dd", "mono")
        d.rounded_rectangle(
            (x - 153, 92, x + 153, 380),
            radius=100,
            fill="#80ddd2",
            outline=ink,
            width=5,
        )
        portrait = mascot().resize((204, 286), Image.Resampling.LANCZOS)
        im.paste(portrait, (x - 102, 79), portrait)
        label(d, (x, 425), "ELECTRO", 66, ink, "heavy")
        label(d, (x, 502), "电 解 质 水", 57, ink, "cn")
        d.rounded_rectangle((x - 114, 567, x + 114, 625), radius=26, fill=ink)
        label(d, (x, 594), "CHU2U   /   500 mL", 20, "#e8ffdd", "mono")
        for i, txt in enumerate(["K  +", "Na +", "Mg²+"]):
            d.ellipse((1080 + 60 * i, 130, 1132 + 60 * i, 182), outline=ink, width=2)
            label(d, (1106 + 60 * i, 155), txt, 14, ink, "mono")
        label(d, (1190, 250), "ION PROFILE", 26, ink, "heavy")
        label(d, (1190, 298), "FROM THE STATION", 15, ink, "mono")
        for i in range(5):
            d.rectangle((1065, 356 + i * 24, 1309 - i * 18, 358 + i * 24), fill=ink)
        barcode(d, 1106, 530, 170, 58, ink)
        label(d, (357, 359), "补 水 配 方", 32, ink, "cn")
        for i in range(5):
            d.line(
                (260, 414 + i * 14, 452 - (i % 3) * 24, 414 + i * 14), fill=ink, width=2
            )
    elif kind == "friends-chu":
        for i in range(-512, W + 240, 180):
            d.polygon(
                [(i, 0), (i + 66, 0), (i + 545, 800), (i + 470, 800)], fill="#cad9c9"
            )
        d.polygon([(0, 550), (W, 440), (W, 800), (0, 800)], fill=accent)
        for cx, cy, r in [
            (515, 562, 110),
            (958, 641, 91),
            (1050, 572, 44),
            (355, 770, 129),
            (1300, 645, 110),
        ]:
            lime(d, cx, cy, r)
        d.ellipse((x - 94, 58, x + 94, 241), fill="#fcf5c3", outline=ink, width=4)
        stamp(im, mascot(), x, 145, 166)
        label(d, (x, 306), "−196", 112, ink, "heavy")
        label(d, (x, 403), "朋友的啾", 64, ink, "cn")
        d.rounded_rectangle((x - 135, 455, x + 135, 495), radius=18, fill=ink)
        label(d, (x, 475), "FROZEN LIME  /  CHU2U", 16, "#effbcf", "mono")
        label(d, (x, 626), "青 檸", 46, ink, "cn")
        label(d, (x, 693), "CITRUS  ·  350 mL", 20, ink, "mono")
        label(d, (1200, 197), "CITRUS SERIES", 26, ink, "heavy")
        for i, t in enumerate(["FRIEND'S CHU", "LIME / LOT 06", "SPACE PORT"]):
            label(d, (1200, 256 + i * 30), t, 18, ink, "mono")
        barcode(d, 1108, 365, 185, 48, ink)
    else:
        for i in range(-200, W + 230, 105):
            d.ellipse((i - 76, 570, i + 120, 766), fill="#f4be60")
        d.rectangle((0, 740, W, 800), fill=ink)
        for i in range(140, W, 320):
            label(d, (i, 769), "BUTTER ROAST  /  CHU2U", 16, bg, "mono")
        d.ellipse((x - 143, 110, x + 143, 394), fill="#faf5dc", outline=ink, width=6)
        stamp(im, mascot(True), x, 249, 245)
        label(d, (x, 442), "BUTTER", 74, ink, "heavy")
        label(d, (x, 512), "LATTE", 66, ink, "heavy")
        label(d, (x, 590), "小 黄 油 拿 铁", 40, ink, "cn")
        d.rounded_rectangle(
            (1140, 212, 1345, 465), radius=18, fill="#fff4ce", outline=ink, width=3
        )
        label(d, (1242, 240), "ORDER TICKET", 22, ink)
        for i, t in enumerate(["MADE / 10", "MILK  •", "BUTTER  •", "DRINK WARM"]):
            label(d, (1242, 291 + i * 39), t, 18, ink, "mono")
        label(d, (340, 430), "不停的鹿", 39, ink, "cn")
    # The opposite face straddles the wrap seam. Print a matched pair of
    # half-panels so the finished back stays centered after cylindrical UVs.
    pw, ph = 375, 470
    panel = Image.new("RGBA", (pw, ph))
    rev = ImageDraw.Draw(panel)
    rev.rounded_rectangle(
        (4, 3, pw - 5, ph - 6), radius=20, fill=bg, outline=ink, width=3
    )
    tag, descr, serving = (
        {
            "electrolyte": ("ION BALANCE", "电解质补充液", "500 mL  /  LOT 01"),
            "friends-chu": ("FROZEN CITRUS", "青柠风味饮品", "350 mL  /  LOT 06"),
            "butter-latte": ("ROAST TICKET", "黄油风味拿铁", "HOT CUP  /  LOT 10"),
        }
    )[kind]
    rev.rounded_rectangle((20, 20, pw - 20, 82), radius=10, fill=ink)
    label(rev, (pw / 2, 52), tag, 32, bg, "heavy")
    label(rev, (pw / 2, 125), descr, 34, ink, "cn")
    rev.line((27, 162, pw - 27, 162), fill=ink, width=4)
    for i, (a, b) in enumerate(
        [
            ("STATION", "CHUXSA"),
            ("BATCH", kind[:3].upper() + "/287"),
            ("SERVE", "WARM" if kind == "butter-latte" else "CHILLED"),
        ]
    ):
        yy = 200 + i * 43
        label(rev, (30, yy), a, 17, ink, "mono", "lm")
        label(rev, (pw - 30, yy), b, 19, ink, "mono", "rm")
        rev.line((30, yy + 20, pw - 30, yy + 20), fill=ink, width=1)
    barcode(rev, 57, 337, 260, 58, ink)
    label(rev, (pw / 2, 425), serving, 20, ink, "mono")
    for cx in (0, W):
        im.paste(panel, (cx - pw // 2, 190), panel)
    im.save(OUT / (kind + ".png"), optimize=True)


def lotus():
    im = Image.new("RGB", (636, 870), "#123f42")
    d = ImageDraw.Draw(im)
    for y in range(-50, 920, 26):
        for x in range(-50, 700, 52):
            d.arc((x, y, x + 103, y + 63), 180, 360, fill="#215050", width=2)
    d.rounded_rectangle((21, 21, 615, 850), radius=13, outline="#ba9c63", width=3)
    d.rounded_rectangle((31, 32, 605, 837), radius=11, outline="#8c8155", width=1)
    label(
        d, (318, 104), "O R B I T A L    C O N F E C T I O N S", 19, "#e1cd8a", "mono"
    )
    # Nested petals around the dark centre give the box a foil-stamped crest.
    for dx, dy in [(-115, 14), (115, 14), (-64, -13), (64, -13), (0, -25)]:
        sx = 318
        by = 364
        path(
            d,
            [
                (sx, by),
                (
                    sx + dx - 45,
                    by - 31,
                    sx + dx - 49,
                    by - 89 + dy,
                    sx + dx,
                    by - 133 + dy,
                ),
                (sx + dx + 48, by - 82 + dy, sx + dx + 51, by - 14, sx, by),
            ],
            "#b49259",
            "#e9d69d",
            4,
        )
    for i in range(3):
        d.arc(
            (178 + i * 10, 275 + i * 9, 458 - i * 10, 416 - i * 7),
            12,
            168,
            fill="#f3deb1",
            width=4,
        )
    label(d, (318, 466), "荷 花", 94, "#f4dfad", "cn")
    label(d, (318, 568), "LOTUS CLUB", 43, "#eed5a1", "heavy")
    label(d, (318, 641), "CHOCOLATE  BISCUIT  STICKS", 22, "#e0cfa6", "mono")
    for x in range(150, 510, 40):
        star(d, x, 713, 7, "#d2b574")
    label(d, (318, 784), "宇 宙 波 波 局", 27, "#e0cfa6", "cn")
    im.save(OUT / "lotus-front.png", optimize=True)
    back = Image.new("RGB", (636, 870), "#ece0b9")
    d = ImageDraw.Draw(back)
    d.rectangle((26, 26, 610, 843), outline="#32645d", width=3)
    label(d, (318, 112), "LOTUS CLUB", 49, "#23524c", "heavy")
    label(d, (318, 198), "巧 克 力 涂 层 饼 干 棒", 31, "#23524c", "cn")
    for i, txt in enumerate(
        [
            "其实抽的荷花，其实我的烟瘾都非常大的吧，",
            "就吐烟的一瞬间，就感觉压力全部释放出来了，",
            "就非常爽吧。",
        ]
    ):
        label(d, (62, 297 + i * 40), txt, 22, "#47625a", "cn", "lm")
    for i, txt in enumerate(
        ["COCOA & WHEAT", "BAKED AT THE STATION", "NET WT. 42 g  /  LOT 05"]
    ):
        label(d, (318, 512 + i * 42), txt, 24, "#23524c", "mono")
    barcode(d, 186, 675, 256, 84, "#244c47")
    back.save(OUT / "lotus-back.png", optimize=True)


def coin():
    im = Image.new("RGB", (768, 768), "#272942")
    d = ImageDraw.Draw(im)
    rng = random.Random(287)
    for y in range(768):
        t = y / 768
        d.line(
            (0, y, 768, y), fill=(int(29 + 33 * t), int(32 + 13 * t), int(64 + 24 * t))
        )
    for i in range(165):
        x = rng.randint(29, 738)
        y = rng.randint(30, 738)
        star(
            d,
            x,
            y,
            rng.choice([1, 2, 3, 5, 7]),
            rng.choice(["#bca572", "#b9b6da", "#f0d498"]),
        )
    for a in (28, 33, 48):
        d.ellipse((a, a, 768 - a, 768 - a), outline="#d5ae62", width=3)
    d.arc((82, 125, 672, 609), 183, 318, fill="#bea977", width=4)
    p = Image.open(
        ROOT.parents[2] / "public/assets/campaign/portraits/chief-smile.webp"
    ).convert("RGBA")
    p.thumbnail((520, 520), Image.Resampling.LANCZOS)
    im.paste(p, ((768 - p.width) // 2, 150), p)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(
        (195, 633, 573, 688), radius=22, fill="#2d2c42", outline="#debf79", width=3
    )
    label(d, (384, 660), "CHU2U  •  COSMOS", 26, "#ead49a", "mono")
    im.save(OUT / "virtual-b-reverse.png", optimize=True)


if __name__ == "__main__":
    for name in ("electrolyte", "friends-chu", "butter-latte"):
        beverage(name)
    lotus()
    coin()
