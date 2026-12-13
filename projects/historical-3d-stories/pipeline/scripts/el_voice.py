#!/usr/bin/env python3
"""Split one ElevenLabs take (stories/<id>/el/take.mp3) into per-shot wavs by aligning
faster-whisper word times to stories/<id>/spoken.txt (one line per shot), then
trim pauses + atempo -> stories/<id>/voice/uz/shot-XX.wav and timeline_uz.json.
Usage: python3 pipeline/scripts/el_voice.py <id> [tempo]"""
import difflib, json, re, subprocess, sys
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parents[2]
sid = sys.argv[1]; TEMPO = float(sys.argv[2]) if len(sys.argv) > 2 else 1.2
d = ROOT / 'stories' / sid; v = d / 'voice' / 'uz'; v.mkdir(parents=True, exist_ok=True)
take = d / 'el' / 'take.mp3'
spoken = [l.strip() for l in (d / 'spoken.txt').read_text(encoding='utf8').splitlines() if l.strip()]
subs = [l.split('##')[0].replace('|', ' ').strip() for l in (d / 'lines.txt').read_text(encoding='utf8').splitlines() if l.strip()]
assert len(spoken) == len(subs), (len(spoken), len(subs))
raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(take), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
audio = np.frombuffer(raw, np.float32)
class W:
    def __init__(s, word, start, end): s.word, s.start, s.end = word, start, end
wj = d / 'el' / 'words.json'
if wj.exists():
    words = [W(w['text'], w['start'], w['end']) for w in json.loads(wj.read_text()) if not w['text'].startswith('[')]
else:
    from faster_whisper import WhisperModel
    m = WhisperModel('small', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(audio, language='uz', word_timestamps=True, beam_size=1)
    words = [w for s in segs for w in s.words]
norm = lambda s: re.sub(r"[^a-z]", '', s.lower().replace('ʻ', '').replace("'", ''))
# char-level map of transcript
tchars, ttime = [], []
for w in words:
    for ch in norm(w.word): tchars.append(ch); ttime.append((w.start, w.end))
schars, bounds = [], []
for l in spoken:
    bounds.append(len(schars)); schars += list(norm(l))
sm = difflib.SequenceMatcher(None, schars, tchars, autojunk=False)
s2t = {}
for a, b, n in sm.get_matching_blocks():
    for k in range(n): s2t[a + k] = b + k
def t_at(si, start=True):
    for k in (range(si, len(schars)) if start else range(si, -1, -1)):
        if k in s2t: return ttime[s2t[k]][0 if start else 1]
    return None
total = len(audio) / 16000
cuts = [0.0]
for bi in bounds[1:]:
    st = t_at(bi, True); en = t_at(bi - 1, False)
    cuts.append((st + en) / 2 if st is not None and en is not None and st >= en else (st or en))
cuts.append(total)
cj = d / 'el' / 'cuts.json'
if cj.exists(): cuts = [0.0] + json.loads(cj.read_text()) + [total]  # manual line cuts (from EL word times)
print(sid, 'cuts', [round(c, 2) for c in cuts])
shots = []; t = 0
for i in range(len(spoken)):
    a, b = cuts[i], cuts[i + 1]
    w = v / f'shot-{i + 1:02d}.wav'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', str(take), '-af',
        'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,'
        f'silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-42dB:stop_silence=0.15,atempo={TEMPO}', '-ac', '1', '-ar', '48000', str(w)], check=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(w)], capture_output=True, text=True).stdout) + 0.12
    shots.append({'index': i + 1, 'start': round(t, 3), 'duration': round(dur, 3), 'text': subs[i], 'voice': f'stories/{sid}/voice/uz/shot-{i + 1:02d}.wav', 'clip': None, 'keyframe': None, 'sfxFiles': [], 'sfx': [], 'card': {}})
    t += dur
tl = {'id': sid, 'lang': 'uz', 'title': sid, 'fps': 30, 'durationInFrames': int(round((t + 0.6) * 30)), 'music': None, 'shots': shots}
(d / 'timeline_uz.json').write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding='utf8')
print(sid, 'dur', round(t, 2))
