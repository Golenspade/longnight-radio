"""All 8 hand-composed, cohesive tracks of the Longnight Observatory Original Soundtrack.

Every track shares and transforms the signature 5-note 'Star-Beacon' leitmotif
(major: 5-1-2-3-5 -> 6-5-3-2; minor: 5-1-2-b3-5 -> b6-5-b3-2) across distinct keys,
tempos, meters, instrument ensembles, and emotional arcs.
"""

from __future__ import annotations

import numpy as np

from .sequencer import Sequencer


def _transform_melody(
    events: list[tuple],
    vel_scale: float = 1.0,
    oct_shift: int = 0,
    every_nth: int = 1,
) -> list[tuple]:
    """Safely transform 2- or 3-tuple melody events (velocity scaling, octave shift, thinning)."""
    out = []
    for i, ev in enumerate(events):
        p = ev[0]
        d = ev[1]
        vm = ev[2] if len(ev) > 2 else 1.0
        if p is None or (every_nth > 1 and i % every_nth != 0):
            out.append((None, d, 0.5))
        else:
            npitch = f"{p[:-1]}{int(p[-1]) + oct_shift}" if oct_shift else p
            out.append((npitch, d, vm * vel_scale))
    return out


# =============================================================================
# 1. SHIFT — 《长夜值班 · Night Watch at Station 287》
# Key: F major / D minor | 86 BPM | 4/4 | 24 bars (~67.0s)
# Cozy late-night radio observatory lo-fi: Suitcase Rhodes, Felt Piano, Warm Bass,
# Air Flute, Celesta starlight, soft swung brushed drums.
# =============================================================================

def compose_shift() -> tuple[np.ndarray, dict]:
    seq = Sequencer(bpm=86.0, bars=24, beats_per_bar=4, swing=0.14, tail_sec=7.5, seed=101)
    seq.add_bed("observatory", level=0.022, root_note="F2")

    # 8-bar A progression (bars 0-7 and 8-15) + 8-bar B progression (bars 16-23)
    prog_a = [
        ("Bb2", ["D3", "F3", "A3", "C4", "E4"]),   # Bbmaj9(#11 soft) -> let's keep warm Bbmaj9: D F A C
        ("A2",  ["C3", "E3", "G3", "B3"]),          # Am9/Am7
        ("G2",  ["D3", "F3", "A3", "Bb3"]),         # Gm9
        ("C2",  ["E3", "Bb3", "D4", "A4"]),         # C13
        ("F2",  ["C3", "E3", "G3", "A3"]),          # Fmaj9
        ("D2",  ["A2", "C3", "E3", "F3", "A3"]),    # Dm9
        ("G2",  ["D3", "F3", "A3", "C4"]),          # Gm11
        ("C2",  ["F3", "G3", "Bb3", "D4"]),         # C9sus4 -> resolves cleanly to Bbmaj9 / F
    ]
    # Clean voicing refinement for bar 0 (pure warm Bbmaj9 without #11 clash)
    prog_a[0] = ("Bb2", ["D3", "F3", "A3", "C4"])
    prog_a[5] = ("D2",  ["C3", "E3", "F3", "A3"])

    prog_b = [
        ("D2",  ["C3", "E3", "F3", "A3"]),          # Dm9
        ("Bb2", ["D3", "F3", "A3", "C4"]),          # Bbmaj9
        ("C2",  ["E3", "G3", "A3", "D4"]),          # C6/9
        ("A2",  ["C3", "E3", "G3", "C4"]),          # Am7
        ("G2",  ["D3", "F3", "A3", "Bb3"]),         # Gm9
        ("A2",  ["C3", "E3", "G3", "B3"]),          # Am9
        ("Bb2", ["D3", "F3", "A3", "C4"]),          # Bbmaj9
        ("C2",  ["E3", "G3", "Bb3", "D4"]),         # C9 -> warm turnaround to A1!
    ]
    all_bars = prog_a + prog_a + prog_b

    for bar, (root, voic) in enumerate(all_bars):
        b0 = bar * 4.0
        section = bar // 8  # 0=A1, 1=A2, 2=B

        # Suitcase Rhodes warm neo-soul comping
        rh_vel = 0.62 if section == 0 else (0.68 if section == 1 else 0.65)
        seq.chord("rhodes", voic, b0, 3.6, vel=rh_vel, gain=0.95,
                  sends={"room": 0.32, "hall": 0.36, "chorus": 0.25}, strum_ms=26.0,
                  tremolo_hz=3.2, tremolo_depth=0.22)
        # Gentle Rhodes anticipations / breath comp on beat 2.5 in alternate bars
        if bar % 2 == 1:
            seq.chord("rhodes", voic[1:], b0 + 2.5, 1.25, vel=rh_vel * 0.68, gain=0.75,
                      sends={"room": 0.30, "hall": 0.35}, strum_ms=18.0,
                      tremolo_hz=3.2, tremolo_depth=0.20)

        # Deep warm bass (gliding smoothly with musical fifths/passing notes)
        seq.note("bass", root, b0, 2.6, vel=0.78, gain=0.95, sends={"room": 0.08},
                 drive=1.18, punch=0.32, human_ms=4.0)
        seq.note("bass", root, b0 + 3.0, 0.85, vel=0.60, gain=0.88, sends={"room": 0.08},
                 drive=1.15, punch=0.28, human_ms=5.0)

        # Warm observatory starlight pad (enters gently in A2 & blooms in B)
        if section >= 1:
            pad_gain = 0.42 if section == 1 else 0.58
            seq.chord("pad", [voic[0], voic[2], voic[-1]], b0, 3.9, vel=0.50, gain=pad_gain,
                      sends={"hall": 0.55, "space": 0.42}, strum_ms=10.0,
                      attack=0.75, release=1.4, cutoff=1250.0, shimmer=(section == 2))

        # Soft lo-fi brushed drum groove (bars 2..23, gentle drop on bar 0-1 for cozy intro)
        if bar >= 1:
            k_vel = 0.68 if section == 0 else 0.76
            seq.drum("kick_soft", b0 + 0.0, vel=k_vel, gain=0.92, sends={"room": 0.16})
            seq.drum("kick_soft", b0 + 2.5, vel=k_vel * 0.78, gain=0.88, sends={"room": 0.14})
            if bar % 2 == 1:
                seq.drum("kick_soft", b0 + 1.5, vel=k_vel * 0.48, gain=0.82, sends={"room": 0.12})
            # Warm wooden rimshot & soft brush on 2 & 4
            seq.drum("rim", b0 + 1.0, vel=0.58, gain=0.85, sends={"room": 0.28, "plate": 0.25}, pan=-0.16)
            seq.drum("snare_brush", b0 + 3.0, vel=0.62, gain=0.88, sends={"room": 0.30, "plate": 0.32}, pan=0.06)
            # Swung subtle hats & shaker
            for step in range(8):
                bt = b0 + step * 0.5
                hv = 0.40 if step % 2 == 0 else 0.24
                if section == 2:
                    hv *= 1.12
                seq.drum("hat", bt, vel=hv, gain=0.72, sends={"room": 0.18}, pan=0.22)
                if step in (1, 5) and section >= 1:
                    seq.drum("shaker", bt, vel=0.32, gain=0.65, sends={"room": 0.20}, pan=-0.24)
            # Soft transition swell at end of sections
            if bar in (7, 15, 23):
                seq.drum("swell", b0 + 2.0, vel=0.28, gain=0.75, sends={"hall": 0.45}, dur=1.4)

    # === Melodic Layers ===
    # A1 (bars 0-7): Sparse, nocturnal Felt Piano answering the Rhodes, teasing the Star-Beacon motif
    a1_piano = [
        (None, 2.0), ("C5", 0.5, 0.82), ("F5", 0.5, 0.90), ("G5", 1.0, 0.95),
        ("A5", 1.5, 1.00), ("G5", 0.5, 0.85), ("E5", 2.0, 0.82),
        (None, 1.5), ("D5", 0.5, 0.80), ("F5", 1.0, 0.90), ("A5", 1.0, 0.96),
        ("G5", 2.5, 0.92), (None, 1.5),
        (None, 1.0), ("C5", 0.5, 0.84), ("F5", 0.5, 0.92), ("G5", 0.5, 0.95), ("A5", 1.5, 1.02),
        ("C6", 1.5, 1.04), ("A5", 0.5, 0.90), ("F5", 1.5, 0.84), ("D5", 0.5, 0.78),
        ("F5", 1.0, 0.88), ("G5", 1.0, 0.94), ("A5", 1.0, 0.92), ("F5", 1.0, 0.85),
        ("G5", 2.5, 0.88), ("C5", 0.5, 0.78), ("F5", 0.5, 0.84), ("G5", 0.5, 0.88),
    ]
    seq.melody("felt_piano", a1_piano, start_beat=0.0, base_vel=0.66, gain=1.08,
               sends={"room": 0.25, "hall": 0.52, "delay": 0.22}, legato=1.05, sustain_tail=2.2)

    # A2 (bars 8-15): Full singing Star-Beacon Leitmotif on Felt Piano!
    a2_piano = [
        ("A5", 1.5, 1.02), ("C6", 1.0, 1.06), ("D6", 0.5, 1.00), ("C6", 1.0, 0.96),
        ("A5", 1.0, 0.94), ("G5", 1.0, 0.90), ("E5", 1.5, 0.85), ("G5", 0.5, 0.88),
        ("A5", 1.5, 0.96), ("G5", 0.5, 0.88), ("F5", 1.0, 0.86), ("D5", 1.0, 0.82),
        ("G5", 2.0, 0.92), ("A5", 1.0, 0.96), ("G5", 1.0, 0.88),
        ("C5", 0.5, 0.85), ("F5", 0.5, 0.92), ("G5", 0.5, 0.96), ("A5", 1.0, 1.04), ("C6", 1.5, 1.08),
        ("D6", 1.0, 1.05), ("C6", 0.5, 0.96), ("A5", 0.5, 0.90), ("F5", 1.5, 0.86), ("D5", 0.5, 0.80),
        ("F5", 1.0, 0.90), ("A5", 1.0, 0.96), ("G5", 1.0, 0.92), ("F5", 1.0, 0.86),
        ("G5", 3.0, 0.90), (None, 1.0),
    ]
    seq.melody("felt_piano", a2_piano, start_beat=32.0, base_vel=0.72, gain=1.12,
               sends={"room": 0.24, "hall": 0.56, "delay": 0.26}, legato=1.08, sustain_tail=2.4)

    # B (bars 16-23): Midnight Dome Bridge — Air Flute melody + Celesta starlight twinkles + Cello warmth
    b_flute = [
        ("A5", 1.5, 0.92), ("G5", 0.5, 0.86), ("F5", 1.0, 0.88), ("A5", 1.0, 0.94),
        ("C6", 2.0, 1.02), ("D6", 1.0, 1.05), ("C6", 1.0, 0.96),
        ("A5", 1.5, 0.96), ("G5", 0.5, 0.88), ("E5", 1.5, 0.84), ("G5", 0.5, 0.88),
        ("A5", 2.5, 0.94), (None, 1.5),
        ("F5", 1.0, 0.88), ("G5", 0.5, 0.90), ("A5", 0.5, 0.94), ("Bb5", 1.0, 0.98), ("A5", 1.0, 0.92),
        ("G5", 1.5, 0.90), ("E5", 0.5, 0.84), ("C5", 2.0, 0.82),
        ("D5", 1.0, 0.86), ("F5", 1.0, 0.92), ("A5", 1.5, 0.98), ("G5", 0.5, 0.90),
        ("G5", 2.5, 0.88), (None, 1.5),
    ]
    seq.melody("flute", b_flute, start_beat=64.0, base_vel=0.66, gain=0.95,
               sends={"hall": 0.62, "delay": 0.34}, legato=0.98, pan=-0.12)

    # Warm solo cello foundation in Section B
    b_cello = [
        ("D3", 3.8, 0.82), ("F3", 3.8, 0.86), ("G3", 3.8, 0.88), ("E3", 3.8, 0.84),
        ("D3", 3.8, 0.82), ("E3", 3.8, 0.86), ("F3", 3.8, 0.90), ("G3", 3.6, 0.84),
    ]
    for i, (p, d, vm) in enumerate(b_cello):
        seq.note("cello", p, 64.0 + i * 4.0, d, vel=0.58 * vm, gain=0.72,
                 sends={"hall": 0.55}, pan=-0.22, attack=0.45, release=0.8)

    # Sparkling celesta star-drops in A2 & B
    celesta_hits = [
        (36.0, "C6"), (42.5, "A5"), (48.0, "F6"), (58.0, "G6"),
        (66.0, "F6"), (70.0, "D6"), (76.0, "C6"), (84.0, "A5"), (90.0, "D6"), (94.0, "C6"),
    ]
    for bt, pitch in celesta_hits:
        seq.note("celesta", pitch, bt, 1.2, vel=0.52, gain=0.55,
                 sends={"space": 0.65, "delay": 0.38}, pan=0.35)

    audio = seq.render(
        reverb_wet={"room": 0.34, "hall": 0.52, "space": 0.58, "plate": 0.34},
        delay_cfg={"left_beats": 0.75, "right_beats": 0.5, "feedback": 0.34, "tone_hz": 2800.0},
        master_cfg={"target_lufs": -15.5, "air_db": 1.2, "warmth_db": 0.9, "width": 1.08},
    )
    meta = {"name": "shift", "title": "长夜值班 · Night Watch at Station 287", "track": 1}
    return audio, meta


