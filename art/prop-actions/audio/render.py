"""Render the seeded, original prop foley as stereo AAC. Run with Python, NumPy, SciPy and ffmpeg."""

from hashlib import sha256
import argparse
import json
from pathlib import Path
from subprocess import run

import numpy as np
from scipy import signal
from scipy.io import wavfile

HERE = Path(__file__).resolve().parent
RATE = 48000
TAU = np.pi * 2


class Voice:
    def __init__(self, duration, rng):
        self.t = np.arange(round(duration * RATE)) / RATE
        self.d = duration
        self.rng = rng

    def attack(self, seconds=0.003):
        return np.minimum(1, self.t / seconds)

    def end(self, seconds=0.02):
        return np.clip((self.d - self.t) / seconds, 0, 1)

    def noise(self, low, high):
        sos = signal.butter(3, (low, high), fs=RATE, btype="bandpass", output="sos")
        raw = signal.sosfilt(sos, self.rng.normal(size=len(self.t)))
        return raw / max(0.01, np.sqrt(np.mean(raw**2)))

    def sweep(self, start, end, seconds=None):
        tau = seconds or self.d / 3
        cycles = end * self.t + (start - end) * tau * (1 - np.exp(-self.t / tau))
        return np.sin(TAU * cycles)

    def modes(self, frequencies, decay, strengths):
        x = np.zeros_like(self.t)
        for order, (f, weight) in enumerate(zip(frequencies, strengths)):
            x += (
                weight
                * np.sin(TAU * f * self.t)
                * np.exp(-self.t / (decay / (1 + 0.18 * order)))
            )
        return self.attack(0.001) * self.end() * x

    def grains(self, density, low, high, length, tail=1):
        """Irregular, independently filtered contacts, with sample-accurate onsets."""
        result = np.zeros_like(self.t)
        for start in np.sort(
            self.rng.uniform(0, self.d, max(1, round(density * self.d)))
        ):
            idx = round(start * RATE)
            dur = min(self.d - start, self.rng.uniform(0.5, 1.5) * length)
            if dur < 0.003:
                continue
            v = Voice(dur, self.rng)
            amp = self.rng.uniform(0.25, 1) * np.exp(-tail * start / self.d)
            x = v.noise(low, high) * v.attack(0.001) * np.exp(-v.t / (dur / 5))
            cut = min(len(x), len(result) - idx)
            result[idx : idx + cut] += amp * x[:cut]
        return result

    def bubbles(self, density, pitch, scale, duration=0.075):
        result = np.zeros_like(self.t)
        for start in self.rng.uniform(0, self.d, max(1, round(self.d * density))):
            idx = round(start * RATE)
            dur = min(self.d - start, self.rng.uniform(0.6, 1.5) * duration)
            if dur < 0.003:
                continue
            v = Voice(dur, self.rng)
            f = pitch * self.rng.uniform(0.68, 1.50)
            x = (
                v.sweep(f, f * scale, dur * 0.18)
                + v.sweep(1.7 * f, 1.7 * f * scale, dur * 0.15) * 0.17
            )
            x *= (
                v.attack(0.005)
                * np.exp(-v.t / (dur * 0.34))
                * v.end(0.01)
                * self.rng.uniform(0.3, 1)
            )
            cut = min(len(x), len(result) - idx)
            result[idx : idx + cut] += x[:cut]
        return result


def electronic_bing(v, index):
    # Spectral comparison of the public demonstration: a short ~460 Hz
    # rising, buzzy attack, a bright fifth/sixth harmonic and a thinner tail.
    contour = (
        (455 + [0, 12, 24][index]) + 32 * (1 - np.exp(-v.t / 0.036)) - 9 * v.t / v.d
    )
    contour += 4.5 * np.sin(TAU * 12 * v.t) * np.exp(-v.t / 0.16)
    phase = TAU * np.cumsum(contour) / RATE
    attack = np.exp(-v.t / 0.082)
    reed = (
        np.sin(phase)
        + 0.19 * np.sin(2 * phase)
        + 0.11 * np.sin(3 * phase)
        + 0.46 * attack * np.sin(5 * phase + 0.2)
        + 0.48 * attack * np.sin(6 * phase)
        + 0.12 * attack * np.sin(9 * phase)
    )
    glass = v.modes([2833, 4761, 8062], 0.048, [0.19, 0.11, 0.05])
    sr, data = wavfile.read(HERE / "bing-cmn.wav")
    src = data.astype(np.float64) / (2**15)
    voiced = np.flatnonzero(abs(src) > 0.008)
    src = src[
        max(0, voiced[0] - round(0.012 * sr)) : min(
            len(src), voiced[-1] + round(0.009 * sr)
        )
    ]
    spoken = signal.resample(src, round((v.d - 0.013) * RATE))
    speech = np.zeros_like(v.t)
    speech[: len(spoken)] = spoken / max(0.01, np.max(abs(spoken)))
    return (
        reed * 0.60 * v.attack(0.004) * np.exp(-v.t / (v.d * 0.65))
        + glass
        + 0.30 * speech
    ) * v.end(0.030)


