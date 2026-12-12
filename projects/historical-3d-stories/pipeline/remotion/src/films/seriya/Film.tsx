// Series Reels: generic film = per-shot 3D canvas + 2D overlays (hook titles, badges, stamps) + voice + captions.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from '../../Short';
import {Timeline} from '../../types';

export type ShotProps = {f: number; d: number};
export type Overlay = (f: number, d: number) => React.ReactNode;
export type Story = {timeline: Timeline; shots: React.FC<ShotProps>[]; overlays?: Record<number, Overlay>};

const FONT = '"DejaVu Sans", Arial, sans-serif';
const pop = (f: number, at = 0) => spring({frame: f - at, fps: 30, config: {damping: 11, stiffness: 160}});
const fade = (f: number, d: number, at = 0, out = true) => interpolate(f, [at, at + 5, out ? d - 6 : d + 99, out ? d : d + 100], [0, 1, 1, out ? 0 : 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Huge hook title: rows of [text, color], instantly readable on the first frame. */
export const Hook: React.FC<{rows: [string, string?][]; f: number; d: number; top?: number; size?: number; instant?: boolean}> = ({rows, f, top = 170, size = 128, instant}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: top}}>
    {rows.map(([t, c], i) => {
      const s = instant ? 1 : 0.6 + 0.4 * pop(f, i * 4);
      return <div key={i} style={{transform: `scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.04, letterSpacing: -1, color: c ?? '#fff6e0', textAlign: 'center',
        WebkitTextStroke: '6px #120c08', paintOrder: 'stroke fill', textShadow: '0 10px 28px rgba(0,0,0,.7)', maxWidth: 1000, textTransform: 'uppercase'}}>{t}</div>;
    })}
  </AbsoluteFill>
);
/** Big number badge (e.g. ×1000 SIANID). */
export const Badge: React.FC<{big: string; small?: string; f: number; d: number; at?: number; y?: number; col?: string}> = ({big, small, f, d, at = 0, y = 300, col = '#ffcf4a'}) => {
  const s = pop(f, at); if (f < at) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: y}}>
      <div style={{transform: `scale(${s})`, opacity: fade(f, d, at), background: 'rgba(18,12,8,.78)', border: '4px solid ' + col, borderRadius: 26, padding: '14px 40px', textAlign: 'center', boxShadow: '0 12px 40px rgba(0,0,0,.6)'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, color: col, lineHeight: 1}}>{big}</div>
        {small ? <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 50, color: '#fff6e0', letterSpacing: 4, textTransform: 'uppercase'}}>{small}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
/** Red rubber stamp slammed on screen. */
export const Stamp: React.FC<{text: string; f: number; d: number; at?: number; y?: number; rot?: number; size?: number; col?: string}> = ({text, f, d, at = 0, y = 760, rot = -10, size = 120, col = '#e0302a'}) => {
  if (f < at) return null; const k = interpolate(f - at, [0, 5], [2.2, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: y}}>
      <div style={{transform: `rotate(${rot}deg) scale(${k})`, opacity: interpolate(f - at, [0, 3], [0, 0.95], {extrapolateRight: 'clamp'}), border: `10px solid ${col}`, borderRadius: 18, padding: '4px 34px', color: col, fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 4, textTransform: 'uppercase', background: 'rgba(255,240,220,.12)'}}>{text}</div>
    </AbsoluteFill>
  );
};
/** Place · year line at the top. */
export const Place: React.FC<{text: string; f: number; d: number}> = ({text, f, d}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 200}}>
    <div style={{opacity: fade(f, d, 2), fontFamily: '"DejaVu Serif", Georgia, serif', fontSize: 50, letterSpacing: 6, color: '#f3e6c8', textShadow: '0 4px 18px rgba(0,0,0,0.85)', borderTop: '2px solid #f3e6c877', borderBottom: '2px solid #f3e6c877', padding: '10px 26px'}}>{text}</div>
  </AbsoluteFill>
);
/** Row of small person icons appearing one by one (count up to n). */
export const People: React.FC<{n: number; f: number; at?: number; y?: number}> = ({n, f, at = 0, y = 1050}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: y}}>
    <div style={{display: 'flex', flexWrap: 'wrap', width: 780, justifyContent: 'center', gap: 14}}>
      {Array.from({length: n}, (_, i) => {
        const on = f >= at + i * 1.2; return (
          <svg key={i} width={110} height={110} viewBox="0 0 100 100" style={{opacity: on ? 1 : 0, transform: `scale(${on ? 1 : 0.4})`}}>
            <circle cx={50} cy={24} r={16} fill="#fff6e0" stroke="#120c08" strokeWidth={5} /><path d="M22 92 Q22 46 50 46 Q78 46 78 92 Z" fill="#fff6e0" stroke="#120c08" strokeWidth={5} />
          </svg>);
      })}
    </div>
  </AbsoluteFill>
);

let grainUrl: string | null = null;
const grain = () => {
  if (grainUrl) return grainUrl;
  const c = document.createElement('canvas'); c.width = c.height = 256; const ctx = c.getContext('2d')!; const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.floor(random('gr' + i) * 255); img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  ctx.putImageData(img, 0, 0); grainUrl = c.toDataURL(); return grainUrl;
};
const Finish: React.FC = () => {
  const f = useCurrentFrame(); const x = Math.floor(random('gx' + f) * 256), y = Math.floor(random('gy' + f) * 256);
  return (<>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.5) 100%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.3), transparent 18%, transparent 62%, rgba(0,0,0,0.55))'}} />
    <AbsoluteFill style={{opacity: 0.06, mixBlendMode: 'overlay', backgroundImage: `url(${grain()})`, backgroundPosition: `${x}px ${y}px`}} />
  </>);
};
const Local: React.FC<{render: (f: number) => React.ReactNode; first: boolean}> = ({render, first}) => {
  const f = useCurrentFrame(); const flash = first ? 0 : interpolate(f, [0, 3], [1, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill>{render(f)}<AbsoluteFill style={{backgroundColor: 'black', opacity: flash * 0.6}} /></AbsoluteFill>;
};

export const SeriesFilm: React.FC<{story: Story}> = ({story}) => {
  const {fps, width, height} = useVideoConfig(); const tl = story.timeline;
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {tl.shots.map((s, i) => {
        const from = Math.round(s.start * fps); const frames = Math.max(1, Math.round(s.duration * fps)) + (i === tl.shots.length - 1 ? 18 : 0);
        const Shot = story.shots[i]; const ov = story.overlays?.[s.index];
        return (
          <Sequence key={s.index} from={from} durationInFrames={frames}>
            <Local first={i === 0} render={(f) => <ThreeCanvas width={width} height={height} shadows><Shot f={f} d={frames} /></ThreeCanvas>} />
            <Finish />
            {ov ? <Ov fn={ov} d={frames} /> : null}
            {i === 0 ? <Brand /> : null}
            {i === tl.shots.length - 1 ? <Sub /> : null}
            {s.voice ? <Audio src={staticFile(s.voice)} /> : null}
            <Captions text={s.text} frames={frames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
/** Series brand tag on the first shot (same on every episode). */
const Brand: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 70}}>
    <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 3, color: '#120c08', background: '#ffcf4a', borderRadius: 40, padding: '8px 28px'}}>BUNCHA QIZIQ</div>
  </AbsoluteFill>
);
/** Subscribe button on the last shot (same on every episode). */
const Sub: React.FC = () => { const f = useCurrentFrame(); const s = pop(f, 6); return (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 1690}}>
    <div style={{transform: `scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: 54, color: '#fff', background: '#e0302a', borderRadius: 18, padding: '14px 40px', boxShadow: '0 10px 30px rgba(0,0,0,.5)'}}>+ OBUNA BO'LING</div>
  </AbsoluteFill>
); };
const Ov: React.FC<{fn: Overlay; d: number}> = ({fn, d}) => { const f = useCurrentFrame(); return <>{fn(f, d)}</>; };
