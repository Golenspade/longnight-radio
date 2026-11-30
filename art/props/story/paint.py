"""Paint the editable print surfaces for the CHUXSA personal effects."""

import random
import subprocess
from functools import cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).with_name("textures")
OUT.mkdir(exist_ok=True)
RNG = random.Random(8027)


@cache
def font(size, kind="sans"):
    families = {
        "sans": "DejaVu Sans",
        "bold": "DejaVu Sans:style=Bold",
        "mono": "DejaVu Sans Mono",
        "cn": "Hiragino Sans GB, Noto Sans CJK SC",
        "serif": "Songti SC, Noto Serif CJK SC",
    }
    path = subprocess.check_output(
        ["fc-match", "-f", "%{file}", families[kind]], text=True
    )
    return ImageFont.truetype(path, size)


def grain(im, power, seed):
    vals = np.asarray(im.convert("RGB")).astype("float32")
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, power, vals.shape[:2])[..., None]
    return Image.fromarray(np.uint8(np.clip(vals + noise, 0, 255)))


def verdict():
    w, h = 1050, 1240
    im = Image.new("RGB", (w, h), "#edeae0")
    d = ImageDraw.Draw(im)
    plum = "#ac367e"
    hot = "#c83c91"
    dark = "#50475a"
    d.rounded_rectangle((26, 21, w - 24, h - 25), radius=12, outline=hot, width=7)
    d.text((56, 50), "这算出轨吗？判定表", font=font(84, "serif"), fill=plum)
    d.rectangle((52, 157, w - 50, 200), fill=hot)
    d.text(
        (73, 164),
        "① 是出轨               ② 不算出轨但是很讨厌               ③ 完全没关系",
        font=font(23, "cn"),
        fill="#fff7f0",
    )
    for j in range(3):
        d.text(
            (789 + j * 74, 218),
            str(j + 1),
            font=font(35, "bold"),
            anchor="mt",
            fill=plum,
        )
    rows = [
        "和异性两个人吃午饭",
        "和从学生时代就认识的异性好友两个人吃饭",
        "每天互相发早安和晚安",
        "两个人去看深夜的电影",
        "纪念日还约了别的人",
        "把备用钥匙给对方",
        "偷偷买了一样的杯子",
        "分享了只属于你们的频道",
        "悄悄留了一张车票",
        "一起坐最后一班车",
        "对大家说只是老朋友",
        "把对方的呼号写在扉页",
    ]
    for i, label in enumerate(rows):
        y = 278 + i * 70
        d.text((64, y - 2), f"{i + 1:02}.", font=font(32, "bold"), fill=hot)
        d.text((142, y + 3), label, font=font(24, "cn"), fill=plum)
        for j in range(3):
            cx = 789 + j * 74
            d.rectangle((cx - 16, y, cx + 16, y + 31), outline=hot, width=3)
            if j == 0 or (i + j) % 3 == 1:
                count = RNG.randint(7, 12) if j == 0 else RNG.randint(1, 3)
                for _ in range(count):
                    dx = RNG.randint(-8, 7)
                    dy = RNG.randint(-5, 5)
                    d.line(
                        [
                            (cx - 18 + dx, y + 12 + dy),
                            (cx - 3 + dx, y + 25 + dy),
                            (cx + 20 + dx, y - 9 + dy),
                        ],
                        fill=RNG.choice(["#514753", "#6f5964", "#393541", "#8c7a79"]),
                        width=RNG.choice([2, 3, 4]),
                    )
        d.line((59, y + 49, 982, y + 49), fill="#d884b0", width=2)
        if i % 3:
            x = RNG.randint(275, 550)
            d.arc(
                (x, y - 3, x + RNG.randint(51, 160), y + 38),
                9,
                254,
                fill="#987d8a",
                width=2,
            )
            d.line((x - 5, y + 32, x + 122, y + 23), fill="#7c717b", width=2)
    d.text(
        (65, 1154),
        "复核用表  /  CHUXSA       观测所存档",
        font=font(20, "cn"),
        fill=dark,
    )
    for i in range(31):
        x = 777 + i * 5
        d.line((x, 1153, x, 1175), fill=dark, width=RNG.randint(1, 3))
    grain(im, 1.1, 56).save(OUT / "verdict-print.jpg", quality=95, subsampling=0)


