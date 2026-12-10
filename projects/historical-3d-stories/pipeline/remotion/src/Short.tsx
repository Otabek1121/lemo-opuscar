import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Shot, ShortProps} from './types';

const FONT = '"Montserrat", "Arial Black", "Helvetica Neue", Arial, sans-serif';

// Split a line into short caption chunks (same rule as build_story.py).
const chunk = (text: string, max = 32): string[] => {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if (cur && cur.length + 1 + w.length > max) {
      out.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  return out;
};

export const Captions: React.FC<{text: string; frames: number}> = ({text, frames}) => {
  const frame = useCurrentFrame();
  const chunks = chunk(text);
  const total = chunks.reduce((a, c) => a + c.length, 0) || 1;
  const usable = frames - 6;
  let acc = 0;
  let active = 0;
  let localStart = 0;
  let localLen = usable;
  chunks.forEach((c, i) => {
    const s = (acc / total) * usable;
    const len = (c.length / total) * usable;
    if (frame >= s) {
      active = i;
      localStart = s;
      localLen = len;
    }
    acc += c.length;
  });
  const words = chunks[active].split(' ');
  const progress = (frame - localStart) / Math.max(1, localLen);
  const lit = Math.floor(progress * words.length);
  const pop = interpolate(frame - localStart, [0, 4], [0.85, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 360}}>
      <div
        style={{
          transform: `scale(${pop})`,
          maxWidth: 900,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 76,
          lineHeight: 1.1,
          color: 'white',
          WebkitTextStroke: '10px black',
          paintOrder: 'stroke fill',
          textShadow: '0 8px 24px rgba(0,0,0,0.6)',
        }}
      >
        {words.map((w, i) => (
          <span key={i} style={{color: i <= lit ? '#FFD84A' : 'white'}}>
            {w}{' '}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Storyboard card, used only for the animatic until the shot's clip exists.
const Card: React.FC<{shot: Shot; frames: number}> = ({shot, frames}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, frames], [1, 1.04]);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#0d1b24,#1d2a2f 55%,#2a1f14)'}}>
      {shot.keyframe ? (
        <Img src={staticFile(shot.keyframe)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
      ) : (
        <AbsoluteFill style={{padding: 80, paddingRight: 110, paddingTop: 260, fontFamily: FONT, color: '#e8e2d6'}}>
          <div style={{fontSize: 46, color: '#e0a64b', fontWeight: 800, letterSpacing: 2}}>
            SHOT {String(shot.index).padStart(2, '0')} · {shot.card.framing.toUpperCase()}
          </div>
          <div style={{fontSize: 38, marginTop: 18, color: '#8fb3c4'}}>CAMERA: {shot.card.camera}</div>
          <div style={{fontSize: 52, marginTop: 50, lineHeight: 1.25, fontWeight: 600, transform: `scale(${zoom})`, transformOrigin: 'left top'}}>
            {shot.card.action}
          </div>
          <div style={{fontSize: 34, marginTop: 40, color: '#9a9488'}}>SFX: {shot.sfx.join(' · ')}</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{shot: Shot; frames: number}> = ({shot, frames}) => {
  const frame = useCurrentFrame();
  // 4-frame flash-cut in, Shorts style.
  const fade = interpolate(frame, [0, 4], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: fade}}>
      {shot.clip ? (
        <OffthreadVideo src={staticFile(shot.clip)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      ) : (
        <Card shot={shot} frames={frames} />
      )}
      {/* bottom gradient so captions stay readable */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg,transparent 55%,rgba(0,0,0,0.55))'}} />
      {shot.voice ? <Audio src={staticFile(shot.voice)} /> : null}
      {shot.sfxFiles.map((s) => (
        <Audio key={s} src={staticFile(s)} volume={0.55} />
      ))}
      <Captions text={shot.text} frames={frames} />
    </AbsoluteFill>
  );
};

export const Short: React.FC<ShortProps> = ({timeline}) => {
  const {fps} = useVideoConfig();
  if (!timeline) return null;
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {timeline.music ? <Audio src={staticFile(timeline.music)} volume={0.16} /> : null}
      {timeline.shots.map((s) => {
        const from = Math.round(s.start * fps);
        const frames = Math.max(1, Math.round(s.duration * fps));
        return (
          <Sequence key={s.index} from={from} durationInFrames={frames}>
            <ShotView shot={s} frames={frames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
