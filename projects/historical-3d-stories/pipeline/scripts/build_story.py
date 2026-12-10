#!/usr/bin/env python3
"""Build every derived file for one story (or all) from stories/<id>/story.json.

Outputs in stories/<id>/:
  SCRIPT.md                  full production script (facts, sources, hook, VO x3, storyboard, prompts, SFX)
  subs/<lang>.srt            subtitles per language (estimated timing until real TTS exists)
  prompts/images.jsonl       one keyframe prompt per shot (text-to-image)
  prompts/videos.jsonl       one motion prompt per shot (image-to-video)
  timeline_<lang>.json       timeline that the Remotion project reads

Timing: until voice files exist, each shot lasts long enough for its line
(chars / CHARS_PER_SEC + PAD, min MIN_SHOT). After `tts.py` runs, real clip
durations replace the estimate (voice/<lang>/shot-XX.wav).

Usage: python3 pipeline/scripts/build_story.py [story-id ...]   (no args = all)
"""
import json, sys, wave, contextlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STORIES = ROOT / "stories"
LANGS = ["uz", "ru", "en"]
CHARS_PER_SEC = {"uz": 16.0, "ru": 16.5, "en": 16.5}  # TTS at rate +10%
PAD, MIN_SHOT = 0.25, 1.8
FPS = 30

STYLE = json.loads((ROOT / "style" / "style.json").read_text(encoding="utf-8"))


def wav_seconds(p: Path):
    if not p.exists():
        return None
    with contextlib.closing(wave.open(str(p))) as w:
        return w.getnframes() / float(w.getframerate())


def shot_dur(story_dir, i, shot, lang):
    real = wav_seconds(story_dir / "voice" / lang / f"shot-{i:02d}.wav")
    if real:
        return round(real + PAD, 2)
    est = len(shot["vo"][lang]) / CHARS_PER_SEC[lang] + PAD
    return round(max(MIN_SHOT, est), 2)


def slug(name):
    return "".join(ch if ch.isalnum() else "-" for ch in name.lower()).strip("-")


