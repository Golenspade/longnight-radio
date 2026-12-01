"""Studio-grade DSP primitives, convolution reverbs, effects, and mastering for Longnight Observatory OST."""

from __future__ import annotations

import math
import subprocess
import tempfile
import wave
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy import signal

SR = 48000

_NOTE_OFFSETS = {
    "C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11,
}


def note_to_midi(note: str | int | float) -> float:
    """Convert pitch name like 'Db4', 'F#5', 'A3' (or numeric MIDI) to MIDI note number."""
    if isinstance(note, (int, float)):
        return float(note)
    s = note.strip()
    letter = s[0].upper()
    idx = 1
    acc = 0
    while idx < len(s) and s[idx] in "#b":
        acc += 1 if s[idx] == "#" else -1
        idx += 1
    octave = int(s[idx:])
    return float((octave + 1) * 12 + _NOTE_OFFSETS[letter] + acc)


def midi_to_hz(midi: float | np.ndarray) -> float | np.ndarray:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def note_hz(note: str | int | float) -> float:
    return float(midi_to_hz(note_to_midi(note)))


def _clamp_freq(freq: float) -> float:
    return float(np.clip(freq, 12.0, SR * 0.45))


def lowpass(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, _clamp_freq(cutoff) / (SR * 0.5), btype="low", output="sos")
    return signal.sosfilt(sos, x, axis=0)


def highpass(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, _clamp_freq(cutoff) / (SR * 0.5), btype="high", output="sos")
    return signal.sosfilt(sos, x, axis=0)


def bandpass(x: np.ndarray, low: float, high: float, order: int = 2) -> np.ndarray:
    lo = _clamp_freq(low)
    hi = max(lo + 20.0, _clamp_freq(high))
    sos = signal.butter(order, [lo / (SR * 0.5), hi / (SR * 0.5)], btype="band", output="sos")
    return signal.sosfilt(sos, x, axis=0)


def biquad_peaking(x: np.ndarray, freq: float, q: float, gain_db: float) -> np.ndarray:
    if abs(gain_db) < 1e-4:
        return x
    w0 = 2.0 * math.pi * _clamp_freq(freq) / SR
    a = 10.0 ** (gain_db / 40.0)
    alpha = math.sin(w0) / (2.0 * max(0.1, q))
    b0 = 1.0 + alpha * a
    b1 = -2.0 * math.cos(w0)
    b2 = 1.0 - alpha * a
    a0 = 1.0 + alpha / a
    a1 = -2.0 * math.cos(w0)
    a2 = 1.0 - alpha / a
    sos = np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]], dtype=np.float64)
    return signal.sosfilt(sos, x, axis=0)


def biquad_shelf(x: np.ndarray, freq: float, gain_db: float, kind: str = "high", slope: float = 0.8) -> np.ndarray:
    if abs(gain_db) < 1e-4:
        return x
    w0 = 2.0 * math.pi * _clamp_freq(freq) / SR
    a = 10.0 ** (gain_db / 40.0)
    cos_w = math.cos(w0)
    sin_w = math.sin(w0)
    alpha = sin_w / 2.0 * math.sqrt(max(0.01, (a + 1.0 / a) * (1.0 / slope - 1.0) + 2.0))
    sq = 2.0 * math.sqrt(a) * alpha
    if kind == "high":
        b0 = a * ((a + 1.0) + (a - 1.0) * cos_w + sq)
        b1 = -2.0 * a * ((a - 1.0) + (a + 1.0) * cos_w)
        b2 = a * ((a + 1.0) + (a - 1.0) * cos_w - sq)
        a0 = (a + 1.0) - (a - 1.0) * cos_w + sq
        a1 = 2.0 * ((a - 1.0) - (a + 1.0) * cos_w)
        a2 = (a + 1.0) - (a - 1.0) * cos_w - sq
    else:
        b0 = a * ((a + 1.0) - (a - 1.0) * cos_w + sq)
        b1 = 2.0 * a * ((a - 1.0) - (a + 1.0) * cos_w)
        b2 = a * ((a + 1.0) - (a - 1.0) * cos_w - sq)
        a0 = (a + 1.0) + (a - 1.0) * cos_w + sq
        a1 = -2.0 * ((a - 1.0) + (a + 1.0) * cos_w)
        a2 = (a + 1.0) + (a - 1.0) * cos_w - sq
    sos = np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]], dtype=np.float64)
    return signal.sosfilt(sos, x, axis=0)


