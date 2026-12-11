// 2D pop-up inserts layered over the 3D shots: waving flags, archival photo cards, a route card.
// Flags are drawn in code (no image files). Photos are free-licence files kept in stories/<id>/inserts/.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type Country = 'jp' | 'us' | 'ussr' | 'uz' | 'de' | 'cn' | 'gb' | 'pe';
export type Insert =
  | {type: 'flag'; country: Country; label?: string; at?: number; dur?: number; pos?: 'tl' | 'tr' | 'bl' | 'br'}
  | {type: 'photo'; src: string; label?: string; at?: number; dur?: number; pos?: 'tl' | 'tr' | 'center'; tilt?: number}
  | {type: 'route'; from: string; to: string; at?: number}
  | {type: 'face'; src: string; name: string; role?: string; at?: number; dur?: number; pos?: 'tl' | 'tr' | 'bl' | 'br'};

// ---------- flags ----------
const drawFlag = (c: CanvasRenderingContext2D, w: number, h: number, k: Country) => {
  const r = (col: string, x: number, y: number, ww: number, hh: number) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); };
  const star = (cx: number, cy: number, R: number, col: string) => {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? R * 0.4 : R; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    c.closePath(); c.fill();
  };
  if (k === 'jp') { r('#ffffff', 0, 0, w, h); c.fillStyle = '#bc002d'; c.beginPath(); c.arc(w / 2, h / 2, h * 0.3, 0, Math.PI * 2); c.fill(); }
  if (k === 'us') { // 48 stars, as in 1945
    for (let i = 0; i < 13; i++) r(i % 2 ? '#ffffff' : '#b22234', 0, (i * h) / 13, w, h / 13 + 1);
    const cw = w * 0.4, ch = (h * 7) / 13; r('#3c3b6e', 0, 0, cw, ch);
    for (let row = 0; row < 6; row++) for (let col = 0; col < 8; col++) star(cw * (col + 0.5) / 8, ch * (row + 0.5) / 6, ch * 0.055, '#ffffff');
  }
  if (k === 'ussr') { r('#cc0000', 0, 0, w, h); star(w * 0.12, h * 0.16, h * 0.06, '#ffd700'); c.strokeStyle = '#ffd700'; c.lineWidth = h * 0.04; c.beginPath(); c.arc(w * 0.12, h * 0.36, h * 0.1, Math.PI * 0.1, Math.PI * 1.1); c.stroke(); }
  if (k === 'uz') { r('#0099b5', 0, 0, w, h / 3); r('#ffffff', 0, h / 3, w, h / 3); r('#1eb53a', 0, (2 * h) / 3, w, h / 3); r('#ce1126', 0, h / 3 - h * 0.02, w, h * 0.02); r('#ce1126', 0, (2 * h) / 3, w, h * 0.02); c.fillStyle = '#fff'; c.beginPath(); c.arc(w * 0.14, h * 0.16, h * 0.11, 0, Math.PI * 2); c.fill(); c.fillStyle = '#0099b5'; c.beginPath(); c.arc(w * 0.17, h * 0.16, h * 0.1, 0, Math.PI * 2); c.fill(); }
  if (k === 'pe') { r('#d91023', 0, 0, w / 3, h); r('#ffffff', w / 3, 0, w / 3, h); r('#d91023', (2 * w) / 3, 0, w / 3 + 1, h); }
  if (k === 'de') { r('#000', 0, 0, w, h / 3); r('#dd0000', 0, h / 3, w, h / 3); r('#ffce00', 0, (2 * h) / 3, w, h / 3); }
  if (k === 'cn') { r('#de2910', 0, 0, w, h); star(w * 0.17, h * 0.25, h * 0.15, '#ffde00'); [[0.33, 0.1], [0.4, 0.2], [0.4, 0.35], [0.33, 0.45]].forEach(([x, y]) => star(w * x, h * y, h * 0.05, '#ffde00')); }
  if (k === 'gb') { r('#012169', 0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = h * 0.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke(); c.strokeStyle = '#c8102e'; c.lineWidth = h * 0.07; c.stroke(); r('#fff', w * 0.42, 0, w * 0.16, h); r('#fff', 0, h * 0.37, w, h * 0.26); r('#c8102e', w * 0.45, 0, w * 0.1, h); r('#c8102e', 0, h * 0.4, w, h * 0.2); }
};

