"""Source lock for the final receiver recuts."""

from __future__ import annotations

import hashlib
import json
import subprocess
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlencode


@dataclass(frozen=True)
class Recut:
    bvid: str
    cid: int
    sha256: str
    spans: tuple[tuple[float, float], ...]


# Source seconds on the original page-1 DASH audio. Multispan cuts overlap by 45 ms.
RECUTS = {
    "chu2u-debut-apology": Recut(
        "BV1CRu86JEMX", 40690321384, "147624571fd299cc0c2a65dd27ee08d29d288596834b2b24951a9f88e069b2d5",
        ((30.02, 39.2), (48.0, 72.5)),
    ),
    "chu2u-debut-fukakai": Recut(
        "BV1Yqgs6nEL1", 40879522962, "cdf8e3d8f46b79a54086b86cd8ad8f6e7492d61a66e5f4846b298d3e2b2e99d2",
        ((47.65, 64.2),),
    ),
    "chu2u-debut-natural-voice": Recut(
        "BV1F2ud6QE2x", 40775585085, "4288f8efaebacc93a32edcba2e40ab32736ae1bd5d5e58ba1f1f2c46c499657a",
        ((5.7, 17.9), (73.6, 89.2)),
    ),
    "chu2u-debut-observation-site": Recut(
        "BV1m8uH6eEbs", 40662664757, "724cbb0626f8b57573cf8f639966038b5c67b14c3cc853d7603ec67a764500e8",
        ((5.8, 27.0),),
    ),
    "official-awoke": Recut(
        "BV1U1no6hEcV", 43076749779, "82284392db955c9a0b9ad5fa848b335ed6e8e981aa9a3ca7d6a7d0fe149cc098",
        ((18.0, 34.4),),
    ),
    "official-dream": Recut(
        "BV1oZWq6hE29", 43579932864, "bea15e90b4deb48c423f11028c09d52a05ae17c7ee2c44040c83aa985d99c5e3",
        ((19.6, 36.2),),
    ),
    "official-internet": Recut(
        "BV1FPWd6HETZ", 43543891742, "05dd17c9d752ab94bf7507e0b6fda868ae3cb411d2b5d3d3014b0db896812c29",
        ((28.0, 45.8),),
    ),
    "official-kami": Recut(
        "BV1xYs86bEsc", 43743903838, "8016371a5e11d34dfdb3956fb0ee810063a1a30a365db017ebd3504aae8a22db",
        ((34.0, 48.0),),
    ),
    "official-lover": Recut(
        "BV1NDhR61EL8", 42219408471, "83b881504e12964079ec4f7cdbcb2bc12b3bcb77fec9045b35ea415d5475d6b8",
        ((17.2, 35.8),),
    ),
    "official-nicotine": Recut(
        "BV1cHa66AEHA", 42372761314, "524d0689bcf8d7692d879335c66e6d5f36646e17f0f46d448f3b565b9b7b284a",
        ((10.8, 25.8),),
    ),
    "official-overload": Recut(
        "BV14zt86KENJ", 41460895529, "1cb59581e552b974382374e19cbe2058abe1cc5b079615350deddc7806570f15",
        ((10.2, 27.6),),
    ),
    "official-pokemon": Recut(
        "BV1Nr4W62Eev", 43522394611, "7f70b1c4dede9601c49bed290066f875560aefd2d096ca39d2cb7072ae01bd53",
        ((24.4, 38.2),),
    ),
    "official-sirius": Recut(
        "BV1vyeP6tEqj", 41956082118, "f9eb56a9e710769c26b7d851a73cd4f79c7e99ad0249394f29ee5fdf18068a9d",
        ((38.8, 52.0),),
    ),
    "official-truce": Recut(
        "BV1oPWJ6yE4z", 44052185999, "bddf73b1731cc290c3232c253279443806112fc87bfe60f2523eb50d452cec2b",
        ((20.0, 38.5),),
    ),
    "official-withdrawal": Recut(
        "BV1cJha6zEvy", 42061793579, "ed5a0da9647030f0e78f5773c51a0974151e80c997fe0ad020ac4dae543924c2",
        ((83.8, 108.5),),
    ),
    "official-yuai": Recut(
        "BV1pGpv6hEnN", 42619766522, "d65d2bd9ea21d4b79ad713b8da870723d0f7fef219db290c576b55c78c913b74",
        ((25.6, 41.2),),
    ),
}

AUDIO_STREAM_ID = 30232
CURL = [
    "curl", "--fail", "--silent", "--show-error", "--location", "--retry", "2",
    "--user-agent", "Mozilla/5.0 LongnightRadio",
    "--referer", "https://www.bilibili.com/",
]


def _download_source(source: Recut, destination: Path) -> None:
    query = urlencode({"bvid": source.bvid, "cid": source.cid, "qn": 64, "fnval": 16, "fourk": 0})
    api_url = f"https://api.bilibili.com/x/player/playurl?{query}"
    reply = subprocess.run(
        [*CURL, "--max-time", "30", api_url], capture_output=True, check=False,
    )
    if reply.returncode:
        raise RuntimeError(f"{source.bvid}: playback API failed (curl exit {reply.returncode})")
    try:
        playback = json.loads(reply.stdout)
        if playback["code"] != 0:
            raise RuntimeError(f"{source.bvid}: playback API returned {playback['code']}")
        audio = next(
            track for track in playback["data"]["dash"]["audio"] if track["id"] == AUDIO_STREAM_ID
        )
        source_url = audio["baseUrl"]
    except (TypeError, ValueError, KeyError, StopIteration) as exc:
        raise RuntimeError(f"{source.bvid}: DASH audio {AUDIO_STREAM_ID} unavailable") from exc

    download = subprocess.run(
        [*CURL, "--max-time", "90", "--output", str(destination), source_url],
        capture_output=True, check=False,
    )
    if download.returncode:
        raise RuntimeError(f"{source.bvid}: source download failed (curl exit {download.returncode})")


def prepare_source(name: str, source_dir: Path, *, download: bool) -> Path:
    source = RECUTS[name]
    path = source_dir / f"{name}.m4a"
    if download:
        _download_source(source, path)
    try:
        with path.open("rb") as f:
            sha256 = hashlib.file_digest(f, "sha256").hexdigest()
    except FileNotFoundError as exc:
        raise RuntimeError(f"{source.bvid}: missing source {path}") from exc
    if sha256 != source.sha256:
        raise RuntimeError(
            f"{source.bvid}: SHA-256 mismatch for {path.name} "
            f"(expected {source.sha256}, got {sha256})"
        )
    return path
