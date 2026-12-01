#!/usr/bin/env python3
"""Render the receiver clips with analog radio, FM tuner and oscilloscope effects.

Reads unchanged cuts from a pinned Git revision. Recut inputs are verified
against receiver_sources.py before rendering. By default the script downloads
those inputs into a temporary directory.

Usage:
    python3 -m art.score.process_receiver                  # process all 34 clips
    python3 -m art.score.process_receiver chu2u-287-debut  # process matching clip(s)
    python3 -m art.score.process_receiver --source-dir /path/to/source-audio

Requires NumPy, SciPy, Git history with the source revision, curl for downloads,
and macOS FFmpeg with aac_at and libmp3lame for the delivered encodes.
"""

from __future__ import annotations

import argparse
import concurrent.futures
import io
import math
import subprocess
import sys
import tempfile
import time
import wave
from pathlib import Path

import numpy as np
from scipy import signal

from .dsp import (
    SR,
    apply_reverb,
    bandpass,
    biquad_peaking,
    biquad_shelf,
    bus_compress,
    highpass,
    k_weighted_lufs,
    lowpass,
    pan_mono,
    soft_saturate,
    stereo_width,
)
from .receiver_sources import RECUTS, prepare_source

ROOT = Path(__file__).resolve().parents[2]
SOURCE_REF = "ad8579a5618f6ff0a11dc34ad97be874b3f33e77"


# =============================================================================
# Profile definitions tailored to each chapter's radio / oscilloscope context
# =============================================================================

PROFILES: dict[str, dict] = {
    # Warm vintage desktop FM observatory receiver (Ch 00-04, 09 daily/cheerful)
    "observatory_fm": {
        "hp_hz": 145.0,
        "lp_hz": 7400.0,
        "box_hz": 360.0,
        "box_db": 1.6,
        "pres_hz": 2450.0,
        "pres_db": 2.4,
        "sat_drive": 1.28,
        "noise_floor": 0.015,
        "agc_duck": 0.68,
        "fade_depth": 0.06,
        "fade_hz": 0.22,
        "hum_level": 0.0045,
        "lock_sec": 0.34,
        "lock_level": 0.24,
        "lock_sweep": (2600.0, 220.0),
        "lock_chirp_hz": 1320.0,
        "outro_sec": 0.26,
        "outro_level": 0.16,
        "crackles_per_10s": 1.4,
        "crackle_level": 0.14,
        "room_wet": 0.09,
        "width": 0.78,
        "target_lufs": -15.2,
    },
    # Ionosphere crossfeed & overheating shortwave relay (Ch 05-06)
    "crossfeed_shortwave": {
        "hp_hz": 195.0,
        "lp_hz": 5900.0,
        "box_hz": 440.0,
        "box_db": 2.2,
        "pres_hz": 2300.0,
        "pres_db": 3.0,
        "sat_drive": 1.42,
        "noise_floor": 0.022,
        "agc_duck": 0.62,
        "fade_depth": 0.11,
        "fade_hz": 0.36,
        "hum_level": 0.006,
        "lock_sec": 0.42,
        "lock_level": 0.30,
        "lock_sweep": (3200.0, 180.0),
        "lock_chirp_hz": 1480.0,
        "outro_sec": 0.30,
        "outro_level": 0.22,
        "crackles_per_10s": 2.4,
        "crackle_level": 0.18,
        "room_wet": 0.10,
        "width": 0.68,
        "target_lufs": -15.0,
    },
    # Red-band geomagnetic storm receiver (Ch 07: dramatic SW interference, still intelligible!)
    "storm_band": {
        "hp_hz": 220.0,
        "lp_hz": 5200.0,
        "box_hz": 520.0,
        "box_db": 2.6,
        "pres_hz": 2150.0,
        "pres_db": 3.2,
        "sat_drive": 1.58,
        "noise_floor": 0.032,
        "agc_duck": 0.56,
        "fade_depth": 0.17,
        "fade_hz": 0.52,
        "hum_level": 0.009,
        "lock_sec": 0.50,
        "lock_level": 0.36,
        "lock_sweep": (3600.0, 140.0),
        "lock_chirp_hz": 980.0,
        "outro_sec": 0.34,
        "outro_level": 0.26,
        "crackles_per_10s": 4.2,
        "crackle_level": 0.24,
        "room_wet": 0.12,
        "width": 0.62,
        "target_lufs": -14.8,
        "storm_flutter": True,
    },
    # Crystal deep-space narrowband carrier (Ch 08 heart-to-heart & Ch 10 finale!)
    "deep_space_clear": {
        "hp_hz": 92.0,
        "lp_hz": 11200.0,
        "box_hz": 260.0,
        "box_db": 0.8,
        "pres_hz": 2800.0,
        "pres_db": 1.4,
        "sat_drive": 1.12,
        "noise_floor": 0.0075,
        "agc_duck": 0.78,
        "fade_depth": 0.025,
        "fade_hz": 0.14,
        "hum_level": 0.0022,
        "lock_sec": 0.36,
        "lock_level": 0.17,
        "lock_sweep": (2100.0, 440.0),
        "lock_chirp_hz": 1760.0,
        "outro_sec": 0.28,
        "outro_level": 0.12,
        "crackles_per_10s": 0.5,
        "crackle_level": 0.08,
        "room_wet": 0.14,
        "width": 0.94,
        "target_lufs": -15.4,
        "crystalline": True,
    },
    # Gentle warm vintage desk radio bed (looped room BGM during quit-smoking buff)
    "radio_bg_warm": {
        "hp_hz": 105.0,
        "lp_hz": 9200.0,
        "box_hz": 320.0,
        "box_db": 1.2,
        "pres_hz": 2600.0,
        "pres_db": 1.2,
        "sat_drive": 1.16,
        "noise_floor": 0.006,
        "agc_duck": 0.75,
        "fade_depth": 0.02,
        "fade_hz": 0.15,
        "hum_level": 0.002,
        "lock_sec": 0.0,
        "lock_level": 0.0,
        "lock_sweep": (0.0, 0.0),
        "lock_chirp_hz": 0.0,
        "outro_sec": 0.0,
        "outro_level": 0.0,
        "crackles_per_10s": 0.4,
        "crackle_level": 0.07,
        "room_wet": 0.08,
        "width": 0.90,
        "target_lufs": -15.6,
    },
}