def pan_mono(x: np.ndarray, pan: float = 0.0) -> np.ndarray:
    """Constant-power stereo panner (-1.0 = L, 0.0 = C, +1.0 = R)."""
    angle = (float(np.clip(pan, -1.0, 1.0)) + 1.0) * 0.25 * math.pi
    out = np.empty((len(x), 2), dtype=np.float64)
    out[:, 0] = x * math.cos(angle)
    out[:, 1] = x * math.sin(angle)
    return out


def stereo_width(stereo: np.ndarray, width: float = 1.0) -> np.ndarray:
    """Mid/Side stereo width control (1.0 = original, >1 = wider, <1 = narrower)."""
    mid = 0.5 * (stereo[:, 0] + stereo[:, 1])
    side = 0.5 * (stereo[:, 0] - stereo[:, 1]) * width
    return np.column_stack([mid + side, mid - side])


def soft_saturate(x: np.ndarray, drive: float = 1.2) -> np.ndarray:
    if drive <= 1.001:
        return x
    return np.tanh(x * drive) / math.tanh(drive)


def add_stereo(buf: np.ndarray, clip: np.ndarray, start_sample: int, gain: float = 1.0) -> None:
    """Safely mix a stereo clip into a stereo buffer at start_sample."""
    if start_sample >= len(buf) or len(clip) == 0:
        return
    src_start = 0
    if start_sample < 0:
        src_start = -start_sample
        start_sample = 0
    end_sample = min(len(buf), start_sample + (len(clip) - src_start))
    n = end_sample - start_sample
    if n <= 0:
        return
    buf[start_sample:end_sample] += clip[src_start:src_start + n] * gain


