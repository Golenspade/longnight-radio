"""Multiplex the timed foley with the matching 24 fps picture and verify both streams."""

import argparse
import json
import subprocess
from hashlib import file_digest
from pathlib import Path

HERE = Path(__file__).resolve().parent


def probe(path):
    return json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_streams",
                "-show_format",
                "-of",
                "json",
                str(path),
            ]
        )
    )


def digest(path):
    with path.open("rb") as src:
        return file_digest(src, "sha256").hexdigest()


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--video", type=Path, action="append", required=True)
    cli.add_argument("--audio", type=Path, required=True)
    cli.add_argument("--output", type=Path, required=True)
    cli.add_argument("--receipts", type=Path, required=True)
    cli.add_argument("ids", nargs="*")
    args = cli.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    args.receipts.mkdir(parents=True, exist_ok=True)
    schedule = json.loads((HERE / "cues.json").read_text())
    for item in args.ids or schedule["cues"]:
        video = [
            p / (item + ".mp4") for p in args.video if (p / (item + ".mp4")).is_file()
        ]
        assert len(video) == 1, f"Expected one silent source for {item}: {video}"
        video = video[0]
        audio = args.audio / (item + ".m4a")
        final = args.output / (item + ".mp4")
        temp = final.with_name("." + item + ".incomplete.mp4")
        input_video = probe(video)["streams"]
        assert len(input_video) == 1 and input_video[0]["codec_type"] == "video", video
        run = [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-y",
            "-i",
            str(video),
            "-i",
            str(audio),
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-c",
            "copy",
            "-movflags",
            "+faststart",
            str(temp),
        ]
        subprocess.run(run, check=True)
        streams = probe(temp)["streams"]
        assert [s["codec_type"] for s in streams] == ["video", "audio"] and streams[1][
            "codec_name"
        ] == "aac"
        v, a = streams
        frames = schedule["cues"][item][0]
        duration = frames / schedule["fps"]
        assert (
            int(v["nb_frames"]) == frames
            and v["avg_frame_rate"] == str(schedule["fps"]) + "/1"
        )
        assert (
            abs(float(v["duration"]) - duration) < 0.002
            and abs(float(a["duration"]) - duration) < 0.003
        )
        assert a["channels"] == 2 and a["sample_rate"] == "48000"
        subprocess.run(
            [
                "ffmpeg",
                "-nostdin",
                "-v",
                "error",
                "-xerror",
                "-i",
                str(temp),
                "-f",
                "null",
                "-",
            ],
            check=True,
        )
        temp.replace(final)
        r = {
            "id": item,
            "frames": frames,
            "duration": duration,
            "video": {
                "sha256": digest(video),
                "width": v["width"],
                "height": v["height"],
                "codec": v["codec_name"],
            },
            "sound": {
                "sha256": digest(audio),
                "codec": a["codec_name"],
                "rate": int(a["sample_rate"]),
                "channels": a["channels"],
            },
            "mp4": {"sha256": digest(final), "bytes": final.stat().st_size},
            "decode": "ffmpeg -xerror, full file; exit 0",
        }
        (args.receipts / (item + ".json")).write_text(json.dumps(r, indent=2) + "\n")
        print(item, r["mp4"], flush=True)


if __name__ == "__main__":
    main()
