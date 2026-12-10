#!/usr/bin/env python3
"""Procedural score + sound effects for a story, from its timeline (numpy only, no samples).

Writes stories/<id>/music_<lang>.mp3 (music bed + SFX, voice is added separately by Remotion).
Music: a reed-like drone with a frame-drum pulse that builds, drops to silence before the
reveal (shot marked "music drops" in its SFX) and resolves warmly on the last shot.
SFX: each shot's `sfx` list is matched by keywords to a synthesized sound.

Usage: python3 pipeline/scripts/score.py <story-id> <uz|ru|en>
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SR = 48000
rng = np.random.default_rng(7)


def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))


def band(x, lo, hi):
    """FFT band-pass (whole buffer)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def env(d, a=0.01, r=None):
    n = int(d * SR); e = np.ones(n)
    na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r:
        nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr)
    return e


def norm(x, p=1.0):
    m = np.abs(x).max()
    return x * (p / m) if m > 0 else x


# ---------- sound palette ----------
def thump(f0=60, d=0.6):
    t = t_(d); return np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t * 30))) * np.exp(-t * 7)
def sub_drop(d=1.6):
    t = t_(d); f = 55 * np.exp(-t * 1.2) + 28; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.8)
def boom(d=2.5):
    return norm(band(noise(d), 20, 180) * np.exp(-t_(d) * 2.2)) * 0.9 + sub_drop(d) * 0.7
def grind(d=2.0):
    t = t_(d); m = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t + np.sin(2 * np.pi * 1.3 * t) * 3))
    return norm(band(noise(d), 300, 2500)) * m * env(d, 0.05, 0.3) * 0.5
def scrape(d=0.8):
    return norm(band(noise(d), 1500, 6000)) * env(d, 0.02, 0.3) * 0.4
def rumble(d=3.0):
    t = t_(d); return norm(band(noise(d), 25, 140)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * t)) * env(d, 0.4, 0.6)
def engine(d=3.0):
    t = t_(d); x = np.sign(np.sin(2 * np.pi * 38 * t + 0.3 * np.sin(2 * np.pi * 3 * t))) * 0.3
    return norm(band(x + noise(d) * 0.3, 30, 400)) * env(d, 0.3, 0.6) * 0.3
def wind(d=3.0):
    t = t_(d); return norm(band(noise(d), 200, 1200)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * t + 1)) * env(d, 0.6, 0.8) * 0.5
def whoosh(d=0.9):
    x = noise(d); out = np.zeros_like(x); n = len(x); seg = n // 8
    for i in range(8):
        lo = 200 + i * 500; out[i * seg:(i + 1) * seg] = band(x[i * seg:(i + 1) * seg], lo, lo + 1500)
    return norm(out) * np.sin(np.linspace(0, np.pi, n)) * 0.6
def chirp(d=0.12, f0=4200):
    t = t_(d); return np.sin(2 * np.pi * (f0 + 2500 * t / d) * t) * np.sin(np.pi * t / d) * 0.25
def birds(d=3.0):
    out = np.zeros(int(d * SR))
    for k in range(int(d * 4)):
        at = int(rng.uniform(0, d - 0.2) * SR); c = chirp(0.08 + rng.uniform(0, 0.08), rng.uniform(3500, 5500))
        out[at:at + len(c)] += c
    return out
def step(v=0.5):
    d = 0.12; return (norm(band(noise(d), 80, 900)) * np.exp(-t_(d) * 40)) * v
def steps(d=2.0, rate=1.9):
    out = np.zeros(int(d * SR))
    for k in range(int(d * rate)):
        s = step(0.35 + rng.uniform(0, 0.1)); at = int(k / rate * SR); out[at:at + len(s)] += s[:len(out) - at]
    return out
def crackle(d=2.0):
    x = np.zeros(int(d * SR)); idx = rng.integers(0, len(x), int(d * 900)); x[idx] = rng.uniform(-1, 1, len(idx))
    return norm(band(x + noise(d) * 0.08, 300, 4000)) * 0.35
def shatter(d=0.7):
    return norm(band(noise(d), 2500, 12000)) * np.exp(-t_(d) * 9) * 0.6
def paper(d=0.5):
    return norm(band(noise(d), 1500, 7000)) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 2 * 0.35
def heartbeat():
    a = thump(55, 0.35) * 0.9; b = thump(50, 0.35) * 0.6; out = np.zeros(int(0.9 * SR))
    out[:len(a)] += a; out[int(0.22 * SR):int(0.22 * SR) + len(b)] += b; return out
def murmur(d=3.0):
    t = t_(d); return norm(band(noise(d), 150, 700)) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.3 * t) ** 2) * env(d, 0.5, 0.7) * 0.25
def crickets(d=3.0):
    t = t_(d); return np.sin(2 * np.pi * 4500 * t) * (np.sin(2 * np.pi * 28 * t) > 0.6) * (np.sin(2 * np.pi * 0.9 * t) > 0) * 0.05
def hum(d=2.0):
    t = t_(d); return (np.sin(2 * np.pi * 100 * t) + 0.4 * np.sin(2 * np.pi * 200 * t)) * env(d, 0.3, 0.3) * 0.12