# =============================================================================
# 2. COUNTER — 《侧仓百货摊 · Blue Cat's Cosmic Counter》
# Key: Eb major | 108 BPM | 4/4 swung | 32 bars (~71.1s)
# Playful jazzy Shibuya-kei shop theme: Nylon Guitar, Upright Pizzicato Bass,
# Bouncy Suitcase Rhodes, Celesta/Marimba sparkle, Cheeky Air Flute!
# =============================================================================

def compose_counter() -> tuple[np.ndarray, dict]:
    seq = Sequencer(bpm=108.0, bars=32, beats_per_bar=4, swing=0.16, tail_sec=6.0, seed=202)
    seq.add_bed("observatory", level=0.015, root_note="Eb2")

    # Playful jazzy progression
    prog_a = [
        ("Eb2", "Bb2", ["G3", "Bb3", "D4", "F4"]),   # Ebmaj9
        ("G2",  "D3",  ["F3", "B3", "Eb4", "G4"]),   # G7#5
        ("C2",  "G2",  ["Eb3", "G3", "Bb3", "D4"]),  # Cm9
        ("Bb2", "Eb2", ["Ab3", "C4", "Db4", "G4"]),  # Bbm7 -> Eb13 color
        ("Ab2", "Eb3", ["G3", "C4", "Eb4", "G4"]),   # Abmaj7
        ("G2",  "C2",  ["F3", "Bb3", "D4", "E4"]),   # Gm7 -> C9 color
        ("F2",  "C3",  ["Ab3", "C4", "Eb4", "G4"]),  # Fm9
        ("Bb2", "F2",  ["Ab3", "C4", "D4", "G4"]),   # Bb13
    ]
    prog_b = [
        ("Ab2", "Eb3", ["G3", "Bb3", "C4", "Eb4"]),  # Abmaj9
        ("Ab2", "Bb2", ["F3", "Ab3", "C4", "D4"]),   # Bb/Ab
        ("G2",  "D3",  ["F3", "Bb3", "D4", "F4"]),   # Gm7
        ("C2",  "G2",  ["Eb3", "G3", "Bb3", "D4"]),  # Cm9
        ("F2",  "C3",  ["Ab3", "C4", "Eb4", "G4"]),  # Fm9
        ("Bb2", "F2",  ["Ab3", "C4", "D4", "G4"]),   # Bb13
        ("Eb2", "Bb2", ["G3", "Bb3", "D4", "F4"]),   # Ebmaj9
        ("F2",  "Bb2", ["Ab3", "C4", "D4", "F4"]),   # Fm7 -> Bb9 turnaround
    ]
    # 32 bars: A1 (0-7), A2 (8-15), B (16-23), A3 (24-31)
    all_bars = prog_a + prog_a + prog_b + prog_a

    for bar, (r1, r2, voic) in enumerate(all_bars):
        b0 = bar * 4.0
        sec = bar // 8

        # Walking / bouncy upright pizzicato bass
        seq.note("pizz", r1, b0 + 0.0, 0.85, vel=0.84, gain=1.08, sends={"room": 0.16})
        seq.note("pizz", r2, b0 + 1.5, 0.45, vel=0.66, gain=0.96, sends={"room": 0.14})
        seq.note("pizz", r2, b0 + 2.0, 0.85, vel=0.78, gain=1.04, sends={"room": 0.16})
        if bar % 2 == 1:
            seq.note("pizz", r1, b0 + 3.5, 0.45, vel=0.68, gain=0.95, sends={"room": 0.14})
        else:
            seq.note("pizz", r2, b0 + 3.0, 0.75, vel=0.66, gain=0.95, sends={"room": 0.14})

        # Bouncy Rhodes jazzy offbeat stabs
        seq.chord("rhodes", voic, b0 + 0.0, 0.85, vel=0.60, gain=0.85,
                  sends={"room": 0.28, "plate": 0.22}, strum_ms=14.0, tremolo_hz=4.2, tremolo_depth=0.18)
        seq.chord("rhodes", voic, b0 + 1.5, 0.65, vel=0.54, gain=0.78,
                  sends={"room": 0.26, "plate": 0.20}, strum_ms=12.0, tremolo_hz=4.2, tremolo_depth=0.18)
        seq.chord("rhodes", voic, b0 + 2.5, 1.15, vel=0.58, gain=0.82,
                  sends={"room": 0.28, "plate": 0.22}, strum_ms=16.0, tremolo_hz=4.2, tremolo_depth=0.18)

        # Crisp Nylon Guitar rhythmic chord-pluck comping (left-panned)
        g_pan = -0.32
        seq.chord("guitar", voic[:3], b0 + 0.5, 0.45, vel=0.58, gain=0.72,
                  sends={"room": 0.30, "hall": 0.18}, strum_ms=10.0, pan=g_pan)
        seq.chord("guitar", voic[1:], b0 + 2.0, 0.55, vel=0.62, gain=0.76,
                  sends={"room": 0.30, "hall": 0.18}, strum_ms=12.0, pan=g_pan)
        if sec >= 1:
            seq.note("guitar", voic[-1], b0 + 3.5, 0.45, vel=0.64, gain=0.74,
                     sends={"room": 0.32}, pan=g_pan)

        # Light playful swing drums
        seq.drum("kick_soft", b0 + 0.0, vel=0.70, gain=0.88, sends={"room": 0.14})
        seq.drum("kick_soft", b0 + 2.5, vel=0.58, gain=0.82, sends={"room": 0.14})
        seq.drum("rim", b0 + 1.0, vel=0.66, gain=0.88, sends={"room": 0.26, "plate": 0.22}, pan=-0.14)
        seq.drum("snare_brush", b0 + 3.0, vel=0.68, gain=0.88, sends={"room": 0.26, "plate": 0.24}, pan=0.08)
        if bar % 4 == 3:
            seq.drum("rim", b0 + 3.5, vel=0.52, gain=0.80, sends={"room": 0.26}, pan=-0.18)
        for s in range(8):
            bt = b0 + s * 0.5
            seq.drum("hat", bt, vel=0.38 if s % 2 == 0 else 0.24, gain=0.68, sends={"room": 0.16}, pan=0.25)
            if s in (2, 6):
                seq.drum("shaker", bt, vel=0.36, gain=0.70, sends={"room": 0.18}, pan=-0.28)

    # Playful Star-Beacon shop hook on Nylon Guitar + Celesta (A1, A2, A3)
    hook_a = [
        ("Bb4", 0.5, 0.90), ("Eb5", 0.5, 0.96), ("F5", 0.5, 0.98), ("G5", 1.0, 1.04), ("Bb5", 1.5, 1.06),
        ("B5", 0.5, 0.98), ("G5", 0.5, 0.94), ("F5", 0.5, 0.90), ("Eb5", 1.5, 0.92), ("D5", 1.0, 0.88),
        ("C5", 0.5, 0.88), ("Eb5", 0.5, 0.94), ("G5", 0.5, 0.98), ("Bb5", 1.0, 1.02), ("G5", 1.5, 0.94),
        ("F5", 1.0, 0.92), ("Eb5", 0.5, 0.88), ("Db5", 0.5, 0.92), ("C5", 1.5, 0.88), (None, 0.5),
        ("C5", 0.5, 0.90), ("Eb5", 0.5, 0.96), ("G5", 0.5, 1.00), ("Ab5", 1.0, 1.04), ("G5", 1.5, 0.96),
        ("F5", 0.5, 0.92), ("G5", 0.5, 0.96), ("Bb5", 1.0, 1.02), ("E5", 1.5, 0.94), (None, 0.5),
        ("F5", 0.5, 0.92), ("Ab5", 0.5, 0.98), ("G5", 0.5, 0.96), ("F5", 0.5, 0.90), ("Eb5", 1.0, 0.92), ("C5", 1.0, 0.86),
        ("D5", 1.0, 0.92), ("F5", 1.0, 0.98), ("Bb5", 1.0, 1.02), (None, 1.0),
    ]
    # A1: Felt Piano plays cheeky bouncy melody
    seq.melody("felt_piano", hook_a, start_beat=0.0, base_vel=0.74, gain=1.08,
               sends={"room": 0.26, "hall": 0.34, "delay": 0.16}, legato=0.82, sustain_tail=0.9)

    # A2: Air Flute takes the lead + Celesta sparkles on top!
    seq.melody("flute", hook_a, start_beat=32.0, base_vel=0.70, gain=0.96,
               sends={"room": 0.25, "hall": 0.44, "delay": 0.24}, legato=0.86, pan=0.14)
    seq.melody("celesta", _transform_melody(hook_a, vel_scale=0.78, every_nth=2),
               start_beat=32.0, base_vel=0.60, gain=0.58,
               sends={"hall": 0.45, "delay": 0.28}, pan=0.34)

    # B (bars 16-23): "Blue Cat's Sales Pitch" — jazzy flute & piano trading phrases!
    hook_b = [
        ("C6", 1.0, 1.02), ("Bb5", 0.5, 0.96), ("Ab5", 0.5, 0.94), ("G5", 1.0, 0.98), ("Eb5", 1.0, 0.90),
        ("F5", 0.5, 0.92), ("Ab5", 0.5, 0.98), ("C6", 1.0, 1.04), ("Bb5", 1.5, 0.98), (None, 0.5),
        ("Bb5", 1.0, 1.00), ("A5", 0.5, 0.94), ("G5", 0.5, 0.92), ("F5", 1.0, 0.90), ("D5", 1.0, 0.86),
        ("Eb5", 0.5, 0.90), ("G5", 0.5, 0.96), ("Bb5", 1.0, 1.02), ("C6", 1.5, 1.00), (None, 0.5),
        ("Ab5", 1.0, 0.98), ("G5", 0.5, 0.94), ("F5", 0.5, 0.90), ("Eb5", 1.0, 0.92), ("C5", 1.0, 0.88),
        ("D5", 0.5, 0.92), ("F5", 0.5, 0.96), ("Ab5", 0.5, 1.00), ("C6", 1.0, 1.04), ("Bb5", 1.5, 0.98),
        ("G5", 1.0, 0.96), ("Bb5", 0.5, 1.00), ("Eb6", 1.0, 1.06), ("D6", 0.5, 1.00), ("C6", 1.0, 0.96),
        ("Bb5", 1.0, 0.98), ("Ab5", 0.5, 0.94), ("G5", 0.5, 0.92), ("F5", 1.5, 0.90), (None, 0.5),
    ]
    seq.melody("flute", hook_b, start_beat=64.0, base_vel=0.72, gain=0.98,
               sends={"room": 0.26, "hall": 0.46, "delay": 0.22}, legato=0.88, pan=0.10)
    seq.melody("felt_piano", _transform_melody(hook_b, vel_scale=0.65), start_beat=64.0,
               base_vel=0.60, gain=0.65, sends={"room": 0.25, "hall": 0.30}, legato=0.76, sustain_tail=0.7)

    # A3 (bars 24-31): Joyful ensemble reprise (Piano + Flute + Celesta sparkle!)
    seq.melody("felt_piano", hook_a, start_beat=96.0, base_vel=0.76, gain=1.05,
               sends={"room": 0.28, "hall": 0.36}, legato=0.84, sustain_tail=0.9)
    seq.melody("flute", hook_a, start_beat=96.0, base_vel=0.62, gain=0.72,
               sends={"hall": 0.45, "delay": 0.24}, legato=0.88, pan=-0.16)
    seq.melody("celesta", hook_a, start_beat=96.0, base_vel=0.52, gain=0.45,
               sends={"hall": 0.48}, pan=0.32)

    audio = seq.render(
        reverb_wet={"room": 0.36, "hall": 0.38, "space": 0.25, "plate": 0.34},
        delay_cfg={"left_beats": 0.75, "right_beats": 0.5, "feedback": 0.28, "tone_hz": 3400.0},
        master_cfg={"target_lufs": -15.2, "air_db": 1.4, "warmth_db": 0.6, "width": 1.06},
    )
    meta = {"name": "counter", "title": "侧仓百货摊 · Blue Cat's Cosmic Counter", "track": 2}
    return audio, meta


