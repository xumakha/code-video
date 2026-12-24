"""Mix intros from the user's local music library into a village episode."""
from pathlib import Path
import subprocess

import numpy as np
from scipy.ndimage import uniform_filter1d

# Local filename, maximum intro length (seconds), foreground RMS target.
INTROS = {
    "memory": ("burning-memory.mp3", 30.0, 0.025),
    "cry": ("cry-cigarettes-after-sex.mp3", 48.0, 0.032),
}


def mix_intro(bed, voice, sr, name, start, stop, *, dip=None):
    """Crossfade in place. Times in seconds. Optional dip is a list of (time, gain)."""
    filename, limit, level = INTROS[name]
    path = Path.home() / ".code-video" / filename
    if not path.is_file():
        raise FileNotFoundError(path)
    i, j = round(start * sr), round(stop * sr)
    if not (0 <= i < j <= len(voice)) or j - i > round(sr * limit):
        raise ValueError(f"Choose a {name} intro within the film and at most {limit}s")
    if bed.shape != (len(voice), 2) or voice.ndim != 1:
        raise ValueError("Expected a stereo bed and a matching mono voice")
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-t", str(stop - start + 0.1),
        "-ar", str(sr), "-ac", "2", "-f", "f32le", "-",
    ])
    clip = np.frombuffer(raw, "<f4").reshape(-1, 2)[:j-i].astype(float)
    if len(clip) != j-i:
        raise ValueError(f"{path} ends before the requested cut")
    power = uniform_filter1d(np.mean(clip**2, axis=1), 2 * sr)
    clip *= np.minimum(2.5, level / np.sqrt(np.maximum(0.012**2, power)))[:, None]
    speech = uniform_filter1d(voice[i:j].astype(float)**2, round(0.32 * sr))
    gain = np.interp(np.sqrt(np.maximum(0, speech)), [0, .025, .09], [1.34, 1.04, .76])
    clock = np.arange(i, j) / sr
    if dip is not None:
        gain *= np.interp(clock, *zip(*dip))
    fade = np.minimum((clock-start) / 1.35, (stop-clock) / 1.47)
    angle = np.clip(fade, 0, 1) * np.pi / 2
    bed[i:j] *= np.cos(angle)[:, None]
    bed[i:j] += clip * (np.sin(angle) * gain)[:, None]
