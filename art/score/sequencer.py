"""DAW-style multi-bus musical sequencer with swing, humanization, chord rolling, and seamless loop rendering."""

from __future__ import annotations

import math
from typing import Any

import numpy as np

from .dsp import (
    SR,
    add_stereo,
    apply_chorus,
    apply_pingpong_delay,
    apply_reverb,
    master_track,
    wrap_seamless_loop,
)
from . import instruments as inst_lib


class Sequencer:
    """Multi-bus stereo musical renderer with wrap-around seamless loop support."""

    def __init__(
        self,
        bpm: float,
        bars: int,
        beats_per_bar: int = 4,
        swing: float = 0.0,
        tail_sec: float = 7.5,
        seed: int = 42,
    ) -> None:
        self.bpm = float(bpm)
        self.bars = int(bars)
        self.beats_per_bar = int(beats_per_bar)
        self.swing = float(swing)
        self.beat_sec = 60.0 / self.bpm
        self.total_beats = self.bars * self.beats_per_bar
        self.loop_sec = self.total_beats * self.beat_sec
        self.loop_samples = int(round(self.loop_sec * SR))
        self.total_samples = self.loop_samples + int(round(tail_sec * SR))
        self.rng = np.random.default_rng(seed)

        self.buses: dict[str, np.ndarray] = {
            "dry": np.zeros((self.total_samples, 2), dtype=np.float64),
            "chorus": np.zeros((self.total_samples, 2), dtype=np.float64),
            "room": np.zeros((self.total_samples, 2), dtype=np.float64),
            "hall": np.zeros((self.total_samples, 2), dtype=np.float64),
            "space": np.zeros((self.total_samples, 2), dtype=np.float64),
            "plate": np.zeros((self.total_samples, 2), dtype=np.float64),
            "delay": np.zeros((self.total_samples, 2), dtype=np.float64),
        }

    def beat_to_sample(self, beat: float, human_ms: float = 0.0, apply_swing: bool = True) -> int:
        b = float(beat)
        if apply_swing and self.swing > 1e-4:
            # Smoothly shift 8th-note offbeats (frac near 0.5)
            frac = b - math.floor(b)
            if abs(frac - 0.5) < 0.08:
                b += self.swing * 0.5
        t = b * self.beat_sec
        if human_ms > 0.0:
            t += float(self.rng.normal(0.0, human_ms * 0.00045))
        return max(0, int(round(t * SR)))

    def _route(self, clip: np.ndarray, start_sample: int, gain: float = 1.0, sends: dict[str, float] | None = None) -> None:
        add_stereo(self.buses["dry"], clip, start_sample, gain)
        if sends:
            for bus_name, amount in sends.items():
                if amount > 1e-4 and bus_name in self.buses:
                    add_stereo(self.buses[bus_name], clip, start_sample, gain * amount)

    def add_clip(self, clip: np.ndarray, beat: float, gain: float = 1.0, sends: dict[str, float] | None = None) -> None:
        idx = self.beat_to_sample(beat, human_ms=0.0, apply_swing=False)
        self._route(clip, idx, gain=gain, sends=sends)

    def add_bed(self, kind: str, level: float = 0.03, root_note: str = "F2") -> None:
        bed = inst_lib.ambient_bed(self.loop_sec, kind=kind, level=level, root_note=root_note, rng=self.rng)
        add_stereo(self.buses["dry"], bed, 0, 1.0)

    def _synth_note(self, inst: str, note: str | float, dur_sec: float, vel: float, kwargs: dict[str, Any]) -> np.ndarray:
        kw = dict(kwargs)
        if inst == "felt_piano":
            return inst_lib.felt_piano(note, dur_sec, vel=vel, rng=self.rng, **kw)
        if inst == "grand_piano":
            return inst_lib.grand_piano(note, dur_sec, vel=vel, rng=self.rng, **kw)
        if inst == "rhodes":
            return inst_lib.rhodes_ep(note, dur_sec, vel=vel, rng=self.rng, **kw)
        if inst == "guitar":
            return inst_lib.nylon_guitar(note, dur_sec, vel=vel, rng=self.rng, **kw)
        if inst == "celesta":
            return inst_lib.celesta_bell(note, dur_sec, vel=vel, **kw)
        if inst == "strings":
            return inst_lib.chamber_strings(note, dur_sec, vel=vel, rng=self.rng, **kw)
        if inst == "cello":
            return inst_lib.chamber_strings(note, dur_sec, vel=vel, solo_cello=True, rng=self.rng, **kw)
        if inst == "pad":
            return inst_lib.warm_pad(note, dur_sec, vel=vel, rng=self.rng, **kw)
        if inst == "flute":
            return inst_lib.air_flute(note, dur_sec, vel=vel, rng=self.rng, **kw)
        if inst == "arp":
            return inst_lib.analog_arp(note, dur_sec, vel=vel, **kw)
        if inst == "lead":
            return inst_lib.star_lead(note, dur_sec, vel=vel, **kw)
        if inst == "bass":
            return inst_lib.warm_bass(note, dur_sec, vel=vel, **kw)
        if inst == "pizz":
            return inst_lib.pizz_bass(note, dur_sec, vel=vel, rng=self.rng, **kw)
        raise ValueError(f"Unknown instrument: {inst}")

    def note(
        self,
        inst: str,
        note: str | float,
        beat: float,
        dur_beats: float,
        vel: float = 0.72,
        gain: float = 1.0,
        sends: dict[str, float] | None = None,
        human_ms: float = 6.0,
        human_vel: float = 0.04,
        apply_swing: bool = True,
        **kwargs: Any,
    ) -> None:
        v = float(np.clip(vel + self.rng.normal(0.0, human_vel), 0.08, 1.0)) if human_vel > 0 else vel
        dur_sec = max(0.04, dur_beats * self.beat_sec)
        clip = self._synth_note(inst, note, dur_sec, v, kwargs)
        idx = self.beat_to_sample(beat, human_ms=human_ms, apply_swing=apply_swing)
        self._route(clip, idx, gain=gain, sends=sends)

    def chord(
        self,
        inst: str,
        notes: list[str | float] | tuple[str | float, ...],
        beat: float,
        dur_beats: float,
        vel: float = 0.65,
        gain: float = 1.0,
        sends: dict[str, float] | None = None,
        strum_ms: float = 20.0,
        human_ms: float = 5.0,
        apply_swing: bool = True,
        **kwargs: Any,
    ) -> None:
        """Play a chord with natural human voicing roll and gentle per-note balance."""
        n_notes = len(notes)
        base_idx = self.beat_to_sample(beat, human_ms=human_ms, apply_swing=apply_swing)
        dur_sec = max(0.05, dur_beats * self.beat_sec)
        # Gentle chord scaling so 5-note jazz chords don't overpower 3-note triads
        norm = 1.0 / (max(1, n_notes) ** 0.42)
        for i, n_pitch in enumerate(notes):
            roll_samp = int(round((i * strum_ms * 0.001) * SR))
            # Slightly accent top voice for singing voice-leading!
            voice_bias = 1.06 if i == n_notes - 1 else (0.94 if i == 0 else 0.96)
            v = float(np.clip(vel * voice_bias + self.rng.normal(0.0, 0.025), 0.08, 1.0))
            clip = self._synth_note(inst, n_pitch, dur_sec, v, kwargs)
            self._route(clip, base_idx + roll_samp, gain=gain * norm, sends=sends)

    def melody(
        self,
        inst: str,
        events: list[tuple],
        start_beat: float = 0.0,
        base_vel: float = 0.74,
        gain: float = 1.0,
        sends: dict[str, float] | None = None,
        legato: float = 0.96,
        human_ms: float = 7.0,
        apply_swing: bool = True,
        portamento: bool = False,
        **kwargs: Any,
    ) -> float:
        """
        Sequence a melodic phrase.
        Each item is (pitch_or_None, dur_beats) or (pitch_or_None, dur_beats, vel_mult).
        Returns the ending beat position.
        """
        cur = float(start_beat)
        prev_pitch = None
        for ev in events:
            if len(ev) == 2:
                pitch, dur = ev
                vm = 1.0
            else:
                pitch, dur, vm = ev[0], ev[1], ev[2]
            if pitch is not None:
                kw = dict(kwargs)
                if portamento and prev_pitch is not None and inst == "lead":
                    kw["prev_note"] = prev_pitch
                self.note(
                    inst,
                    pitch,
                    cur,
                    dur * legato,
                    vel=float(np.clip(base_vel * vm, 0.1, 1.0)),
                    gain=gain,
                    sends=sends,
                    human_ms=human_ms,
                    apply_swing=apply_swing,
                    **kw,
                )
                prev_pitch = pitch
            else:
                prev_pitch = None
            cur += float(dur)
        return cur

    def drum(
        self,
        kind: str,
        beat: float,
        vel: float = 0.75,
        gain: float = 1.0,
        sends: dict[str, float] | None = None,
        human_ms: float = 3.5,
        apply_swing: bool = True,
        **kwargs: Any,
    ) -> None:
        v = float(np.clip(vel + self.rng.normal(0.0, 0.025), 0.05, 1.0))
        if kind == "kick_soft":
            clip = inst_lib.drum_kick(vel=v, soft=True)
        elif kind == "kick":
            clip = inst_lib.drum_kick(vel=v, soft=False)
        elif kind == "snare_brush":
            clip = inst_lib.drum_snare(vel=v, brush=True, rng=self.rng, **kwargs)
        elif kind == "snare":
            clip = inst_lib.drum_snare(vel=v, brush=False, rng=self.rng, **kwargs)
        elif kind == "rim":
            clip = inst_lib.drum_rim(vel=v, rng=self.rng, **kwargs)
        elif kind == "hat":
            clip = inst_lib.drum_hat(vel=v, open_hat=False, rng=self.rng, **kwargs)
        elif kind == "hat_open":
            clip = inst_lib.drum_hat(vel=v, open_hat=True, rng=self.rng, **kwargs)
        elif kind == "shaker":
            clip = inst_lib.drum_shaker(vel=v, rng=self.rng, **kwargs)
        elif kind == "tom":
            clip = inst_lib.drum_tom(vel=v, **kwargs)
        elif kind == "swell":
            clip = inst_lib.cymbal_swell(vel=v, rng=self.rng, **kwargs)
        else:
            raise ValueError(f"Unknown drum kind: {kind}")
        idx = self.beat_to_sample(beat, human_ms=human_ms, apply_swing=apply_swing)
        self._route(clip, idx, gain=gain, sends=sends)

    def render(
        self,
        reverb_wet: dict[str, float] | None = None,
        delay_cfg: dict[str, Any] | None = None,
        chorus_cfg: dict[str, Any] | None = None,
        master_cfg: dict[str, Any] | None = None,
    ) -> np.ndarray:
        """Mix all buses, process studio FX, fold tail seamlessly into loop, and master."""
        reverb_wet = reverb_wet or {"room": 0.45, "hall": 0.55, "space": 0.60, "plate": 0.42}
        mix = self.buses["dry"].copy()

        # Chorus bus
        if np.max(np.abs(self.buses["chorus"])) > 1e-6:
            c_cfg = chorus_cfg or {"rate_hz": 0.42, "depth_ms": 3.4, "mix": 0.45}
            mix += apply_chorus(self.buses["chorus"], **c_cfg)

        # Delay bus (also gently feeds hall reverb for silky spatial integration!)
        if np.max(np.abs(self.buses["delay"])) > 1e-6:
            d_cfg = delay_cfg or {"left_beats": 0.75, "right_beats": 0.5, "feedback": 0.36, "tone_hz": 3000.0}
            delayed = apply_pingpong_delay(self.buses["delay"], bpm=self.bpm, **d_cfg)
            mix += delayed
            self.buses["hall"] += delayed * 0.25

        # Convolution reverb buses
        for kind in ("room", "hall", "space", "plate"):
            wet = reverb_wet.get(kind, 0.0)
            if wet > 1e-4 and np.max(np.abs(self.buses[kind])) > 1e-6:
                mix += apply_reverb(self.buses[kind], kind=kind, wet=wet)

        # Fold reverb/delay/sustain tails seamlessly into the start of the loop!
        looped = wrap_seamless_loop(mix, self.loop_samples)

        # Studio master bus
        m_cfg = master_cfg or {}
        return master_track(looped, **m_cfg)
