import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from '../../Short';
import {Insert, Inserts} from '../Inserts';
import {SHOTS} from './shots';
import timelineUz from '../../../../../stories/02-yamaguchi/timeline_uz.json';
import timelineRu from '../../../../../stories/02-yamaguchi/timeline_ru.json';
import timelineEn from '../../../../../stories/02-yamaguchi/timeline_en.json';
import {Timeline} from '../../types';

export const TIMELINES: Record<string, Timeline> = {uz: timelineUz as Timeline, ru: timelineRu as Timeline, en: timelineEn as Timeline};

const STAMPS: Record<number, Record<string, string>> = {
  2: {uz: 'Nagasaki · 1945', ru: 'Нагасаки · 1945', en: 'Nagasaki · 1945'},
  3: {uz: 'Xirosima · 6-avgust', ru: 'Хиросима · 6 августа', en: 'Hiroshima · August 6'},
  8: {uz: 'Nagasaki · 9-avgust', ru: 'Нагасаки · 9 августа', en: 'Nagasaki · August 9'},
  12: {uz: '2009-yil', ru: '2009 год', en: '2009'},
};

/** White flashes (the two bombs), as opacity per shot over its local frame. */
const FLASH: Record<number, (f: number, d: number) => number> = {
  1: (f, d) => interpolate(f / d, [0.72, 0.97], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
  4: (f, d) => interpolate(f / d, [0.78, 0.95], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
  5: (f) => interpolate(f, [0, 14], [1, 0], {extrapolateRight: 'clamp'}),
  10: (f, d) => { const a = Math.round(d * 0.3); return f < a - 2 ? 0 : interpolate(f, [a - 2, a, a + 5, a + 22], [0, 1, 1, 0], {extrapolateRight: 'clamp'}); },
};

/** Pop-up inserts per shot (frames are local to the shot). */
const INSERTS: Record<number, (lang: string) => Insert[]> = {
  2: (l) => [{type: 'flag', country: 'jp', label: l === 'uz' ? 'Yaponiya · Mitsubishi' : l === 'ru' ? 'Япония · Mitsubishi' : 'Japan · Mitsubishi', at: 8, pos: 'tr'}],
  4: (l) => [
    {type: 'flag', country: 'us', label: l === 'uz' ? 'AQSH · B-29 «Enola Gay»' : l === 'ru' ? 'США · B-29 «Энола Гэй»' : 'USA · B-29 "Enola Gay"', at: 8, dur: 34, pos: 'tr'},
    {type: 'photo', src: 'stories/02-yamaguchi/inserts/enola_crew.jpg', label: l === 'uz' ? '«Enola Gay» ekipaji, 1945' : l === 'ru' ? 'Экипаж «Энола Гэй», 1945' : 'The Enola Gay crew, 1945', at: 40, dur: 74, pos: 'center', tilt: 3},
  ],
  7: (l) => [{type: 'route', from: l === 'uz' ? 'Xirosima' : l === 'ru' ? 'Хиросима' : 'Hiroshima', to: l === 'uz' ? 'Nagasaki' : l === 'ru' ? 'Нагасаки' : 'Nagasaki', at: 4}],
  10: (l) => [
    {type: 'flag', country: 'us', label: l === 'uz' ? 'AQSH · ikkinchi bomba' : l === 'ru' ? 'США · вторая бомба' : 'USA · second bomb', at: 46, pos: 'tl'},
    {type: 'face', src: 'stories/02-yamaguchi/inserts/truman.jpg', name: l === 'uz' ? 'Garri Trumen' : l === 'ru' ? 'Гарри Трумэн' : 'Harry S. Truman', role: l === 'uz' ? 'AQSH prezidenti' : l === 'ru' ? 'президент США' : 'US President', at: 54, pos: 'tr'},
  ],
  11: (l) => [{type: 'photo', src: 'stories/02-yamaguchi/inserts/nagasaki_cloud.jpg', label: l === 'uz' ? 'Nagasaki, 1945-yil 9-avgust' : l === 'ru' ? 'Нагасаки, 9 августа 1945' : 'Nagasaki, August 9, 1945', at: 2, dur: 78, pos: 'center', tilt: -3}],
  12: (l) => [{type: 'flag', country: 'jp', label: l === 'uz' ? 'Yaponiya · 2009' : l === 'ru' ? 'Япония · 2009' : 'Japan · 2009', at: 30, pos: 'tl'}],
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

export const YamaguchiFilm: React.FC<{lang: string}> = ({lang}) => {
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