# Explicit per-clip assignment mapped to chapter context from the formal script
CLIP_ASSIGNMENTS: list[tuple[str, str]] = [
    # Main radio MP3 clips (used in both main receiver & desk radio)
    ("public/assets/radio/chu2u-287-debut.mp3", "observatory_fm"),
    ("public/assets/radio/chu2u-0417-marshmallows.mp3", "observatory_fm"),
    ("public/assets/radio/chu2u-031-radio.mp3", "observatory_fm"),
    # Live stream & 287 collab slices
    ("public/assets/radio/receiver/chu2u-debut-apology.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/chu2u-debut-observation-site.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/chu2u-debut-u-dream-power.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/chu2u-debut-natural-voice.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/chu2u-debut-fukakai.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/chu2u-2026-09-14-beatbox.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/chu2u-debut-fantastic-baby.m4a", "crossfeed_shortwave"),
    ("public/assets/radio/receiver/ch05-delivery-crossfeed.m4a", "crossfeed_shortwave"),
    ("public/assets/radio/receiver/chu2u-2026-10-21-space-plan.m4a", "crossfeed_shortwave"),
    ("public/assets/radio/receiver/chu2u-2026-10-21-no-more-stocks.m4a", "crossfeed_shortwave"),
    ("public/assets/radio/receiver/chu2u-2026-09-16-smoky-voice.m4a", "storm_band"),
    ("public/assets/radio/receiver/chu2u-2026-10-21-make-a-good-show.m4a", "deep_space_clear"),
    ("public/assets/radio/receiver/chu2u-debut-bonus-pv.m4a", "deep_space_clear"),
    # Official vocal post clips captured via receiver
    ("public/assets/radio/receiver/official-yuai.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/official-truce.m4a", "crossfeed_shortwave"),
    ("public/assets/radio/receiver/official-nicotine.m4a", "crossfeed_shortwave"),
    ("public/assets/radio/receiver/official-overload.m4a", "crossfeed_shortwave"),
    ("public/assets/radio/receiver/official-awoke.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/official-internet.m4a", "storm_band"),
    ("public/assets/radio/receiver/official-lover.m4a", "storm_band"),
    ("public/assets/radio/receiver/official-kami.m4a", "deep_space_clear"),
    ("public/assets/radio/receiver/official-sirius.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/official-pokemon.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/official-dream.m4a", "observatory_fm"),
    ("public/assets/radio/receiver/official-withdrawal.m4a", "radio_bg_warm"),
]