# =============================================================================
# 3. PRESSURE — 《查岗倒计时 · Clock on the Console》
# Key: C minor | 116 BPM | 4/4 | 32 bars (~66.2s)
# Taut nocturnal urgency: Stereo 16th Analog Pluck Arps, Clockwork Percussion,
# Driving Sub-Bass, Staccato Cello/Strings & Urgent Minor Leitmotif Piano!
# =============================================================================

def compose_pressure() -> tuple[np.ndarray, dict]:
    seq = Sequencer(bpm=116.0, bars=32, beats_per_bar=4, swing=0.0, tail_sec=6.5, seed=303)

    # Pedal-point tension in A, dramatic harmonic climb in B
    prog_a = [
        ("C2",  ["C3", "G3", "Bb3", "D4"],  ["C4", "G4", "Bb4", "D5", "C5", "G4", "Eb4", "G4"]),  # Cm9
        ("C2",  ["C3", "G3", "Bb3", "Eb4"], ["C4", "Eb4", "G4", "Bb4", "C5", "Bb4", "G4", "Eb4"]),
        ("Ab1", ["Ab2", "Eb3", "G3", "C4"], ["Ab3", "Eb4", "G4", "C5", "Bb4", "G4", "Eb4", "G4"]),  # Abmaj7
        ("Ab1", ["Ab2", "Eb3", "G3", "Bb3"],["Ab3", "C4", "Eb4", "G4", "C5", "G4", "Eb4", "C4"]),
        ("F2",  ["F3", "Ab3", "C4", "G4"],  ["F4", "Ab4", "C5", "G4", "F4", "C4", "Ab4", "C5"]),  # Fm9
        ("F2",  ["F3", "Ab3", "C4", "Eb4"], ["F4", "C5", "Eb5", "C5", "Ab4", "F4", "C5", "Ab4"]),
        ("G2",  ["G3", "C4", "D4", "F4"],   ["G4", "C5", "D5", "F5", "D5", "C5", "G4", "D5"]),    # G7sus4
        ("G2",  ["G3", "B3", "D4", "F4"],   ["G4", "B4", "D5", "F5", "D5", "B4", "G4", "B4"]),    # G7
    ]
    prog_b = [
        ("Ab1", ["Ab2", "Eb3", "G3", "C4"], ["Ab3", "Eb4", "G4", "C5", "Eb5", "C5", "G4", "Eb4"]),
        ("Bb1", ["Bb2", "F3", "G3", "D4"],  ["Bb3", "F4", "G4", "D5", "F5", "D5", "G4", "F4"]),
        ("G2",  ["G3", "Bb3", "D4", "F4"],  ["G4", "Bb4", "D5", "F5", "D5", "Bb4", "G4", "Bb4"]),
        ("C2",  ["C3", "G3", "Bb3", "Eb4"], ["C4", "G4", "Bb4", "Eb5", "D5", "Bb4", "G4", "Eb4"]),
        ("F2",  ["F3", "Ab3", "C4", "G4"],  ["F4", "Ab4", "C5", "G5", "Eb5", "C5", "Ab4", "G4"]),
        ("Ab1", ["Ab2", "Eb3", "G3", "C4"], ["Ab3", "Eb4", "G4", "C5", "G4", "Eb4", "C5", "G4"]),
        ("D2",  ["D3", "Ab3", "C4", "F4"],  ["D4", "Ab4", "C5", "F5", "C5", "Ab4", "F4", "C5"]),  # Dm7b5
        ("G2",  ["G3", "B3", "D4", "Ab4"],  ["G4", "B4", "D5", "F5", "Ab5", "F5", "D5", "B4"]),   # G7b9
    ]
    all_bars = prog_a + prog_a + prog_b + prog_a

    for bar, (root, voic, arp_seq) in enumerate(all_bars):
        b0 = bar * 4.0
        sec = bar // 8

        # Oscilloscope 16th/8th stereo analog pluck arpeggio
        bright = 0.72 + 0.14 * sec + 0.08 * ((bar % 8) / 7.0)
        for i, ap in enumerate(arp_seq):
            bt = b0 + i * 0.5
            pan = -0.38 if i % 2 == 0 else 0.38
            av = 0.62 if i % 2 == 0 else 0.46
            seq.note("arp", ap, bt, 0.38, vel=av, gain=0.72,
                     sends={"hall": 0.25, "delay": 0.35}, pan=pan, bright=bright, human_ms=2.0)

        # Driving syncopated bassline (tight & controlled so mids/highs shine!)
        bass_pat = [(0.0, 0.72, 0.85), (0.75, 0.65, 0.68), (1.5, 0.45, 0.72), (2.0, 0.72, 0.82), (3.0, 0.45, 0.70), (3.5, 0.45, 0.76)]
        for off, dur_b, bv in bass_pat:
            if sec == 0 and off in (0.75, 3.5):
                continue
            seq.note("bass", root, b0 + off, dur_b, vel=bv, gain=0.78, sends={"room": 0.06},
                     drive=1.28, punch=0.65, human_ms=2.0)

        # Wide atmospheric analog pad
        pad_g = 0.46 if sec == 0 else (0.60 if sec in (1, 3) else 0.72)
        seq.chord("pad", voic, b0, 3.9, vel=0.54, gain=pad_g,
                  sends={"hall": 0.56, "space": 0.30, "chorus": 0.35}, strum_ms=8.0,
                  attack=0.42, release=0.95, cutoff=1050.0 + 200.0 * sec)

        # Clockwork electronic percussion
        # Dry 16th-note console ticks (subtle rim/hat)
        for s in range(8):
            bt = b0 + s * 0.5
            seq.drum("hat", bt, vel=0.44 if s % 2 == 0 else 0.26, gain=0.74, sends={"room": 0.14}, pan=0.22, human_ms=1.5)
        seq.drum("rim", b0 + 1.0, vel=0.54, gain=0.72, sends={"plate": 0.25, "delay": 0.18}, pan=-0.20, human_ms=1.5)
        seq.drum("rim", b0 + 3.0, vel=0.58, gain=0.74, sends={"plate": 0.25}, pan=-0.20, human_ms=1.5)

        # Punchy kick + tight snare in A2, B, A3
        if sec >= 1 or bar >= 4:
            k_g = 0.82 if sec == 0 else 0.96
            seq.drum("kick", b0 + 0.0, vel=0.84, gain=k_g, sends={"room": 0.12}, human_ms=1.5)
            seq.drum("kick", b0 + 2.0, vel=0.76, gain=k_g, sends={"room": 0.12}, human_ms=1.5)
            if bar % 2 == 1:
                seq.drum("kick", b0 + 2.75, vel=0.64, gain=k_g * 0.9, sends={"room": 0.10}, human_ms=1.5)
        if sec >= 1:
            seq.drum("snare", b0 + 1.0, vel=0.68, gain=0.84, sends={"plate": 0.36, "room": 0.20}, pan=0.04, human_ms=1.8)
            seq.drum("snare", b0 + 3.0, vel=0.74, gain=0.88, sends={"plate": 0.38, "room": 0.22}, pan=0.04, human_ms=1.8)
        if bar in (7, 15, 23, 31):
            seq.drum("swell", b0 + 2.0, vel=0.34, gain=0.82, sends={"hall": 0.45}, dur=1.2)
            if sec >= 1:
                seq.drum("tom", b0 + 3.0, vel=0.66, gain=0.78, sends={"room": 0.28}, midi=48.0, pan=-0.25)
                seq.drum("tom", b0 + 3.5, vel=0.72, gain=0.82, sends={"room": 0.28}, midi=43.0, pan=0.25)

    # A2 (bars 8-15): Urgent Minor Star-Beacon motif on Grand Piano + Cello drive
    m_a2 = [
        ("G4", 0.5, 0.90), ("C5", 0.5, 0.96), ("D5", 0.5, 0.98), ("Eb5", 1.0, 1.04), ("G5", 1.5, 1.06),
        ("F5", 1.0, 0.96), ("Eb5", 0.5, 0.90), ("D5", 0.5, 0.88), ("C5", 2.0, 0.92),
        ("G4", 0.5, 0.90), ("C5", 0.5, 0.96), ("D5", 0.5, 0.98), ("Eb5", 1.0, 1.04), ("Ab5", 1.5, 1.08),
        ("G5", 1.5, 1.00), ("Eb5", 0.5, 0.92), ("D5", 2.0, 0.90),
        ("F5", 1.0, 0.98), ("G5", 0.5, 1.00), ("Ab5", 0.5, 1.04), ("G5", 1.0, 0.98), ("Eb5", 1.0, 0.92),
        ("F5", 1.0, 0.94), ("Eb5", 0.5, 0.90), ("D5", 0.5, 0.88), ("C5", 2.0, 0.90),
        ("D5", 1.0, 0.94), ("Eb5", 1.0, 0.98), ("F5", 1.0, 1.02), ("D5", 1.0, 0.96),
        ("G5", 2.5, 1.04), ("F5", 0.5, 0.94), ("D5", 1.0, 0.90),
    ]
    seq.melody("grand_piano", m_a2, start_beat=32.0, base_vel=0.76, gain=1.08,
               sends={"hall": 0.45, "delay": 0.24}, legato=0.92, sustain_tail=1.4)

    # B (bars 16-23): Tense climbing strings + piano octaves
    b_strings = [
        ("Eb5", 3.8, 0.88), ("F5", 3.8, 0.94), ("G5", 3.8, 0.98), ("C6", 3.8, 1.04),
        ("Ab5", 3.8, 1.00), ("G5", 3.8, 0.96), ("F5", 3.8, 1.00), ("G5", 3.8, 1.06),
    ]
    for i, (p, d, vm) in enumerate(b_strings):
        seq.note("strings", p, 64.0 + i * 4.0, d, vel=0.68 * vm, gain=0.92,
                 sends={"hall": 0.58}, pan=0.12, attack=0.35, release=0.7)
        # Cello octave below
        seq.note("cello", p[:-1] + str(int(p[-1]) - 2), 64.0 + i * 4.0, d, vel=0.66 * vm, gain=0.78,
                 sends={"hall": 0.46}, pan=-0.24, attack=0.25, release=0.6)

    # B melodic counter-voice on Star Lead
    b_lead = [
        (None, 2.0), ("G5", 0.5, 0.92), ("Ab5", 0.5, 0.96), ("Bb5", 1.0, 1.00),
        ("C6", 1.5, 1.04), ("Bb5", 0.5, 0.96), ("G5", 2.0, 0.92),
        (None, 1.0), ("F5", 0.5, 0.90), ("G5", 0.5, 0.96), ("Bb5", 1.0, 1.02), ("D6", 1.0, 1.06),
        ("C6", 2.0, 1.04), ("Bb5", 1.0, 0.96), ("G5", 1.0, 0.92),
        ("Ab5", 1.5, 1.00), ("G5", 0.5, 0.94), ("F5", 1.0, 0.92), ("Eb5", 1.0, 0.88),
        ("Eb5", 1.0, 0.90), ("G5", 1.0, 0.96), ("C6", 2.0, 1.02),
        ("Ab5", 1.5, 1.00), ("F5", 0.5, 0.94), ("D5", 1.0, 0.92), ("F5", 1.0, 0.96),
        ("G5", 2.5, 1.04), ("B5", 1.5, 1.06),
    ]
    seq.melody("lead", b_lead, start_beat=64.0, base_vel=0.68, gain=0.86,
               sends={"hall": 0.48, "delay": 0.36}, legato=0.94, portamento=True, pan=-0.08)

    # A3 (bars 24-31): Full climax reprise — Piano + Strings + Lead harmonies!
    seq.melody("grand_piano", m_a2, start_beat=96.0, base_vel=0.82, gain=1.12,
               sends={"hall": 0.48, "delay": 0.26}, legato=0.94, sustain_tail=1.5)
    seq.melody("strings", m_a2, start_beat=96.0, base_vel=0.66, gain=0.78,
               sends={"hall": 0.56}, legato=1.02, attack=0.14, release=0.45, pan=0.18)

    audio = seq.render(
        reverb_wet={"room": 0.28, "hall": 0.48, "space": 0.35, "plate": 0.38},
        delay_cfg={"left_beats": 0.75, "right_beats": 0.5, "feedback": 0.38, "tone_hz": 3100.0},
        master_cfg={"target_lufs": -14.8, "air_db": 1.3, "warmth_db": 0.7, "width": 1.10},
    )
    meta = {"name": "pressure", "title": "查岗倒计时 · Clock on the Console", "track": 3}
    return audio, meta


