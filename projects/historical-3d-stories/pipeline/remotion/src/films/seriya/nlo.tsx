// UFO series: shared toon-3D props (saucer, Tic Tac, jet, carrier, radar, alien, balloon, telescope, Earth, galaxy, cities...)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex, V3} from '../kit';
import {T} from '../Toon';
import {clamp01, smooth} from './jp';

export const UFO_GREEN = '#6dffb0', UFO_CYAN = '#7fe8ff', STEEL = '#9aa4b0';

/** Classic flying saucer: silver disc, glass dome, rotating rim lights, optional tractor beam. */
export const Saucer: React.FC<{position?: V3; s?: number; f: number; beam?: number; tilt?: number; glow?: string; dark?: boolean}> = ({position = [0, 0, 0], s = 1, f, beam = 0, tilt = 0, glow = UFO_GREEN, dark}) => (
  <group position={position} scale={s} rotation={[tilt, 0, tilt * 0.5]}>
    <mesh scale={[1, 0.22, 1]}><sphereGeometry args={[1.6, 40, 20]} /><T c={dark ? '#2a2e36' : '#b8c2cc'} e={dark ? undefined : '#304050'} ei={0.2} /></mesh>
    <mesh position={[0, -0.12, 0]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.9, 28, 14]} /><T c={dark ? '#1a1c22' : '#6a7480'} /></mesh>
    <mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.62, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#9fe8ff" emissive={glow} emissiveIntensity={0.5} transparent opacity={0.75} roughness={0.1} /></mesh>
    {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2 + f * 0.06; const on = (i + Math.floor(f / 4)) % 3 === 0;
      return <mesh key={i} position={[Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5]}><sphereGeometry args={[0.08, 10, 8]} /><meshBasicMaterial color={on ? '#ffffff' : glow} toneMapped={false} /></mesh>; })}
    {beam > 0 ? <mesh position={[0, -2.6, 0]}><coneGeometry args={[1.5, 5, 32, 1, true]} /><meshBasicMaterial color={glow} transparent opacity={0.22 * beam} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh> : null}
    {beam > 0 ? <pointLight position={[0, -1, 0]} color={glow} intensity={8 * beam} distance={8} /> : null}
  </group>
);

/** The "Tic Tac": a smooth white capsule with no wings, no exhaust. */
export const TicTac: React.FC<{position?: V3; s?: number; rot?: V3; glow?: number}> = ({position = [0, 0, 0], s = 1, rot = [0, 0, 0], glow = 0.3}) => (
  <group position={position} scale={s} rotation={rot}>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.5, 1.6, 12, 24]} /><T c="#f4f6f8" e="#c8e8ff" ei={glow} /></mesh>
  </group>
);

/** Simple navy fighter jet (F/A-18-like silhouette). */
export const Jet: React.FC<{position?: V3; s?: number; rot?: V3; f?: number}> = ({position = [0, 0, 0], s = 1, rot = [0, 0, 0], f = 0}) => (
  <group position={position} scale={s} rotation={rot}>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.28, 0.34, 4, 12]} /><T c="#8a96a2" /></mesh>
    <mesh position={[2.5, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.28, 1.1, 12]} /><T c="#7a8692" /></mesh>
    <mesh position={[1.3, 0.25, 0]} scale={[1.4, 0.5, 0.6]}><sphereGeometry args={[0.3, 14, 10]} /><meshStandardMaterial color="#203040" roughness={0.1} metalness={0.4} /></mesh>
    <mesh position={[-0.3, -0.02, 0]}><boxGeometry args={[1.6, 0.06, 4.2]} /><T c="#808c98" /></mesh>
    <mesh position={[-1.7, 0, 0]}><boxGeometry args={[0.8, 0.05, 1.8]} /><T c="#808c98" /></mesh>
    {[-0.4, 0.4].map((z) => <mesh key={z} position={[-1.5, 0.45, z]} rotation={[z > 0 ? -0.3 : 0.3, 0, 0]}><boxGeometry args={[0.8, 0.8, 0.05]} /><T c="#7a8692" /></mesh>)}
    <mesh position={[-2.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.22, 0.12, 0.4, 10]} /><meshBasicMaterial color="#ff9a40" toneMapped={false} /></mesh>
    <mesh position={[-2.6 - Math.sin(f) * 0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.16, 0.9, 10]} /><meshBasicMaterial color="#ffd080" transparent opacity={0.6} toneMapped={false} /></mesh>
  </group>
);

