"""Facial sculpt sheets in mantle coordinates. Eye profiles are pupil-free.

A profile describes width, aperture, outward tilt, arch, upper-lid flattening,
and a vertical shift. Mouth profiles set half-width, lip separation, corner
lift, centre cleft, and a unilateral smirk. Shape keys share this topology.
"""

# Slight differences between the eyes and a separate mouth silhouette convey
# a speaker's intent even if their shoulders are off screen.
EYES = {
    "rest": (1, 1, 0.34, 0.0, 0.0, 0.0),
    "soft": (0.96, 0.70, 0.22, 0.012, 0.15, 0.0),
    "glad": (0.90, 0.14, 0.08, 0.048, 0.0, 0.012),
    "squint": (0.96, 0.28, 0.14, -0.004, 0.45, 0.008),
    "beam": (0.88, 0.20, -0.10, 0.060, 0.0, 0.008),
    "wince": (0.82, 0.10, 0.48, -0.036, 0.0, 0.004),
    "droop": (0.95, 0.35, -0.27, -0.025, 0.43, -0.018),
    "sag": (0.89, 0.14, -0.32, -0.026, 0.15, -0.020),
    "startle": (0.76, 1.23, 0.18, 0.0, 0.0, 0.015),
    "stare": (0.92, 1.02, 0.12, 0.0, 0.1, 0.025),
    "intent": (0.99, 0.54, 0.48, -0.007, 0.65, -0.004),
    "slant": (0.92, 0.39, 0.59, -0.012, 0.55, 0.003),
    "arched": (0.88, 0.94, -0.21, 0.024, 0.18, 0.032),
    "weary": (0.97, 0.55, -0.14, -0.012, 0.55, -0.008),
    "warm": (0.92, 0.52, 0.04, 0.030, 0.08, 0.010),
    "dizzy": (0.85, 0.45, -0.55, 0.032, 0.25, -0.021),
    "alert": (0.76, 0.94, 0.31, 0.017, 0.08, 0.018),
    "wink": (0.92, 0.10, 0.12, 0.044, 0.0, 0.006),
}
MOUTHS = {
    "quiet": (0.035, 0.005, -0.012, 0.007, 0),
    "cat": (0.050, 0.007, 0.017, 0.014, 0.002),
    "smile": (0.062, 0.010, 0.032, 0.007, 0),
    "grin": (0.082, 0.023, 0.043, 0.009, 0.005),
    "gasp": (0.033, 0.033, 0.0, 0.0, 0),
    "tinyO": (0.020, 0.018, 0.002, 0.0, 0),
    "whisper": (0.036, 0.013, -0.005, 0.0, -0.012),
    "pout": (0.044, 0.008, -0.020, 0.005, 0),
    "flat": (0.055, 0.005, 0.004, 0, 0),
    "smirk": (0.064, 0.011, 0.014, 0.010, 0.024),
    "worry": (0.054, 0.015, -0.023, 0.008, -0.010),
    "wobble": (0.053, 0.010, -0.011, 0.020, 0.017),
    "gape": (0.060, 0.037, -0.011, 0.005, 0),
    "laugh": (0.080, 0.035, 0.047, 0.006, 0.0),
    "tsk": (0.034, 0.006, 0.007, 0.0, -0.021),
    "gentle": (0.047, 0.006, 0.026, 0.005, -0.004),
    "call": (0.055, 0.032, 0.013, 0.006, -0.008),
}
# Named keyed sculpts are also the authoring interface used by story dialogue.
EXPRESSIONS = {
    "rookie": {
        "wet": ("rest", "rest", "quiet"),
        "thirst": ("weary", "droop", "tinyO"),
        "dry": ("sag", "sag", "wobble"),
        "woozy": ("dizzy", "arched", "wobble"),
        "listen": ("soft", "alert", "flat"),
        "happy": ("beam", "glad", "laugh"),
        "curious": ("arched", "rest", "tinyO"),
        "startled": ("startle", "startle", "gasp"),
        "resolve": ("intent", "intent", "flat"),
        "relief": ("glad", "wink", "gentle"),
        "doubt": ("slant", "arched", "tsk"),
        "panic": ("wince", "startle", "gape"),
    },
    "mentor": {
        "normal": ("rest", "soft", "quiet"),
        "tie": ("soft", "squint", "tsk"),
        "note": ("intent", "soft", "whisper"),
        "sigh": ("sag", "droop", "tinyO"),
        "shock": ("startle", "stare", "gasp"),
        "pleased": ("glad", "warm", "smile"),
        "scrutinize": ("squint", "arched", "flat"),
        "warn": ("slant", "intent", "call"),
        "recall": ("arched", "weary", "whisper"),
        "concern": ("weary", "arched", "worry"),
        "proud": ("warm", "wink", "smirk"),
        "farewell": ("glad", "glad", "gentle"),
    },
    "tech": {
        "sales": ("rest", "rest", "cat"),
        "smug": ("squint", "wink", "smirk"),
        "count": ("intent", "squint", "tinyO"),
        "repair": ("wink", "alert", "tsk"),
        "serious": ("slant", "slant", "flat"),
        "cheer": ("beam", "beam", "laugh"),
        "appraise": ("stare", "squint", "pout"),
        "bargain": ("arched", "slant", "smirk"),
        "diagnose": ("alert", "intent", "whisper"),
        "idea": ("startle", "alert", "grin"),
        "overload": ("wince", "dizzy", "gape"),
        "victory": ("wink", "beam", "grin"),
    },
}