# =============================================================================
# 4. STORM — 《强磁暴警报 · Red-Band Geomagnetic Storm》
# Key: D minor | 128 BPM | 4/4 | 32 bars (60.0s exact)
# Dramatic synth-orchestral storm: Pounding Cello Ostinato, Electromagnetic Arps,
# Defiant High Strings & Star Lead cutting through the red-lit storm!
# =============================================================================

def compose_storm() -> tuple[np.ndarray, dict]:
    seq = Sequencer(bpm=128.0, bars=32, beats_per_bar=4, swing=0.0, tail_sec=6.5, seed=404)
    seq.add_bed("storm", level=0.032, root_note="D2")

    prog_a = [
        ("D2",  ["D3", "A3", "D4", "F4"],   ["D4", "A4", "F4", "E4", "D4", "A4", "F4", "A4"]),
        ("Bb1", ["Bb2", "F3", "Bb3", "D4"], ["Bb3", "F4", "D4", "C4", "Bb3", "F4", "D4", "F4"]),
        ("G1",  ["G2", "D3", "G3", "Bb3"],  ["G3", "D4", "Bb4", "A4", "G4", "D4", "Bb3", "D4"]),
        ("A1",  ["A2", "E3", "A3", "C#4"],  ["A3", "E4", "G4", "C#5", "A4", "E4", "G4", "E4"]),
        ("D2",  ["D3", "A3", "E4", "F4"],   ["D4", "A4", "F4", "A4", "E4", "A4", "F4", "A4"]),
        ("C2",  ["C3", "G3", "C4", "E4"],   ["C4", "G4", "E4", "G4", "D4", "G4", "E4", "G4"]),
        ("Bb1", ["Bb2", "F3", "A3", "D4"],  ["Bb3", "F4", "A4", "D5", "A4", "F4", "D4", "F4"]),
        ("A1",  ["A2", "E3", "G3", "C#4"],  ["A3", "E4", "G4", "Bb4", "C#5", "Bb4", "A4", "E4"]),
    ]
    prog_b = [
        ("G1",  ["G2", "D3", "F3", "Bb3"],  ["G3", "D4", "F4", "Bb4", "A4", "F4", "D4", "F4"]),
        ("C2",  ["C3", "G3", "Bb3", "E4"],  ["C4", "G4", "Bb4", "E5", "D5", "Bb4", "G4", "Bb4"]),
        ("F2",  ["F3", "C4", "E4", "A4"],   ["F4", "C5", "E5", "A5", "G5", "E5", "C5", "E5"]),
        ("Bb1", ["Bb2", "F3", "A3", "D4"],  ["Bb3", "F4", "A4", "D5", "C5", "A4", "F4", "A4"]),
        ("E2",  ["E3", "Bb3", "D4", "G4"],  ["E4", "Bb4", "D5", "G5", "F5", "D5", "Bb4", "D5"]),
        ("A1",  ["A2", "E3", "G3", "C#4"],  ["A3", "E4", "G4", "C#5", "Bb4", "G4", "E4", "G4"]),
        ("D2",  ["D3", "A3", "D4", "F4"],   ["D4", "A4", "F4", "D5", "A4", "F4", "D4", "A4"]),
        ("A1",  ["A2", "E3", "G3", "C#4"],  ["A3", "E4", "A4", "C#5", "E5", "C#5", "A4", "E4"]),
    ]
    all_bars = prog_a + prog_a + prog_b + prog_a

    for bar, (root, voic, arp_seq) in enumerate(all_bars):
        b0 = bar * 4.0
        sec = bar // 8

        # Relentless 8th-note cello ostinato & driving bass
        for step in range(8):
            bt = b0 + step * 0.5
            accent = 1.0 if step in (0, 3, 6) else 0.72
            seq.note("bass", root, bt, 0.42, vel=0.74 * accent, gain=0.76,
                     sends={"room": 0.08}, drive=1.32, punch=0.72, human_ms=1.8)
            # Bowed staccato low cello chug
            c_pitch = voic[0] if step in (0, 3, 6) else voic[1]
            seq.note("cello", c_pitch, bt, 0.38, vel=0.66 * accent, gain=0.76,
                     sends={"hall": 0.38}, pan=-0.34, attack=0.035, release=0.14, human_ms=2.5)

        # Swirling stereo electromagnetic arp
        for i, ap in enumerate(arp_seq):
            bt = b0 + i * 0.5
            pan = -0.62 + 1.24 * ((i % 4) / 3.0)
            seq.note("arp", ap, bt, 0.36, vel=0.58 if i % 2 == 0 else 0.44, gain=0.68,
                     sends={"hall": 0.32, "delay": 0.42, "chorus": 0.25}, pan=pan, bright=0.88 + 0.10 * sec, human_ms=2.0)

        # Dark storm pad + dramatic grand piano chord hits on beat 1
        seq.chord("pad", voic, b0, 3.9, vel=0.58, gain=0.62,
                  sends={"hall": 0.56, "space": 0.36, "chorus": 0.35}, attack=0.35, release=0.9, cutoff=1180.0)
        if sec >= 1:
            seq.chord("grand_piano", voic, b0, 1.6, vel=0.80, gain=0.92,
                      sends={"hall": 0.48}, strum_ms=12.0, sustain_tail=1.2)

        # Thunderous cinematic electronic-orchestral drums
        seq.drum("kick", b0 + 0.0, vel=0.90, gain=1.00, sends={"room": 0.18}, human_ms=1.5)
        seq.drum("kick", b0 + 1.5, vel=0.74, gain=0.92, sends={"room": 0.14}, human_ms=1.5)
        seq.drum("kick", b0 + 2.5, vel=0.80, gain=0.95, sends={"room": 0.16}, human_ms=1.5)
        if sec >= 1 or bar >= 4:
            seq.drum("snare", b0 + 1.0, vel=0.78, gain=0.94, sends={"plate": 0.42, "hall": 0.24}, pan=0.05, human_ms=1.8)
            seq.drum("snare", b0 + 3.0, vel=0.84, gain=0.98, sends={"plate": 0.45, "hall": 0.26}, pan=0.05, human_ms=1.8)
        for s in range(8):
            bt = b0 + s * 0.5
            seq.drum("hat", bt, vel=0.48 if s % 2 == 0 else 0.30, gain=0.72, sends={"room": 0.16}, pan=0.28, human_ms=1.5)
        # Dramatic tom fills at phrase ends
        if bar % 8 == 7:
            seq.drum("swell", b0 + 1.5, vel=0.45, gain=0.92, sends={"hall": 0.55}, dur=1.2)
            for ti, (off, tm, tp) in enumerate([(2.0, 52, -0.35), (2.5, 48, -0.12), (3.0, 45, 0.15), (3.5, 41, 0.35)]):
                seq.drum("tom", b0 + off, vel=0.76 + 0.05 * ti, gain=0.90, sends={"hall": 0.38}, midi=tm, pan=tp)

    # A2 (bars 8-15): Defiant minor Star-Beacon Leitmotif on Bowed Strings + Grand Piano!
    m_storm_a = [
        ("A4", 0.5, 0.92), ("D5", 0.5, 0.98), ("E5", 0.5, 1.00), ("F5", 1.0, 1.06), ("A5", 1.5, 1.08),
        ("Bb5", 1.0, 1.06), ("A5", 0.5, 0.98), ("G5", 0.5, 0.94), ("F5", 2.0, 0.98),
        ("G5", 1.0, 0.98), ("A5", 0.5, 1.02), ("Bb5", 0.5, 1.06), ("A5", 1.0, 1.00), ("G5", 1.0, 0.94),
        ("E5", 2.0, 0.96), ("A5", 1.5, 1.04), ("G5", 0.5, 0.94),
        ("F5", 1.5, 1.00), ("E5", 0.5, 0.94), ("D5", 1.0, 0.96), ("F5", 1.0, 1.00),
        ("G5", 1.5, 1.02), ("F5", 0.5, 0.96), ("E5", 2.0, 0.94),
        ("D5", 1.0, 0.96), ("F5", 1.0, 1.02), ("A5", 1.0, 1.06), ("D6", 1.0, 1.10),
        ("C#6", 2.5, 1.08), ("A5", 1.5, 0.98),
    ]
    seq.melody("strings", m_storm_a, start_beat=32.0, base_vel=0.78, gain=1.08,
               sends={"hall": 0.58}, legato=0.98, attack=0.10, release=0.40, pan=0.06)
    seq.melody("grand_piano", m_storm_a, start_beat=32.0, base_vel=0.76, gain=0.92,
               sends={"hall": 0.45, "delay": 0.22}, legato=0.94, sustain_tail=1.2)

    # B (bars 16-23): "Listen to My Voice!" — Courageous Star Lead + soaring strings!
    m_storm_b = [
        ("Bb5", 1.5, 1.02), ("A5", 0.5, 0.96), ("G5", 1.0, 0.94), ("Bb5", 1.0, 1.00),
        ("C6", 1.5, 1.06), ("Bb5", 0.5, 0.98), ("G5", 2.0, 0.96),
        ("A5", 1.5, 1.04), ("G5", 0.5, 0.96), ("F5", 1.0, 0.94), ("A5", 1.0, 1.00),
        ("D6", 2.0, 1.10), ("C6", 1.0, 1.02), ("A5", 1.0, 0.98),
        ("Bb5", 1.5, 1.04), ("A5", 0.5, 0.98), ("G5", 1.0, 0.96), ("F5", 1.0, 0.94),
        ("E5", 1.0, 0.96), ("G5", 1.0, 1.00), ("Bb5", 1.0, 1.04), ("C#6", 1.0, 1.08),
        ("D6", 2.5, 1.10), ("A5", 0.5, 0.98), ("F5", 1.0, 0.96),
        ("E5", 2.0, 0.98), ("A5", 2.0, 1.06),
    ]
    seq.melody("lead", m_storm_b, start_beat=64.0, base_vel=0.78, gain=1.02,
               sends={"hall": 0.52, "delay": 0.36}, legato=0.96, portamento=True, pan=-0.04)
    seq.melody("strings", m_storm_b, start_beat=64.0, base_vel=0.70, gain=0.82,
               sends={"hall": 0.62}, legato=1.02, attack=0.14, release=0.45, pan=0.16)

    # A3 (bars 24-31): Maximum storm climax — Strings + Star Lead + Grand Piano together!
    seq.melody("strings", m_storm_a, start_beat=96.0, base_vel=0.82, gain=1.08,
               sends={"hall": 0.60}, legato=0.98, attack=0.09, release=0.38, pan=-0.10)
    seq.melody("lead", m_storm_a, start_beat=96.0, base_vel=0.72, gain=0.82,
               sends={"hall": 0.50, "delay": 0.32}, legato=0.96, portamento=True, pan=0.10)
    seq.melody("grand_piano", m_storm_a, start_beat=96.0, base_vel=0.80, gain=0.86,
               sends={"hall": 0.45}, legato=0.94, sustain_tail=1.2)

    audio = seq.render(
        reverb_wet={"room": 0.30, "hall": 0.54, "space": 0.38, "plate": 0.42},
        delay_cfg={"left_beats": 0.75, "right_beats": 0.5, "feedback": 0.38, "tone_hz": 3000.0},
        master_cfg={"target_lufs": -14.5, "air_db": 1.3, "warmth_db": 0.8, "width": 1.12},
    )
    meta = {"name": "storm", "title": "强磁暴警报 · Red-Band Geomagnetic Storm", "track": 4}
    return audio, meta