const flagCache: Record<string, HTMLCanvasElement> = {};
const flagImage = (k: Country) => {
  if (flagCache[k]) return flagCache[k];
  const cv = document.createElement('canvas'); cv.width = 600; cv.height = 400;
  drawFlag(cv.getContext('2d')!, 600, 400, k);
  return (flagCache[k] = cv);
};

/** A flag that waves: the flat flag drawn in vertical slices, each shifted and shaded by a travelling sine. */
const WavingFlag: React.FC<{country: Country; f: number; w: number}> = ({country, f, w}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const h = Math.round(w * 0.66);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv) return;
    const c = cv.getContext('2d')!; c.clearRect(0, 0, cv.width, cv.height);
    const src = flagImage(country); const n = 60; const pad = h * 0.12;
    for (let i = 0; i < n; i++) {
      const u = i / n; const amp = u * pad * 0.8;
      const y = Math.sin(u * 7 - f * 0.25) * amp;
      c.drawImage(src, (i * 600) / n, 0, 600 / n + 1, 400, (i * w) / n, pad + y, w / n + 1, h);
      const shade = Math.cos(u * 7 - f * 0.25) * u * 0.25;
      c.fillStyle = shade > 0 ? `rgba(255,255,255,${shade})` : `rgba(0,0,0,${-shade})`;
      c.fillRect((i * w) / n, pad + y, w / n + 1, h);
    }
  });
  return <canvas ref={ref} width={w} height={h + h * 0.24} style={{display: 'block'}} />;
};

const posStyle = (pos: string): React.CSSProperties => ({
  tl: {top: 380, left: 60}, tr: {top: 380, right: 60}, bl: {top: 1050, left: 60}, br: {top: 1050, right: 60}, center: {top: 330, left: 0, right: 0, margin: '0 auto'},
}[pos] as React.CSSProperties);

const Label: React.FC<{text: string}> = ({text}) => (
  <div style={{marginTop: 12, fontFamily: '"DejaVu Sans", sans-serif', fontWeight: 700, fontSize: 34, color: '#fff', letterSpacing: 1, textShadow: '0 3px 14px rgba(0,0,0,0.9)', textAlign: 'center'}}>{text}</div>
);

const useEnter = (at: number) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const local = f - at;
  const s = spring({frame: local, fps, config: {damping: 12, stiffness: 140}});
  return {local, s};
};

const FlagInsert: React.FC<Extract<Insert, {type: 'flag'}> & {d: number}> = ({country, label, at = 6, dur, pos = 'tl', d: dShot}) => {
  const {local, s} = useEnter(at);
  const d = dur ? Math.min(dShot, at + dur) : dShot;
  if (local < 0 || local > d - at) return null;
  const out = interpolate(local, [d - at - 10, d - at], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const glow = 0.6 + Math.sin(local * 0.2) * 0.4;
  return (
    <div style={{position: 'absolute', ...posStyle(pos), opacity: s * out, transform: `scale(${0.6 + 0.4 * s}) translateY(${(1 - s) * 40}px)`, transformOrigin: 'center', filter: `drop-shadow(0 0 ${18 + glow * 22}px rgba(255,240,200,${0.45 + glow * 0.3})) drop-shadow(0 10px 20px rgba(0,0,0,0.6))`}}>
      <WavingFlag country={country} f={local} w={300} />
      {label ? <Label text={label} /> : null}
    </div>
  );
};

const PhotoInsert: React.FC<Extract<Insert, {type: 'photo'}> & {d: number}> = ({src, label, at = 6, dur, pos = 'center', tilt = -3, d: dShot}) => {
  const {local, s} = useEnter(at);
  const d = dur ? Math.min(dShot, at + dur) : dShot;
  if (local < 0 || local > d - at) return null;
  const out = interpolate(local, [d - at - 10, d - at], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoom = 1 + local * 0.0015;
  return (
    <div style={{position: 'absolute', ...posStyle(pos), width: 560, opacity: s * out, transform: `rotate(${tilt * s}deg) scale(${0.5 + 0.5 * s})`, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.7)) drop-shadow(0 0 30px rgba(255,230,180,0.35))'}}>
      <div style={{background: '#f4efe4', padding: 16, paddingBottom: 18}}>
        <div style={{overflow: 'hidden', height: 620}}>
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, filter: 'sepia(0.35) contrast(1.05)'}} />
        </div>
        {label ? <div style={{marginTop: 12, fontFamily: '"DejaVu Serif", serif', fontSize: 30, color: '#2a2420', textAlign: 'center'}}>{label}</div> : null}
      </div>
    </div>
  );
};

