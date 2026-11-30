"""Encode contiguous Blender JPEG sequences as silent 24 fps BT.709 H.264 clips.

python3 art/prop-actions/encode_frames.py OUTPUT/frames OUTPUT/silent fault-lamp guidebook
Use --ffmpeg to select the encoder binary and --frames to require a specific count.
"""

import argparse
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory


def encode(source, destination, executable, fps, expected_count):
    frames = sorted(source.glob("frame-*.jpg"))
    expected = [f"frame-{i:04d}.jpg" for i in range(1, len(frames) + 1)]
    if not frames or [p.name for p in frames] != expected:
        raise ValueError(
            f"{source} needs consecutive frames starting at frame-0001.jpg"
        )
    if expected_count is not None and len(frames) != expected_count:
        raise ValueError(
            f"{source} has {len(frames)} frames, expected {expected_count}"
        )
    destination.parent.mkdir(parents=True, exist_ok=True)
    # Blender JPEGs carry full-range values. Explicit conversion prevents x264
    # from signalling full-range yuvj420p even when yuv420p was requested.
    with TemporaryDirectory(dir=destination.parent) as temporary:
        result = Path(temporary) / destination.name
        subprocess.run(
            [
                str(executable),
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-framerate",
                str(fps),
                "-start_number",
                "1",
                "-i",
                str(source / "frame-%04d.jpg"),
                "-frames:v",
                str(len(frames)),
                "-vf",
                "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
                "-color_range",
                "tv",
                "-colorspace",
                "bt709",
                "-color_trc",
                "bt709",
                "-color_primaries",
                "bt709",
                "-threads",
                "4",
                "-c:v",
                "libx264",
                "-crf",
                "18",
                "-preset",
                "medium",
                "-pix_fmt",
                "yuv420p",
                "-an",
                "-movflags",
                "+faststart",
                str(result),
            ],
            check=True,
        )
        result.replace(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("frame_root", type=Path)
    parser.add_argument("output_dir", type=Path)
    parser.add_argument("ids", nargs="+", metavar="ID")
    parser.add_argument("--fps", type=int, default=24)
    parser.add_argument("--frames", type=int)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    for name in args.ids:
        encode(
            args.frame_root / name,
            args.output_dir / (name + ".mp4"),
            args.ffmpeg,
            args.fps,
            args.frames,
        )


if __name__ == "__main__":
    main()