# =============================================================================
# 5. CONTACT — 《深空来信 · Deep-Space Carrier (Piano & Stars)》
# Key: Db major | 76 BPM | 4/4 | 24 bars (~75.8s)
# The emotional heart of the game: Luminous solo Grand/Felt Piano arpeggios,
# Solo Cello counter-melody, ethereal Space Pad, Celesta narrow-peak starlight.
# =============================================================================

def compose_contact() -> tuple[np.ndarray, dict]:
    seq = Sequencer(bpm=76.0, bars=24, beats_per_bar=4, swing=0.0, tail_sec=8.5, seed=505)
    seq.add_bed("space", level=0.026, root_note="Db2")

    # Luminous Db major harmonic progressions (wide harp-like left-hand arpeggios!)
    prog_a = [
        # (pad_voicing, cello_note, lh_arpeggio_8ths)
        (["Gb3", "Bb3", "Db4", "F4"],  "Gb2", ["Gb2", "Db3", "Ab3", "Bb3", "Db4", "Bb3", "Ab3", "Db3"]),  # Gbmaj9
        (["Ab3", "C4", "Eb4", "F4"],   "Ab2", ["Ab2", "Eb3", "Bb3", "C4",  "Eb4", "C4",  "Bb3", "Eb3"]),  # Ab6/9
        (["F3", "Ab3", "C4", "Eb4"],   "F2",  ["F2",  "C3",  "Ab3", "C4",  "Eb4", "C4",  "Ab3", "C3"]),   # Fm7
        (["Bb3", "Db4", "F4", "C5"],   "Bb2", ["Bb2", "F3",  "C4",  "Db4", "F4",  "Db4", "C4",  "F3"]),   # Bbm9
        (["Eb3", "Gb3", "Bb3", "F4"],  "Eb2", ["Eb2", "Bb2", "F3",  "Gb3", "Bb3", "Gb3", "F3",  "Bb2"]),  # Ebm9
        (["Ab3", "Db4", "Eb4", "Gb4"], "Ab2", ["Ab2", "Eb3", "Bb3", "Db4", "C4",  "Bb3", "Ab3", "Eb3"]),  # Ab13sus4->Ab7
        (["Db3", "F3", "Ab3", "Eb4"],  "Db2", ["Db2", "Ab2", "Eb3", "F3",  "Ab3", "F3",  "Eb3", "Ab2"]),  # Dbmaj9
        (["Db3", "Gb3", "Ab3", "C4"],  "Db2", ["Db2", "Ab2", "Eb3", "F3",  "Ab3", "C4",  "Ab3", "Eb3"]),  # Dbmaj7 bloom
    ]
    prog_b = [
        (["Gb3", "Bb3", "Db4", "F4"],  "Gb2", ["Gb2", "Db3", "Ab3", "Bb3", "F4",  "Db4", "Bb3", "Db3"]),
        (["Gb3", "C4", "Eb4", "Ab4"],  "Gb2", ["Gb2", "Eb3", "Ab3", "C4",  "Eb4", "C4",  "Ab3", "Eb3"]),  # Ab/Gb
        (["F3", "Ab3", "C4", "Eb4"],   "F2",  ["F2",  "C3",  "Ab3", "C4",  "Eb4", "C4",  "Ab3", "C3"]),
        (["Bb3", "Db4", "F4", "C5"],   "Bb2", ["Bb2", "F3",  "C4",  "Db4", "F4",  "Db4", "C4",  "F3"]),
        (["Gb3", "Bb3", "Db4", "Ab4"], "Gb2", ["Gb2", "Db3", "Ab3", "Bb3", "Db4", "Bb3", "Ab3", "Db3"]),
        (["F3", "Ab3", "C4", "Eb4"],   "F2",  ["F2",  "C3",  "Ab3", "C4",  "Eb4", "C4",  "Ab3", "C3"]),
        (["Eb3", "Gb3", "Bb3", "F4"],  "Eb2", ["Eb2", "Bb2", "F3",  "Gb3", "Bb3", "Gb3", "F3",  "Bb2"]),
        (["Ab3", "Db4", "Eb4", "Bb4"], "Ab2", ["Ab2", "Eb3", "Bb3", "Db4", "C4",  "Ab3", "Eb3", "Ab2"]),
    ]
    all_bars = prog_a + prog_a + prog_b

    for bar, (pad_v, cel_r, lh_arp) in enumerate(all_bars):
        b0 = bar * 4.0
        sec = bar // 8

        # Flowing Felt Piano left-hand harp arpeggios (velvety cushion under the singing grand melody!)
        lh_vel = 0.42 if sec == 0 else (0.48 if sec == 1 else 0.54)
        for i, npitch in enumerate(lh_arp):
            bt = b0 + i * 0.5
            # Expressive dynamic swell across each bar
            arc = 1.06 if i == 0 else (0.94 if i == 4 else 0.84)
            seq.note("felt_piano", npitch, bt, 1.65, vel=lh_vel * arc, gain=0.88,
                     sends={"hall": 0.62, "space": 0.36}, human_ms=9.0, sustain_tail=3.0)

        # Ethereal shimmer space pad
        p_gain = 0.34 if sec == 0 else (0.48 if sec == 1 else 0.62)
        seq.chord("pad", pad_v, b0, 3.9, vel=0.46, gain=p_gain,
                  sends={"space": 0.68, "hall": 0.45}, attack=1.1, release=1.8, cutoff=1300.0, shimmer=True)

        # Warm cello foundation in A2 & B
        if sec >= 1:
            seq.note("cello", cel_r, b0, 3.85, vel=0.58 if sec == 1 else 0.66, gain=0.76,
                     sends={"hall": 0.60, "space": 0.28}, pan=-0.22, attack=0.65, release=1.1)

        # Chamber strings bloom in B (bars 16-23)
        if sec == 2:
            seq.chord("strings", [pad_v[1], pad_v[3]], b0, 3.85, vel=0.58, gain=0.74,
                      sends={"hall": 0.68, "space": 0.42}, strum_ms=14.0, attack=0.75, release=1.2, pan=0.14)

    # A1 (bars 0-7): Pure, fragile, tear-jerking Star-Beacon melody on Grand Piano
    m_a1 = [
        ("Ab4", 0.5, 0.80), ("Db5", 0.5, 0.88), ("Eb5", 0.5, 0.92), ("F5", 1.5, 1.00), ("Ab5", 1.0, 1.04),
        ("Bb5", 1.5, 1.02), ("Ab5", 0.5, 0.92), ("F5", 1.0, 0.88), ("Eb5", 1.0, 0.84),
        ("F5", 1.5, 0.92), ("Eb5", 0.5, 0.86), ("Db5", 1.0, 0.84), ("C5", 1.0, 0.82),
        ("Db5", 2.5, 0.90), ("F5", 1.5, 0.86),
        ("Gb5", 1.5, 0.94), ("F5", 0.5, 0.88), ("Eb5", 1.0, 0.86), ("Db5", 1.0, 0.84),
        ("Eb5", 1.5, 0.92), ("F5", 0.5, 0.94), ("Ab5", 1.5, 0.98), ("Eb5", 0.5, 0.86),
        ("F5", 2.0, 0.92), ("Eb5", 1.0, 0.86), ("Db5", 1.0, 0.84),
        ("Db5", 3.0, 0.86), (None, 1.0),
    ]
    seq.melody("grand_piano", m_a1, start_beat=0.0, base_vel=0.68, gain=1.18,
               sends={"hall": 0.68, "space": 0.44, "delay": 0.26}, legato=1.15, human_ms=11.0, sustain_tail=3.0)

    # A2 (bars 8-15): Piano sings higher & warmer + Solo Cello emotional counter-melody!
    m_a2 = [
        ("Ab4", 0.5, 0.84), ("Db5", 0.5, 0.92), ("Eb5", 0.5, 0.96), ("F5", 1.0, 1.02), ("Ab5", 1.5, 1.08),
        ("Bb5", 1.0, 1.06), ("C6", 0.5, 1.08), ("Bb5", 0.5, 1.00), ("Ab5", 1.0, 0.96), ("F5", 1.0, 0.90),
        ("Ab5", 1.5, 0.98), ("Gb5", 0.5, 0.92), ("F5", 1.0, 0.90), ("Eb5", 1.0, 0.88),
        ("F5", 2.0, 0.96), ("Db5", 1.0, 0.88), ("F5", 1.0, 0.92),
        ("Gb5", 1.0, 0.98), ("Ab5", 0.5, 1.02), ("Bb5", 0.5, 1.04), ("Ab5", 1.0, 0.98), ("Gb5", 1.0, 0.92),
        ("F5", 1.5, 0.96), ("Eb5", 0.5, 0.90), ("Db5", 1.0, 0.90), ("Eb5", 1.0, 0.94),
        ("F5", 1.5, 0.98), ("Ab5", 1.0, 1.02), ("F5", 0.5, 0.92), ("Eb5", 1.0, 0.88),
        ("Db5", 3.0, 0.92), (None, 1.0),
    ]
    seq.melody("grand_piano", m_a2, start_beat=32.0, base_vel=0.72, gain=1.20,
               sends={"hall": 0.70, "space": 0.46, "delay": 0.28}, legato=1.18, human_ms=10.0, sustain_tail=3.2)

    a2_cello_counter = [
        ("Bb3", 3.5, 0.88), (None, 0.5), ("C4", 3.5, 0.94), (None, 0.5),
        ("Ab3", 3.5, 0.90), (None, 0.5), ("F3", 2.0, 0.86), ("Ab3", 2.0, 0.92),
        ("Bb3", 3.5, 0.94), (None, 0.5), ("C4", 2.0, 0.96), ("Db4", 2.0, 0.98),
        ("Ab3", 3.5, 0.92), (None, 0.5), ("Ab3", 3.0, 0.86), (None, 1.0),
    ]
    seq.melody("cello", a2_cello_counter, start_beat=32.0, base_vel=0.62, gain=0.82,
               sends={"hall": 0.65, "space": 0.30}, legato=1.02, pan=-0.20, attack=0.42, release=0.85)

    # B (bars 16-23): Celestial climax — Piano upper-register octaves + Starlight Celesta pings!
    m_b = [
        ("Ab5", 0.5, 0.92), ("Db6", 0.5, 1.00), ("Eb6", 0.5, 1.04), ("F6", 1.5, 1.10), ("Ab6", 1.0, 1.12),
        ("Gb6", 1.0, 1.06), ("F6", 0.5, 1.00), ("Eb6", 0.5, 0.96), ("C6", 2.0, 0.98),
        ("Eb6", 1.5, 1.02), ("Db6", 0.5, 0.96), ("C6", 1.0, 0.94), ("Ab5", 1.0, 0.90),
        ("Db6", 2.0, 1.02), ("C6", 1.0, 0.96), ("Bb5", 1.0, 0.92),
        ("Bb5", 1.5, 0.98), ("Ab5", 0.5, 0.94), ("Gb5", 1.0, 0.92), ("F5", 1.0, 0.90),
        ("Ab5", 1.5, 0.98), ("Gb5", 0.5, 0.92), ("F5", 1.0, 0.90), ("Eb5", 1.0, 0.88),
        ("Gb5", 1.5, 0.94), ("F5", 0.5, 0.88), ("Eb5", 1.0, 0.86), ("Db5", 1.0, 0.84),
        ("Eb5", 3.0, 0.88), (None, 1.0),
    ]
    seq.melody("grand_piano", m_b, start_beat=64.0, base_vel=0.74, gain=1.18,
               sends={"hall": 0.72, "space": 0.52, "delay": 0.30}, legato=1.18, human_ms=10.0, sustain_tail=3.4)
    # Soft octave lower doubling for lush piano climax (first 4 bars of B)
    m_b_lo = _transform_melody(m_b[:16], vel_scale=0.72, oct_shift=-1)
    seq.melody("felt_piano", m_b_lo, start_beat=64.0, base_vel=0.60, gain=0.68,
               sends={"hall": 0.65, "space": 0.38}, legato=1.12, human_ms=12.0, sustain_tail=2.8)

    # Delicate drifting narrow-peak celesta starlight pings across the whole track
    star_pings = [
        (3.5, "Ab6", 0.35), (11.0, "F6", -0.40), (19.5, "Eb6", 0.42), (27.5, "Db6", -0.35),
        (35.5, "Ab6", 0.38), (43.5, "Bb6", -0.42), (51.5, "F6", 0.40), (60.0, "Db6", -0.32),
        (67.5, "Ab6", 0.44), (75.5, "Eb6", -0.44), (83.5, "Db6", 0.36), (92.0, "Ab5", -0.36),
    ]
    for bt, pitch, pan_v in star_pings:
        seq.note("celesta", pitch, bt, 1.6, vel=0.48, gain=0.52,
                 sends={"space": 0.78, "delay": 0.45}, pan=pan_v)

    audio = seq.render(
        reverb_wet={"room": 0.20, "hall": 0.58, "space": 0.68, "plate": 0.25},
        delay_cfg={"left_beats": 0.75, "right_beats": 0.5, "feedback": 0.40, "tone_hz": 3600.0},
        master_cfg={"target_lufs": -16.0, "air_db": 1.4, "warmth_db": 0.8, "width": 1.12},
    )
    meta = {"name": "contact", "title": "深空来信 · Deep-Space Carrier", "track": 5}
    return audio, meta


