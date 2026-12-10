import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from '../../Short';
import {SHOTS} from './shots';
import timelineUz from '../../../../../stories/01-temur-tomb/timeline_uz.json';
import timelineRu from '../../../../../stories/01-temur-tomb/timeline_ru.json';
import timelineEn from '../../../../../stories/01-temur-tomb/timeline_en.json';
import {Timeline} from '../../types';

export const TIMELINES: Record<string, Timeline> = {uz: timelineUz as Timeline, ru: timelineRu as Timeline, en: timelineEn as Timeline};

const STAMPS: Record<number, Record<string, string>> = {
  4: {uz: 'Samarqand · 1941-yil iyun', ru: 'Самарканд · июнь 1941', en: 'Samarkand · June 1941'},
  10: {uz: '22-iyun, 1941', ru: '22 июня 1941', en: 'June 22, 1941'},
  11: {uz: '1942-yil', ru: '1942 год', en: '1942'},
  12: {uz: 'Stalingrad · 1942', ru: 'Сталинград · 1942', en: 'Stalingrad · 1942'},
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

/** Film grain + vignette + warm grade on top of the 3D frame. */
const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(random('g' + f) * 1000);
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35), transparent 18%, transparent 62%, rgba(0,0,0,0.6))'}} />
      <AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay'}}>
        <svg width="100%" height="100%"><filter id={`n${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} /></filter><rect width="100%" height="100%" filter={`url(#n${seed})`} /></svg>
      </AbsoluteFill>
    </>
  );
};

export const TemurFilm: React.FC<{lang: string}> = ({lang}) => {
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
              <ThreeCanvas width={width} height={height} shadows gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance"}} style={{filter: 'saturate(1.08) contrast(1.06)'}}>
                <Shot f={f} d={frames} />
              </ThreeCanvas>
            )} />
            <Finish />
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