def pour(d=1.2):
    t = t_(d); return norm(band(noise(d), 600, 3000)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * env(d, 0.1, 0.3) * 0.3
def chime(f0=880, d=2.5):
    t = t_(d); return sum(np.sin(2 * np.pi * f0 * k * t) / k ** 1.5 for k in (1, 2.76, 5.4)) * np.exp(-t * 1.6) * 0.25
def stab(d=1.8):
    t = t_(d); ch = sum(np.sin(2 * np.pi * f * t) for f in (73.4, 110, 146.8, 174.6, 220)) / 5
    return norm(ch + band(noise(d), 40, 200) * 0.3) * np.exp(-t * 2.5) * 0.8
def artillery(d=3.0):
    out = np.zeros(int(d * SR))
    for k in range(3):
        b = boom(1.4) * 0.35; at = int(rng.uniform(0, d - 1.4) * SR); out[at:at + len(b)] += b
    return out

PALETTE = [
    ("boom", boom), ("sub", lambda d: sub_drop()), ("hit", lambda d: stab()), ("stone grinding", grind), ("stone scraping", grind),
    ("crowbar", scrape), ("tank", engine), ("artillery", artillery), ("rumble", rumble), ("wind", wind), ("rewind", whoosh),
    ("whoosh", whoosh), ("swift", birds), ("bird", birds), ("footstep", steps), ("gravel", steps), ("door slam", lambda d: thump(70, 0.5)),
    ("crates", lambda d: thump(90, 0.4) * 0.6), ("teahouse", murmur), ("murmur", murmur), ("prayer", murmur), ("tea pouring", pour),
    ("drone swell", lambda d: np.zeros(1)), ("page", paper), ("paper", paper), ("heartbeat", lambda d: heartbeat()),
    ("cables", lambda d: scrape(1.2) * 0.5), ("generator", hum), ("rope", lambda d: scrape(1.0) * 0.4), ("grunt", lambda d: np.zeros(1)),
    ("lamp buzz", hum), ("pencil", lambda d: scrape(0.6) * 0.3), ("radio static", crackle), ("shatter", shatter),
    ("candle", lambda d: crackle(d) * 0.3), ("orchestral", lambda d: stab()), ("snow", wind), ("battle", artillery),
    ("chime", lambda d: chime()), ("cricket", crickets),
]


def sfx_for(name, d):
    n = name.lower()
    for key, fn in PALETTE:
        if key in n:
            return fn(d)
    return None


def drone(d, f0=73.4):
    t = t_(d); vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t)
    x = sum(np.sin(2 * np.pi * f0 * k * np.cumsum(vib) / SR) / k for k in (1, 3, 5, 7, 9))
    x += 0.5 * sum(np.sin(2 * np.pi * f0 * 1.5 * k * t) / k for k in (1, 3, 5))
    return norm(x) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.08 * t))


def pad(d, freqs):
    t = t_(d); return norm(sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t) for f in freqs)) * env(d, 1.2, 1.5)


def main():
    sid, lang = sys.argv[1], sys.argv[2]
    d = ROOT / "stories" / sid
    tl = json.loads((d / f"timeline_{lang}.json").read_text(encoding="utf-8"))
    total = tl["durationInFrames"] / tl["fps"] + 1.0
    n = int(total * SR)
    music = np.zeros(n); fx = np.zeros(n)
    shots = tl["shots"]
    drop = next((s for s in shots if any("music drops" in x for x in s["sfx"])), None)
    drop_t = drop["start"] if drop else total
    last = shots[-1]

    # drone bed until the drop, warm pad on the last shot
    bed = drone(drop_t) * 0.16 * env(drop_t, 1.5, 0.25)
    music[:len(bed)] += bed
    p = pad(last["duration"] + 1.0, [146.8, 185, 220, 293.7]) * 0.14
    a = int(last["start"] * SR); music[a:a + len(p)] += p[:n - a]

    # frame-drum pulse from shot 4 to the drop, louder from shot 8
    bpm = 92; beat = 60 / bpm
    start = shots[3]["start"] if len(shots) > 3 else 0
    t = start; k = 0
    while t < drop_t - 0.3:
        loud = 0.5 if t < (shots[7]["start"] if len(shots) > 7 else 1e9) else 0.85
        h = thump(62, 0.5) * loud * (1 if k % 4 == 0 else 0.55) * 0.35
        i = int(t * SR); music[i:i + len(h)] += h[:n - i]
        if k % 2 == 1:
            c = norm(band(noise(0.08), 1500, 6000)) * np.exp(-t_(0.08) * 50) * 0.06 * loud
            music[i:i + len(c)] += c[:n - i]
        t += beat; k += 1

    # sfx per shot: first item on the cut, others spread through the shot
    for s in shots:
        for j, name in enumerate(s["sfx"]):
            snd = sfx_for(name, s["duration"])
            if snd is None or len(snd) < 2:
                continue
            at = s["start"] + (0 if j == 0 else s["duration"] * (0.15 + 0.3 * j))
            if "on cut" in name or "hit" in name:
                at = s["start"] + s["duration"] - 0.1
            i = int(at * SR)
            fx[i:i + len(snd)] += snd[:max(0, n - i)] * 0.5

    mix = music + fx
    mix = np.tanh(mix * 1.2) * 0.8
    out = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    wav = d / f"music_{lang}.wav"
    with wave.open(str(wav), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
    mp3 = d / f"music_{lang}.mp3"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-ac", "2", "-b:a", "192k", str(mp3)], check=True)
    wav.unlink()
    print(mp3.relative_to(ROOT))


if __name__ == "__main__":
    main()