def book():
    w, h = 600, 850
    y, x = np.mgrid[:h, :w]
    tone = (
        np.sin(y * 1.47 + 0.19 * np.sin(x * 0.7)) * 2.6
        + np.cos(x * 1.91) * 3.1
        + np.sin((x + y) * 0.55) * 1.8
        + (x / w) * 5.0
    )
    im = Image.fromarray(
        np.uint8(np.clip(np.array([99.0, 65.0, 48.0]) + tone[..., None], 0, 255))
    )
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((28, 27, w - 29, h - 28), 9, outline="#896849", width=3)
    d.rounded_rectangle((36, 35, w - 37, h - 36), 7, outline="#594539", width=2)
    d.line((44, 0, 44, h), fill="#503d31", width=5)
    d.text(
        (w * 0.53, 247), "引 导 书", font=font(78, "serif"), fill="#392f2a", anchor="mt"
    )
    d.text(
        (w * 0.53, 244), "引 导 书", font=font(78, "serif"), fill="#ceb489", anchor="mt"
    )
    d.line((190, 349, 439, 349), fill="#b89b70", width=2)
    d.text(
        (w * 0.53, 373),
        "FIELD GUIDE",
        font=font(19, "mono"),
        fill="#b79e78",
        anchor="mt",
    )
    d.text(
        (w * 0.53, 758),
        "宇 宙 波 波 局",
        font=font(18, "cn"),
        fill="#c4a785",
        anchor="mt",
    )
    grain(im, 1.5, 19).save(OUT / "guide-cover.jpg", quality=92, subsampling=0)


def drives():
    for idx in (1, 2):
        w, h = 720, 850
        im = Image.new("RGB", (w, h), "#e8e8dd")
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((7, 7, w - 8, h - 8), 12, outline="#a3aba3", width=3)
        d.rectangle((25, 30, 49, 164), fill="#467c79")
        d.text((70, 33), "DEEP ARRAY", fill="#21373c", font=font(44, "bold"))
        d.text(
            (72, 102),
            "ENTERPRISE CAPACITY / ARCHIVE",
            fill="#355b5c",
            font=font(24, "mono"),
        )
        d.text((43, 163), "30TB", fill="#24444b", font=font(148, "bold"))
        d.line((42, 343, 675, 343), fill="#568481", width=7)
        d.text(
            (45, 368),
            "3.5 IN   SERIAL ATA   6 Gb/s",
            fill="#293b41",
            font=font(23, "mono"),
        )
        for i, line in enumerate(
            [
                "ARCHIVAL MECHANICAL DISK",
                "MODEL   JL-30A-CHX",
                "DC  5V / 12V     7200 r/min",
                f"S/N    C2U7301H00{idx}",
                "ASSY   2407 / STATION 07",
            ]
        ):
            d.text((46, 436 + 41 * i), line, fill="#3b4141", font=font(19, "mono"))
        for i in range(97):
            x = 48 + i * 4
            d.rectangle((x, 676, x + RNG.choice((1, 1, 2, 3)), 747), fill="#263034")
        d.text(
            (48, 763), f"0  728701  3000{idx}5", font=font(19, "mono"), fill="#344445"
        )
        n = 25
        s = 6
        for iy in range(n):
            for ix in range(n):
                if RNG.random() > 0.5 or (ix == 0 or iy == n - 1):
                    d.rectangle(
                        (
                            485 + ix * s,
                            605 + iy * s,
                            484 + (ix + 1) * s,
                            604 + (iy + 1) * s,
                        ),
                        fill="#273c3d",
                    )
        grain(im, 0.65, idx).save(
            OUT / f"drive-label-{idx}.jpg", quality=95, subsampling=0
        )


def main():
    verdict()
    book()
    drives()


if __name__ == "__main__":
    main()