def foley(kind, v):
    t, d = v.t, v.d
    wet = np.sin(np.pi * t / d) ** 0.72
    end = v.end()
    if kind.startswith("bing"):
        return electronic_bing(v, int(kind[-1]) - 1)
    if kind in ("grip", "cup", "lip"):
        low, high = {"grip": (320, 2400), "cup": (820, 3600), "lip": (230, 1070)}[kind]
        return 0.32 * v.noise(low, high) * wet * (
            0.26 + 0.74 * np.sin(12 * t + 1) ** 2
        ) + 0.28 * v.modes([330, 740], 0.045, [0.63, 0.21])
    if kind in ("cap", "rails", "pullstick"):
        pitch = {"cap": 25, "rails": 79, "pullstick": 11}[kind]
        band = {"cap": (1000, 3900), "rails": (470, 3700), "pullstick": (650, 3100)}[
            kind
        ]
        tooth = (0.5 + 0.5 * np.cos(TAU * (pitch * t + (5 / d) * t * t))) ** 5
        return (
            v.noise(*band) * (0.11 + 0.53 * tooth) + v.sweep(380, 620) * 0.09
        ) * wet + 0.16 * v.grains(31, *band, 0.024)
    if kind in (
        "release",
        "tap",
        "penlift",
        "shellhit",
        "chopdip",
        "sticksdown",
    ):
        modes = {
            "release": (740, 1380, 2700),
            "tap": (544, 1594, 2331),
            "penlift": (396, 1700, 3270),
            "shellhit": (1160, 2340, 5010),
            "chopdip": (479, 1170, 2240),
            "sticksdown": (611, 1317, 2871),
        }
        tics = v.modes(
            modes[kind], 0.034 if kind != "shellhit" else 0.085, [0.81, 0.31, 0.21]
        )
        if kind == "sticksdown":
            tics += np.roll(tics, round(0.073 * RATE)) * 0.63
        if kind == "chopdip":
            tics += v.bubbles(15, 420, 1.63) * 0.42
        return tics + 0.2 * v.noise(950, 7500) * np.exp(-t / 0.009)
    if kind in ("throw", "fall", "paperdust"):
        band = (380, 3400) if kind != "paperdust" else (1100, 5600)
        return wet**1.6 * (0.26 * v.noise(*band) + 0.08 * v.noise(85, 490))
    if kind == "bottle":
        body = v.modes([177, 390, 809, 1947], 0.075, [0.90, 0.41, 0.31, 0.11])
        cap = v.noise(470, 3700) * np.exp(-t / 0.013)
        return body + 0.33 * cap + v.grains(35, 1800, 5000, 0.014) * 0.24
    if kind == "gug":
        rhythm = (0.5 + 0.5 * np.cos(TAU * (3.4 * t + 0.6 * t * t))) ** 2.7
        return wet * (
            0.85 * v.bubbles(23, 225, 1.85)
            + rhythm * (0.45 * v.sweep(280, 125, 0.22) + 0.18 * v.noise(80, 1050))
            + 0.11 * v.bubbles(49, 710, 1.32, 0.037)
        )
    if kind in ("coin", "spin", "credit"):
        if kind == "coin":
            return v.modes(
                [1216, 3091, 4684, 6925], 0.24, [0.76, 0.59, 0.27, 0.12]
            ) + 0.15 * v.noise(1200, 5500) * np.exp(-t / 0.009)
        if kind == "spin":
            return (
                (0.13 * v.noise(900, 5100) + 0.45 * v.sweep(1340, 2190))
                * wet
                * (0.5 + 0.5 * np.cos(TAU * (13 * t + 15 * t * t))) ** 4
            )
        signal_out = np.zeros_like(t)
        for i, note in enumerate([1078, 1391, 1807]):
            delay = i * 0.123
            local = t - delay
            gate = local > 0
            signal_out[gate] += (
                np.sin(TAU * note * local[gate])
                + 0.27 * np.sin(2.51 * TAU * note * local[gate])
            ) * np.exp(-local[gate] / 0.088)
        return 0.65 * signal_out * end
    if kind in ("ice", "scorch", "cool", "heat"):
        count, band, grain = {
            "ice": (34, (2400, 9500), 0.034),
            "scorch": (66, (700, 7600), 0.055),
            "cool": (17, (1500, 5900), 0.031),
            "heat": (28, (1600, 7000), 0.024),
        }[kind]
        x = v.grains(count, *band, grain, 0.6) + 0.13 * v.noise(*band) * wet
        if kind == "ice":
            x += v.modes([1780, 2610, 4930], 0.11, [0.50, 0.33, 0.16])
        if kind == "scorch":
            x += v.noise(170, 1150) * np.exp(-t / 0.115) * 0.58
        if kind == "heat":
            x *= t / d
        return x
    if kind in ("droplet", "melt", "brine", "liftnoodles"):
        if kind == "droplet":
            return v.sweep(628, 1110, 0.018) * v.attack(0.002) * np.exp(
                -t / 0.044
            ) + v.modes([1450, 2021], 0.022, [0.18, 0.09])
        return (
            v.bubbles(28, 350, 1.70)
            + 0.56 * v.bubbles(46, 780, 1.4, 0.031)
            + 0.14 * v.noise(400, 2100)
        ) * wet
    if kind in ("paper", "paperlong", "turnpage", "book"):
        flick = 0.53 * v.grains(30, 750, 5200, 0.052) + 0.23 * v.noise(1250, 5500) * wet
        if kind == "book":
            return flick + 0.8 * v.modes([126, 342, 665], 0.077, [0.72, 0.36, 0.18])
        if kind == "turnpage":
            return flick + 0.38 * v.sweep(780, 329, 0.072) * wet * np.exp(-t / 0.13)
        return flick * (0.65 + 0.35 * np.sin(TAU * t / d) ** 2)
    if kind == "pen":
        velocity = 0.35 + 0.65 * abs(np.sin(TAU * (2.15 * t + 0.27 * t * t)))
        return (
            (
                0.31 * v.noise(1100, 4700)
                + 0.14 * v.noise(4700, 8300)
                + 0.28 * v.grains(83, 700, 3600, 0.013)
            )
            * velocity**2
            * v.attack(0.012)
            * end
        )
    if kind in ("wrapper", "foil", "fit", "foldpot"):
        band = (900, 6900) if kind == "wrapper" else (720, 8500)
        material = v.grains(96, *band, 0.026, 0.51) + 0.27 * v.grains(
            37, 280, 2100, 0.045, 0.2
        )
        squeeze = (0.45 + 0.55 * np.sin(TAU * 1.63 * t + 0.8) ** 2) * v.end(0.064)
        if kind in ("fit", "foldpot"):
            material += v.modes([217, 595, 1588], 0.071, [0.69, 0.21, 0.16])
        return material * squeeze
    if kind == "snap":
        x = v.modes([943, 2187, 4209], 0.024, [0.73, 0.42, 0.29]) + 0.8 * v.noise(
            1300, 8500
        ) * np.exp(-t / 0.009)
        return x + 0.62 * v.grains(48, 520, 4900, 0.042, 2.0)
    if kind in ("swallow", "lick", "lippop", "sip", "slurp", "slurptail", "soda"):
        if kind == "swallow":
            return (
                0.72 * v.sweep(350, 118, 0.057) * wet * np.exp(-t / 0.15)
                + 0.35 * v.bubbles(13, 230, 1.7)
                + 0.15 * v.noise(110, 760) * wet
            )
        if kind == "lippop":
            return 0.76 * v.sweep(680, 176, 0.018) * np.exp(
                -t / 0.040
            ) + 0.36 * v.bubbles(18, 539, 1.35)
        if kind == "lick":
            return wet * (
                0.60 * v.noise(430, 1600) * (0.35 + 0.65 * t / d)
                + 0.68 * v.bubbles(42, 370, 1.50, 0.044)
            )
        if kind == "soda":
            return wet * (
                0.79 * v.bubbles(27, 375, 1.47)
                + 0.22 * v.noise(300, 1900)
                + 0.20 * v.bubbles(60, 1320, 1.22, 0.027)
            )
        freq = {"sip": 910, "slurp": 1600, "slurptail": 2080}[kind]
        inhale = 0.35 + 0.65 * np.sin(TAU * (9.3 * t + 3.1 * t * t)) ** 2
        return wet * (
            0.50 * v.noise(freq * 0.52, freq * 2.3) * inhale
            + 0.53 * v.bubbles(39, 355, 1.65, 0.052)
            + 0.14 * v.sweep(freq * 0.66, freq, 0.15)
        )
    if kind == "metalcap":
        # Two short turns of the threaded aluminium, light metallic grit.
        turn = (0.52 + 0.48 * np.cos(TAU * (4.4 * t + 2.1 * t * t))) ** 1.5
        thread = (0.54 + 0.46 * np.sin(TAU * (34 * t + 14 * t * t))) ** 3
        return wet * turn * (
            0.45 * v.noise(1450, 5100) * thread + 0.18 * v.sweep(960, 1240, 0.07)
        ) + 0.19 * v.grains(40, 1800, 5990, 0.020)
    if kind == "vent":
        # Seal releases with a low dry pop followed by a short pressure puff.
        pop = v.sweep(375, 105, 0.012) * np.exp(-t / 0.036)
        air = v.noise(530, 4400) * v.attack(0.007) * np.exp(-t / 0.049)
        return (
            0.67 * pop
            + 0.57 * air
            + 0.16 * v.modes([912, 1840, 3277], 0.035, [0.57, 0.30, 0.11])
        )
    if kind in ("fizz", "boil"):
        if kind == "fizz":
            return (
                v.attack(0.022)
                * end
                * (
                    0.46 * v.noise(2300, 10900) * np.exp(-t / 0.43)
                    + 0.28 * v.grains(119, 2800, 9200, 0.015, 0.65)
                )
            )
        return wet * (
            0.67 * v.bubbles(45, 180, 1.52, 0.095)
            + 0.45 * v.bubbles(66, 460, 1.63, 0.050)
            + 0.16 * v.noise(420, 3300)
        )
    if kind in ("collision", "trip", "clunk"):
        if kind == "trip":
            buzz = signal.sawtooth(TAU * 94 * t) * 0.30 * (t < 0.096)
            return (
                buzz
                + v.modes([120, 507, 1818], 0.068, [0.82, 0.49, 0.25])
                + 0.51 * v.grains(100, 1100, 9900, 0.023, 3)
            )
        body = [93, 218, 463, 1049] if kind == "collision" else [156, 408, 899, 2023]
        return (
            v.modes(body, 0.074, [0.98, 0.47, 0.28, 0.17])
            + 0.53 * v.noise(720, 5400) * np.exp(-t / 0.018)
            + 0.17 * v.grains(54, 1050, 3300, 0.025, 2.4)
        )
    if kind in ("reveal", "unlock"):
        notes = [820, 1230, 1640] if kind == "reveal" else [525, 790, 1050]
        x = np.zeros_like(t)
        for i, n in enumerate(notes):
            local = t - i * 0.058
            active = local >= 0
            x[active] += (
                np.sin(TAU * n * local[active])
                * np.exp(-local[active] / (0.14 + i * 0.015))
                * (1 - np.exp(-local[active] / 0.006))
            )
        return 0.48 * x * end
    raise ValueError(kind)


