"""Expressive physically-inspired and studio-grade synthesized instruments for Longnight Observatory OST."""

from __future__ import annotations

import math
import numpy as np
from scipy import signal

from .dsp import (
    SR,
    bandpass,
    biquad_peaking,
    biquad_shelf,
    highpass,
    lowpass,
    midi_to_hz,
    note_to_midi,
    pan_mono,
    soft_saturate,
)


def _adsr(n: int, attack: float, decay: float, sustain: float, release: float, dur_samples: int) -> np.ndarray:
    """Smooth musical ADSR envelope with exponential curves (zero clicks)."""
    env = np.zeros(n, dtype=np.float64)
    a = max(1, int(attack * SR))
    d = max(1, int(decay * SR))
    r = max(1, int(release * SR))
    gate = max(1, min(n, dur_samples))

    # Attack (smooth quarter-sine / concave)
    a_end = min(a, gate)
    if a_end > 0:
        env[:a_end] = np.sin(np.linspace(0.0, 0.5 * math.pi, a_end))

    # Decay -> sustain
    if gate > a_end:
        t_dec = np.arange(gate - a_end, dtype=np.float64) / d
        env[a_end:gate] = sustain + (1.0 - sustain) * np.exp(-3.5 * t_dec)

    # Release from gate level
    rel_start_val = float(env[gate - 1]) if gate > 0 else 0.0
    rel_len = min(r, n - gate)
    if rel_len > 0:
        t_rel = np.arange(rel_len, dtype=np.float64) / r
        env[gate:gate + rel_len] = rel_start_val * np.exp(-5.0 * t_rel) * np.linspace(1.0, 0.0, rel_len)
    return env


