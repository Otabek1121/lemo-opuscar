#!/usr/bin/env python3
"""Series Reels voice: stories/<id>/lines.txt (one line per shot; "subtitle ## spoken text" optional)
-> edge-tts uz-UZ-SardorNeural per shot -> stories/<id>/voice/uz/shot-XX.wav (trimmed) -> timeline_uz.json
Usage: python3 pipeline/scripts/seriya_voice.py <id> [rate]"""
import asyncio, json, subprocess, sys
from pathlib import Path
import edge_tts
ROOT = Path(__file__).resolve().parents[2]
sid = sys.argv[1]; RATE = sys.argv[2] if len(sys.argv) > 2 else '+12%'
d = ROOT / 'stories' / sid; v = d / 'voice' / 'uz'; v.mkdir(parents=True, exist_ok=True)
lines = [l.strip() for l in (d / 'lines.txt').read_text(encoding='utf8').splitlines() if l.strip() and not l.startswith('#')]
async def go():
    for i, l in enumerate(lines, 1):
        sub, say = (l.split('##') + [None])[:2]; say = (say or sub).replace('|', ' ').strip()
        mp3 = v / f'shot-{i:02d}.mp3'
        if not mp3.exists(): await edge_tts.Communicate(say, 'uz-UZ-SardorNeural', rate=RATE).save(str(mp3))
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(mp3), '-af',
            'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,'
            'silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-45dB:stop_silence=0.18', '-ac', '1', '-ar', '48000', str(v / f'shot-{i:02d}.wav')], check=True)
asyncio.run(go())
shots = []; t = 0
for i, l in enumerate(lines, 1):
    w = v / f'shot-{i:02d}.wav'
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(w)], capture_output=True, text=True).stdout) + 0.15
    sub = l.split('##')[0].replace('|', ' ').strip()
    shots.append({'index': i, 'start': round(t, 3), 'duration': round(dur, 3), 'text': sub, 'voice': f'stories/{sid}/voice/uz/shot-{i:02d}.wav', 'clip': None, 'keyframe': None, 'sfxFiles': [], 'sfx': [], 'card': {}})
    t += dur
tl = {'id': sid, 'lang': 'uz', 'title': sid, 'fps': 30, 'durationInFrames': int(round((t + 0.6) * 30)), 'music': None, 'shots': shots}
(d / 'timeline_uz.json').write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding='utf8')
print(sid, 'dur', round(t, 2), 'shots', len(shots))
