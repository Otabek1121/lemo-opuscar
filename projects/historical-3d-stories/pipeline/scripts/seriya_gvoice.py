#!/usr/bin/env python3
"""Series Reels voice with the FREE Gapiring m1 voice (CPU, no credits).
stories/<id>/lines.txt (one line per shot; "subtitle ## spoken text" optional, "|" = caption break)
-> stories/<id>/voice/uz/shot-XX.wav (trimmed, sped up) -> timeline_uz.json
Usage: python3 pipeline/scripts/seriya_gvoice.py <id> [tempo]
Env: ROLE (operator), MANNER (persuasive), PACE (fast|slow|''), SEED (0)"""
import json, os, subprocess, sys
from pathlib import Path
from gapiring import Gapiring
ROOT = Path(__file__).resolve().parents[2]
sid = sys.argv[1]; TEMPO = float(sys.argv[2]) if len(sys.argv) > 2 else 1.08
ROLE = os.environ.get('ROLE', 'operator'); MANNER = os.environ.get('MANNER', 'persuasive'); PACE = os.environ.get('PACE', 'fast')
d = ROOT / 'stories' / sid; v = d / 'voice' / 'uz'; v.mkdir(parents=True, exist_ok=True)
lines = [l.strip() for l in (d / 'lines.txt').read_text(encoding='utf8').splitlines() if l.strip() and not l.startswith('#')]
tts = Gapiring('large', threads=4)
marks = {'pace': PACE} if PACE else {}
for i, l in enumerate(lines, 1):
    sub, say = (l.split('##') + [None])[:2]; say = (say or sub).replace('|', ' ').strip()
    raw = v / f'raw-{i:02d}.wav'
    if not raw.exists(): tts.save(str(raw), say, 'm1', ROLE, MANNER, int(os.environ.get('SEED', '0')), **marks)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(raw), '-af',
        'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,'
        f'silenceremove=stop_periods=-1:stop_duration=0.22:stop_threshold=-42dB:stop_silence=0.14,atempo={TEMPO}', '-ac', '1', '-ar', '48000', str(v / f'shot-{i:02d}.wav')], check=True)
shots = []; t = 0
for i, l in enumerate(lines, 1):
    w = v / f'shot-{i:02d}.wav'
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(w)], capture_output=True, text=True).stdout) + 0.2
    sub = l.split('##')[0].replace('|', '   ').strip()
    shots.append({'index': i, 'start': round(t, 3), 'duration': round(dur, 3), 'text': sub, 'voice': f'stories/{sid}/voice/uz/shot-{i:02d}.wav', 'clip': None, 'keyframe': None, 'sfxFiles': [], 'sfx': [], 'card': {}})
    t += dur
tl = {'id': sid, 'lang': 'uz', 'title': sid, 'fps': 30, 'durationInFrames': int(round((t + 0.6) * 30)), 'music': None, 'shots': shots}
(d / 'timeline_uz.json').write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding='utf8')
print(sid, 'dur', round(t, 2), 'shots', len(shots))