/** Grey aircraft carrier. */
export const Carrier: React.FC<{position?: V3; s?: number; rot?: number}> = ({position = [0, 0, 0], s = 1, rot = 0}) => (
  <group position={position} scale={s} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.6, 0]}><boxGeometry args={[16, 1.6, 3.4]} /><T c="#6a727c" /></mesh>
    <mesh position={[0, 1.45, 0]}><boxGeometry args={[17, 0.1, 4.2]} /><T c="#4a5058" /></mesh>
    <mesh position={[0, 1.51, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[16, 0.08]} /><meshBasicMaterial color="#f0f0e0" /></mesh>
    <mesh position={[2, 2.4, 1.6]}><boxGeometry args={[2.4, 1.8, 0.9]} /><T c="#7a828c" /></mesh>
    <mesh position={[2, 3.6, 1.6]}><cylinderGeometry args={[0.06, 0.06, 1.2, 6]} /><T c="#333" /></mesh>
    <mesh position={[2, 4.1, 1.6]} rotation={[0, 0, 0]}><boxGeometry args={[0.8, 0.08, 0.08]} /><T c="#333" /></mesh>
  </group>
);

/** Dark ocean plane with gentle swell. */
export const Ocean: React.FC<{f: number; c?: string}> = ({f, c = '#1f4a6a'}) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(400, 400, 90, 90), []);
  useMemo(() => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 0.35 + f * 0.06) * 0.12 + Math.sin(y * 0.5 - f * 0.05) * 0.1); }
    p.needsUpdate = true; geo.computeVertexNormals();
  }, [geo, f]);
  return <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}><T c={c} /></mesh>;
};

/** Round green radar scope with sweeping arm and blips (blips: [angle, radius, appearAt]). */
export const Radar: React.FC<{position?: V3; s?: number; f: number; blips?: [number, number][]; dive?: number}> = ({position = [0, 0, 0], s = 1, f, blips = [], dive = 0}) => {
  const a = -f * 0.09;
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0, -0.06]}><boxGeometry args={[2.6, 2.6, 0.1]} /><T c="#2a3036" /></mesh>
      <mesh><circleGeometry args={[1.1, 48]} /><meshBasicMaterial color="#03200f" /></mesh>
      {[0.37, 0.74, 1.08].map((r) => <mesh key={r} position={[0, 0, 0.005]}><ringGeometry args={[r - 0.008, r, 64]} /><meshBasicMaterial color="#1f8a4a" toneMapped={false} /></mesh>)}
      <mesh position={[0, 0, 0.01]} rotation={[0, 0, a]}><circleGeometry args={[1.08, 32, 0, 0.6]} /><meshBasicMaterial color="#2aff7a" transparent opacity={0.35} toneMapped={false} /></mesh>
      <mesh position={[0, 0, 0.012]} rotation={[0, 0, a]}><planeGeometry args={[0.012, 2.16]} /><meshBasicMaterial color="#9affc0" toneMapped={false} /></mesh>
      {blips.map(([ang, r], i) => { const rr = r * (1 - dive * 0.7); const ph = ((a - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); const o = Math.max(0.25, 1 - ph / 4);
        return <mesh key={i} position={[Math.cos(ang) * rr, Math.sin(ang) * rr, 0.015]}><circleGeometry args={[0.045, 12]} /><meshBasicMaterial color="#c8ffd8" transparent opacity={o} toneMapped={false} /></mesh>; })}
    </group>
  );
};