def mix(item, frames, events, fps):
    seed = int.from_bytes(sha256(item.encode()).digest()[:8], "little")
    rng = np.random.default_rng(seed)
    track = np.zeros((round(RATE * frames / fps), 2))
    for at, kind, duration, level, pan in events:
        v = Voice(duration, rng)
        x = foley(kind, v) * v.attack(0.0006) * v.end(0.007)
        start = round(at * RATE)
        x = x[: len(track) - start]
        angle = (pan + 1) * np.pi / 4
        track[start : start + len(x), :] += (
            level * x[:, None] * np.array([np.cos(angle), np.sin(angle)])
        )
    gain = 0.93 / max(0.001, np.max(abs(track)))
    return np.int16(np.clip(track * gain, -1, 1) * 32767)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--stems", type=Path)
    parser.add_argument("ids", nargs="*")
    args = parser.parse_args()
    plan = json.loads((HERE / "cues.json").read_text())
    stems = args.stems or args.output
    stems.mkdir(parents=True, exist_ok=True)
    args.output.mkdir(parents=True, exist_ok=True)
    for key in args.ids or plan["cues"]:
        frames, events = plan["cues"][key]
        wav = stems / (key + ".wav")
        aac = args.output / (key + ".m4a")
        samples = round(frames * RATE / plan["fps"])
        wavfile.write(wav, RATE, mix(key, frames, events, plan["fps"]))
        run(
            [
                "ffmpeg",
                "-nostdin",
                "-v",
                "error",
                "-y",
                "-i",
                str(wav),
                "-af",
                f"loudnorm=I=-19:TP=-2:LRA=8,aresample={RATE},apad=whole_len={samples},atrim=end_sample={samples},asetpts=N/SR/TB",
                "-ar",
                str(RATE),
                "-c:a",
                "aac",
                "-b:a",
                "160k",
                "-movflags",
                "+faststart",
                str(aac),
            ],
            check=True,
        )
        print(key, len(events), frames, aac.stat().st_size)


if __name__ == "__main__":
    main()