# =============================================================================
# 6. FLIGHT — 《星海启航 · Fly Me to the Star》
# Key: G major | 122 BPM | 4/4 | 32 bars (~63.0s)
# Exhilarating anime-finale takeoff anthem: Sparkling Grand Piano, Starlight Arps,
# Driving Uplifting Beat, Euphoric High Strings & Star Lead!
# =============================================================================

def compose_flight() -> tuple[np.ndarray, dict]:
    seq = Sequencer(bpm=122.0, bars=32, beats_per_bar=4, swing=0.0, tail_sec=6.5, seed=606)

    # Iconic bright anime Royal Road harmonic lift in G major!
    prog_a = [
        ("C2", ["C3", "E3", "G3", "B3", "D4"],  ["C4", "G4", "B4", "D5", "E5", "D5", "B4", "G4"]),   # Cmaj9
        ("D2", ["D3", "F#3", "A3", "B3", "E4"], ["D4", "A4", "B4", "E5", "F#5", "E5", "B4", "A4"]),  # D6/9
        ("B1", ["B2", "D3", "F#3", "A3"],       ["B3", "F#4", "A4", "D5", "B4", "A4", "F#4", "D4"]), # Bm7
        ("E2", ["E3", "G3", "B3", "D4", "F#4"], ["E4", "B4", "D5", "F#5", "G5", "F#5", "D5", "B4"]), # Em9
        ("A1", ["A2", "E3", "G3", "B3", "C4"],  ["A3", "E4", "G4", "B4", "C5", "B4", "G4", "E4"]),   # Am9
        ("D2", ["D3", "F#3", "A3", "C4", "E4"], ["D4", "A4", "C5", "E5", "F#5", "E5", "C5", "A4"]),  # D9
        ("G1", ["G2", "D3", "F#3", "A3", "B3"], ["G3", "D4", "F#4", "A4", "B4", "A4", "F#4", "D4"]), # Gmaj9
        ("B1", ["B2", "D3", "F#3", "G3", "B3"], ["B3", "D4", "G4", "B4", "D5", "B4", "G4", "D4"]),   # Gmaj7/B
    ]
    prog_b = [
        ("C2", ["C3", "E3", "G3", "B3", "D4"],  ["C4", "G4", "B4", "E5", "D5", "B4", "G4", "E4"]),
        ("C2", ["C3", "F#3", "A3", "D4"],       ["C4", "F#4", "A4", "D5", "F#5", "D5", "A4", "F#4"]), # D/C
        ("B1", ["B2", "D3", "F#3", "A3"],       ["B3", "F#4", "A4", "D5", "F#5", "D5", "A4", "F#4"]),
        ("E2", ["E3", "G3", "B3", "D4", "F#4"], ["E4", "B4", "D5", "G5", "F#5", "D5", "B4", "G4"]),
        ("A1", ["A2", "E3", "G3", "B3", "C4"],  ["A3", "E4", "G4", "C5", "E5", "C5", "G4", "E4"]),
        ("B1", ["B2", "D3", "F#3", "A3"],       ["B3", "F#4", "A4", "D5", "B4", "A4", "F#4", "D4"]),
        ("C2", ["C3", "E3", "G3", "B3", "D4"],  ["C4", "G4", "B4", "D5", "E5", "G5", "E5", "B4"]),
        ("D2", ["D3", "G3", "A3", "C4", "E4"],  ["D4", "G4", "A4", "C5", "D5", "E5", "F#5", "D5"]),  # D13sus4
    ]
    all_bars = prog_a + prog_a + prog_b + prog_a

    for bar, (root, voic, arp_seq) in enumerate(all_bars):
        b0 = bar * 4.0
        sec = bar // 8

        # Sparkling starlight synth arpeggio (wide stereo shimmer!)
        for i, ap in enumerate(arp_seq):
            bt = b0 + i * 0.5
            pan = -0.58 if i % 2 == 0 else 0.58
            seq.note("arp", ap, bt, 0.40, vel=0.56 if i % 2 == 0 else 0.44, gain=0.66,
                     sends={"hall": 0.38, "delay": 0.40, "chorus": 0.30}, pan=pan, bright=1.02, human_ms=2.2)

        # Bright driving Grand Piano chord rhythm (rich warm mid body!)
        p_beats = [(0.0, 1.4, 0.76), (1.5, 1.4, 0.70), (3.0, 0.9, 0.72)]
        for off, dur_b, pv in p_beats:
            seq.chord("grand_piano", voic[:4], b0 + off, dur_b, vel=pv, gain=0.94,
                      sends={"hall": 0.42}, strum_ms=16.0, sustain_tail=1.0)

        # Propulsive melodic bassline (controlled sub headroom)
        b_pat = [(0.0, 0.9, 0.80), (1.0, 0.45, 0.64), (1.5, 0.9, 0.76), (2.5, 0.45, 0.68), (3.0, 0.9, 0.74)]
        for off, dur_b, bv in b_pat:
            seq.note("bass", root, b0 + off, dur_b, vel=bv, gain=0.78, sends={"room": 0.08},
                     drive=1.18, punch=0.55, human_ms=2.0)

        # Lush wide star-horizon pad
        seq.chord("pad", voic[:4], b0, 3.9, vel=0.56, gain=0.58 if sec == 0 else 0.72,
                  sends={"hall": 0.56, "space": 0.46, "chorus": 0.38}, attack=0.45, release=1.0, cutoff=1350.0, shimmer=True)

        # Energetic uplifting anime-pop drum groove
        seq.drum("kick", b0 + 0.0, vel=0.78, gain=0.84, sends={"room": 0.14}, human_ms=1.5)
        seq.drum("kick", b0 + 2.0, vel=0.74, gain=0.82, sends={"room": 0.14}, human_ms=1.5)
        if sec >= 1 and bar % 2 == 1:
            seq.drum("kick", b0 + 2.5, vel=0.68, gain=0.88, sends={"room": 0.12}, human_ms=1.5)
        if sec >= 1 or bar >= 4:
            seq.drum("snare", b0 + 1.0, vel=0.72, gain=0.88, sends={"plate": 0.36, "room": 0.18}, pan=0.05, human_ms=1.8)
            seq.drum("snare", b0 + 3.0, vel=0.78, gain=0.92, sends={"plate": 0.38, "room": 0.20}, pan=0.05, human_ms=1.8)
        for s in range(8):
            bt = b0 + s * 0.5
            seq.drum("hat", bt, vel=0.44 if s % 2 == 0 else 0.28, gain=0.72, sends={"room": 0.16}, pan=0.26, human_ms=1.5)
            if sec >= 1 and s in (1, 3, 5, 7):
                seq.drum("shaker", bt, vel=0.38, gain=0.68, sends={"room": 0.18}, pan=-0.26, human_ms=2.0)
        if bar % 8 == 7:
            seq.drum("swell", b0 + 1.5, vel=0.42, gain=0.88, sends={"hall": 0.52}, dur=1.25)
            seq.drum("tom", b0 + 3.0, vel=0.70, gain=0.82, sends={"room": 0.26}, midi=50.0, pan=-0.22)
            seq.drum("tom", b0 + 3.5, vel=0.76, gain=0.86, sends={"room": 0.26}, midi=45.0, pan=0.22)

    # Triumphant Major Star-Beacon Anthem!
    m_flight_a = [
        ("D5", 0.5, 0.90), ("G5", 0.5, 0.96), ("A5", 0.5, 1.00), ("B5", 1.0, 1.06), ("D6", 1.5, 1.10),
        ("E6", 1.0, 1.08), ("D6", 0.5, 1.00), ("B5", 0.5, 0.96), ("A5", 2.0, 0.98),
        ("B5", 1.0, 1.00), ("A5", 0.5, 0.94), ("G5", 0.5, 0.92), ("F#5", 1.0, 0.94), ("D5", 1.0, 0.90),
        ("G5", 1.5, 0.98), ("A5", 0.5, 1.00), ("B5", 2.0, 1.04),
        ("C6", 1.0, 1.04), ("B5", 0.5, 0.98), ("A5", 0.5, 0.96), ("G5", 1.0, 0.96), ("E5", 1.0, 0.92),
        ("F#5", 1.0, 0.96), ("A5", 1.0, 1.00), ("D6", 1.5, 1.08), ("C6", 0.5, 1.00),
        ("B5", 2.0, 1.04), ("A5", 1.0, 0.98), ("G5", 1.0, 0.96),
        ("G5", 2.5, 1.00), ("A5", 0.5, 0.96), ("B5", 1.0, 1.00),
    ]
    # A1: Bright Flute + Celesta tease the takeoff theme
    seq.melody("flute", m_flight_a[:16], start_beat=0.0, base_vel=0.70, gain=0.92,
               sends={"hall": 0.52, "delay": 0.28}, legato=0.94, pan=0.08)
    seq.melody("celesta", m_flight_a[16:], start_beat=16.0, base_vel=0.62, gain=0.62,
               sends={"space": 0.58, "delay": 0.34}, pan=-0.24)

    # A2 (bars 8-15): Star Lead + High Strings burst out of the atmosphere!
    seq.melody("lead", m_flight_a, start_beat=32.0, base_vel=0.78, gain=1.02,
               sends={"hall": 0.50, "delay": 0.34}, legato=0.96, portamento=True, pan=-0.04)
    seq.melody("strings", m_flight_a, start_beat=32.0, base_vel=0.68, gain=0.80,
               sends={"hall": 0.58}, legato=1.02, attack=0.14, release=0.42, pan=0.14)

    # B (bars 16-23): Star Sea Horizon — Soaring Chorus!
    m_flight_b = [
        ("E6", 1.5, 1.08), ("D6", 0.5, 1.00), ("B5", 1.0, 0.98), ("G5", 1.0, 0.94),
        ("A5", 1.0, 0.98), ("B5", 0.5, 1.02), ("D6", 0.5, 1.06), ("F#6", 2.0, 1.12),
        ("E6", 1.0, 1.06), ("D6", 0.5, 1.00), ("B5", 0.5, 0.96), ("A5", 1.0, 0.96), ("B5", 1.0, 1.00),
        ("D6", 2.0, 1.06), ("B5", 1.0, 0.98), ("G5", 1.0, 0.94),
        ("C6", 1.5, 1.04), ("B5", 0.5, 0.98), ("A5", 1.0, 0.96), ("G5", 1.0, 0.94),
        ("B5", 1.0, 1.00), ("D6", 1.0, 1.06), ("F#6", 2.0, 1.10),
        ("G6", 1.5, 1.12), ("F#6", 0.5, 1.04), ("E6", 1.0, 1.02), ("D6", 1.0, 1.00),
        ("D6", 2.0, 1.04), ("E6", 1.0, 1.06), ("D6", 1.0, 1.00),
    ]
    seq.melody("strings", m_flight_b, start_beat=64.0, base_vel=0.80, gain=1.06,
               sends={"hall": 0.62, "space": 0.34}, legato=1.02, attack=0.12, release=0.45, pan=0.06)
    seq.melody("lead", m_flight_b, start_beat=64.0, base_vel=0.72, gain=0.86,
               sends={"hall": 0.48, "delay": 0.36}, legato=0.96, portamento=True, pan=-0.08)
    seq.melody("celesta", _transform_melody(m_flight_b, vel_scale=0.72, every_nth=2),
               start_beat=64.0, base_vel=0.58, gain=0.52, sends={"space": 0.65, "delay": 0.35}, pan=0.34)

    # A3 (bars 24-31): Joyous Full Cruise Reprise!
    seq.melody("lead", m_flight_a, start_beat=96.0, base_vel=0.80, gain=1.04,
               sends={"hall": 0.52, "delay": 0.34}, legato=0.96, portamento=True, pan=-0.05)
    seq.melody("strings", m_flight_a, start_beat=96.0, base_vel=0.76, gain=0.92,
               sends={"hall": 0.60, "space": 0.28}, legato=1.02, attack=0.12, release=0.42, pan=0.12)
    seq.melody("flute", m_flight_a, start_beat=96.0, base_vel=0.64, gain=0.60,
               sends={"hall": 0.55}, legato=0.96, pan=-0.22)

    audio = seq.render(
        reverb_wet={"room": 0.26, "hall": 0.52, "space": 0.48, "plate": 0.36},
        delay_cfg={"left_beats": 0.75, "right_beats": 0.5, "feedback": 0.36, "tone_hz": 3600.0},
        master_cfg={"target_lufs": -14.6, "air_db": 1.5, "warmth_db": 0.7, "width": 1.12},
    )
    meta = {"name": "flight", "title": "星海启航 · Fly Me to the Star", "track": 6}
    return audio, meta