/** Grey alien: big head, black almond eyes, thin body. lying=true lays it on its back. */
export const Alien: React.FC<{position?: V3; rot?: number; s?: number; f?: number; lying?: boolean; wave?: number; skin?: string}> = ({position = [0, 0, 0], rot = 0, s = 1, f = 0, lying, wave = 0, skin = '#a8b4a8'}) => (
  <group position={position} rotation={lying ? [-Math.PI / 2, 0, rot] : [0, rot, 0]} scale={s}>
    <group position={[0, 0, 0]} rotation={[0, 0, 0]}>
      {[-0.09, 0.09].map((x) => <mesh key={x} position={[x, 0.32, 0]}><cylinderGeometry args={[0.035, 0.03, 0.64, 8]} /><T c={skin} /></mesh>)}
      <mesh position={[0, 0.85, 0]} scale={[1, 1.3, 0.75]}><sphereGeometry args={[0.2, 16, 12]} /><T c={skin} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.22, 0.82, 0]} rotation={[0, 0, k * (0.15 + (k > 0 ? wave * (2.4 + Math.sin(f * 0.4) * 0.4) : 0))]}><group position={[0, -0.25, 0]}><mesh><cylinderGeometry args={[0.028, 0.025, 0.55, 8]} /><T c={skin} /></mesh></group></mesh>)}
      <mesh position={[0, 1.13, 0]}><cylinderGeometry args={[0.04, 0.05, 0.12, 8]} /><T c={skin} /></mesh>
      <mesh position={[0, 1.42, 0]} scale={[1, 1.15, 0.95]}><sphereGeometry args={[0.32, 24, 18]} /><T c={skin} /></mesh>
      <mesh position={[0, 1.24, 0.12]} scale={[0.7, 0.8, 0.6]}><sphereGeometry args={[0.2, 16, 12]} /><T c={skin} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.13, 1.4, 0.24]} rotation={[0, k * 0.35, k * -0.55]} scale={[0.55, 1, 0.35]}><sphereGeometry args={[0.14, 16, 12]} /><meshStandardMaterial color="#050608" roughness={0.05} metalness={0.3} /></mesh>)}
    </group>
  </group>
);

/** Ranch debris: shiny foil sheets, balsa sticks, a torn rubber skin. */
export const Debris: React.FC<{seed?: number; spread?: number}> = ({seed = 1, spread = 3}) => (<>
  {Array.from({length: 22}, (_, i) => { const r = (k: number) => Math.abs(Math.sin(i * 12.9898 + seed * 78.233 + k) * 43758.5) % 1;
    const x = (r(1) - 0.5) * spread * 2, z = (r(2) - 0.5) * spread * 2, kind = i % 3;
    return kind === 0 ? <mesh key={i} position={[x, 0.03, z]} rotation={[-Math.PI / 2 + r(3) * 0.4, 0, r(4) * 6]}><planeGeometry args={[0.3 + r(5) * 0.4, 0.2 + r(6) * 0.3]} /><meshStandardMaterial color="#e8eef4" metalness={0.9} roughness={0.25} side={THREE.DoubleSide} /></mesh>
      : kind === 1 ? <mesh key={i} position={[x, 0.03, z]} rotation={[Math.PI / 2, 0, r(4) * 6]}><cylinderGeometry args={[0.015, 0.015, 0.5 + r(5) * 0.6, 5]} /><T c="#c8a878" /></mesh>
      : <mesh key={i} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, r(4) * 6]}><circleGeometry args={[0.15 + r(5) * 0.2, 7]} /><T c="#4a3a34" side={THREE.DoubleSide} /></mesh>;
  })}
</>);

/** High-altitude balloon train (Project Mogul): many white balloons on a long line with foil reflectors. */
export const BalloonTrain: React.FC<{position?: V3; s?: number; f?: number; n?: number}> = ({position = [0, 0, 0], s = 1, f = 0, n = 10}) => (
  <group position={position} scale={s}>
    <mesh position={[0, n * 0.55, 0]}><cylinderGeometry args={[0.01, 0.01, n * 1.1, 4]} /><meshBasicMaterial color="#ddd" /></mesh>
    {Array.from({length: n}, (_, i) => <mesh key={i} position={[Math.sin(f * 0.03 + i) * 0.15, 0.6 + i * 1.1, 0]} scale={[1, 1.15, 1]}><sphereGeometry args={[0.38, 16, 12]} /><T c="#f2f0ea" /></mesh>)}
    {[0, 1].map((k) => <mesh key={k} position={[0, -0.2 - k * 0.8, 0]} rotation={[0, f * 0.02 + k, Math.PI / 4]}><boxGeometry args={[0.6, 0.6, 0.02]} /><meshStandardMaterial color="#e8eef4" metalness={0.9} roughness={0.2} /></mesh>)}
  </group>
);