def ts(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def chunk_words(text, max_chars=32):
    """Split a line into short subtitle chunks (Shorts style, 1-2 lines)."""
    words, out, cur = text.split(), [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > max_chars:
            out.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    if cur:
        out.append(cur)
    return out


def image_prompt(story, shot):
    loc = story["locations"].get(shot["location"], shot["location"])
    chars = "; ".join(f"{c}: {story['characters'][c]}" for c in shot["chars"])
    parts = [STYLE["image_prefix"], f"{shot['framing']} shot", loc]
    if chars:
        parts.append(chars)
    parts.append(shot["action"])
    parts.append(STYLE["image_suffix"])
    return ", ".join(parts)


def video_prompt(story, shot):
    return (f"{shot['camera']}. {shot['motion']}. {shot['action']}. "
            f"{STYLE['video_suffix']}")


def build(story_id):
    d = STORIES / story_id
    story = json.loads((d / "story.json").read_text(encoding="utf-8"))
    (d / "subs").mkdir(exist_ok=True)
    (d / "prompts").mkdir(exist_ok=True)

    # prompts
    with open(d / "prompts" / "images.jsonl", "w", encoding="utf-8") as fi, \
         open(d / "prompts" / "videos.jsonl", "w", encoding="utf-8") as fv:
        for i, s in enumerate(story["shots"], 1):
            fi.write(json.dumps({"shot": i, "file": f"keyframes/shot-{i:02d}.png",
                                 "refs": [f"../../assets/characters/{story_id}/{c}.png" for c in s["chars"]],
                                 "prompt": image_prompt(story, s),
                                 "negative": STYLE["negative"]}, ensure_ascii=False) + "\n")
            fv.write(json.dumps({"shot": i, "start_frame": f"keyframes/shot-{i:02d}.png",
                                 "file": f"clips/shot-{i:02d}.mp4", "seconds": 5,
                                 "prompt": video_prompt(story, s)}, ensure_ascii=False) + "\n")

    # timelines + subtitles
    totals = {}
    for lang in LANGS:
        t, shots, srt, n = 0.0, [], [], 1
        for i, s in enumerate(story["shots"], 1):
            dur = shot_dur(d, i, s, lang)
            clip = d / "clips" / f"shot-{i:02d}.mp4"
            key = d / "keyframes" / f"shot-{i:02d}.png"
            voice = d / "voice" / lang / f"shot-{i:02d}.wav"
            sfx_files = [f"assets/sfx/{slug(x)}.mp3" for x in s["sfx"]
                         if (ROOT / "assets" / "sfx" / f"{slug(x)}.mp3").exists()]
            shots.append({
                "index": i, "start": round(t, 2), "duration": dur,
                "text": s["vo"][lang],
                "clip": f"stories/{story_id}/clips/shot-{i:02d}.mp4" if clip.exists() else None,
                "keyframe": f"stories/{story_id}/keyframes/shot-{i:02d}.png" if key.exists() else None,
                "voice": f"stories/{story_id}/voice/{lang}/shot-{i:02d}.wav" if voice.exists() else None,
                "sfxFiles": sfx_files,
                "card": {"framing": s["framing"], "camera": s["camera"], "action": s["action"]},
                "sfx": s["sfx"],
            })
            chunks = chunk_words(s["vo"][lang])
            total_chars = sum(len(c) for c in chunks) or 1
            ct = t + 0.1
            span = dur - PAD
            for c in chunks:
                cd = span * len(c) / total_chars
                srt.append(f"{n}\n{ts(ct)} --> {ts(ct + cd)}\n{c}\n")
                n += 1
                ct += cd
            t += dur
        totals[lang] = round(t, 1)
        music = d / "music.mp3"
        (d / f"timeline_{lang}.json").write_text(json.dumps({
            "id": story_id, "lang": lang, "title": story["title"][lang], "fps": FPS,
            "durationInFrames": int(round(t * FPS)) + FPS // 2,
            "music": f"stories/{story_id}/music.mp3" if music.exists() else None,
            "shots": shots}, ensure_ascii=False, indent=1), encoding="utf-8")
        (d / "subs" / f"{lang}.srt").write_text("\n".join(srt), encoding="utf-8")

    # SCRIPT.md
    L = []
    L.append(f"# {story['title']['ru']} / {story['title']['en']} / {story['title']['uz']}\n")
    L.append(f"> {story['logline']}\n")
    L.append("Длительность по оценке: " + ", ".join(f"{k.upper()} ≈ {v} c" for k, v in totals.items()) + "\n")
    L.append("## 1. Проверенные факты\n")
    L += [f"- {f}" for f in story["facts"]]
    L.append(f"\n**Как подавать:** {story['fact_framing']}\n")
    L.append("## 2. Источники\n")
    L += [f"- {s}" for s in story["sources"]]
    L.append("\nИнтерес на YouTube (примеры роликов на эту тему):\n")
    L += [f"- {s}" for s in story["youtube_evidence"]]
    h = story["shots"][0]["vo"]
    L.append("\n## 3. Хук (первые 2 секунды)\n")
    L.append(f"- UZ: **{h['uz']}**\n- RU: **{h['ru']}**\n- EN: **{h['en']}**\n")
    L.append(f"Кадр: {story['shots'][0]['action']}\n")
    for lang, name in [("uz", "4. Сценарий и узбекская озвучка"), ("ru", "5. Русская озвучка"), ("en", "6. Английская озвучка")]:
        L.append(f"## {name}\n")
        for i, s in enumerate(story["shots"], 1):
            L.append(f"{i}. {s['vo'][lang]}")
        L.append("")
    L.append("## 7. Раскадровка\n")
    L.append("| # | Время (UZ) | План | Камера | Что в кадре |")
    L.append("|---|---|---|---|---|")
    tl = json.loads((d / "timeline_uz.json").read_text(encoding="utf-8"))
    for s, sh in zip(story["shots"], tl["shots"]):
        L.append(f"| {sh['index']} | {sh['start']:.1f}–{sh['start']+sh['duration']:.1f} | {s['framing']} | {s['camera']} | {s['action']} |")
    L.append("\n### Персонажи (одинаковые во всех кадрах)\n")
    L += [f"- **{k}**: {v}" for k, v in story["characters"].items()]
    L.append("\n## 8. Промпты для генерации\n")
    for i, s in enumerate(story["shots"], 1):
        L.append(f"**Кадр {i}. Изображение (keyframe):**\n```\n{image_prompt(story, s)}\n```")
        L.append(f"**Кадр {i}. Видео (image-to-video, 5 c):**\n```\n{video_prompt(story, s)}\n```\n")
    L.append(f"Негативный промпт для всех кадров: `{STYLE['negative']}`\n")
    L.append("## 9. Звуковые эффекты\n")
    L.append(f"Музыка: {story['music']}\n")
    for i, s in enumerate(story["shots"], 1):
        L.append(f"{i}. {', '.join(s['sfx'])}")
    L.append("\n## 10. Субтитры\n")
    L.append("Файлы: `subs/uz.srt`, `subs/ru.srt`, `subs/en.srt` (тайминг пересчитывается после озвучки).\n")
    (d / "SCRIPT.md").write_text("\n".join(L), encoding="utf-8")
    return totals


if __name__ == "__main__":
    ids = sys.argv[1:] or sorted(p.name for p in STORIES.iterdir() if (p / "story.json").exists())
    for sid in ids:
        print(sid, build(sid))
