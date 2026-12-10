#!/usr/bin/env python3
"""Voice every shot of a story in one language -> stories/<id>/voice/<lang>/shot-XX.wav

Engines (free, run on your Mac; edge-tts needs internet):
  uz : Gapiring v2 Large, male voice m1 (pip install gapiring) -> fallback edge-tts uz-UZ-SardorNeural
  ru : edge-tts ru-RU-DmitryNeural
  en : edge-tts en-US-AndrewNeural
Rate +10% (Shorts pace). After voicing, run build_story.py again: shot timing and
subtitles are recomputed from the real wav lengths.

Usage: python3 pipeline/scripts/tts.py <story-id> <uz|ru|en> [--engine edge|gapiring]
"""
import argparse, asyncio, json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EDGE_VOICES = {"uz": "uz-UZ-SardorNeural", "ru": "ru-RU-DmitryNeural", "en": "en-US-AndrewNeural"}
RATE = "+10%"


def to_wav(src: Path, dst: Path):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-ac", "1", "-ar", "48000", str(dst)], check=True)
    src.unlink(missing_ok=True)


async def edge(text, voice, dst: Path):
    import edge_tts  # pip install edge-tts
    tmp = dst.with_suffix(".mp3")
    await edge_tts.Communicate(text, voice, rate=RATE).save(str(tmp))
    to_wav(tmp, dst)


def gapiring(text, dst: Path, emotion="серьёзно"):
    """Gapiring v2 Large, voice m1, through the uzdub package of Otabek1121/uzbek-vois.
    Set UZDUB_DIR if the studio is not at ~/Desktop/uzbek-vois."""
    import os, shutil
    sys.path.insert(0, os.path.expanduser(os.environ.get("UZDUB_DIR", "~/Desktop/uzbek-vois")))
    from uzdub import tts
    if not hasattr(gapiring, "_eng"):
        gapiring._eng = tts.engine("Gapiring v2 Large")
    tmpdir = dst.parent / ".tts_cache"
    tmpdir.mkdir(exist_ok=True)
    wav = tts.synth_to_file(gapiring._eng, text, "m1", emotion, tmpdir)
    # speed up 10% for Shorts pace, keep pitch
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-af", "atempo=1.1",
                    "-ac", "1", "-ar", "48000", str(dst)], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("story"); ap.add_argument("lang", choices=["uz", "ru", "en"])
    ap.add_argument("--engine", choices=["edge", "gapiring"], default=None)
    a = ap.parse_args()
    story = json.loads((ROOT / "stories" / a.story / "story.json").read_text(encoding="utf-8"))
    out = ROOT / "stories" / a.story / "voice" / a.lang
    out.mkdir(parents=True, exist_ok=True)
    engine = a.engine or ("gapiring" if a.lang == "uz" else "edge")
    for i, s in enumerate(story["shots"], 1):
        dst = out / f"shot-{i:02d}.wav"
        text = s["vo"][a.lang]
        try:
            if engine == "gapiring":
                gapiring(text, dst)
            else:
                asyncio.run(edge(text, EDGE_VOICES[a.lang], dst))
        except Exception as e:
            if engine == "gapiring":
                print(f"shot {i}: Gapiring failed ({e}); falling back to edge-tts", file=sys.stderr)
                asyncio.run(edge(text, EDGE_VOICES[a.lang], dst))
            else:
                raise
        print("voiced", dst.relative_to(ROOT))
    print("Now run: python3 pipeline/scripts/build_story.py", a.story)


if __name__ == "__main__":
    main()