def _piano_core(
    midi: float,
    dur: float,
    vel: float = 0.72,
    felt: bool = True,
    sustain_tail: float = 1.6,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """Inharmonic multi-string acoustic piano (felt upright or intimate concert grand)."""
    rng = rng or np.random.default_rng(int(midi * 97 + dur * 1000) & 0xFFFFFFFF)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.08, 1.0))

    # Natural pitch-scaled decay (bass rings longer, high treble rings shorter)
    reg_scale = (261.63 / max(55.0, f0)) ** 0.52
    base_tau = (2.1 if felt else 2.65) * float(np.clip(reg_scale, 0.35, 2.35))
    rel_time = max(0.22, min(sustain_tail, base_tau * 0.72))
    total_dur = dur + rel_time + 0.15
    n = int(total_dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    dur_samples = int(dur * SR)

    # String stiffness inharmonicity coefficient B
    b_inharm = 0.00014 * ((f0 / 261.63) ** 0.92)
    max_partials = min(14 if felt else 20, int((SR * 0.42) / max(30.0, f0)))
    max_partials = max(3, max_partials)

    # Unison strings: 2 for felt warmth, 3 for richer grand chorus
    unison_cents = (-0.55, 0.55) if felt else (-0.85, 0.0, 0.85)
    body = np.zeros(n, dtype=np.float64)

    # Brightness controlled by velocity & felt damping (warm woody grand, zero harpsichord clink!)
    rolloff_exp = (1.92 if felt else 1.62) - 0.34 * vel
    for k in range(1, max_partials + 1):
        fk = f0 * k * math.sqrt(1.0 + b_inharm * k * k)
        if fk >= SR * 0.44:
            break
        # Natural strike-point node dip around 7th harmonic (authentic piano hammer at 1/7 string)
        hammer_notch = 0.35 if k == 7 else 1.0
        amp = (1.0 / (k ** rolloff_exp)) * hammer_notch
        if k == 2:
            amp *= 0.88 if felt else 0.94
        elif k == 3:
            amp *= 0.60 if felt else 0.72

        # Higher partials decay significantly faster than fundamental
        tau_k = base_tau / (1.0 + (0.48 if felt else 0.40) * ((k - 1) ** 1.32))
        env_k = np.exp(-t / max(0.030, tau_k))

        partial_sig = np.zeros(n, dtype=np.float64)
        for c in unison_cents:
            det = 2.0 ** (c / 1200.0)
            ph = float(rng.uniform(0.0, 2.0 * math.pi))
            partial_sig += np.sin(2.0 * math.pi * fk * det * t + ph)
        body += (amp / len(unison_cents)) * env_k * partial_sig

    # Soft attack shaping (warm felt hammer cushion)
    att_s = 0.0105 if felt else 0.0068
    att_n = max(1, int(att_s * SR))
    body[:att_n] *= np.sin(np.linspace(0.0, 0.5 * math.pi, att_n))

    # Damper release after note gate ends
    if dur_samples < n:
        rem = n - dur_samples
        t_rel = np.arange(rem, dtype=np.float64) / SR
        damper_tau = max(0.10, rel_time * 0.38)
        damper = np.exp(-t_rel / damper_tau) * np.linspace(1.0, 0.0, rem)
        body[dur_samples:] *= damper

    # Subtle hammer felt thump transient
    thump_len = min(n, int(0.045 * SR))
    noise = rng.standard_normal(thump_len)
    if felt:
        thump = bandpass(noise, 130.0, 760.0, 2) * np.exp(-np.arange(thump_len) / (0.009 * SR))
        body[:thump_len] += thump * (0.062 * (vel ** 1.1))
    else:
        thump = bandpass(noise, 180.0, 1250.0, 2) * np.exp(-np.arange(thump_len) / (0.007 * SR))
        body[:thump_len] += thump * (0.052 * (vel ** 1.15))

    # Warm wooden soundboard EQ (no harsh glassy highs!)
    if felt:
        body = lowpass(body, 1900.0 + 2300.0 * vel, 2)
        body = biquad_peaking(body, 280.0, 0.85, 2.2)
    else:
        body = lowpass(body, 2500.0 + 3400.0 * vel, 2)
        body = biquad_peaking(body, 250.0, 0.85, 2.2)
        body = biquad_peaking(body, 3200.0, 1.0, -1.5)

    # Stereo piano keyboard imaging: bass left -> treble right
    pan = float(np.clip((midi - 60.0) / 34.0 * 0.48, -0.50, 0.50))
    return pan_mono(body * (0.44 * vel), pan)


def felt_piano(note: str | float, dur: float, vel: float = 0.72, sustain_tail: float = 1.9, rng=None) -> np.ndarray:
    return _piano_core(note_to_midi(note), dur, vel, felt=True, sustain_tail=sustain_tail, rng=rng)


def grand_piano(note: str | float, dur: float, vel: float = 0.74, sustain_tail: float = 2.4, rng=None) -> np.ndarray:
    return _piano_core(note_to_midi(note), dur, vel, felt=False, sustain_tail=sustain_tail, rng=rng)


def rhodes_ep(
    note: str | float,
    dur: float,
    vel: float = 0.72,
    tremolo_hz: float = 3.6,
    tremolo_depth: float = 0.24,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """Warm Fender Rhodes Suitcase electric piano with FM tine bell & stereo autopan."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.08, 1.0))
    rel = 0.55
    n = int((dur + rel + 0.08) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    dur_samples = int(dur * SR)

    # Classic Rhodes tonebar + tine FM bell
    tine_idx = (0.35 + 1.55 * (vel ** 1.6)) * np.exp(-t / 0.055)
    tine_mod = np.sin(2.0 * math.pi * (f0 * 7.0) * t) * tine_idx
    bark_mod = np.sin(2.0 * math.pi * (f0 * 2.0) * t) * (0.28 * vel * np.exp(-t / 0.16))

    tonebar = (
        1.00 * np.sin(2.0 * math.pi * f0 * t + tine_mod + bark_mod) * np.exp(-t / 2.25)
        + 0.24 * np.sin(2.0 * math.pi * (f0 * 2.0) * t) * np.exp(-t / 0.95)
        + 0.08 * vel * np.sin(2.0 * math.pi * (f0 * 3.0) * t) * np.exp(-t / 0.42)
        + 0.11 * (vel ** 1.3) * np.sin(2.0 * math.pi * (f0 * 7.0) * t) * np.exp(-t / 0.048)
    )

    env = _adsr(n, 0.005, 0.18, 0.72, rel, dur_samples)
    sig = tonebar * env
    sig = soft_saturate(sig, 1.18 + 0.35 * vel)
    sig = lowpass(sig, 2400.0 + 2800.0 * vel, 2)
    sig = biquad_peaking(sig, 360.0, 0.85, 2.0)

    # Suitcase stereo autopan tremolo + gentle keyboard pan
    base_pan = float(np.clip((midi - 60.0) / 40.0 * 0.28, -0.32, 0.32))
    stereo = pan_mono(sig * (0.44 * vel), base_pan)
    if tremolo_depth > 0.001:
        lfo = np.sin(2.0 * math.pi * tremolo_hz * t)
        stereo[:, 0] *= 1.0 + tremolo_depth * lfo
        stereo[:, 1] *= 1.0 - tremolo_depth * lfo
    return stereo


def nylon_guitar(
    note: str | float,
    dur: float,
    vel: float = 0.72,
    pan: float = 0.0,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """Physical-model Karplus-Strong nylon acoustic guitar with fractional delay & wooden body EQ."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.1, 1.0))
    rng = rng or np.random.default_rng(int(midi * 131 + dur * 997) & 0xFFFFFFFF)

    total_dur = dur + 0.85
    n = int(total_dur * SR)
    period_f = SR / max(55.0, f0)
    # Account for 0.5-sample phase delay of the 2-tap averaging filter
    p_eff = max(4.0, period_f - 0.5)
    L = int(math.floor(p_eff))
    frac = p_eff - L

    # Initial nylon finger pluck excitation (warm lowpassed burst + soundhole pick-position comb)
    exc = rng.standard_normal(L + 2)
    exc = lowpass(exc, 1100.0 + 3600.0 * vel, 2)
    # Pick position comb at ~22% of string length
    pick_shift = max(1, int(L * 0.22))
    exc = exc - 0.65 * np.roll(exc, pick_shift)
    exc -= np.mean(exc)
    exc /= max(1e-6, float(np.max(np.abs(exc))))

    # Block-vectorized Karplus-Strong waveguide (fast & dead-accurate pitch!)
    out = np.zeros(n, dtype=np.float64)
    buf = exc[:L + 1].copy()
    # Bridge loss factor scaled by pitch so high notes don't vanish too fast and bass doesn't drone
    decay_per_s = 0.24 + 0.12 * (f0 / 440.0)
    g = float(np.clip(math.exp(-decay_per_s / max(60.0, f0)), 0.985, 0.9978))
    # Brightness blend (s=0.5 = warm nylon averaging, higher = brighter)
    bright = 0.50 + 0.16 * vel

    pos = 0
    while pos < n:
        take = min(L, n - pos)
        out[pos:pos + take] = buf[:take]
        # Fractional linear delay + 1-zero nylon string damping filter
        shifted = (1.0 - frac) * buf[:L] + frac * buf[1:L + 1]
        prev = np.concatenate([[buf[L - 1]], shifted[:-1]])
        nxt = g * (bright * shifted + (1.0 - bright) * prev)
        buf[:L] = nxt
        buf[L] = nxt[0]
        pos += take

    # Smooth finger release after note duration
    dur_samples = int(dur * SR)
    if dur_samples < n:
        rem = n - dur_samples
        t_rel = np.arange(rem, dtype=np.float64) / SR
        out[dur_samples:] *= np.exp(-t_rel / 0.22) * np.linspace(1.0, 0.0, rem)

    # Soft finger attack cushion (3.5ms)
    att = min(n, int(0.0038 * SR))
    out[:att] *= np.sin(np.linspace(0.0, 0.5 * math.pi, att))

    # Warm cedar-top classical guitar body formants
    out = highpass(out, 74.0, 2)
    out = biquad_peaking(out, 115.0, 1.5, 2.8)
    out = biquad_peaking(out, 230.0, 1.3, 2.6)
    out = biquad_peaking(out, 2600.0, 1.1, -1.2)
    out = lowpass(out, 4100.0 + 2100.0 * vel, 2)
    return pan_mono(out * (0.48 * vel), pan)


def celesta_bell(
    note: str | float,
    dur: float,
    vel: float = 0.68,
    pan: float = 0.0,
    music_box: bool = False,
) -> np.ndarray:
    """Delicate crystalline celesta / music-box chime for starlight accents."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.08, 1.0))
    tail = 2.2 if not music_box else 1.7
    n = int((dur + tail) * SR)
    t = np.arange(n, dtype=np.float64) / SR

    modes = (
        [(1.0, 1.0, 1.35), (2.0, 0.24, 0.65), (2.996, 0.14, 0.34), (4.02, 0.07, 0.18), (5.43, 0.05, 0.09)]
        if not music_box
        else [(1.0, 1.0, 1.05), (2.756, 0.26, 0.28), (5.404, 0.12, 0.10), (8.93, 0.05, 0.04)]
    )
    sig = np.zeros(n, dtype=np.float64)
    for ratio, amp, tau in modes:
        f = f0 * ratio
        if f >= SR * 0.45:
            continue
        sig += amp * np.exp(-t / (tau * (0.7 + 0.4 * vel))) * np.sin(2.0 * math.pi * f * t)

    att = max(1, int(0.0022 * SR))
    sig[:att] *= np.sin(np.linspace(0.0, 0.5 * math.pi, att))
    fade = min(n, int(0.12 * SR))
    sig[-fade:] *= np.linspace(1.0, 0.0, fade)
    sig = lowpass(sig, 11000.0, 2)
    return pan_mono(sig * (0.28 * vel), pan)


def chamber_strings(
    note: str | float,
    dur: float,
    vel: float = 0.65,
    pan: float = 0.0,
    attack: float = 0.28,
    release: float = 0.65,
    solo_cello: bool = False,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """Expressive bowed chamber strings or intimate solo cello with delayed vibrato & wood body formants."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.08, 1.0))
    rng = rng or np.random.default_rng(int(midi * 211 + dur * 500) & 0xFFFFFFFF)

    n = int((dur + release + 0.1) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    dur_samples = int(dur * SR)

    # Independent vibrato per ensemble player -> velvety real orchestral section instead of buzzy solo synth!
    voices = (
        [(0.0, 0.0, 4.85)]
        if solo_cello
        else [(-8.5, -0.58, 4.9), (-3.0, -0.20, 5.25), (3.0, 0.20, 5.55), (8.5, 0.58, 5.85)]
    )
    max_k = min(13 if solo_cello else 11, int((SR * 0.40) / max(45.0, f0)))
    stereo = np.zeros((n, 2), dtype=np.float64)

    for cents, v_pan, vib_rate in voices:
        det = 2.0 ** (cents / 1200.0)
        vib_ph0 = float(rng.uniform(0.0, 2.0 * math.pi))
        vib_depth = (0.0078 if solo_cello else 0.0058) * (1.0 - np.exp(-np.maximum(0.0, t - 0.14) / 0.42))
        inst_f = f0 * det * (1.0 + vib_depth * np.sin(2.0 * math.pi * vib_rate * t + vib_ph0))
        ph_base = np.cumsum(2.0 * math.pi * inst_f / SR) + float(rng.uniform(0.0, 2.0 * math.pi))
        v_sig = np.zeros(n, dtype=np.float64)
        for k in range(1, max_k + 1):
            if f0 * k >= SR * 0.40:
                break
            # Silky warm bowed spectrum (gentler upper harmonic rolloff = zero nasal buzz!)
            w = (1.0 / (k ** (1.32 if solo_cello else 1.54))) * (0.86 if (solo_cello and k % 2 == 0) else 1.0)
            v_sig += w * np.sin(k * ph_base)

        # Delicate bowed rosin air
        rosin = bandpass(rng.standard_normal(n), 2200.0, 5600.0, 2) * (0.018 * vel)
        v_sig += rosin
        stereo += pan_mono(v_sig / len(voices), float(np.clip(pan + v_pan * 0.72, -0.88, 0.88)))

    # Silky wooden acoustic instrument body formants (carve out nasal 1.6-2.4kHz!)
    if solo_cello:
        stereo = biquad_peaking(stereo, 150.0, 1.4, 3.0)
        stereo = biquad_peaking(stereo, 310.0, 1.2, 2.4)
        stereo = biquad_peaking(stereo, 1750.0, 1.1, -2.6)
        stereo = lowpass(stereo, 2400.0 + 1500.0 * vel, 2)
    else:
        stereo = biquad_peaking(stereo, 330.0, 1.0, 2.5)
        stereo = biquad_peaking(stereo, 1750.0, 1.0, -3.0)
        stereo = biquad_peaking(stereo, 3400.0, 1.1, -1.6)
        stereo = lowpass(stereo, 2700.0 + 1900.0 * vel, 2)
    stereo = highpass(stereo, 68.0, 2)

    env = _adsr(n, max(attack, 0.14 if not solo_cello else attack), 0.25, 0.86, release, dur_samples)
    return stereo * (env[:, None] * (0.29 if solo_cello else 0.27) * vel)


def warm_pad(
    note: str | float,
    dur: float,
    vel: float = 0.55,
    pan: float = 0.0,
    attack: float = 0.65,
    release: float = 1.4,
    cutoff: float = 1150.0,
    shimmer: bool = False,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """Lush 5-voice stereo chorused analog polysynth / silky velvet space pad."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.05, 1.0))
    rng = rng or np.random.default_rng(int(midi * 313 + dur * 700) & 0xFFFFFFFF)

    n = int((dur + release + 0.1) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    dur_samples = int(dur * SR)

    detunes = [(-12.0, -0.82), (-5.5, -0.42), (0.0, 0.0), (5.5, 0.42), (12.0, 0.82)]
    max_k = min(8, int((SR * 0.38) / max(40.0, f0)))
    stereo = np.zeros((n, 2), dtype=np.float64)

    for cents, v_pan in detunes:
        det = 2.0 ** (cents / 1200.0)
        drift_hz = float(rng.uniform(0.16, 0.38))
        drift_ph = float(rng.uniform(0.0, 2.0 * math.pi))
        inst_f = f0 * det * (1.0 + 0.0024 * np.sin(2.0 * math.pi * drift_hz * t + drift_ph))
        ph = np.cumsum(2.0 * math.pi * inst_f / SR) + float(rng.uniform(0.0, 2.0 * math.pi))
        v = np.zeros(n, dtype=np.float64)
        for k in range(1, max_k + 1):
            v += (1.0 / (k ** 1.72)) * np.sin(k * ph)
        if shimmer and f0 * 2.0 < SR * 0.38:
            v += 0.10 * np.sin(2.0 * ph + 0.3)
        stereo += pan_mono(v / len(detunes), float(np.clip(pan + v_pan * 0.78, -0.92, 0.92)))

    stereo = lowpass(stereo, min(cutoff, 1250.0) + 380.0 * vel, 2)
    stereo = highpass(stereo, 95.0, 2)
    env = _adsr(n, attack, 0.45, 0.85, release, dur_samples)
    return stereo * (env[:, None] * (0.20 * vel))


def air_flute(
    note: str | float,
    dur: float,
    vel: float = 0.68,
    pan: float = 0.0,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """Expressive soft breathy tape flute / ocarina lead with chiff & delayed vibrato."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.08, 1.0))
    rng = rng or np.random.default_rng(int(midi * 419 + dur * 300) & 0xFFFFFFFF)

    rel = 0.24
    n = int((dur + rel + 0.05) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    dur_samples = int(dur * SR)

    vib = 0.0082 * (1.0 - np.exp(-np.maximum(0.0, t - 0.10) / 0.28)) * np.sin(2.0 * math.pi * 5.35 * t)
    ph = np.cumsum(2.0 * math.pi * f0 * (1.0 + vib) / SR)

    body = (
        1.00 * np.sin(ph)
        + 0.26 * np.sin(2.0 * ph)
        + 0.07 * np.sin(3.0 * ph)
        + 0.025 * np.sin(4.0 * ph)
    )
    # Soft breath chiff at note start + gentle airy trail
    breath = bandpass(rng.standard_normal(n), max(250.0, f0 * 0.85), min(9000.0, f0 * 3.8), 2)
    chiff_env = 0.18 * np.exp(-t / 0.055) + 0.032
    sig = body + breath * chiff_env

    env = _adsr(n, 0.065, 0.14, 0.86, rel, dur_samples)
    sig = lowpass(sig * env, 4600.0, 2)
    return pan_mono(sig * (0.28 * vel), pan)


def analog_arp(
    note: str | float,
    dur: float,
    vel: float = 0.65,
    pan: float = 0.0,
    bright: float = 1.0,
) -> np.ndarray:
    """Tight Juno/Prophet-style analog synth pluck for rhythmic arpeggios."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.08, 1.0))
    rel = 0.16
    n = int((dur + rel + 0.04) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    dur_samples = int(dur * SR)

    max_k = min(14, int((SR * 0.42) / max(50.0, f0)))
    sig = np.zeros(n, dtype=np.float64)
    # Dual slightly detuned band-limited sawtooths with dynamic harmonic decay (mimics fast resonant VCF!)
    f_decay = 0.075 + 0.085 * bright
    for k in range(1, max_k + 1):
        # High harmonics close faster -> authentic resonant analog filter pluck!
        k_env = np.exp(-t / (f_decay / (0.35 + 0.24 * (k - 1)))) if k > 1 else np.ones(n)
        amp = (1.0 / (k ** 1.05)) * (0.65 if k % 2 == 0 else 1.0)
        sig += amp * k_env * (
            0.5 * np.sin(2.0 * math.pi * f0 * k * 0.9985 * t)
            + 0.5 * np.sin(2.0 * math.pi * f0 * k * 1.0015 * t + 0.4)
        )

    env = _adsr(n, 0.004, 0.11, 0.42, rel, dur_samples)
    sig = lowpass(sig * env, min(9500.0, (1600.0 + 3600.0 * vel) * bright), 2)
    sig = highpass(sig, 120.0, 2)
    return pan_mono(sig * (0.27 * vel), pan)


def star_lead(
    note: str | float,
    dur: float,
    vel: float = 0.72,
    pan: float = 0.0,
    prev_note: str | float | None = None,
) -> np.ndarray:
    """Soaring warm anime/synth-orchestral lead with subtle portamento & delayed vibrato."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    f_start = float(midi_to_hz(note_to_midi(prev_note))) if prev_note is not None else f0
    vel = float(np.clip(vel, 0.1, 1.0))

    rel = 0.34
    n = int((dur + rel + 0.06) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    dur_samples = int(dur * SR)

    glide = f0 + (f_start - f0) * np.exp(-t / 0.032)
    vib = 0.0075 * (1.0 - np.exp(-np.maximum(0.0, t - 0.12) / 0.28)) * np.sin(2.0 * math.pi * 5.4 * t)
    f_inst = glide * (1.0 + vib)
    ph1 = np.cumsum(2.0 * math.pi * f_inst * 0.9975 / SR)
    ph2 = np.cumsum(2.0 * math.pi * f_inst * 1.0025 / SR)

    max_k = min(9, int((SR * 0.38) / max(60.0, f0)))
    sig_l = np.zeros(n, dtype=np.float64)
    sig_r = np.zeros(n, dtype=np.float64)
    for k in range(1, max_k + 1):
        w = 1.0 / (k ** 1.52)
        sig_l += w * np.sin(k * ph1)
        sig_r += w * np.sin(k * ph2 + 0.45)

    env = _adsr(n, 0.042, 0.24, 0.82, rel, dur_samples)
    stereo = np.column_stack([sig_l, sig_r]) * env[:, None]
    stereo = soft_saturate(stereo, 1.15)
    stereo = lowpass(stereo, 1950.0 + 1850.0 * vel, 2)
    stereo = biquad_peaking(stereo, 640.0, 0.9, 1.8)
    stereo = biquad_peaking(stereo, 1850.0, 1.0, -2.4)
    if abs(pan) > 0.01:
        gl = math.cos((pan + 1.0) * 0.25 * math.pi) * 1.414
        gr = math.sin((pan + 1.0) * 0.25 * math.pi) * 1.414
        stereo[:, 0] *= gl
        stereo[:, 1] *= gr
    return stereo * (0.28 * vel)


def warm_bass(
    note: str | float,
    dur: float,
    vel: float = 0.78,
    drive: float = 1.25,
    punch: float = 0.5,
) -> np.ndarray:
    """Clean deep sub-foundation + warm analog harmonic presence (centered mono-compatible)."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.1, 1.0))
    rel = 0.18
    n = int((dur + rel + 0.04) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    dur_samples = int(dur * SR)

    # Filter-like harmonic decay on attack for tight low-end definition
    h_env = np.exp(-t / (0.14 + 0.25 * punch))
    sig = (
        1.00 * np.sin(2.0 * math.pi * f0 * t)
        + (0.42 + 0.25 * punch * h_env) * np.sin(2.0 * math.pi * 2.0 * f0 * t)
        + (0.18 + 0.22 * punch * h_env) * np.sin(2.0 * math.pi * 3.0 * f0 * t)
        + (0.06 + 0.16 * punch * h_env) * np.sin(2.0 * math.pi * 4.0 * f0 * t)
        + (0.08 * punch * h_env) * np.sin(2.0 * math.pi * 5.0 * f0 * t)
    )
    env = _adsr(n, 0.008, 0.16, 0.78, rel, dur_samples)
    sig = soft_saturate(sig * env, drive)
    sig = lowpass(sig, 420.0 + 520.0 * punch, 2)
    sig = highpass(sig, 32.0, 2)
    return pan_mono(sig * (0.46 * vel), 0.0)


def pizz_bass(
    note: str | float,
    dur: float,
    vel: float = 0.78,
    pan: float = -0.08,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """Woody plucked upright acoustic bass for jazzy lounge & hearth grooves."""
    midi = note_to_midi(note)
    f0 = float(midi_to_hz(midi))
    vel = float(np.clip(vel, 0.1, 1.0))
    rng = rng or np.random.default_rng(int(midi * 521) & 0xFFFFFFFF)

    n = int((dur + 0.45) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    dur_samples = int(dur * SR)

    # Slight initial pitch bend from finger pluck
    f_inst = f0 * (1.0 + 0.018 * np.exp(-t / 0.025))
    ph = np.cumsum(2.0 * math.pi * f_inst / SR)

    sig = (
        1.00 * np.sin(ph) * np.exp(-t / 0.62)
        + 0.48 * np.sin(2.0 * ph) * np.exp(-t / 0.34)
        + 0.22 * np.sin(3.0 * ph) * np.exp(-t / 0.18)
        + 0.10 * np.sin(4.0 * ph) * np.exp(-t / 0.09)
    )
    # Finger-on-wood pluck thump
    thump_n = min(n, int(0.03 * SR))
    thump = bandpass(rng.standard_normal(thump_n), 180.0, 950.0, 2) * np.exp(-np.arange(thump_n) / (0.007 * SR))
    sig[:thump_n] += thump * 0.22 * vel

    att = max(1, int(0.004 * SR))
    sig[:att] *= np.linspace(0.0, 1.0, att)
    if dur_samples < n:
        rem = n - dur_samples
        sig[dur_samples:] *= np.exp(-np.arange(rem) / (0.12 * SR)) * np.linspace(1.0, 0.0, rem)

    sig = biquad_peaking(sig, 115.0, 1.1, 2.5)
    sig = lowpass(sig, 1150.0, 2)
    return pan_mono(sig * (0.50 * vel), pan)


# === Studio Drum & Percussion Kit ===

def drum_kick(vel: float = 0.8, soft: bool = False) -> np.ndarray:
    n = int(0.36 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f_start = 115.0 if soft else 165.0
    f_end = 47.0 if soft else 44.0
    tau_p = 0.032 if soft else 0.024
    f_inst = f_end + (f_start - f_end) * np.exp(-t / tau_p)
    ph = np.cumsum(2.0 * math.pi * f_inst / SR)
    amp_env = np.exp(-t / (0.11 if soft else 0.13)) * (1.0 - np.exp(-t / 0.0025))
    body = np.sin(ph) * amp_env
    # Subtle beater click
    click_len = int(0.012 * SR)
    click = np.sin(2.0 * math.pi * (420.0 if soft else 1400.0) * t[:click_len]) * np.exp(-t[:click_len] / 0.0028)
    body[:click_len] += click * (0.12 if soft else 0.24)
    body = soft_saturate(body, 1.35 if not soft else 1.12)
    body = lowpass(body, 320.0 if soft else 2800.0, 2)
    return pan_mono(body * (0.62 * vel), 0.0)


def drum_snare(vel: float = 0.72, brush: bool = False, pan: float = 0.04, rng=None) -> np.ndarray:
    rng = rng or np.random.default_rng(777)
    n = int((0.28 if brush else 0.26) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    noise = rng.standard_normal(n)
    if brush:
        snare_n = bandpass(noise, 1400.0, 6800.0, 2) * np.exp(-t / 0.072) * (1.0 - np.exp(-t / 0.008))
        tone = np.sin(2.0 * math.pi * 195.0 * t) * np.exp(-t / 0.032) * 0.22
        sig = 0.72 * snare_n + tone
    else:
        f_body = 175.0 + 70.0 * np.exp(-t / 0.015)
        tone = np.sin(np.cumsum(2.0 * math.pi * f_body / SR)) * np.exp(-t / 0.055)
        wires = bandpass(noise, 1200.0, 8200.0, 2) * np.exp(-t / 0.068)
        sig = 0.55 * tone + 0.72 * wires
        sig = soft_saturate(sig, 1.3)
    return pan_mono(sig * (0.42 * vel), pan)


def drum_rim(vel: float = 0.65, pan: float = -0.15, rng=None) -> np.ndarray:
    """Warm wooden cross-stick / lo-fi rimshot."""
    rng = rng or np.random.default_rng(888)
    n = int(0.08 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    wood = (
        0.75 * np.sin(2.0 * math.pi * 465.0 * t) * np.exp(-t / 0.013)
        + 0.55 * np.sin(2.0 * math.pi * 1120.0 * t) * np.exp(-t / 0.008)
        + 0.35 * bandpass(rng.standard_normal(n), 900.0, 3200.0, 2) * np.exp(-t / 0.006)
    )
    return pan_mono(wood * (0.40 * vel), pan)


def drum_hat(vel: float = 0.5, open_hat: bool = False, pan: float = 0.22, rng=None) -> np.ndarray:
    """Silky metallic hi-hat (zero harsh digital buzz)."""
    rng = rng or np.random.default_rng(999)
    dur = 0.32 if open_hat else 0.075
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Classic 6-frequency inharmonic bronze shimmer + silky highpass noise
    metal = np.zeros(n, dtype=np.float64)
    for f in (3120.0, 4180.0, 5430.0, 6890.0, 8110.0, 10240.0):
        metal += np.sin(2.0 * math.pi * f * t + float(rng.uniform(0.0, 6.28)))
    noise = bandpass(rng.standard_normal(n), 5500.0, 13500.0, 2)
    tau = 0.105 if open_hat else 0.019
    env = np.exp(-t / tau) * (1.0 - np.exp(-t / 0.0012))
    sig = (0.10 * metal + 0.90 * noise) * env
    sig = lowpass(highpass(sig, 5800.0, 2), 10800.0, 2)
    return pan_mono(sig * (0.15 * vel), pan)


def drum_shaker(vel: float = 0.45, pan: float = -0.24, rng=None) -> np.ndarray:
    rng = rng or np.random.default_rng(666)
    n = int(0.095 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    noise = bandpass(rng.standard_normal(n), 4200.0, 10500.0, 2)
    env = np.sin(np.clip(t / 0.025, 0.0, 1.0) * 0.5 * math.pi) * np.exp(-np.maximum(0.0, t - 0.018) / 0.024)
    return pan_mono(noise * env * (0.18 * vel), pan)


def drum_tom(midi: float = 48.0, vel: float = 0.72, pan: float = 0.0) -> np.ndarray:
    f_end = float(midi_to_hz(midi))
    f_start = f_end * 1.48
    n = int(0.42 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f_inst = f_end + (f_start - f_end) * np.exp(-t / 0.045)
    ph = np.cumsum(2.0 * math.pi * f_inst / SR)
    sig = (np.sin(ph) + 0.25 * np.sin(2.0 * ph) * np.exp(-t / 0.06)) * np.exp(-t / 0.14)
    return pan_mono(sig * (0.48 * vel), pan)


def cymbal_swell(dur: float = 2.0, vel: float = 0.42, pan: float = 0.0, rng=None) -> np.ndarray:
    """Silky reverse-into-wash cymbal swell for cinematic section transitions."""
    rng = rng or np.random.default_rng(1234)
    n = int((dur + 1.4) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    peak_i = int(dur * SR)
    noise_l = bandpass(rng.standard_normal(n), 2800.0, 11500.0, 2)
    noise_r = bandpass(rng.standard_normal(n), 2800.0, 11500.0, 2)
    env = np.zeros(n, dtype=np.float64)
    env[:peak_i] = (np.linspace(0.0, 1.0, peak_i) ** 2.6)
    rem = n - peak_i
    env[peak_i:] = np.exp(-np.arange(rem) / (0.42 * SR)) * np.linspace(1.0, 0.0, rem)
    stereo = np.column_stack([noise_l, noise_r]) * (env[:, None] * 0.16 * vel)
    if abs(pan) > 0.01:
        gl = math.cos((pan + 1.0) * 0.25 * math.pi)
        gr = math.sin((pan + 1.0) * 0.25 * math.pi)
        stereo[:, 0] *= gl * 1.4
        stereo[:, 1] *= gr * 1.4
    return stereo


def ambient_bed(
    dur: float,
    kind: str = "observatory",
    level: float = 0.035,
    root_note: str = "F2",
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """Subtle non-fatiguing stereo room / starlight / storm atmospheric bed."""
    rng = rng or np.random.default_rng(4242)
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Periodic LFO aligned to dur so bed itself loops smoothly!
    w_loop = 2.0 * math.pi / max(1.0, dur)

    nl = rng.standard_normal(n)
    nr = rng.standard_normal(n)

    if kind == "observatory":
        # Cozy faint warm radio room air + distant soft vinyl warmth (no harsh clicks)
        bed = np.column_stack([
            bandpass(nl, 180.0, 1600.0, 2),
            bandpass(nr, 180.0, 1600.0, 2),
        ]) * 0.38
        # Gentle periodic warmth hum
        bed *= (0.85 + 0.15 * np.sin(2.0 * w_loop * t))[:, None]
    elif kind == "space":
        # Ethereal deep-space starlight shimmer harmonic veil
        f0 = float(midi_to_hz(note_to_midi(root_note)))
        shimmer = np.zeros((n, 2), dtype=np.float64)
        for mult, amp, pan_v in [(2.0, 0.45, -0.4), (3.0, 0.28, 0.45), (4.0, 0.20, -0.6), (6.0, 0.12, 0.65)]:
            mod = 0.72 + 0.28 * np.sin(w_loop * mult * 0.5 * t + pan_v)
            # Snap frequency slightly to exact cycle multiple of dur for seamless loop!
            f_cyc = round(f0 * mult * dur) / dur
            s = np.sin(2.0 * math.pi * f_cyc * t) * mod * amp
            shimmer += pan_mono(s, pan_v)
        air = np.column_stack([
            bandpass(nl, 600.0, 3800.0, 2),
            bandpass(nr, 600.0, 3800.0, 2),
        ]) * 0.14
        bed = shimmer * 0.55 + air
    elif kind == "storm":
        # Filtered geomagnetic wind & radio static sweeping gently in stereo
        wind_l = bandpass(nl, 240.0, 1400.0, 2) * (0.65 + 0.35 * np.sin(3.0 * w_loop * t))
        wind_r = bandpass(nr, 240.0, 1400.0, 2) * (0.65 + 0.35 * np.cos(3.0 * w_loop * t))
        hi_l = bandpass(nl, 2200.0, 5600.0, 2) * (0.35 + 0.35 * np.sin(5.0 * w_loop * t + 1.0))
        hi_r = bandpass(nr, 2200.0, 5600.0, 2) * (0.35 + 0.35 * np.cos(5.0 * w_loop * t + 1.0))
        bed = np.column_stack([wind_l + 0.25 * hi_l, wind_r + 0.25 * hi_r]) * 0.55
    else:
        bed = np.zeros((n, 2), dtype=np.float64)

    # Smooth circular loop crossfade so filtered noise beds have zero seam jump
    cf = min(int(0.25 * SR), n // 8)
    if cf > 8:
        w = np.linspace(0.0, 1.0, cf)[:, None]
        bed[:cf] = bed[:cf] * w + bed[-cf:] * (1.0 - w)
    return bed * level