/** Radio telescope dish on a mount. */
export const Dish: React.FC<{position?: V3; s?: number; tilt?: number; rot?: number}> = ({position = [0, 0, 0], s = 1, tilt = 0.7, rot = 0}) => (
  <group position={position} scale={s} rotation={[0, rot, 0]}>
    <mesh position={[0, 1, 0]}><cylinderGeometry args={[0.35, 0.6, 2, 10]} /><T c="#c8ccd0" /></mesh>
    <group position={[0, 2.2, 0]} rotation={[tilt, 0, 0]}>
      <mesh position={[0, 3, 0]}><sphereGeometry args={[3, 40, 12, 0, Math.PI * 2, Math.PI - 0.6, 0.6]} /><T c="#f2f4f6" e="#8090a0" ei={0.25} side={THREE.DoubleSide} /></mesh>
      {[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2 + Math.PI / 2; return <mesh key={i} position={[Math.cos(a) * 0.8, 1.3, Math.sin(a) * 0.8]} rotation={[-0.78 * Math.sin(a), 0, 0.78 * Math.cos(a)]}><cylinderGeometry args={[0.03, 0.03, 2.26, 6]} /><T c="#888" /></mesh>; })}
      <mesh position={[0, 2.15, 0]}><cylinderGeometry args={[0.15, 0.15, 0.4, 10]} /><T c="#555" /></mesh>
    </group>
  </group>
);

/** Earth: blue sphere with procedural continents + cloud shell. */
const earthTex = () => canvasTex('earth', 1024, 512, (c, w, h) => {
  c.fillStyle = '#1e5aa8'; c.fillRect(0, 0, w, h);
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const blobs: [number, number, number][] = [[0.22, 0.32, 70], [0.27, 0.62, 60], [0.5, 0.3, 60], [0.53, 0.55, 75], [0.7, 0.33, 90], [0.82, 0.7, 45], [0.4, 0.1, 40]];
  for (const [bx, by, br] of blobs) for (let k = 0; k < 40; k++) { c.fillStyle = k % 5 === 0 ? '#c8b070' : '#3f8a3a'; c.beginPath(); c.arc(bx * w + (rnd() - 0.5) * br * 2, by * h + (rnd() - 0.5) * br * 1.4, br * (0.25 + rnd() * 0.4), 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#f4f8fc'; c.fillRect(0, 0, w, 22); c.fillRect(0, h - 26, w, 26);
});
export const Earth: React.FC<{position?: V3; r?: number; f?: number}> = ({position = [0, 0, 0], r = 3, f = 0}) => {
  const tex = useMemo(() => earthTex(), []);
  return (
    <group position={position} rotation={[0.3, f * 0.004, 0.2]}>
      <mesh><sphereGeometry args={[r, 64, 48]} /><meshToonMaterial map={tex} /></mesh>
      <mesh scale={1.04}><sphereGeometry args={[r, 48, 32]} /><meshBasicMaterial color="#8fd0ff" transparent opacity={0.18} side={THREE.BackSide} toneMapped={false} /></mesh>
    </group>
  );
};

/** Spiral galaxy of points. */
export const Galaxy: React.FC<{position?: V3; s?: number; f?: number; mark?: number}> = ({position = [0, 0, 0], s = 1, f = 0, mark = 0}) => {
  const geo = useMemo(() => {
    const n = 9000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let sd = 3; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const a = new THREE.Color('#ffe0b0'), b = new THREE.Color('#7fb0ff');
    for (let i = 0; i < n; i++) { const arm = i % 4, r = Math.pow(rnd(), 0.7) * 6, th = r * 0.9 + (arm / 4) * Math.PI * 2 + (rnd() - 0.5) * 0.6;
      pos[i * 3] = Math.cos(th) * r + (rnd() - 0.5) * 0.4; pos[i * 3 + 1] = (rnd() - 0.5) * 0.3 * (1 - r / 7); pos[i * 3 + 2] = Math.sin(th) * r + (rnd() - 0.5) * 0.4;
      const c = a.clone().lerp(b, r / 6); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
  }, []);
  return (
    <group position={position} scale={s} rotation={[0.5, f * 0.003, 0]}>
      <points geometry={geo}><pointsMaterial size={0.05} vertexColors transparent opacity={0.9} toneMapped={false} depthWrite={false} /></points>
      <mesh><sphereGeometry args={[0.5, 16, 12]} /><meshBasicMaterial color="#fff2d0" toneMapped={false} /></mesh>
      {mark > 0 ? <mesh position={[3.6, 0.1, 1.2]}><sphereGeometry args={[0.09 + 0.04 * Math.sin(f * 0.3), 10, 8]} /><meshBasicMaterial color="#ff4a3a" toneMapped={false} /></mesh> : null}
    </group>
  );
};

/** Night-time desert city (Phoenix): low blocks with lit windows + distant mountains. */
export const NightCity: React.FC<{lights?: number; n?: number}> = ({lights = 1, n = 60}) => (<>
  {Array.from({length: n}, (_, i) => { const x = -24 + (i % 15) * 3.4 + ((i * 7) % 3) * 0.4, z = -4 - Math.floor(i / 15) * 5, h = 1.2 + ((i * 13) % 7) * (i % 9 === 0 ? 1.6 : 0.5);
    return (<group key={i} position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]}><boxGeometry args={[2.6, h, 2.6]} /><T c="#2a2436" /></mesh>
      {Array.from({length: Math.max(1, Math.floor(h / 0.9))}, (_, k) => <mesh key={k} position={[((k * 5) % 3 - 1) * 0.6, 0.5 + k * 0.85, 1.31]}><planeGeometry args={[0.45, 0.4]} /><meshBasicMaterial color={lights > 0.5 && (i + k) % 3 ? '#ffcf6a' : '#16121e'} toneMapped={false} /></mesh>)}
    </group>); })}
  {[-30, -12, 8, 26].map((x, i) => <mesh key={x} position={[x, 0, -40]} scale={[1, 0.5 + (i % 2) * 0.3, 0.5]}><coneGeometry args={[14, 12, 5]} /><T c="#1a1626" /></mesh>)}
</>);

/** The Phoenix "V": dark triangle body with five warm lights. */
export const VShape: React.FC<{position?: V3; s?: number; f?: number; body?: number}> = ({position = [0, 0, 0], s = 1, f = 0, body = 1}) => {
  const tri = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(0, 2.2); sh.lineTo(-3, -1.2); sh.lineTo(-2.4, -1.4); sh.lineTo(0, 1.0); sh.lineTo(2.4, -1.4); sh.lineTo(3, -1.2); sh.closePath(); return new THREE.ShapeGeometry(sh); }, []);
  return (
    <group position={position} scale={s} rotation={[-Math.PI / 2 + 0.25, 0, 0]}>
      {body > 0 ? <mesh geometry={tri}><meshBasicMaterial color="#05050a" transparent opacity={0.92 * body} side={THREE.DoubleSide} /></mesh> : null}
      {[[0, 1.9], [-1.4, 0.4], [1.4, 0.4], [-2.7, -1.15], [2.7, -1.15]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.02]}><sphereGeometry args={[0.16 + 0.02 * Math.sin(f * 0.2 + i), 12, 10]} /><meshBasicMaterial color="#ffb14a" toneMapped={false} /></mesh>)}
    </group>
  );
};