# =============================================================================
# 7. HEARTH — 《深空炉边花甲粉 · Hearthside Among the Stars》
# Key: C major | 96 BPM | 3/4 Waltz | 32 bars (60.0s exact)
# Warm, tender, tear-jerking acoustic lullaby (Ch 06 confession & True End):
# Fingerpicked Nylon Guitar waltz, Felt Piano, Solo Cello, Music Box Celesta,
# Chamber Strings & the heart-melting Fmaj7 -> Fm6 borrowed minor iv!
# =============================================================================

def compose_hearth() -> tuple[np.ndarray, dict]:
    seq = Sequencer(bpm=96.0, bars=32, beats_per_bar=3, swing=0.0, tail_sec=7.5, seed=707)
    seq.add_bed("observatory", level=0.014, root_note="C2")

    # 8-bar A progression & 8-bar B progression (3/4 waltz: 3 beats per bar)
    prog_a = [
        # (bass, guitar_3_arps, strings_voic)
        ("F2", ["F3", "A3", "C4", "E4", "C4", "A3"], ["A3", "C4", "E4"]),   # Fmaj7
        ("G2", ["G3", "B3", "D4", "E4", "D4", "B3"], ["B3", "D4", "E4"]),   # G6
        ("E2", ["E3", "G3", "B3", "D4", "B3", "G3"], ["G3", "B3", "D4"]),   # Em7
        ("A2", ["A3", "C4", "E4", "B4", "E4", "C4"], ["C4", "E4", "B4"]),   # Am9
        ("D2", ["D3", "F3", "A3", "E4", "A3", "F3"], ["F3", "A3", "E4"]),   # Dm9
        ("G2", ["G3", "B3", "D4", "F4", "D4", "B3"], ["B3", "D4", "F4"]),   # G7
        ("C2", ["C3", "G3", "B3", "E4", "B3", "G3"], ["G3", "B3", "E4"]),   # Cmaj7
        ("E2", ["E3", "G3", "C4", "D4", "C4", "G3"], ["G3", "C4", "D4"]),   # Cadd9/E
    ]
    prog_b = [
        ("F2", ["F3", "A3", "C4", "E4", "C4", "A3"], ["A3", "C4", "E4"]),   # Fmaj7
        ("F2", ["F3", "Ab3", "C4", "D4", "C4", "Ab3"],["Ab3", "C4", "D4"]), # Fm6 (pure warm tears!)
        ("E2", ["E3", "G3", "B3", "D4", "B3", "G3"], ["G3", "B3", "D4"]),   # Em7
        ("A2", ["A3", "C#4", "E4", "G4", "E4", "C#4"],["G3", "C#4", "E4"]), # A7
        ("D2", ["D3", "F3", "A3", "E4", "A3", "F3"], ["F3", "A3", "E4"]),   # Dm9
        ("E2", ["E3", "G3", "B3", "D4", "B3", "G3"], ["G3", "B3", "D4"]),   # Em7
        ("F2", ["F3", "A3", "C4", "E4", "C4", "A3"], ["A3", "C4", "E4"]),   # Fmaj7
        ("G2", ["G3", "C4", "D4", "F4", "D4", "C4"], ["B3", "D4", "F4"]),   # G9sus4 -> warm home!
    ]
    all_bars = prog_a + prog_a + prog_b + prog_a

    for bar, (root, g_arp, s_voic) in enumerate(all_bars):
        b0 = bar * 3.0
        sec = bar // 8

        # Fingerpicked Nylon Acoustic Guitar rolling warm 3/4 8th-note arpeggio (left-warm)
        for i, gp in enumerate(g_arp):
            bt = b0 + i * 0.5
            gv = 0.66 if i == 0 else (0.58 if i == 3 else 0.50)
            seq.note("guitar", gp, bt, 1.35, vel=gv, gain=0.92,
                     sends={"room": 0.34, "hall": 0.42}, pan=-0.26, human_ms=8.5)

        # Warm woody upright bass gently anchoring beat 1 of each waltz bar
        seq.note("pizz", root, b0, 2.2, vel=0.72, gain=0.88, sends={"room": 0.22}, pan=-0.06, human_ms=6.0)

        # Intimate warm pad & chamber strings
        if sec >= 1:
            seq.chord("strings", s_voic, b0, 2.9, vel=0.52 if sec != 2 else 0.64,
                      gain=0.68 if sec != 2 else 0.88,
                      sends={"hall": 0.62, "space": 0.30}, strum_ms=14.0,
                      attack=0.55, release=0.95, pan=0.16)
        if sec == 2:
            seq.note("cello", root[:-1] + "3", b0, 2.85, vel=0.66, gain=0.80,
                     sends={"hall": 0.58}, pan=-0.18, attack=0.45, release=0.85)

    # Smiling, tender Star-Beacon Waltz on Felt Piano (3 beats/bar -> 24 beats per 8 bars)
    waltz_a = [
        ("G4", 0.5, 0.84), ("C5", 0.5, 0.90), ("D5", 0.5, 0.94), ("E5", 1.5, 1.02),
        ("G5", 1.5, 1.04), ("E5", 0.5, 0.94), ("D5", 1.0, 0.90),
        ("E5", 1.5, 0.98), ("D5", 0.5, 0.90), ("B4", 1.0, 0.86),
        ("C5", 2.0, 0.94), ("E5", 1.0, 0.92),
        ("F5", 1.5, 0.98), ("E5", 0.5, 0.92), ("D5", 1.0, 0.90),
        ("D5", 1.5, 0.94), ("E5", 0.5, 0.94), ("F5", 0.5, 0.98), ("G5", 0.5, 1.00),
        ("E5", 2.5, 0.98), ("D5", 0.5, 0.88),
        ("C5", 2.0, 0.92), (None, 1.0),
    ]
    # A1 (bars 0-7): Pure intimate Felt Piano over fingerpicked nylon guitar
    seq.melody("felt_piano", waltz_a, start_beat=0.0, base_vel=0.70, gain=1.16,
               sends={"room": 0.28, "hall": 0.54, "delay": 0.18}, legato=1.12, human_ms=9.0, sustain_tail=2.2)

    # A2 (bars 8-15): Air Flute sings warmly with Felt Piano + Music Box twinkles!
    seq.melody("flute", waltz_a, start_beat=24.0, base_vel=0.66, gain=0.96,
               sends={"hall": 0.60, "delay": 0.26}, legato=1.02, pan=0.14)
    seq.melody("felt_piano", _transform_melody(waltz_a, vel_scale=0.72), start_beat=24.0,
               base_vel=0.60, gain=0.72, sends={"room": 0.25, "hall": 0.48}, legato=1.10, sustain_tail=2.0)

    # B (bars 16-23): Glowing Hearth Chorus (Fmaj7 -> Fm6 -> Em7 -> A7 -> Dm9 -> Em7 -> Fmaj7 -> G9sus4)
    waltz_b = [
        ("A5", 1.5, 1.04), ("G5", 0.5, 0.96), ("E5", 1.0, 0.94),
        ("Ab5", 1.5, 1.06), ("G5", 0.5, 0.98), ("F5", 1.0, 0.94),   # Heart-melting Ab over Fm6!
        ("G5", 1.5, 1.02), ("E5", 0.5, 0.94), ("B4", 1.0, 0.90),
        ("E5", 2.0, 0.98), ("G5", 1.0, 1.00),
        ("F5", 1.5, 1.00), ("E5", 0.5, 0.94), ("D5", 1.0, 0.92),
        ("E5", 1.5, 0.98), ("G5", 0.5, 1.00), ("B5", 1.0, 1.04),
        ("A5", 1.5, 1.04), ("G5", 0.5, 0.96), ("E5", 1.0, 0.92),
        ("D5", 2.5, 0.94), (None, 0.5),
    ]
    seq.melody("felt_piano", waltz_b, start_beat=48.0, base_vel=0.74, gain=1.14,
               sends={"hall": 0.58, "space": 0.30, "delay": 0.22}, legato=1.12, human_ms=9.0, sustain_tail=2.4)
    seq.melody("flute", waltz_b, start_beat=48.0, base_vel=0.64, gain=0.82,
               sends={"hall": 0.62, "delay": 0.28}, legato=1.02, pan=-0.10)

    # A3 (bars 24-31): Warm smiling home finale — Felt Piano + Solo Cello octave-below duet + Music Box!
    seq.melody("felt_piano", waltz_a, start_beat=72.0, base_vel=0.70, gain=1.14,
               sends={"room": 0.26, "hall": 0.58, "space": 0.26}, legato=1.14, human_ms=9.0, sustain_tail=2.4)
    cello_duet = _transform_melody(waltz_a, vel_scale=0.85, oct_shift=-1)
    seq.melody("cello", cello_duet, start_beat=72.0, base_vel=0.60, gain=0.78,
               sends={"hall": 0.60}, legato=1.04, pan=-0.20, attack=0.35, release=0.75)

    # Music Box starlight twinkles outside the spaceship porthole
    mb_notes = [
        (24.0, "E6"), (27.0, "G6"), (33.0, "C6"), (39.0, "F6"), (45.0, "E6"),
        (48.0, "A6"), (51.0, "Ab6"), (54.0, "G6"), (63.0, "E6"),
        (72.0, "G6"), (78.0, "E6"), (84.0, "F6"), (90.0, "E6"), (93.0, "C6"),
    ]
    for bt, pitch in mb_notes:
        seq.note("celesta", pitch, bt, 1.4, vel=0.46, gain=0.46,
                 sends={"space": 0.68, "delay": 0.32}, pan=0.36, music_box=True)

    audio = seq.render(
        reverb_wet={"room": 0.34, "hall": 0.54, "space": 0.52, "plate": 0.26},
        delay_cfg={"left_beats": 0.75, "right_beats": 0.5, "feedback": 0.32, "tone_hz": 3200.0},
        master_cfg={"target_lufs": -15.6, "air_db": 1.2, "warmth_db": 1.0, "width": 1.08},
    )
    meta = {"name": "hearth", "title": "深空炉边花甲粉 · Hearthside Among the Stars", "track": 7}
    return audio, meta


