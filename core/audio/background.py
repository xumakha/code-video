"""Local music choice for narrated videos. The MP3 stays outside the repository."""
import os
import subprocess
from pathlib import Path
import numpy as np
from scipy import ndimage

def preferred_bed(voice, sr=48000, path=None):
    source = Path(path or os.environ.get("CODE_VIDEO_MUSIC", Path.home()/".code-video"/"background.mp3"))
    if not source.is_file():
        return None
    n = len(voice)
    raw = subprocess.check_output(["ffmpeg","-loglevel","error","-stream_loop","-1","-i",str(source),
        "-t",str(n/sr+.05),"-ar",str(sr),"-ac","2","-f","f32le","-"])
    bg = np.frombuffer(raw,"<f4").reshape((-1,2))[:n].copy()
    if len(bg)!=n: raise ValueError("Incomplete background track")
    # Look ahead 110 ms, hold across short syllable breaks, release gradually.
    def levels(arr):
        blocks = max(1,sr//100)
        v = arr if arr.ndim==1 else arr.mean(axis=1)
        return np.sqrt(np.maximum(0,np.add.reduceat(v**2,np.arange(0,n,blocks))/blocks))
    vl, ml = levels(voice),levels(bg)
    ref = float(np.percentile(vl,85))
    if ref < .001: ref=.09
    talk = ndimage.maximum_filter1d((vl>ref*.06).astype(float),size=39,origin=8)
    duck = ndimage.gaussian_filter1d(talk,sigma=6)
    anchor = max(.0001,float(np.percentile(ml,85)))
    gain = ref/anchor*10**((-16-7*duck)/20)
    bg *= np.interp(np.arange(n)/float(sr//100),np.arange(len(gain)),gain)[:,None]
    fade = min(n//2,round(sr*.36))
    if fade:
        bg[:fade]*=np.linspace(0,1,fade)[:,None]
        bg[-fade:]*=np.linspace(1,0,fade)[:,None]
    return bg