/** Podium with microphones. */
export const Podium: React.FC<{position?: V3; label?: string}> = ({position = [0, 0, 0]}) => (
  <group position={position}>
    <mesh position={[0, 0.55, 0]}><boxGeometry args={[0.9, 1.1, 0.5]} /><T c="#5a3a24" /></mesh>
    <mesh position={[0, 0.7, 0.26]}><circleGeometry args={[0.2, 24]} /><T c="#e0b04a" /></mesh>
    {[-0.15, 0, 0.15].map((x) => <mesh key={x} position={[x, 1.25, 0.1]} rotation={[0.5, 0, x]}><cylinderGeometry args={[0.012, 0.012, 0.35, 5]} /><T c="#222" /></mesh>)}
    {[-0.15, 0, 0.15].map((x) => <mesh key={'h' + x} position={[x + x * 0.5, 1.42, 0.2]}><sphereGeometry args={[0.035, 8, 6]} /><T c="#111" /></mesh>)}
  </group>
);

/** Falling parachute flares: slow orange dots. */
export const Flares: React.FC<{f: number; n?: number; y0?: number}> = ({f, n = 7, y0 = 9}) => (<>
  {Array.from({length: n}, (_, i) => <mesh key={i} position={[-6 + i * 2, y0 - ((f * 0.01 + i * 0.13) % 1) * 4 - (i % 2) * 0.6, -12]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color="#ffa040" toneMapped={false} /></mesh>)}
</>);

/** Generic paper/printout/newspaper plane drawn with a canvas texture. */
export const Sheet: React.FC<{tex: THREE.Texture; position?: V3; w?: number; h?: number; rot?: V3}> = ({tex, position = [0, 0, 0], w = 1.5, h = 2, rot = [0, 0, 0]}) => (
  <mesh position={position} rotation={rot}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} side={THREE.DoubleSide} /></mesh>
);

