#!/usr/bin/env python3
"""Render, master, and encode all 8 tracks of the Longnight Observatory OST.

Usage:
    python3 -m art.score.build_ost              # build all 8 tracks into public/assets/radio/score/
    python3 -m art.score.build_ost shift hearth # build specific tracks only
"""

from __future__ import annotations

import concurrent.futures
import json
import sys
import time
from pathlib import Path

from .dsp import write_m4a
from .tracks import TRACKS

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "public" / "assets" / "radio" / "score"


def _build_one(name: str) -> dict:
    t0 = time.perf_counter()
    audio, meta = TRACKS[name]()
    out_path = OUT_DIR / f"{name}.m4a"
    stats = write_m4a(
        audio,
        out_path,
        title=meta["title"],
        track_num=meta["track"],
        bitrate="192k",
    )
    stats["title"] = meta["title"]
    stats["render_s"] = round(time.perf_counter() - t0, 2)
    return stats


def main(argv: list[str]) -> int:
    selected = argv[1:] if len(argv) > 1 else list(TRACKS.keys())
    unknown = [k for k in selected if k not in TRACKS]
    if unknown:
        print(f"Unknown track(s): {unknown}. Valid: {list(TRACKS.keys())}", file=sys.stderr)
        return 1

    print(f"Rendering {len(selected)} OST track(s) -> {OUT_DIR}")
    t_all = time.perf_counter()
    results = []
    # Use ProcessPoolExecutor so all 8 tracks render in parallel on multi-core Apple Silicon!
    with concurrent.futures.ProcessPoolExecutor(max_workers=min(4, len(selected))) as pool:
        futs = {pool.submit(_build_one, name): name for name in selected}
        for fut in concurrent.futures.as_completed(futs):
            res = fut.result()
            results.append(res)
            print(
                f"  [OK] {res['file']:14s} | {res['duration_s']:5.1f}s | "
                f"{res['lufs']:5.1f} LUFS | peak {res['peak_db']:5.1f} dB | "
                f"centroid {res['centroid_hz']:5.0f} Hz | corr {res['stereo_corr']:4.2f} | "
                f"seam {res['loop_seam']:.5f} | {res['size_kb']:6.1f} KB ({res['render_s']}s)"
            )

    order = list(TRACKS.keys())
    results.sort(key=lambda r: order.index(r["file"].replace(".m4a", "")))
    print(f"\nDone in {time.perf_counter() - t_all:.1f}s.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