STATION_SIGNALS = [
    "station-pilot",
    "station-receipt",
    "station-echo",
    "station-standard",
    "station-optical",
    "station-window",
]


def _decode_clean(path: Path, span: tuple[float, float] | None = None) -> tuple[np.ndarray, float]:
    cmd = ["ffmpeg", "-v", "error"]
    if span is None:
        cmd.extend(["-i", str(path)])
    else:
        start, end = span
        cmd.extend(["-ss", f"{start:.3f}", "-i", str(path), "-t", f"{end - start:.3f}"])
    wav_bytes = subprocess.check_output([
        *cmd, "-f", "wav", "-ar", str(SR), "-ac", "2", "-acodec", "pcm_s24le", "pipe:1",
    ])
    with wave.open(io.BytesIO(wav_bytes), "rb") as wf:
        n_frames = wf.getnframes()
        raw = np.frombuffer(wf.readframes(n_frames), dtype=np.uint8).reshape(-1, 3)
        # Unpack 24-bit signed little-endian -> int32 -> float64
        padded = np.zeros((len(raw), 4), dtype=np.uint8)
        padded[:, 1:] = raw
        samples = padded.view(np.int32).reshape(-1, 2).astype(np.float64) / 2147483648.0
    # Preserve the original crackle layout seeded from a piped WAV's unknown-length header.
    # Recut rendering uses the decoded sample count for its duration.
    return samples, n_frames / SR


def _load_clean_from_git(rel_path: str) -> tuple[np.ndarray, float]:
    """Read the pre-effects cut from the source revision fixed for this release."""
    raw_bytes = subprocess.check_output(["git", "show", f"{SOURCE_REF}:{rel_path}"], cwd=ROOT)
    with tempfile.NamedTemporaryFile(suffix=Path(rel_path).suffix) as source:
        source.write(raw_bytes)
        source.flush()
        return _decode_clean(Path(source.name))