@lru_cache(maxsize=8)
def make_reverb_ir(kind: str = "hall") -> np.ndarray:
    """Synthesize a smooth, natural stereo acoustic impulse response (non-metallic, frequency-damped)."""
    rng = np.random.default_rng({"room": 101, "hall": 202, "space": 303, "plate": 404}.get(kind, 505))
    specs = {
        "room":  (1.35, 0.010, 0.42, 0.95, 4800.0, 1400.0, 0.30),
        "hall":  (2.75, 0.022, 0.85, 1.95, 5800.0, 1700.0, 0.25),
        "space": (4.50, 0.038, 1.50, 3.30, 7200.0, 2200.0, 0.16),
        "plate": (1.85, 0.008, 0.65, 1.30, 6800.0, 2400.0, 0.22),
    }
    dur, pre_s, rt_hi, rt_lo, cut_hi, cut_mid, er_gain = specs[kind]
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    pre = int(pre_s * SR)

    # Decorrelated stereo Gaussian velvet noise, split into 3 frequency bands with realistic absorption
    noise_l = rng.standard_normal(n)
    noise_r = rng.standard_normal(n)

    # Smooth onset bloom after pre-delay so the reverb tail blooms organically
    bloom = np.zeros(n, dtype=np.float64)
    if pre < n:
        tb = t[pre:] - pre_s
        attack_tau = 0.045 if kind == "space" else 0.018
        bloom[pre:] = 1.0 - np.exp(-tb / attack_tau)

    env_lo = np.exp(-6.91 * np.maximum(0.0, t - pre_s) / rt_lo) * bloom
    env_mid = np.exp(-6.91 * np.maximum(0.0, t - pre_s) / (0.72 * rt_lo + 0.28 * rt_hi)) * bloom
    env_hi = np.exp(-6.91 * np.maximum(0.0, t - pre_s) / rt_hi) * bloom

    ir = np.zeros((n, 2), dtype=np.float64)
    for ch, raw in enumerate((noise_l, noise_r)):
        lo_band = lowpass(highpass(raw, 110.0, 2), cut_mid * 0.6, 2) * env_lo
        mid_band = bandpass(raw, cut_mid * 0.55, cut_hi * 0.85, 2) * env_mid
        hi_band = bandpass(raw, cut_hi * 0.75, min(14500.0, cut_hi * 2.1), 2) * env_hi
        ir[:, ch] = 0.58 * lo_band + 0.48 * mid_band + 0.24 * hi_band

    # Early reflections (distinct stereo room geometry taps)
    er_times = [0.009, 0.014, 0.021, 0.029, 0.037, 0.048, 0.061, 0.075]
    for i, et in enumerate(er_times):
        idx = int((et + (0.002 if i % 2 else 0.0)) * SR)
        if idx + 64 < n:
            amp = er_gain * (0.78 ** i) * (1.0 if i % 2 == 0 else -0.85)
            pan = -0.65 + 1.3 * ((i * 0.37) % 1.0)
            gl = math.cos((pan + 1.0) * 0.25 * math.pi)
            gr = math.sin((pan + 1.0) * 0.25 * math.pi)
            ir[idx, 0] += amp * gl
            ir[idx, 1] += amp * gr

    # Warmth & anti-mud cleanup on the IR itself
    ir = highpass(ir, 100.0, 2)
    ir = biquad_peaking(ir, 280.0, 0.9, -2.0)
    ir = lowpass(ir, 12000.0 if kind == "space" else 9000.0, 2)

    # Fade out the very end cleanly
    fade = min(int(0.15 * SR), n // 4)
    ir[-fade:] *= np.linspace(1.0, 0.0, fade)[:, None]

    # Normalize IR energy for predictable send levels
    energy = math.sqrt(float(np.mean(np.sum(ir ** 2, axis=0))))
    if energy > 1e-9:
        ir /= energy * 2.2
    return ir


def apply_reverb(stereo: np.ndarray, kind: str = "hall", wet: float = 1.0) -> np.ndarray:
    """Convolve stereo bus with acoustic IR, returning wet signal of same length as stereo."""
    if wet <= 1e-5 or np.max(np.abs(stereo)) < 1e-7:
        return np.zeros_like(stereo)
    ir = make_reverb_ir(kind)
    n = len(stereo)
    # Cross-coupled stereo convolution with richer acoustic stereo width
    ll = signal.fftconvolve(stereo[:, 0], ir[:, 0], mode="full")[:n]
    rr = signal.fftconvolve(stereo[:, 1], ir[:, 1], mode="full")[:n]
    lr = signal.fftconvolve(stereo[:, 0], ir[:, 1], mode="full")[:n]
    rl = signal.fftconvolve(stereo[:, 1], ir[:, 0], mode="full")[:n]
    out = np.column_stack([0.88 * ll + 0.12 * rl, 0.88 * rr + 0.12 * lr])
    return out * wet


def apply_pingpong_delay(
    stereo: np.ndarray,
    bpm: float,
    left_beats: float = 0.75,
    right_beats: float = 0.5,
    feedback: float = 0.36,
    tone_hz: float = 3200.0,
    taps: int = 7,
) -> np.ndarray:
    """Warm tempo-synced stereo ping-pong tape delay (purely vectorized tap sum)."""
    if np.max(np.abs(stereo)) < 1e-7:
        return np.zeros_like(stereo)
    n = len(stereo)
    beat_s = 60.0 / bpm
    d_l = max(1, int(round(left_beats * beat_s * SR)))
    d_r = max(1, int(round(right_beats * beat_s * SR)))

    # Pre-filter into warm tape band
    mono_in = 0.5 * (stereo[:, 0] + stereo[:, 1])
    tap_sig = highpass(lowpass(mono_in, tone_hz, 2), 260.0, 2)
    out = np.zeros((n, 2), dtype=np.float64)

    cur_sig = tap_sig
    delay_acc = 0
    gain = 0.55
    for i in range(taps):
        step = d_l if i % 2 == 0 else d_r
        delay_acc += step
        if delay_acc >= n:
            break
        ch = 0 if i % 2 == 0 else 1
        out[delay_acc:, ch] += cur_sig[:n - delay_acc] * gain
        # Progressive tape warmth darkening each echo
        cur_sig = lowpass(soft_saturate(cur_sig, 1.15), max(1200.0, tone_hz * (0.86 ** (i + 1))), 1)
        gain *= feedback
    return out


def apply_chorus(stereo: np.ndarray, rate_hz: float = 0.45, depth_ms: float = 3.2, mix: float = 0.35) -> np.ndarray:
    """Smooth stereo modulated chorus."""
    n = len(stereo)
    t = np.arange(n, dtype=np.float64) / SR
    base_d = 0.011 * SR
    mod_d = (depth_ms * 0.001) * SR
    idx = np.arange(n, dtype=np.float64)
    idx_l = np.clip(idx - (base_d + mod_d * np.sin(2.0 * math.pi * rate_hz * t)), 0, n - 1)
    idx_r = np.clip(idx - (base_d + mod_d * np.sin(2.0 * math.pi * rate_hz * t + 0.65 * math.pi)), 0, n - 1)
    wet_l = np.interp(idx_l, idx, stereo[:, 0])
    wet_r = np.interp(idx_r, idx, stereo[:, 1])
    return (1.0 - mix) * stereo + mix * np.column_stack([wet_l, wet_r])


def wrap_seamless_loop(stereo: np.ndarray, loop_samples: int) -> np.ndarray:
    """Fold tail beyond loop_samples back into the beginning for an invisible seamless loop."""
    if len(stereo) <= loop_samples:
        out = np.zeros((loop_samples, 2), dtype=np.float64)
        out[:len(stereo)] = stereo
        return out
    out = stereo[:loop_samples].copy()
    tail = stereo[loop_samples:]
    rem = len(tail)
    pos = 0
    while rem > 0:
        chunk = min(rem, loop_samples)
        out[:chunk] += tail[pos:pos + chunk]
        pos += chunk
        rem -= chunk
    return out


def bus_compress(
    stereo: np.ndarray,
    threshold_db: float = -16.0,
    ratio: float = 2.2,
    attack_ms: float = 25.0,
    release_ms: float = 160.0,
) -> np.ndarray:
    """Transparent stereo-linked RMS bus compressor."""
    # Compute smooth RMS envelope via fast lowpass on squared power
    mono_sq = 0.5 * (stereo[:, 0] ** 2 + stereo[:, 1] ** 2)
    win = max(1, int(0.025 * SR))
    kernel = np.ones(win, dtype=np.float64) / win
    rms = np.sqrt(np.maximum(1e-12, signal.fftconvolve(mono_sq, kernel, mode="same")))
    env_db = 20.0 * np.log10(rms + 1e-12)
    # Soft knee 6dB
    knee = 6.0
    over = env_db - threshold_db
    gain_red_db = np.zeros_like(env_db)
    above = over > (knee * 0.5)
    in_knee = (over > -knee * 0.5) & (~above)
    gain_red_db[above] = over[above] * (1.0 - 1.0 / ratio)
    gain_red_db[in_knee] = ((over[in_knee] + knee * 0.5) ** 2) / (2.0 * knee) * (1.0 - 1.0 / ratio)
    # Smooth gain reduction with ~release time
    smooth_hz = 1.0 / (2.0 * math.pi * (0.5 * (attack_ms + release_ms) * 0.001))
    gain_red_db = lowpass(gain_red_db, min(40.0, smooth_hz), 1)
    gain = 10.0 ** (-gain_red_db / 20.0)
    return stereo * gain[:, None]


def k_weighted_lufs(stereo: np.ndarray) -> float:
    """Approximate ITU-R BS.1770 K-weighted integrated loudness (dB LUFS)."""
    # Stage 1: pre-filter high shelf +4dB around 1500Hz; Stage 2: RLB highpass ~38Hz
    x = biquad_shelf(stereo, 1500.0, 4.0, kind="high", slope=0.7)
    x = highpass(x, 38.0, 2)
    mean_sq = float(np.mean(x[:, 0] ** 2 + x[:, 1] ** 2))
    return -0.691 + 10.0 * math.log10(max(1e-12, mean_sq))


def master_track(
    stereo: np.ndarray,
    target_lufs: float = -15.5,
    air_db: float = 0.8,
    warmth_db: float = 0.8,
    mud_cut_db: float = -1.1,
    width: float = 1.12,
) -> np.ndarray:
    """Polish stereo master bus with circular pre-roll so causal filters stay 100% click-free at the loop seam."""
    n = len(stereo)
    pad = min(n, SR)  # 1.0s periodic pre-roll + post-roll for seamless steady-state IIR & RMS compression
    ext = np.concatenate([stereo[-pad:], stereo, stereo[:pad]], axis=0)

    x = highpass(ext, 28.0, 2)
    x = biquad_peaking(x, 260.0, 0.9, mud_cut_db)
    x = biquad_shelf(x, 115.0, warmth_db, kind="low", slope=0.7)
    x = biquad_shelf(x, 9500.0, air_db, kind="high", slope=0.7)
    if abs(width - 1.0) > 1e-3:
        x = stereo_width(x, width)

    # Normalize pre-comp to steady headroom (measured on core loop)
    cur_lufs = k_weighted_lufs(x[pad:pad + n])
    x = x * (10.0 ** ((target_lufs - cur_lufs) / 20.0))

    # Gentle bus glue
    x = bus_compress(x, threshold_db=-15.0, ratio=2.0, attack_ms=25.0, release_ms=170.0)

    # Slice back to exact seamless loop
    x = x[pad:pad + n].copy()

    # Re-center to exact target LUFS
    cur_lufs = k_weighted_lufs(x)
    x = x * (10.0 ** ((target_lufs - cur_lufs) / 20.0))

    # Transparent soft-ceiling limiter at -1.0 dBFS (0.89)
    ceiling = 0.89
    peak = float(np.max(np.abs(x)))
    if peak > ceiling:
        knee_start = ceiling * 0.78
        mag = np.abs(x)
        over = np.maximum(0.0, mag - knee_start)
        headroom = ceiling - knee_start
        limited_mag = np.where(
            mag > knee_start,
            knee_start + headroom * np.tanh(over / headroom),
            mag,
        )
        x = np.sign(x) * limited_mag

    # Ultra-short 6ms circular crossfade smoothing at boundary just in case of residual sub-sample step
    cf = min(int(0.006 * SR), n // 16)
    w = np.linspace(0.0, 1.0, cf)[:, None]
    seam_delta = x[-1] - x[0]
    x[:cf] += seam_delta * 0.5 * (1.0 - w)
    x[-cf:] -= seam_delta * 0.5 * w
    return np.clip(x, -0.94, 0.94)


def write_m4a(
    stereo: np.ndarray,
    out_path: str | Path,
    title: str = "",
    artist: str = "Longnight Observatory OST",
    album: str = "Longnight Radio Original Soundtrack",
    track_num: int = 1,
    bitrate: str = "192k",
) -> dict:
    """Write 48kHz stereo mastered float audio to AAC .m4a using Apple AudioToolbox AAC."""
    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(stereo, -1.0, 1.0)
    # TPDF dither before 16-bit PCM (actually let's use 24-bit WAV into ffmpeg for pristine AAC encoding!)
    scaled = np.round(pcm * 8388607.0).astype(np.int32)
    # Pack 24-bit little-endian stereo
    b = scaled.view(np.uint8).reshape(-1, 4)[:, :3].tobytes()

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        wav_path = Path(tf.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(3)
            wf.setframerate(SR)
            wf.writeframes(b)

        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(wav_path),
            "-c:a", "aac_at",
            "-b:a", bitrate,
            "-ar", str(SR),
            "-ac", "2",
            "-movflags", "+faststart",
            "-metadata", f"title={title}",
            "-metadata", f"artist={artist}",
            "-metadata", f"album={album}",
            "-metadata", f"track={track_num}/8",
            str(out_path),
        ]
        subprocess.run(cmd, check=True)
    finally:
        wav_path.unlink(missing_ok=True)

    # Return acoustic QA telemetry
    lufs = k_weighted_lufs(stereo)
    peak_db = 20.0 * math.log10(max(1e-9, float(np.max(np.abs(stereo)))))
    seam = float(np.max(np.abs(stereo[-1] - stereo[0])))
    corr = float(np.corrcoef(stereo[:, 0], stereo[:, 1])[0, 1])
    spec = np.abs(np.fft.rfft(0.5 * (stereo[:, 0] + stereo[:, 1]) * np.hanning(len(stereo))))
    freqs = np.fft.rfftfreq(len(stereo), 1.0 / SR)
    centroid = float(np.sum(freqs * spec) / (np.sum(spec) + 1e-9))
    return {
        "file": out_path.name,
        "duration_s": round(len(stereo) / SR, 2),
        "lufs": round(lufs, 1),
        "peak_db": round(peak_db, 1),
        "centroid_hz": round(centroid, 0),
        "stereo_corr": round(corr, 2),
        "loop_seam": round(seam, 5),
        "size_kb": round(out_path.stat().st_size / 1024.0, 1),
    }
