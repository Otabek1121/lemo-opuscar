import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from '../../Short';
import {Insert, Inserts} from '../Inserts';
import {SHOTS} from './shots';
import timelineUz from '../../../../../stories/03-koepcke/timeline_uz.json';
import timelineRu from '../../../../../stories/03-koepcke/timeline_ru.json';
import timelineEn from '../../../../../stories/03-koepcke/timeline_en.json';
import {Timeline} from '../../types';

export const TIMELINES: Record<string, Timeline> = {uz: timelineUz as Timeline, ru: timelineRu as Timeline, en: timelineEn as Timeline};

const STAMPS: Record<number, Record<string, string>> = {
  2: {uz: '1971-yil 24-dekabr', ru: '24 декабря 1971', en: 'December 24, 1971'},
  8: {uz: '4-kun', ru: 'День 4', en: 'Day 4'},
  10: {uz: '9-kun', ru: 'День 9', en: 'Day 9'},
  12: {uz: '11-kun', ru: 'День 11', en: 'Day 11'},
};

/** The lightning strike as a white flash. */
const FLASH: Record<number, (f: number, d: number) => number> = {
  4: (f, d) => { const a = Math.round(d * 0.22); return f < a - 1 ? 0 : interpolate(f, [a - 1, a, a + 3, a + 14], [0, 1, 0.9, 0], {extrapolateRight: 'clamp'}); },
};

/** Pop-up inserts per shot (frames are local to the shot). */
const INSERTS: Record<number, (lang: string) => Insert[]> = {
  2: (l) => [{type: 'flag', country: 'pe', label: l === 'uz' ? 'Peru · LANSA 508-reys' : l === 'ru' ? 'Перу · рейс LANSA 508' : 'Peru · LANSA Flight 508', at: 30, pos: 'tr'}],
  3: (l) => [{type: 'route', from: l === 'ru' ? 'Лима' : 'Lima', to: l === 'uz' ? 'Pukalpa' : l === 'ru' ? 'Пукальпа' : 'Pucallpa', at: 4}],
  12: (l) => [{type: 'flag', country: 'pe', label: l === 'uz' ? '92 kishidan 1 tirik' : l === 'ru' ? '1 выжившая из 92' : '1 survivor of 92', at: 40, pos: 'tl'}],
};

const Flash: React.FC<{fn: (f: number, d: number) => number; d: number}> = ({fn, d}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: '#fffdf6', opacity: fn(f, d)}} />;
};

const Stamp: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [4, 14, 70, 82], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 210}}>
      <div style={{opacity: o, fontFamily: '"DejaVu Serif", Georgia, serif', fontSize: 44, letterSpacing: 6, color: '#f3e6c8', textShadow: '0 4px 18px rgba(0,0,0,0.8)', borderTop: '2px solid #f3e6c855', borderBottom: '2px solid #f3e6c855', padding: '10px 26px'}}>{text}</div>
    </AbsoluteFill>
  );
};

/** Film grain + vignette on top of the 3D frame. Grain is one pre-made noise tile, shifted every frame. */
let grainUrl: string | null = null;
const grain = () => {
  if (grainUrl) return grainUrl;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const ctx = c.getContext('2d')!; const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.floor(random('gr' + i) * 255); img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  ctx.putImageData(img, 0, 0); grainUrl = c.toDataURL(); return grainUrl;
};
const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const x = Math.floor(random('gx' + f) * 256), y = Math.floor(random('gy' + f) * 256);
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35), transparent 18%, transparent 62%, rgba(0,0,0,0.6))'}} />
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay', backgroundImage: `url(${grain()})`, backgroundPosition: `${x}px ${y}px`}} />
    </>
  );
};

export const KoepckeFilm: React.FC<{lang: string}> = ({lang}) => {
  const {fps, width, height} = useVideoConfig();
  const tl = TIMELINES[lang];
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {tl.music ? <Audio src={staticFile(tl.music)} /> : null}
      {tl.shots.map((s, i) => {
        const from = Math.round(s.start * fps);
        const frames = Math.max(1, Math.round(s.duration * fps));
        const Shot = SHOTS[i];
        return (
          <Sequence key={s.index} from={from} durationInFrames={frames}>
            <Local frames={frames} render={(f) => (
              <ThreeCanvas width={width} height={height} shadows>
                <Shot f={f} d={frames} />
              </ThreeCanvas>
            )} />
            {FLASH[s.index] ? <Flash fn={FLASH[s.index]} d={frames} /> : null}
            <Finish />
            {INSERTS[s.index] ? <Inserts items={INSERTS[s.index](lang)} d={frames} /> : null}
            {STAMPS[s.index] ? <Stamp text={STAMPS[s.index][lang]} /> : null}
            {s.voice ? <Audio src={staticFile(s.voice)} /> : null}
            <Captions text={s.text} frames={frames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const Local: React.FC<{frames: number; render: (f: number) => React.ReactNode}> = ({render}) => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 3], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      {render(f)}
      <AbsoluteFill style={{backgroundColor: 'black', opacity: flash * 0.7}} />
    </AbsoluteFill>
  );
};