def _cut_source(path: Path, spans: tuple[tuple[float, float], ...]) -> np.ndarray:
    out, _ = _decode_clean(path, spans[0])
    for span in spans[1:]:
        next_part, _ = _decode_clean(path, span)
        overlap = min(int(0.045 * SR), len(out) // 4, len(next_part) // 4)
        blend = np.linspace(0.0, 1.0, overlap)[:, None]
        crossfade = out[-overlap:] * (1.0 - blend) + next_part[:overlap] * blend
        out = np.concatenate([out[:-overlap], crossfade, next_part[overlap:]])
    return out


def _write_encoded(stereo: np.ndarray, out_path: Path, is_mp3: bool) -> dict:
    """Encode 48kHz stereo float64 to .m4a (aac_at) or .mp3 (libmp3lame) preserving exact length."""
    pcm = np.clip(stereo, -0.96, 0.96)
    scaled = np.ascontiguousarray(np.round(pcm * 8388607.0).astype(np.int32))
    b = scaled.view(np.uint8).reshape(-1, 4)[:, :3].tobytes()

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        wav_path = Path(tf.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(3)
            wf.setframerate(SR)
            wf.writeframes(b)

        if is_mp3:
            cmd = [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(wav_path),
                "-c:a", "libmp3lame", "-b:a", "160k", "-ar", str(SR), "-ac", "2",
                str(out_path),
            ]
        else:
            cmd = [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(wav_path),
                "-c:a", "aac_at", "-b:a", "160k", "-ar", str(SR), "-ac", "2",
                "-movflags", "+faststart",
                str(out_path),
            ]
        subprocess.run(cmd, check=True)
    finally:
        wav_path.unlink(missing_ok=True)

    return {
        "file": out_path.name,
        "dur_s": round(len(stereo) / SR, 2),
        "lufs": round(k_weighted_lufs(stereo), 1),
        "peak_db": round(20.0 * math.log10(max(1e-9, float(np.max(np.abs(stereo))))), 1),
        "size_kb": round(out_path.stat().st_size / 1024.0, 1),
    }


def _make_tuning_lock_fx(n_total: int, cfg: dict, rng: np.random.Generator) -> np.ndarray:
    """Synthesize authentic FM superheterodyne tuning-lock sweep + squelch snap + oscilloscope lock chirp."""
    fx = np.zeros((n_total, 2), dtype=np.float64)
    lock_sec = cfg["lock_sec"]
    if lock_sec <= 0.01:
        return fx

    n_lock = min(n_total, int(lock_sec * SR))
    t = np.arange(n_lock, dtype=np.float64) / SR
    f_hi, f_lo = cfg["lock_sweep"]
    lvl = cfg["lock_level"]

    # 1. Superheterodyne tuning whistle sweeping rapidly into zero-beat lock
    tau_sw = lock_sec * 0.34
    f_inst = f_lo + (f_hi - f_lo) * np.exp(-t / tau_sw)
    ph = np.cumsum(2.0 * math.pi * f_inst / SR)
    sw_env = np.sin(np.clip(t / 0.015, 0.0, 1.0) * 0.5 * math.pi) * np.exp(-t / (lock_sec * 0.30))
    sweep = (0.78 * np.sin(ph) + 0.22 * np.sin(2.0 * ph)) * sw_env * (0.28 * lvl)

    # 2. FM squelch hiss burst snapping cleanly open as carrier locks
    hiss_l = bandpass(rng.standard_normal(n_lock), 900.0, 5600.0, 2)
    hiss_r = bandpass(rng.standard_normal(n_lock), 900.0, 5600.0, 2)
    hiss_env = np.exp(-t / (lock_sec * 0.32)) * (1.0 - np.exp(-t / 0.008))
    squelch = np.column_stack([hiss_l, hiss_r]) * (hiss_env[:, None] * (0.42 * lvl))

    # 3. Crisp oscilloscope carrier lock-on micro-chirp & subtle mechanical relay click
    chirp_start = int(lock_sec * 0.48 * SR)
    chirp_len = min(n_lock - chirp_start, int(0.085 * SR))
    if chirp_len > 16:
        tc = np.arange(chirp_len, dtype=np.float64) / SR
        fc = cfg["lock_chirp_hz"]
        # Delicate two-tone phase-lock ping (crystalline for deep space, crisp for FM)
        c_env = np.sin(np.clip(tc / 0.004, 0.0, 1.0) * 0.5 * math.pi) * np.exp(-tc / 0.022)
        c_sig = (np.sin(2.0 * math.pi * fc * tc) + 0.32 * np.sin(2.0 * math.pi * fc * 1.5 * tc)) * c_env
        fx[chirp_start:chirp_start + chirp_len] += pan_mono(c_sig * (0.14 * lvl), 0.14)

    # Subtle mechanical tuner detent click near start
    clk_n = min(n_lock, int(0.014 * SR))
    clk_t = np.arange(clk_n, dtype=np.float64) / SR
    clk = bandpass(rng.standard_normal(clk_n), 800.0, 3200.0, 2) * np.exp(-clk_t / 0.003)
    fx[:clk_n] += pan_mono(clk * (0.24 * lvl), -0.15)

    fx[:n_lock] += pan_mono(sweep, -0.08) + squelch

    # 4. Closing squelch tail & gentle carrier release at end of clip
    out_sec = cfg["outro_sec"]
    if out_sec > 0.01:
        n_out = min(n_total, int(out_sec * SR))
        to = np.arange(n_out, dtype=np.float64) / SR
        o_lvl = cfg["outro_level"]
        oh_l = bandpass(rng.standard_normal(n_out), 1100.0, 5400.0, 2)
        oh_r = bandpass(rng.standard_normal(n_out), 1100.0, 5400.0, 2)
        # Brief rising squelch whoosh that snaps shut cleanly before the end
        o_env = (np.sin(np.linspace(0.0, math.pi, n_out)) ** 1.4) * (1.0 - np.exp(-(out_sec - to) / 0.018))
        fx[n_total - n_out:] += np.column_stack([oh_l, oh_r]) * (o_env[:, None] * (0.30 * o_lvl))
        # Soft relay click near close
        rel_i = max(0, n_total - int(0.045 * SR))
        rel_n = min(n_total - rel_i, int(0.015 * SR))
        if rel_n > 8:
            rt = np.arange(rel_n, dtype=np.float64) / SR
            rclk = bandpass(rng.standard_normal(rel_n), 550.0, 2200.0, 2) * np.exp(-rt / 0.0032)
            fx[rel_i:rel_i + rel_n] += pan_mono(rclk * (0.20 * o_lvl), 0.12)

    return fx


def process_radio_clip(rel_path: str, profile_name: str, raw_override: np.ndarray | None = None) -> dict:
    """Apply realistic analog radio / shortwave / oscilloscope treatment while keeping speech clear."""
    cfg = PROFILES[profile_name]
    if raw_override is not None:
        raw = raw_override
        orig_dur = len(raw) / SR
    else:
        raw, orig_dur = _load_clean_from_git(rel_path)
    n = len(raw)
    t = np.arange(n, dtype=np.float64) / SR
    seed = sum((i + 1) * ord(ch) for i, ch in enumerate(rel_path)) & 0xFFFFFFFF
    rng = np.random.default_rng(seed)

    # 1. Normalize input working level to consistent -16 LUFS before nonlinear stages
    in_lufs = k_weighted_lufs(raw)
    x = raw * (10.0 ** ((-16.0 - in_lufs) / 20.0))

    # 2. Opening focus-in morph: briefly starts narrowband muffled (650-2100Hz) and snaps into full receiver lock!
    if cfg["lock_sec"] > 0.01:
        narrow = bandpass(x, 620.0, 2100.0, 2)
        focus_n = min(n, int(cfg["lock_sec"] * 0.95 * SR))
        w_lock = np.ones(n, dtype=np.float64)
        w_lock[:focus_n] = np.sin(np.linspace(0.18, 0.5 * math.pi, focus_n)) ** 1.3
        x = w_lock[:, None] * x + (1.0 - w_lock[:, None]) * narrow * 0.72

    # 3. Analog receiver bandwidth & speaker cabinet EQ (keeps voice warm & clear!)
    x = highpass(x, cfg["hp_hz"], 2)
    x = lowpass(x, cfg["lp_hz"], 2)
    x = biquad_peaking(x, cfg["box_hz"], 1.1, cfg["box_db"])
    x = biquad_peaking(x, cfg["pres_hz"], 1.0, cfg["pres_db"])
    if cfg.get("crystalline"):
        x = biquad_shelf(x, 6500.0, 1.2, kind="high")

    # 4. Tube / transformer warmth + broadcast AGC compression
    x = soft_saturate(x, cfg["sat_drive"])
    x = bus_compress(x, threshold_db=-18.0, ratio=2.8, attack_ms=14.0, release_ms=130.0)

    # 5. Subtle ionospheric propagation fading (slow L/R micro-drift)
    if cfg["fade_depth"] > 0.005:
        f_lfo = cfg["fade_hz"]
        ph0 = float(rng.uniform(0.0, 2.0 * math.pi))
        fade_l = 1.0 - cfg["fade_depth"] * (0.5 + 0.5 * np.sin(2.0 * math.pi * f_lfo * t + ph0))
        fade_r = 1.0 - cfg["fade_depth"] * (0.5 + 0.5 * np.sin(2.0 * math.pi * (f_lfo * 1.17) * t + ph0 + 0.7))
        x[:, 0] *= fade_l
        x[:, 1] *= fade_r

    # 6. Storm electromagnetic flutter bursts (ONLY for Ch 07 geomagnetic storm clips)
    if cfg.get("storm_flutter"):
        # Gentle periodic HF ripple + 2-3 brief micro-dips that feel stormy without breaking speech clarity
        ripple = 1.0 - 0.07 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 6.8 * t)) * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.41 * t))
        x *= ripple[:, None]
        # Subtle stereo phase drift between L and R during storm
        shift_samp = np.clip(np.arange(n) - 18.0 * np.sin(2.0 * math.pi * 0.33 * t), 0, n - 1)
        x[:, 1] = np.interp(shift_samp, np.arange(n), x[:, 1])

    # 7. Real receiver AGC noise-breathing (air floor ducks smoothly when speech is active, rises in pauses!)
    win = int(0.06 * SR)
    mono_sq = 0.5 * (x[:, 0] ** 2 + x[:, 1] ** 2)
    sig_env = np.sqrt(np.maximum(1e-12, signal.fftconvolve(mono_sq, np.ones(win) / win, mode="same")))
    speech_act = np.clip(sig_env / (np.percentile(sig_env, 85) + 1e-6), 0.0, 1.0)
    noise_duck = 1.0 - cfg["agc_duck"] * speech_act

    air_l = bandpass(rng.standard_normal(n), 550.0, 4800.0, 2)
    air_r = bandpass(rng.standard_normal(n), 550.0, 4800.0, 2)
    air = np.column_stack([air_l, air_r]) * (noise_duck[:, None] * cfg["noise_floor"])

    # Subtle CRT oscilloscope / mains transformer warm hum (60 Hz + 120 Hz + gentle 1.9kHz faint carrier shimmer)
    hum = (
        0.65 * np.sin(2.0 * math.pi * 60.0 * t)
        + 0.35 * np.sin(2.0 * math.pi * 120.0 * t + 0.4)
    ) * cfg["hum_level"]
    if cfg.get("crystalline"):
        # Barely audible sparkling deep-space oscilloscope pilot harmonic
        hum += 0.22 * np.sin(2.0 * math.pi * 1667.0 * t) * (0.4 + 0.6 * (1.0 - speech_act)) * cfg["hum_level"]
    air += hum[:, None]

    # Tasteful micro cosmic static specks (sparse & gentle)
    n_crackles = max(1, int(round(orig_dur / 10.0 * cfg["crackles_per_10s"])))
    for _ in range(n_crackles):
        pos = int(rng.uniform(0.45, max(0.5, orig_dur - 0.45)) * SR)
        clen = int(rng.uniform(0.012, 0.042) * SR)
        if pos + clen < n:
            ct = np.arange(clen, dtype=np.float64) / SR
            burst = bandpass(rng.standard_normal(clen), 1400.0, 6200.0, 2) * np.exp(-ct / 0.008)
            pan_c = float(rng.uniform(-0.65, 0.65))
            air[pos:pos + clen] += pan_mono(burst * cfg["crackle_level"], pan_c)

    # 8. Subtle observatory console speaker room resonance (tiny cozy room IR)
    x = stereo_width(x, cfg["width"])
    if cfg["room_wet"] > 0.01:
        x = x + apply_reverb(x, kind="room", wet=cfg["room_wet"])

    # 9. Combine processed receiver voice + AGC air floor + opening/closing tuning lock FX
    out = x + air + _make_tuning_lock_fx(n, cfg, rng)

    # Gentle edge de-click (10ms)
    fade_in = min(n // 8, int(0.010 * SR))
    fade_out = min(n // 8, int(0.025 * SR))
    out[:fade_in] *= np.linspace(0.0, 1.0, fade_in)[:, None]
    out[-fade_out:] *= np.linspace(1.0, 0.0, fade_out)[:, None]

    # Final LUFS leveling + clean peak limiter
    cur = k_weighted_lufs(out)
    out = out * (10.0 ** ((cfg["target_lufs"] - cur) / 20.0))
    peak = float(np.max(np.abs(out)))
    if peak > 0.89:
        out = np.sign(out) * np.where(
            np.abs(out) > 0.72,
            0.72 + 0.17 * np.tanh((np.abs(out) - 0.72) / 0.17),
            np.abs(out),
        )

    out_path = ROOT / rel_path
    stats = _write_encoded(out, out_path, is_mp3=out_path.suffix.lower() == ".mp3")
    stats["profile"] = profile_name
    return stats


# =============================================================================
# Upgraded 48kHz Stereo Station Internal Oscilloscope & Telemetry Signals (4.0s)
# =============================================================================

def synth_station_signal(name: str) -> dict:
    """Synthesize a crisp, authentic 4.00s 48kHz stereo observatory telemetry / oscilloscope recording."""
    dur = 4.0
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(sum(ord(c) * (i + 7) for i, c in enumerate(name)))

    # Base radio receiver air + warm 60Hz console transformer floor
    air = np.column_stack([
        bandpass(rng.standard_normal(n), 450.0, 4800.0, 2),
        bandpass(rng.standard_normal(n), 450.0, 4800.0, 2),
    ]) * 0.032
    sig = air + (0.008 * np.sin(2.0 * math.pi * 60.0 * t))[:, None]

    # Opening tuner lock sweep (0.0 - 0.35s)
    n_sw = int(0.35 * SR)
    ts = t[:n_sw]
    f_sw = 420.0 + 2100.0 * np.exp(-ts / 0.09)
    sw = np.sin(np.cumsum(2.0 * math.pi * f_sw / SR)) * np.exp(-ts / 0.11) * 0.14
    sig[:n_sw] += pan_mono(sw, -0.12)

    def add_tone(start_s: float, length_s: float, f_start: float, f_end: float | None = None,
                 amp: float = 0.25, pan: float = 0.0, harm: float = 0.18):
        i0 = int(start_s * SR)
        m = min(n - i0, int(length_s * SR))
        if m <= 8 or i0 < 0:
            return
        lt = np.arange(m, dtype=np.float64) / SR
        f1 = f_start if f_end is None else f_end
        fi = np.linspace(f_start, f1, m)
        ph = np.cumsum(2.0 * math.pi * fi / SR)
        att = np.sin(np.clip(lt / 0.012, 0.0, 1.0) * 0.5 * math.pi)
        rel = np.clip((length_s - lt) / 0.035, 0.0, 1.0)
        wave_s = (np.sin(ph) + harm * np.sin(2.0 * ph) + 0.05 * np.sin(3.0 * ph)) * att * rel
        sig[i0:i0 + m] += pan_mono(wave_s * amp, pan)

    if name == "station-pilot":
        # Ch 01: Classic WWV observatory pilot reference + 4 calibration ticks + steady harmonic lock
        for k in range(4):
            add_tone(0.38 + k * 0.45, 0.065, 1000.0, 1000.0, amp=0.28, pan=-0.18 + 0.12 * k, harm=0.12)
        add_tone(2.25, 1.35, 880.0, 880.0, amp=0.22, pan=0.0, harm=0.20)
        add_tone(2.25, 1.35, 1320.0, 1320.0, amp=0.11, pan=0.22, harm=0.08)

    elif name == "station-receipt":
        # Ch 03: Shortwave FSK telemetry receipt handshake + verification double chime
        bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0]
        for idx, b in enumerate(bits):
            add_tone(0.35 + idx * 0.085, 0.075, 1270.0 if b else 1070.0, amp=0.22, pan=-0.22 if b else 0.22, harm=0.15)
        add_tone(1.95, 0.42, 784.0, 784.0, amp=0.24, pan=-0.10, harm=0.18)
        add_tone(2.42, 1.15, 1174.66, 1174.66, amp=0.25, pan=0.12, harm=0.14)

    elif name == "station-echo":
        # Ch 08: Dual asymmetric deep-space radar echo ping ("从单一尖峰分成两个不完全对称的波")
        add_tone(0.38, 0.48, 1108.73, 1104.0, amp=0.28, pan=0.0, harm=0.16)
        add_tone(1.18, 0.55, 1102.0, 1094.0, amp=0.21, pan=-0.42, harm=0.12)
        add_tone(1.36, 0.62, 1118.0, 1114.0, amp=0.18, pan=0.46, harm=0.12)
        add_tone(2.35, 1.20, 830.61, 830.61, amp=0.17, pan=-0.28, harm=0.10)
        add_tone(2.44, 1.12, 1244.51, 1244.51, amp=0.14, pan=0.32, harm=0.08)

    elif name == "station-standard":
        # Ch 10: Pre-launch precision harmonic standard tone (A4 -> E5 -> A5 crystal phase lock)
        add_tone(0.35, 3.25, 440.0, 440.0, amp=0.24, pan=-0.15, harm=0.22)
        add_tone(0.85, 2.75, 659.25, 659.25, amp=0.20, pan=0.15, harm=0.14)
        add_tone(1.60, 2.00, 880.0, 880.0, amp=0.15, pan=0.0, harm=0.08)
        for k in range(3):
            add_tone(0.50 + k * 1.0, 0.055, 1760.0, amp=0.18, pan=0.28, harm=0.05)

    elif name == "station-optical":
        # Ch 10: Optical dual-beam heterodyne laser-link shimmer
        add_tone(0.35, 3.20, 587.33, 587.33, amp=0.20, pan=-0.40, harm=0.16)
        add_tone(0.35, 3.20, 589.80, 587.33, amp=0.20, pan=0.40, harm=0.16)  # Slow optical beat converging into lock!
        add_tone(1.55, 2.00, 1174.66, 1174.66, amp=0.16, pan=0.0, harm=0.10)
        add_tone(2.30, 1.25, 1760.0, 1760.0, amp=0.11, pan=0.25, harm=0.05)

    elif name == "station-window":
        # Ch 10: Final launch-window telemetry ticks resolving into open starry chord
        for k in range(5):
            add_tone(0.35 + k * 0.35, 0.08, 740.0 + k * 110.0, amp=0.22, pan=-0.3 + 0.15 * k, harm=0.14)
        add_tone(2.15, 1.48, 587.33, 587.33, amp=0.20, pan=-0.25, harm=0.16)
        add_tone(2.22, 1.41, 880.0, 880.0, amp=0.20, pan=0.25, harm=0.12)
        add_tone(2.30, 1.33, 1108.73, 1108.73, amp=0.15, pan=0.0, harm=0.08)

    # Space + console hall reverb & squelch tail
    sig = sig + apply_reverb(sig, kind="hall", wet=0.35)
    sig = highpass(lowpass(sig, 8200.0, 2), 85.0, 2)
    sig = soft_saturate(sig, 1.15)

    # Closing squelch tail (3.70 - 4.00s)
    n_out = int(0.28 * SR)
    oh = np.column_stack([
        bandpass(rng.standard_normal(n_out), 1100.0, 5200.0, 2),
        bandpass(rng.standard_normal(n_out), 1100.0, 5200.0, 2),
    ])
    sig[-n_out:] += oh * ((np.sin(np.linspace(0.0, math.pi, n_out)) ** 1.4)[:, None] * 0.06)

    fade_i = int(0.015 * SR)
    fade_o = int(0.035 * SR)
    sig[:fade_i] *= np.linspace(0.0, 1.0, fade_i)[:, None]
    sig[-fade_o:] *= np.linspace(1.0, 0.0, fade_o)[:, None]

    cur = k_weighted_lufs(sig)
    sig = sig * (10.0 ** ((-16.2 - cur) / 20.0))
    sig = np.clip(sig, -0.89, 0.89)

    out_path = ROOT / "public" / "assets" / "radio" / "receiver" / f"{name}.m4a"
    stats = _write_encoded(sig, out_path, is_mp3=False)
    stats["profile"] = "station_telemetry"
    return stats


def _run_job(job: tuple[str, str, str], source: Path | None) -> dict:
    kind, target, profile = job
    if kind == "clip":
        raw = _cut_source(source, RECUTS[source.stem].spans) if source else None
        return process_radio_clip(target, profile, raw_override=raw)
    return synth_station_signal(target)


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("filters", nargs="*", help="Render only filenames containing one of these strings")
    parser.add_argument(
        "--source-dir", type=Path, metavar="DIR",
        help="Use existing original DASH files named <clip-id>.m4a in DIR",
    )
    args = parser.parse_args(argv[1:])
    filters = args.filters
    jobs: list[tuple[str, str, str]] = []
    for rel_path, prof in CLIP_ASSIGNMENTS:
        if not filters or any(f in rel_path for f in filters):
            jobs.append(("clip", rel_path, prof))
    for st in STATION_SIGNALS:
        if not filters or any(f in st for f in filters):
            jobs.append(("station", st, "station_telemetry"))

    if not jobs:
        print(f"No clips matched filters: {filters}", file=sys.stderr)
        return 1

    legacy = any(kind == "clip" and Path(target).stem not in RECUTS for kind, target, _ in jobs)
    if legacy and subprocess.run(
        ["git", "cat-file", "-e", f"{SOURCE_REF}^{{commit}}"], cwd=ROOT, check=False,
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    ).returncode:
        print(f"Missing source revision {SOURCE_REF}. Fetch the full Git history.", file=sys.stderr)
        return 1

    print(f"Processing {len(jobs)} receiver/radio audio file(s) from clean sources...")
    t0 = time.perf_counter()
    results = []
    with tempfile.TemporaryDirectory(prefix="longnight-receiver-") as tmp:
        source_dir = args.source_dir or Path(tmp)
        names = (Path(target).stem for kind, target, _ in jobs if kind == "clip")
        try:
            sources = {
                name: prepare_source(name, source_dir, download=args.source_dir is None)
                for name in names if name in RECUTS
            }
        except (OSError, RuntimeError) as exc:
            print(f"Receiver source error: {exc}", file=sys.stderr)
            return 1

        with concurrent.futures.ProcessPoolExecutor(max_workers=4) as pool:
            futs = [pool.submit(_run_job, job, sources.get(Path(job[1]).stem)) for job in jobs]
            for fut in concurrent.futures.as_completed(futs):
                r = fut.result()
                results.append(r)
                print(
                    f"  [OK] {r['file']:40s} | {r['profile']:19s} | "
                    f"{r['dur_s']:5.2f}s | {r['lufs']:5.1f} LUFS | peak {r['peak_db']:5.1f} dB | {r['size_kb']:6.1f} KB"
                )
    print(f"\nProcessed {len(results)} file(s) in {time.perf_counter() - t0:.1f}s.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