/** Utopian city: white towers, green terraces, glowing rings. */
export const UtopiaCity: React.FC<{f: number}> = ({f}) => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#7ac07a" /></mesh>
  {Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2, r = 6 + (i % 3) * 4, h = 4 + (i % 4) * 2.5;
    return (<group key={i} position={[Math.cos(a) * r, 0, -10 + Math.sin(a) * r * 0.6]}>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.6, 1.0, h, 16]} /><T c="#f4f2ec" /></mesh>
      <mesh position={[0, h * 0.6, 0]}><torusGeometry args={[1.3, 0.08, 8, 32]} /><meshBasicMaterial color={UFO_CYAN} toneMapped={false} /></mesh>
      <mesh position={[0, h + 0.4, 0]}><sphereGeometry args={[0.7, 16, 12]} /><T c="#9ad8c0" /></mesh>
    </group>); })}
  {Array.from({length: 18}, (_, i) => <mesh key={'t' + i} position={[-14 + (i % 9) * 3.5, 0.6, 2 - Math.floor(i / 9) * 4]}><sphereGeometry args={[0.7, 10, 8]} /><T c="#3a9a4a" /></mesh>)}
  <mesh position={[0, 0.02, -10]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[2.5, 3, 48]} /><meshBasicMaterial color={UFO_CYAN} toneMapped={false} /></mesh>
  {void f}
</>);

/** Ruined dark city under red sky. */
export const RuinCity: React.FC<{f: number}> = ({f}) => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#2a1a1a" /></mesh>
  {Array.from({length: 30}, (_, i) => { const x = -20 + (i % 10) * 4.4, z = -6 - Math.floor(i / 10) * 6, h = 3 + ((i * 7) % 6) * 1.4;
    return <mesh key={i} position={[x, h / 2, z]} rotation={[0, 0, (i % 4 === 0 ? 0.12 : 0)]}><boxGeometry args={[3, h, 3]} /><T c="#2e2228" /></mesh>; })}
  {Array.from({length: 6}, (_, i) => <mesh key={'fire' + i} position={[-15 + i * 6, 0.8 + Math.sin(f * 0.3 + i) * 0.2, -8 - (i % 3) * 5]}><sphereGeometry args={[0.9, 10, 8]} /><meshBasicMaterial color="#ff5a1a" transparent opacity={0.8} toneMapped={false} /></mesh>)}
</>);

/** Dark forest: tall dark trunks and pine cones of shadow. */
export const DarkForest: React.FC<{n?: number}> = ({n = 40}) => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#0e1410" /></mesh>
  {Array.from({length: n}, (_, i) => { const x = ((i * 37) % 30) - 15, z = -2 - ((i * 53) % 26), h = 6 + (i % 5);
    return (<group key={i} position={[x + (i % 2) * 0.7, 0, z]}>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.18, 0.28, h, 7]} /><T c="#1a1612" /></mesh>
      <mesh position={[0, h * 0.75, 0]}><coneGeometry args={[1.4, h * 0.7, 8]} /><T c="#0f1c14" /></mesh>
    </group>); })}
</>);

/** Glowing eyes in the dark. */
export const Eyes: React.FC<{position: V3; o?: number; s?: number; col?: string}> = ({position, o = 1, s = 1, col = '#ff3a2a'}) => (
  <group position={position} scale={s}>{[-0.12, 0.12].map((x) => <mesh key={x} position={[x, 0, 0]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color={col} transparent opacity={o} toneMapped={false} /></mesh>)}</group>
);

/** Signal waves going out from a point (rings growing). */
export const Waves: React.FC<{position?: V3; f: number; col?: string; rot?: V3; s?: number}> = ({position = [0, 0, 0], f, col = UFO_GREEN, rot = [0, 0, 0], s = 1}) => (
  <group position={position} rotation={rot} scale={s}>
    {[0, 1, 2, 3].map((i) => { const k = ((f * 0.02 + i / 4) % 1); return <mesh key={i}><ringGeometry args={[0.2 + k * 3, 0.26 + k * 3, 48]} /><meshBasicMaterial color={col} transparent opacity={(1 - k) * 0.8} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} /></mesh>; })}
  </group>
);

export const appear = (f: number, at: number, len = 12) => smooth(clamp01((f - at) / len));