# =============================================================================
# 8. EMPTY — 《宇宙冷漠 · Cold Frequency (Empty Station)》
# Key: A minor | 64 BPM | 4/4 | 16 bars (60.0s exact)
# Vast, sparse, heartbreaking cosmic solitude (Bad End & Dehydrated Game Over):
# Frozen glass Space Pad, distant reverberant Felt Piano fragments of the
# Star-Beacon motif trailing off unanswered, lonely Solo Cello harmonics.
# =============================================================================

def compose_empty() -> tuple[np.ndarray, dict]:
    seq = Sequencer(bpm=64.0, bars=16, beats_per_bar=4, swing=0.0, tail_sec=9.0, seed=808)
    seq.add_bed("space", level=0.036, root_note="A1")

    # Slow, vast 2-bars-per-chord hollow suspended progression
    prog = [
        # (start_bar, root_cello, pad_voic)
        (0,  "A2", ["A2", "E3", "B3", "C4"]),    # Am(add9)
        (2,  "F2", ["F2", "C3", "E3", "B3"]),    # Fmaj7(#11) — cold starry expanse
        (4,  "D2", ["D2", "A2", "E3", "F3"]),    # Dm9
        (6,  "E2", ["E2", "B2", "D3", "A3"]),    # E7sus4
        (8,  "F2", ["F2", "C3", "G3", "A3"]),    # Fmaj9
        (10, "E2", ["E2", "C3", "G3", "B3"]),    # Cmaj7/E
        (12, "D2", ["D2", "A2", "E3", "F3"]),    # Dm9
        (14, "E2", ["E2", "B2", "E3", "A3"]),    # Esus4 -> unanswered drift back to Am
    ]

    for sb, c_root, p_voic in prog:
        b0 = sb * 4.0
        # Slow breathing frozen stereo space pad (8 beats = 7.5 seconds each!)
        seq.chord("pad", p_voic, b0, 7.8, vel=0.46, gain=0.64,
                  sends={"space": 0.78, "hall": 0.52}, strum_ms=25.0,
                  attack=1.8, release=2.6, cutoff=920.0, shimmer=True)
        # Lonely distant cello drone holding the lower fifth/root
        seq.note("cello", c_root, b0 + 0.5, 7.0, vel=0.52, gain=0.72,
                 sends={"space": 0.65, "hall": 0.55}, pan=-0.18, attack=1.4, release=2.0)

    # Sparse, heavily reverbed Felt Piano fragments of the minor Star-Beacon motif — broken & unanswered
    piano_events = [
        # Bar 0-1: First broken call
        (1.0,  "E5", 2.8, 0.58),
        (3.0,  "A5", 2.8, 0.62),
        (4.5,  "B5", 2.2, 0.60),
        (6.0,  "C6", 3.5, 0.64),
        # Silence... waiting for a reply that never comes
        # Bar 3-4: Low hollow chords & fragile sigh
        (10.0, "E4", 4.0, 0.46),
        (10.1, "B4", 4.0, 0.48),
        (13.0, "E5", 3.0, 0.56),
        (16.5, "F5", 2.4, 0.60),
        (18.5, "E5", 2.6, 0.54),
        (20.5, "C5", 3.2, 0.50),
        (23.0, "B4", 3.8, 0.48),
        # Bar 8-11: Second fragile attempt, slightly higher, aching
        (32.5, "E5", 2.2, 0.58),
        (34.0, "A5", 2.4, 0.64),
        (35.5, "B5", 2.2, 0.62),
        (37.0, "C6", 2.6, 0.66),
        (39.0, "E6", 3.8, 0.62),
        (42.5, "C6", 2.6, 0.56),
        (44.5, "B5", 3.0, 0.52),
        # Bar 12-15: Trailing off into cold station silence
        (48.5, "A5", 2.8, 0.56),
        (51.0, "F5", 2.6, 0.50),
        (53.0, "E5", 3.2, 0.48),
        (56.5, "B4", 3.6, 0.44),
        (59.5, "A4", 4.0, 0.40),
    ]
    for bt, pitch, dur_b, vel in piano_events:
        seq.note("felt_piano", pitch, bt, dur_b, vel=vel, gain=1.22,
                 sends={"space": 0.85, "hall": 0.62, "delay": 0.36}, human_ms=14.0, sustain_tail=3.8)

    # Distant high-altitude aching cello melody (bars 8-13)
    cello_high = [
        (33.0, "C4", 5.5, 0.54),
        (40.0, "B3", 5.5, 0.50),
        (47.0, "A3", 6.0, 0.46),
        (55.0, "E3", 6.5, 0.42),
    ]
    for bt, pitch, dur_b, vel in cello_high:
        seq.note("cello", pitch, bt, dur_b, vel=vel, gain=0.78,
                 sends={"space": 0.72, "hall": 0.58}, pan=0.22, attack=1.2, release=1.8)

    # Faint unanswered radio-beacon celesta pings floating in deep space
    beacons = [
        (7.5, "E6", 0.45), (25.5, "A6", -0.45), (41.5, "E6", 0.50), (57.5, "B5", -0.42),
    ]
    for bt, pitch, pan_v in beacons:
        seq.note("celesta", pitch, bt, 2.2, vel=0.38, gain=0.46,
                 sends={"space": 0.90, "delay": 0.55}, pan=pan_v)

    audio = seq.render(
        reverb_wet={"room": 0.15, "hall": 0.56, "space": 0.86, "plate": 0.20},
        delay_cfg={"left_beats": 1.5, "right_beats": 1.0, "feedback": 0.46, "tone_hz": 2400.0},
        master_cfg={"target_lufs": -16.8, "air_db": 1.0, "warmth_db": 0.7, "mud_cut_db": -1.5, "width": 1.18},
    )
    meta = {"name": "empty", "title": "宇宙冷漠 · Cold Frequency", "track": 8}
    return audio, meta


TRACKS = {
    "shift": compose_shift,
    "counter": compose_counter,
    "pressure": compose_pressure,
    "storm": compose_storm,
    "contact": compose_contact,
    "flight": compose_flight,
    "hearth": compose_hearth,
    "empty": compose_empty,
}