/** A famous face: round portrait that pops in with a glowing ring, name and role under it. */
const FaceInsert: React.FC<Extract<Insert, {type: 'face'}> & {d: number}> = ({src, name, role, at = 6, dur, pos = 'tr', d: dShot}) => {
  const {local, s} = useEnter(at);
  const d = dur ? Math.min(dShot, at + dur) : dShot;
  if (local < 0 || local > d - at) return null;
  const out = interpolate(local, [d - at - 10, d - at], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 0.6 + 0.4 * Math.sin(local * 0.18);
  const right = pos === 'tr' || pos === 'br';
  return (
    <div style={{position: 'absolute', ...posStyle(pos), width: 340, opacity: s * out, transform: `translateX(${(1 - s) * (right ? 120 : -120)}px) scale(${0.6 + 0.4 * s})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{width: 300, height: 300, borderRadius: '50%', overflow: 'hidden', border: '8px solid #f4e6c4', boxShadow: `0 0 ${30 + pulse * 40}px rgba(255,215,140,${0.5 + pulse * 0.4}), 0 20px 40px rgba(0,0,0,0.7)`}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%', transform: `scale(${1.05 + local * 0.001})`, filter: 'sepia(0.25) contrast(1.08)'}} />
      </div>
      <div style={{marginTop: 18, fontFamily: '"DejaVu Sans", sans-serif', fontWeight: 700, fontSize: 34, color: '#fff', textAlign: 'center', textShadow: '0 3px 12px rgba(0,0,0,0.9)'}}>{name}</div>
      {role ? <div style={{marginTop: 4, fontFamily: '"DejaVu Sans", sans-serif', fontSize: 26, color: '#f4e6c4', textAlign: 'center', textShadow: '0 3px 12px rgba(0,0,0,0.9)'}}>{role}</div> : null}
    </div>
  );
};

/** Two labelled dots joined by a drawing line, like a route on a map. */
const RouteInsert: React.FC<Extract<Insert, {type: 'route'}> & {d: number}> = ({from, to, at = 4, d}) => {
  const {local, s} = useEnter(at);
  if (local < 0) return null;
  const draw = interpolate(local, [6, Math.max(12, d * 0.6)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const out = interpolate(local, [d - at - 10, d - at], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const A = {x: 760, y: 120}, B = {x: 160, y: 300};
  const len = Math.hypot(B.x - A.x, B.y - A.y);
  return (
    <div style={{position: 'absolute', top: 260, left: 60, width: 960, height: 420, opacity: s * out}}>
      <svg width={960} height={420} style={{overflow: 'visible', filter: 'drop-shadow(0 0 12px rgba(255,220,160,0.7))'}}>
        <path d={`M${A.x},${A.y} Q 480,40 ${B.x},${B.y}`} stroke="#ffd27a" strokeWidth={8} fill="none" strokeDasharray={`${len * 1.2}`} strokeDashoffset={`${len * 1.2 * (1 - draw)}`} strokeLinecap="round" />
        {[A, B].map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={i === 1 ? 10 + draw * 8 : 14} fill={i === 0 ? '#ff6a4a' : '#ffd27a'} stroke="#fff" strokeWidth={4} />)}
        <text x={A.x} y={A.y - 34} textAnchor="middle" fontFamily="DejaVu Sans" fontWeight={700} fontSize={36} fill="#fff">{from}</text>
        <text x={B.x} y={B.y + 64} textAnchor="middle" fontFamily="DejaVu Sans" fontWeight={700} fontSize={36} fill="#fff" opacity={draw}>{to}</text>
      </svg>
    </div>
  );
};

export const Inserts: React.FC<{items: Insert[]; d: number}> = ({items, d}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {items.map((it, i) =>
      it.type === 'flag' ? <FlagInsert key={i} {...it} d={d} /> : it.type === 'photo' ? <PhotoInsert key={i} {...it} d={d} /> : it.type === 'face' ? <FaceInsert key={i} {...it} d={d} /> : <RouteInsert key={i} {...it} d={d} />,
    )}
  </AbsoluteFill>
);
