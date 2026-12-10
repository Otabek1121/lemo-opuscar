// The 13 shots of "Yamaguchi: ikki marta", built in three.js. Each shot gets its local frame f and length d (frames).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {Atmos, CameraRig, canvasTex, Dust, Figure, FigureLook, Ground, lerp, OilLamp, prog, Puff, speckle, Sun, V3} from '../kit';

export type ShotProps = {f: number; d: number};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ---------- cast ----------
export const YAMA: FigureLook = {shirt: '#f3f0e8', trousers: '#2f3138', glasses: true, hair: '#141210', skin: '#e2b98f', height: 1.7};
export const YAMA_HURT: FigureLook = {...YAMA, bandage: true};
export const BOSS: FigureLook = {shirt: '#6d7075', trousers: '#5d6065', hair: '#9a9894', skin: '#d8ad84', height: 1.68};
const CLERK: FigureLook = {shirt: '#e6e1d6', trousers: '#3a3a3e', hair: '#18140f', skin: '#dcb088', height: 1.66};
const CLERK2: FigureLook = {...CLERK, shirt: '#d8d2c2', trousers: '#4a4136', skin: '#d4a77e'};
const CLERK3: FigureLook = {...CLERK, shirt: '#f0ece2', glasses: true, skin: '#e0b48c', height: 1.72};

// ---------- textures ----------
const harborTex = (night = false) => canvasTex('harbor' + night, 1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h * 0.62);
  g.addColorStop(0, night ? '#2a3a55' : '#8fc3e6'); g.addColorStop(1, night ? '#c98a5a' : '#e8f1f2');
  c.fillStyle = g; c.fillRect(0, 0, w, h * 0.62);
  c.fillStyle = '#5f7f6a';
  c.beginPath(); c.moveTo(0, h * 0.5);
  for (let x = 0; x <= w; x += 32) c.lineTo(x, h * (0.42 + 0.08 * Math.sin(x * 0.011) + 0.04 * Math.sin(x * 0.037)));
  c.lineTo(w, h * 0.62); c.lineTo(0, h * 0.62); c.fill();
  const s = c.createLinearGradient(0, h * 0.62, 0, h); s.addColorStop(0, '#5f8ea6'); s.addColorStop(1, '#2f5a70');
  c.fillStyle = s; c.fillRect(0, h * 0.62, w, h);
  // ships and cranes
  c.fillStyle = '#2b2f36';
  [[0.18, 0.7, 0.22], [0.55, 0.66, 0.3], [0.82, 0.72, 0.14]].forEach(([x, y, l]) => {
    c.fillRect(w * x, h * y, w * l, h * 0.035);
    c.fillRect(w * (x + l * 0.7), h * (y - 0.05), w * l * 0.12, h * 0.05);
  });
  for (let i = 0; i < 4; i++) { const x = w * (0.1 + i * 0.25); c.fillRect(x, h * 0.45, 6, h * 0.2); c.fillRect(x - 40, h * 0.45, 90, 5); }
  c.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 300; i++) c.fillRect(random('hw' + i) * w, h * (0.64 + random('hy' + i) * 0.35), 10 + random('hl' + i) * 30, 2);
});

const blueprintTex = (k: string) => canvasTex('bp' + k, 512, 384, (c, w, h) => {
  c.fillStyle = '#e9e4d2'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(40,70,120,0.15)'; c.lineWidth = 1;
  for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.strokeStyle = '#2b4a7a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(40, h * 0.45); c.lineTo(w - 70, h * 0.45); c.quadraticCurveTo(w - 20, h * 0.47, w - 40, h * 0.62); c.lineTo(70, h * 0.62); c.quadraticCurveTo(40, h * 0.55, 40, h * 0.45); c.stroke();
  c.lineWidth = 1.5;
  for (let i = 1; i < 9; i++) { const x = 40 + i * (w - 110) / 9; c.beginPath(); c.moveTo(x, h * 0.45); c.lineTo(x, h * 0.62); c.stroke(); }
  c.strokeRect(w * 0.66, h * 0.32, w * 0.12, h * 0.13);
  c.fillStyle = '#2b4a7a'; c.font = '16px "DejaVu Sans Mono"'; c.fillText('TANKER  No. ' + k.toUpperCase(), 40, h * 0.85);
});

const woodTex = (k: string, base = '#8a6a4a') => canvasTex('wood' + k, 256, 256, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(40,25,15,${0.08 + random(k + i) * 0.12})`; c.lineWidth = 1 + random(k + 'w' + i) * 2; const y = random(k + 'y' + i) * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 6, w * 0.7, y - 6, w, y + 3); c.stroke(); }
}, [2, 2]);

// ---------- drafting office ----------
const DraftTable: React.FC<{position: V3; rotation?: number; k: string; tilt?: number; fallen?: number}> = ({position, rotation = 0, k, tilt = 0.25, fallen = 0}) => (
  <group position={position} rotation={[fallen * 0.3, rotation, fallen * 0.5]}>
    <mesh position={[0, 0.98, 0]} rotation={[-tilt, 0, 0]} castShadow receiveShadow><boxGeometry args={[1.3, 0.04, 0.9]} /><meshStandardMaterial map={woodTex('t', '#9a7a55')} roughness={0.7} /></mesh>
    <mesh position={[0, 1.005, 0]} rotation={[-tilt - Math.PI / 2, 0, 0]}><planeGeometry args={[1.1, 0.75]} /><meshStandardMaterial map={blueprintTex(k)} roughness={0.9} /></mesh>
    {[[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.48, z]} castShadow><boxGeometry args={[0.05, 0.96, 0.05]} /><meshStandardMaterial color="#5a4330" roughness={0.8} /></mesh>
    ))}
  </group>
);

// ---------- set dressing shared by several shots ----------
const Tree: React.FC<{position: V3; s?: number; k: string; sway?: number}> = ({position, s = 1, k, sway = 0}) => (
  <group position={position} scale={s} rotation={[0, random(k) * 6, sway * 0.03]}>
    <mesh position={[0, 1.1, 0]} castShadow><cylinderGeometry args={[0.1, 0.16, 2.2, 8]} /><meshStandardMaterial color="#4a3626" roughness={0.9} /></mesh>
    {[[0, 2.6, 0, 1.1], [0.55, 2.2, 0.2, 0.75], [-0.5, 2.3, -0.15, 0.8], [0.1, 3.2, 0.1, 0.7]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow><icosahedronGeometry args={[r, 1]} /><meshStandardMaterial color={['#4f7a3a', '#5e8a42', '#456e34', '#6a9648'][i]} roughness={0.85} flatShading /></mesh>
    ))}
  </group>
);

const NOREN = ['#2e4a7a', '#7a2e2a', '#e8e0c8', '#3a5a3a', '#6a4a2a'];
const shopTex = (i: number) => canvasTex('noren' + i, 128, 128, (c, w, h) => {
  c.fillStyle = NOREN[i % NOREN.length]; c.fillRect(0, 0, w, h);
  c.fillStyle = i % NOREN.length === 2 ? '#2a2420' : '#f2ecdc';
  c.beginPath(); c.arc(w / 2, h * 0.42, w * 0.22, 0, Math.PI * 2); c.lineWidth = 8; c.strokeStyle = c.fillStyle; c.stroke();
  c.fillRect(w * 0.47, h * 0.3, w * 0.06, h * 0.25); c.fillRect(w * 0.36, h * 0.4, w * 0.28, h * 0.05);
  c.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = w / 3; x < w; x += w / 3) c.fillRect(x - 1, h * 0.15, 3, h);
});

const Office: React.FC<{f: number; glow?: number; ruin?: number; tables?: boolean; dust?: number; staff?: boolean; recoil?: number}> = ({f, glow = 0, ruin = 0, tables = true, dust = 0, staff = true, recoil = 0}) => {
  const floor = woodTex('floor', '#7a5a3e');
  const wall = canvasTex('owall', 256, 256, (c, w, h) => speckle(c, w, h, '#d8cdb6', ['#bfb39a', '#e8dfcc'], 4000, 'ow'), [3, 2]);
  const win = harborTex();
  return (
    <group>
      <Atmos bg={ruin ? '#3a3228' : '#d9cdb5'} fog={ruin ? 0.12 : 0.025} />
      <hemisphereLight args={['#fff4e0', '#5a4632', ruin ? 0.5 : 1.1]} />
      <Sun pos={[2, 6, -9]} intensity={ruin ? 1.2 : 2.6} color="#ffe8c4" size={10} target={[0, 0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[18, 18]} /><meshStandardMaterial map={floor} roughness={0.8} /></mesh>
      {/* back wall with a band of windows looking onto the harbour */}
      <group position={[0, 0, -4]}>
        <mesh position={[0, 0.6, 0]} receiveShadow><boxGeometry args={[16, 1.2, 0.2]} /><meshStandardMaterial map={wall} roughness={0.9} /></mesh>
        <mesh position={[0, 3.6, 0]} receiveShadow><boxGeometry args={[16, 1.2, 0.2]} /><meshStandardMaterial map={wall} roughness={0.9} /></mesh>
        <mesh position={[0, 2.1, -0.3]}><planeGeometry args={[16, 1.9]} /><meshBasicMaterial map={win} color={new THREE.Color(1, 1, 1).multiplyScalar(1 + glow * 6)} toneMapped={!glow} fog={false} /></mesh>
        {Array.from({length: 11}, (_, i) => (
          <mesh key={i} position={[-7.5 + i * 1.5, 2.1, 0]} castShadow><boxGeometry args={[0.1, 1.9, 0.14]} /><meshStandardMaterial color="#3d3024" /></mesh>
        ))}
        <mesh position={[0, 2.1, 0]}><boxGeometry args={[16, 0.06, 0.12]} /><meshStandardMaterial color="#3d3024" /></mesh>
      </group>
      {[-6, 6].map((x) => <mesh key={x} position={[x, 2.1, 0]} rotation={[0, -Math.sign(x) * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[10, 4.2]} /><meshStandardMaterial map={wall} roughness={0.9} /></mesh>)}
      <mesh position={[0, 4.2, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[14, 10]} /><meshStandardMaterial color="#cfc3aa" roughness={0.95} /></mesh>
      {/* ceiling fan */}
      <group position={[0, 3.9, -0.5]} rotation={[0, f * 0.12, 0]}>
        <mesh><cylinderGeometry args={[0.08, 0.08, 0.15, 12]} /><meshStandardMaterial color="#2a2a2a" metalness={0.6} /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[0, i * Math.PI / 2, 0]} position={[0, -0.05, 0]}><boxGeometry args={[1.2, 0.01, 0.14]} /><meshStandardMaterial color="#5a4330" /></mesh>)}
      </group>
      {tables && [[-2.6, -2.2], [0, -2.2], [2.6, -2.2], [-2.6, 0.2], [2.6, 0.2], [-2.6, 2.6], [2.6, 2.6]].map(([x, z], i) => (
        <DraftTable key={i} position={[x, 0, z]} k={'t' + i} fallen={ruin * (random('fall' + i) > 0.4 ? 1 : 0.2) * (random('fs' + i) - 0.3)} />
      ))}
      {/* draughtsmen at the far tables */}
      {tables && staff && !ruin && [[-2.6, -2.2, CLERK], [2.6, -2.2, CLERK2], [0, -2.2, CLERK3], [-2.6, 2.6, CLERK2], [2.6, 2.6, CLERK]].map(([x, z, look], i) => (
        <Figure key={'st' + i} look={glow > 0.3 ? {...(look as FigureLook), shirt: '#111'} : (look as FigureLook)} position={[x as number, 0, (z as number) - 0.62]} rotation={0}
          pose={{headPitch: 0.45 + Math.sin(f * 0.05 + i) * 0.05, armR: 0.9 + Math.sin(f * 0.17 + i * 2) * 0.1, elbowR: 0.6, armL: 0.7, elbowL: 0.8, lean: 0.25 - recoil * (1.1 + i * 0.1), breathe: Math.sin(f * 0.1 + i)}} />
      ))}
      {/* wall clock, filing cabinets and rolled drawings */}
      <group position={[-5.9, 3.3, -1.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh><cylinderGeometry args={[0.32, 0.32, 0.06, 32]} /><meshStandardMaterial color="#3d3024" /></mesh>
        <mesh position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.27, 32]} /><meshStandardMaterial color="#f2ecdc" /></mesh>
        <mesh position={[0.06, 0.04, 0.04]} rotation={[0, 0, -1.1]}><boxGeometry args={[0.02, 0.15, 0.01]} /><meshStandardMaterial color="#111" /></mesh>
        <mesh position={[-0.05, 0.08, 0.045]} rotation={[0, 0, 0.6]}><boxGeometry args={[0.012, 0.2, 0.01]} /><meshStandardMaterial color="#111" /></mesh>
      </group>
      {[-1, 1].flatMap((sd) => [-3, -1.6, 1.6].map((z, i) => (
        <group key={sd + ':' + i} position={[sd * 5.6, 0, z]} rotation={[ruin * 0.2 * sd, 0, ruin * random('cab' + sd + i) * 0.3]}>
          <mesh position={[0, 0.7, 0]} castShadow receiveShadow><boxGeometry args={[0.6, 1.4, 0.9]} /><meshStandardMaterial color="#5c6a5a" metalness={0.3} roughness={0.6} /></mesh>
          {[0.35, 0.75, 1.15].map((y) => <mesh key={y} position={[-sd * 0.305, y, 0]}><boxGeometry args={[0.01, 0.05, 0.25]} /><meshStandardMaterial color="#c8c0a8" metalness={0.8} /></mesh>)}
          {Array.from({length: 4}, (_, r) => <mesh key={'r' + r} position={[0, 1.47, -0.3 + r * 0.2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 0.55, 10]} /><meshStandardMaterial color={r % 2 ? '#e9e4d2' : '#c9d6e6'} /></mesh>)}
        </group>
      )))}
      {glow > 0 && <pointLight position={[0, 2.1, -3.5]} color="#ffffff" intensity={glow * 400} distance={30} decay={1.2} />}
      <Dust f={f} count={dust ? 1600 : 300} box={[10, 4, 8]} center={[0, 2, 0]} color={dust ? '#cbb89a' : '#fff1d0'} size={dust ? 0.03 : 0.015} fall={0.0008} seed="od" opacity={dust ? 0.75 : 0.4} />
    </group>
  );
};

// ---------- shot 1: bandaged face, the white light floods in ----------
export const S1: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const glow = clamp01((f / d - 0.45) / 0.5);
  return (
    <>
      <CameraRig t={t} from={[0.25, 1.6, 2.4]} to={[0.1, 1.58, 1.6]} look={[0, 1.5, 0]} fov={30} f={f} shake={0.002} />
      <Office f={f} tables={false} />
      <Figure look={YAMA_HURT} position={[0, 0, 0]} rotation={0} pose={{headPitch: 0.05, breathe: Math.sin(f * 0.1), blink: f % 90 > 86}} />
      {/* the window light is behind the camera: a growing white key */}
      <pointLight position={[0, 1.7, 2.5]} color="#ffffff" intensity={2 + glow * glow * 300} distance={10} />
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 0.042, 1.635, 0.125]}>
          <circleGeometry args={[0.024, 20]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={glow * 0.9} />
        </mesh>
      ))}
    </>
  );
};

// ---------- shot 2: drawing a tanker hull ----------
export const S2: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const hand = Math.sin(f * 0.18) * 0.12;
  return (
    <>
      <CameraRig t={t} from={[-0.9, 1.55, 2.3]} to={[0.5, 1.55, 2.2]} look={[-0.1, 1.15, -0.4]} lookTo={[0.1, 1.15, -0.4]} fov={38} f={f} />
      <Office f={f} />
      <DraftTable position={[0.35, 0, -0.4]} rotation={-Math.PI / 2} k="main" />
      <Figure look={YAMA} position={[-0.45, 0, -0.4]} rotation={Math.PI / 2} pose={{headPitch: 0.45, armR: 1.0 + hand, elbowR: 0.6, armL: 0.8, elbowL: 0.7, lean: 0.25, breathe: Math.sin(f * 0.1)}} />
      {/* pencil */}
      <mesh position={[0.1, 1.07, -0.35 + hand * 0.4]} rotation={[0.3, 0, 0.6]}><cylinderGeometry args={[0.006, 0.006, 0.17, 8]} /><meshStandardMaterial color="#d9a83a" /></mesh>
    </>
  );
};

// ---------- Hiroshima street ----------
const House: React.FC<{position: V3; w?: number; h?: number; dpt?: number; k: string; rot?: number; lift?: number}> = ({position, w = 3, h = 2.6, dpt = 3, k, rot = 0, lift = 0}) => {
  const wall = canvasTex('hwall' + (k.length % 3), 256, 256, (c, ww, hh) => {
    c.fillStyle = ['#d8c8a8', '#cdbd9c', '#e0d2b4'][k.length % 3]; c.fillRect(0, 0, ww, hh);
    c.fillStyle = '#4a3828'; for (let x = 0; x < ww; x += 64) c.fillRect(x, 0, 8, hh); c.fillRect(0, hh * 0.45, ww, 8);
    c.fillStyle = '#efe6d0'; c.fillRect(20, hh * 0.55, 30, 40);
  }, [w / 2, 1]);
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, dpt]} /><meshStandardMaterial map={wall} roughness={0.9} /></mesh>
      <group position={[0, h + 0.55 + lift, 0]} rotation={[lift * 0.3, 0, lift * 0.2]}>
        <mesh castShadow rotation={[0, Math.PI / 4, 0]} scale={[w * 0.8, 1, dpt * 0.8]}><coneGeometry args={[1, 1.1, 4]} /><meshStandardMaterial color="#3a3f48" roughness={0.6} /></mesh>
      </group>
    </group>
  );
};

const Street: React.FC<{f: number; blast?: number; sky?: string; people?: boolean}> = ({f, blast = 0, sky = '#9fcaea', people = true}) => {
  const road = canvasTex('road', 256, 256, (c, w, h) => speckle(c, w, h, '#b9a888', ['#8a7a62', '#d4c6a8'], 6000, 'rd'), [6, 30]);
  const houses = useMemo(() => Array.from({length: 18}, (_, i) => ({x: (i % 2 ? 1 : -1) * (4.6 + random('hx' + i) * 0.6), z: 6 - Math.floor(i / 2) * 4.2, w: 2.8 + random('hw' + i), h: 2.3 + random('hh' + i) * 1.4, k: 'h'.repeat(1 + (i % 3)) + i})), []);
  return (
    <group>
      <Atmos bg={sky} fog={0.018 + blast * 0.05} />
      <hemisphereLight args={['#cfe6ff', '#8a7a5a', 0.9]} />
      <Sun pos={[-8, 14, 6]} intensity={3} color="#fff2d8" size={16} target={[0, 0, -6]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} receiveShadow><planeGeometry args={[9, 70]} /><meshStandardMaterial map={road} roughness={0.95} /></mesh>
      <Ground color="#8f8a6a" dots={['#6a6648', '#a8a280']} size={160} rep={40} seed="hs" y={-0.01} />
      {/* tram rails */}
      {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.02, -20]}><boxGeometry args={[0.08, 0.04, 70]} /><meshStandardMaterial color="#5a5a5e" metalness={0.8} roughness={0.3} /></mesh>)}
      {houses.map((h, i) => {
        const shake = blast * (Math.sin(f * 2.1 + i) * 0.06);
        return <House key={i} position={[h.x + shake, 0, h.z]} w={h.w} h={h.h} k={h.k} lift={blast * random('lf' + i) * 0.6} />;
      })}
      {/* shop curtains, lanterns and street trees */}
      {houses.map((h, i) => i % 3 === 2 ? null : (
        <group key={'shop' + i} position={[h.x - Math.sign(h.x) * 1.52, 0, h.z]} rotation={[0, Math.sign(h.x) * Math.PI / 2, blast * Math.sin(f + i) * 0.3]}>
          <mesh position={[0, 1.75 + Math.sin(f * 0.07 + i) * 0.01, 0]} rotation={[Math.sin(f * 0.06 + i) * 0.05 + blast * 0.8, 0, 0]}><planeGeometry args={[1.5, 0.8]} /><meshStandardMaterial map={shopTex(i)} side={THREE.DoubleSide} roughness={0.9} /></mesh>
          {i % 2 === 0 && <mesh position={[0.95, 2.25, 0.2]}><capsuleGeometry args={[0.13, 0.22, 6, 12]} /><meshStandardMaterial color="#d84a2a" emissive="#ff7a3a" emissiveIntensity={0.25} roughness={0.6} /></mesh>}
        </group>
      ))}
      {[-3.1, 3.1].flatMap((x) => (x < 0 ? [-10, -18] : [6, -2, -10, -18]).map((z, i) => <Tree key={'tr' + x + z} position={[x, 0, z + (x > 0 ? 2 : 0)]} s={0.9 + random('ts' + x + i) * 0.3} k={'tr' + x + i} sway={Math.sin(f * 0.05 + i) + blast * 20} />))}
      {/* wires between the poles */}
      {[-3.6, 3.6].map((x) => <mesh key={'w' + x} position={[x, 5.6, -10]}><boxGeometry args={[0.015, 0.015, 24]} /><meshStandardMaterial color="#222" /></mesh>)}
      {[2, -6, -14, -22].map((z) => <mesh key={'wx' + z} position={[0, 5.7, z]}><boxGeometry args={[7.2, 0.015, 0.015]} /><meshStandardMaterial color="#222" /></mesh>)}
      {/* passers-by */}
      {people && !blast && Array.from({length: 8}, (_, i) => {
        const dir = i % 2 ? 1 : -1;
        const z = ((random('pz' + i) * 30 + f * 0.035 * dir) % 30 + 30) % 30 - 22;
        const look: FigureLook = {shirt: ['#f2f0ea', '#4a5a7a', '#c9b48a', '#7a3a2a', '#e8e4d8'][i % 5], trousers: ['#2a2a34', '#5a4a3a', '#3a3a3e'][i % 3], hair: '#141210', skin: ['#e0b48c', '#d4a77e', '#c99a72'][i % 3], height: 1.55 + random('ph' + i) * 0.2};
        return <Figure key={'p' + i} look={look} position={[(i % 4 < 2 ? -1 : 1) * (2.3 + random('px' + i) * 0.9), 0, z]} rotation={dir > 0 ? 0 : Math.PI} pose={{walk: f * 0.3 + i * 1.7, headYaw: Math.sin(f * 0.02 + i) * 0.2}} />;
      })}
      {/* power poles */}
      {[-3.6, 3.6].flatMap((x) => [2, -6, -14, -22].map((z) => (
        <mesh key={x + ':' + z} position={[x, 3, z]} castShadow><cylinderGeometry args={[0.07, 0.09, 6, 8]} /><meshStandardMaterial color="#3a2e24" /></mesh>
      )))}
    </group>
  );
};

const Tram: React.FC<{z: number}> = ({z}) => (
  <group position={[0.0, 0, z]}>
    <mesh position={[0, 1.55, 0]} castShadow><boxGeometry args={[2.3, 2.5, 7]} /><meshStandardMaterial color="#3e6b52" roughness={0.6} /></mesh>
    <mesh position={[0, 1.95, 0]}><boxGeometry args={[2.34, 0.7, 6.4]} /><meshStandardMaterial color="#e8e2c8" roughness={0.3} /></mesh>
    <mesh position={[0, 2.9, 0]}><boxGeometry args={[2.4, 0.15, 7.2]} /><meshStandardMaterial color="#2a2a2a" /></mesh>
    <mesh position={[0, 3.6, 0]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.05, 1.4, 0.05]} /><meshStandardMaterial color="#222" /></mesh>
  </group>
);

const Kid: React.FC<{x: number; z: number; f: number; k: string}> = ({x, z, f, k}) => (
  <Figure look={{shirt: random(k) > 0.5 ? '#f2f0ea' : '#c94a3a', trousers: '#2a2a34', hair: '#141210', skin: '#e0b48c', height: 1.15}} position={[x, 0, z]} rotation={Math.PI} pose={{walk: f * 0.45 + random(k) * 6, armL: 0.2, armR: 0.2}} />
);

// ---------- shot 3: walking along a sunny street ----------
export const S3: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const z = lerp(4, -2, t);
  return (
    <>
      <CameraRig t={t} from={[-1.9, 1.6, 0.6]} to={[-1.9, 1.6, -5.4]} look={[-2.5, 1.3, 4]} lookTo={[-2.5, 1.3, -2]} fov={38} f={f} shake={0.004} />
      <Street f={f} />
      <Figure look={YAMA} position={[-2.5, 0, z]} rotation={Math.PI} pose={{walk: f * 0.32, armR: 0.25, elbowR: 0.6, headYaw: Math.sin(f * 0.03) * 0.2}} />
      {/* work bag */}
      <mesh position={[-2.72, 0.72, z + 0.05]} castShadow><boxGeometry args={[0.08, 0.28, 0.36]} /><meshStandardMaterial color="#8a7650" roughness={0.9} /></mesh>
      <Tram z={lerp(-30, 8, t)} />
      <Kid x={1.8} z={lerp(-6, 4, t) } f={f} k="k1" />
      <Kid x={2.4} z={lerp(-7, 3, t)} f={f} k="k2" />
    </>
  );
};

// ---------- shot 4: the plane, then the sky turns white ----------
const Plane: React.FC<{position: V3; scale?: number}> = ({position, scale = 1}) => (
  <group position={position} scale={scale} rotation={[0, Math.PI / 2, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.22, 4, 12]} /><meshStandardMaterial color="#d8dce0" metalness={0.9} roughness={0.25} /></mesh>
    <mesh><boxGeometry args={[0.9, 0.06, 6]} /><meshStandardMaterial color="#cfd4d8" metalness={0.9} roughness={0.25} /></mesh>
    <mesh position={[-1.8, 0.3, 0]}><boxGeometry args={[0.5, 0.6, 0.06]} /><meshStandardMaterial color="#cfd4d8" metalness={0.9} roughness={0.25} /></mesh>
  </group>
);

export const S4: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const white = clamp01((f / d - 0.72) / 0.2);
  return (
    <>
      <CameraRig t={t} from={[-1.2, 0.9, 1.4]} to={[-1.0, 0.7, 0.9]} look={[-1.6, 1.62, 0]} lookTo={[0.5, 30, -60]} fov={34} fovTo={44} f={f} shake={0.003} />
      <Street f={f} sky={new THREE.Color('#9fcaea').lerp(new THREE.Color('#ffffff'), white).getStyle()} />
      <Figure look={YAMA} position={[-1.6, 0, 0]} rotation={0.2} pose={{headPitch: -0.5 - t * 0.2, armR: 2.5, elbowR: 1.9, armRSide: 0.3}} />
      <Plane position={[lerp(-14, 10, t), 34, -62]} scale={1.2} />
      {white > 0 && <pointLight position={[0, 40, -60]} color="#ffffff" intensity={white * 2000} distance={0} decay={0} />}
    </>
  );
};

// ---------- shot 5: the shockwave ----------
export const S5: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const wave = clamp01((f - 6) / (d * 0.55));
  const hit = clamp01((f - d * 0.42) / 8);
  const waveZ = lerp(-40, 2.5, wave);
  const shake = 0.02 + hit * 0.08 * (1 - clamp01((f - d * 0.6) / (d * 0.4)));
  const cloud = clamp01(f / d);
  return (
    <>
      <CameraRig t={t} from={[0.8, 1.3, 7.5]} to={[0.8, 1.2, 7.8]} look={[-0.4, 3, -14]} fov={46} f={f} shake={shake} seed="blast" />
      <Street f={f} blast={hit} sky="#d8b48a" />
      {/* mushroom cloud far down the street */}
      <group position={[0, 0, -90]}>
        <mesh position={[0, 18 * cloud, 0]}><cylinderGeometry args={[3, 6, 36 * cloud, 16]} /><meshStandardMaterial color="#a89480" roughness={1} transparent opacity={0.9} /></mesh>
        {Array.from({length: 9}, (_, i) => (
          <Puff key={i} position={[Math.cos(i * 0.7) * 10 * cloud, 36 * cloud + Math.sin(i * 1.3) * 3, Math.sin(i * 0.7) * 6]} r={(9 + random('mc' + i) * 5) * (0.3 + cloud * 0.7)} opacity={0.95} color={i % 2 ? '#c8a07a' : '#e0c4a0'} />
        ))}
      </group>
      {/* the dust wall rolling toward the camera */}
      {Array.from({length: 26}, (_, i) => (
        <Puff key={i} position={[(random('dw' + i) - 0.5) * 12, 1 + random('dy' + i) * 5, waveZ - random('dz' + i) * 6]} r={2 + random('dr' + i) * 2.5} opacity={0.5 * wave * (1 - clamp01((f - d * 0.75) / (d * 0.25)) * 0.5)} color={i % 3 ? '#b8a284' : '#d8c4a4'} />
      ))}
      {/* roof tiles flying */}
      {hit > 0 && Array.from({length: 30}, (_, i) => {
        const tt = (f - d * 0.42) / 30;
        return <mesh key={i} position={[(random('tx' + i) - 0.5) * 10, 2.5 + tt * random('ty' + i) * 5, 2 - i * 0.6 + tt * 6]} rotation={[tt * 9 * random('r' + i), tt * 7, 0]}><boxGeometry args={[0.35, 0.03, 0.25]} /><meshStandardMaterial color="#3a3f48" /></mesh>;
      })}
      <Figure look={YAMA} position={[-1.4, 0, 3]} rotation={-0.3 + hit * 0.2} pose={{lean: hit * -1.4, armL: hit * 2.6, armR: hit * 2.4, headPitch: hit * 0.4}} />
    </>
  );
};

// ---------- shot 6: the shelter ----------
export const S6: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const earth = canvasTex('earth', 512, 512, (c, w, h) => speckle(c, w, h, '#4a3a2a', ['#2a2018', '#6a5640'], 14000, 'ea'), [3, 2]);
  return (
    <>
      <CameraRig t={t} from={[1.0, 1.1, 2.8]} to={[0.6, 1.0, 2.0]} look={[0, 0.75, 0]} fov={34} f={f} shake={0.002} />
      <Atmos bg="#0d0906" fog={0.12} />
      <hemisphereLight args={['#6a4a2a', '#100a06', 0.25]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 10]} /><meshStandardMaterial map={earth} roughness={1} /></mesh>
      <mesh position={[0, 1.5, -0.45]} receiveShadow><planeGeometry args={[10, 3]} /><meshStandardMaterial map={earth} roughness={1} /></mesh>
      {[-1.5, 1.5].map((x) => <mesh key={x} position={[x, 1.2, -0.3]} castShadow><boxGeometry args={[0.18, 2.4, 0.18]} /><meshStandardMaterial map={woodTex('beam', '#5a4028')} /></mesh>)}
      <mesh position={[0, 2.3, -0.2]}><boxGeometry args={[4, 0.2, 0.3]} /><meshStandardMaterial map={woodTex('beam', '#5a4028')} /></mesh>
      <Figure look={YAMA_HURT} position={[0, 0, -0.15]} pose={{crouch: 0.95, armL: 0.7, armR: 0.7, elbowL: 1.2, elbowR: 1.2, headPitch: 0.15, headYaw: -0.15, breathe: Math.sin(f * 0.08)}} />
      {/* injured silhouettes */}
      {[[-1.8, -0.1, 0.4], [2.0, -0.05, -0.3]].map(([x, z, r], i) => (
        <Figure key={i} look={{shirt: '#3a322a', trousers: '#2a241e', hair: '#141210', skin: '#5a4232'}} position={[x, 0, z]} rotation={r} pose={{crouch: 1, armL: 0.9, armR: 0.9, elbowL: 1.4, elbowR: 1.4, headPitch: 0.5}} />
      ))}
      <OilLamp position={[0.7, 0.03, 0.5]} f={f} intensity={5} seed="sh" />
      <Dust f={f} count={250} box={[3, 2, 2]} center={[0, 1, 0.3]} color="#ffb070" size={0.012} fall={0.001} seed="shd" opacity={0.4} />
    </>
  );
};

// ---------- shot 7: the steam train across rice fields ----------
const Train: React.FC<{z: number; f: number}> = ({z, f}) => (
  <group position={[0, 0, z]}>
    <group>
      <mesh position={[0, 1.6, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.85, 0.85, 5, 20]} /><meshStandardMaterial color="#1a1a1c" metalness={0.5} roughness={0.45} /></mesh>
      <mesh position={[0, 2.0, 3.3]} castShadow><boxGeometry args={[2.2, 2.6, 1.8]} /><meshStandardMaterial color="#1e1e20" roughness={0.5} /></mesh>
      <mesh position={[0, 2.8, -1.8]}><cylinderGeometry args={[0.3, 0.25, 1.0, 12]} /><meshStandardMaterial color="#111" /></mesh>
      {[-1.5, 0, 1.5].map((zz) => [-0.95, 0.95].map((x) => <mesh key={x + ':' + zz} position={[x, 0.6, zz]} rotation={[f * 0.4, 0, Math.PI / 2]}><cylinderGeometry args={[0.6, 0.6, 0.15, 16]} /><meshStandardMaterial color="#6a1e1a" /></mesh>))}
    </group>
    {[1, 2, 3].map((i) => (
      <mesh key={i} position={[0, 1.7, 3.6 + i * 6.2]} castShadow><boxGeometry args={[2.4, 2.6, 5.8]} /><meshStandardMaterial color={i % 2 ? '#3b2a22' : '#433026'} roughness={0.7} /></mesh>
    ))}
    {Array.from({length: 10}, (_, i) => {
      const age = (f * 0.06 + i * 0.1) % 1;
      return <Puff key={i} position={[Math.sin(i) * 0.4, 3.3 + age * 6, -1.8 + age * 14]} r={0.5 + age * 2.4} opacity={0.75 * (1 - age)} color="#e8e6e2" />;
    })}
  </group>
);

export const S7: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const trainZ = lerp(18, -14, t);
  const rice = canvasTex('rice', 512, 512, (c, w, h) => {
    speckle(c, w, h, '#5f9a3a', ['#4a8030', '#7ab84a', '#3a6a28'], 14000, 'ri');
    c.strokeStyle = 'rgba(90,70,40,0.6)'; c.lineWidth = 6;
    for (let x = 0; x < w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, [20, 20]);
  return (
    <>
      <CameraRig t={t} from={[24, 15, trainZ + 10]} to={[20, 12, trainZ - 2]} look={[0, 1.5, trainZ]} lookTo={[0, 1.5, trainZ - 2]} fov={40} f={f} />
      <Atmos bg="#b8d8ea" fog={0.012} />
      <hemisphereLight args={['#e6f2ff', '#4a6a2a', 1]} />
      <Sun pos={[-20, 30, 10]} intensity={3} size={30} target={[0, 0, trainZ]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial map={rice} roughness={0.9} /></mesh>
      <mesh position={[0, 0.15, 0]} receiveShadow><boxGeometry args={[3, 0.3, 300]} /><meshStandardMaterial color="#7a6a58" /></mesh>
      {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.33, 0]}><boxGeometry args={[0.08, 0.06, 300]} /><meshStandardMaterial color="#6a6a6e" metalness={0.8} /></mesh>)}
      {/* distant hills */}
      {Array.from({length: 7}, (_, i) => <mesh key={i} position={[-60 + i * 22, 0, -120 - random('hl' + i) * 30]}><sphereGeometry args={[30 + random('hr' + i) * 15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#5a7a5a" roughness={1} /></mesh>)}
      {Array.from({length: 10}, (_, i) => {
        const side = i % 2 ? 1 : -1; const z = 30 - i * 9;
        return <group key={'farm' + i}>
          <Tree position={[side * (9 + random('ft' + i) * 8), 0, z]} s={1.4} k={'ft' + i} sway={Math.sin(f * 0.04 + i)} />
          {i % 3 === 0 && <House position={[side * (16 + random('fh' + i) * 6), 0, z - 3]} w={4} h={2.2} dpt={3} k={'f'.repeat(1 + (i % 3)) + i} rot={random('fr' + i)} />}
        </group>;
      })}
      <Train z={trainZ} f={f} />
    </>
  );
};

// ---------- shot 8: back at work, bandaged ----------
export const S8: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const z = lerp(3.4, 1.0, t);
  return (
    <>
      <CameraRig t={t} from={[0.2, 1.6, 0.6]} to={[0.2, 1.6, -1.6]} look={[0, 1.4, 4]} lookTo={[0, 1.4, 2]} fov={40} f={f} shake={0.003} />
      <Office f={f} />
      <Figure look={YAMA_HURT} position={[0, 0, z]} rotation={Math.PI} pose={{walk: f * 0.22, headPitch: 0.1}} />
      <Figure look={CLERK} position={[-1.7, 0, 1.0]} rotation={Math.PI / 2 + 0.3} pose={{headYaw: 0.3, armL: 0.3, elbowL: 1.2}} />
      <Figure look={CLERK2} position={[1.8, 0, 2.2]} rotation={-Math.PI / 2 - 0.2} pose={{headYaw: -0.4}} />
      <Figure look={CLERK3} position={[1.7, 0, -0.4]} rotation={-Math.PI / 2 - 0.5} pose={{headYaw: -0.2, armR: 0.6, elbowR: 1.4}} />
    </>
  );
};

// ---------- shot 9: telling the boss ----------
export const S9: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const a = lerp(-0.5, 0.5, t);
  const r = 2.2;
  const gest = Math.sin(f * 0.12);
  return (
    <>
      <CameraRig t={t} from={[Math.sin(a) * r, 1.55, Math.cos(a) * r]} to={[Math.sin(a + 0.6) * r, 1.55, Math.cos(a + 0.6) * r]} look={[0, 1.5, 0]} fov={36} f={f} />
      <Office f={f} />
      <Figure look={YAMA_HURT} position={[-0.45, 0, 0]} rotation={Math.PI / 2 - 0.3} pose={{armR: 1.1 + gest * 0.3, elbowR: 0.8, armRSide: 0.2, headYaw: 0.1, mouth: Math.max(0, Math.sin(f * 0.6)) * 0.5}} />
      <Figure look={BOSS} position={[0.5, 0, 0.1]} rotation={-Math.PI / 2 - 0.3} pose={{armL: 0.9, elbowL: 1.6, headYaw: Math.sin(f * 0.15) * 0.25 * clamp01((f - d * 0.5) / 10), mouth: 0.2}} />
      {/* cigarette and smoke */}
      <mesh position={[0.36, 1.25, 0.32]} rotation={[0, 0, 1.2]}><cylinderGeometry args={[0.006, 0.006, 0.08, 8]} /><meshStandardMaterial color="#f2f0ea" emissive="#ff6a2a" emissiveIntensity={0.3} /></mesh>
      {Array.from({length: 8}, (_, i) => {
        const age = (f * 0.012 + i / 8) % 1;
        return <Puff key={i} position={[0.36 + Math.sin(age * 6 + i) * 0.06, 1.3 + age * 0.9, 0.32]} r={0.03 + age * 0.12} opacity={0.35 * (1 - age)} color="#d8d8dc" />;
      })}
    </>
  );
};

// ---------- shot 10: the second flash ----------
export const S10: React.FC<ShotProps> = ({f, d}) => {
  const flashAt = Math.round(d * 0.3);
  const glow = f < flashAt ? 0 : Math.max(0, 1 - (f - flashAt) / 18);
  const after = clamp01((f - flashAt - 4) / 30);
  return (
    <>
      <CameraRig t={0} from={[0, 1.8, 6.2]} to={[0, 1.8, 6.2]} look={[0, 1.6, -2]} fov={42} f={f} shake={after > 0 ? 0.06 * (1 - after * 0.6) : 0} seed="b2" />
      <Office f={f} glow={glow + (f >= flashAt ? 0.15 : 0)} recoil={after} />
      <Figure look={{...YAMA_HURT, shirt: glow > 0.3 ? '#111' : YAMA.shirt}} position={[-0.6, 0, 0.8]} rotation={0.4} pose={{armR: 1.1, elbowR: 0.8, lean: -after * 0.9}} />
      <Figure look={{...BOSS, shirt: glow > 0.3 ? '#111' : BOSS.shirt}} position={[0.6, 0, 0.9]} rotation={-0.5} pose={{armL: 0.9, elbowL: 1.6, lean: -after * 0.7, armR: after * 2}} />
      {/* blueprints blown into the air */}
      {after > 0 && Array.from({length: 14}, (_, i) => (
        <mesh key={i} position={[(random('bx' + i) - 0.5) * 6, 1 + after * (1.5 + random('by' + i) * 2), -1 + after * (3 + random('bz' + i) * 3)]} rotation={[after * 6 * random('br' + i), after * 4, after * 3]}>
          <planeGeometry args={[0.6, 0.45]} />
          <meshStandardMaterial map={blueprintTex('t' + (i % 7))} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* broken glass */}
      {after > 0 && Array.from({length: 40}, (_, i) => (
        <mesh key={'g' + i} position={[(random('gx' + i) - 0.5) * 14, 2.1 + (random('gy' + i) - 0.5) * 1.6 - after * after * 2, -3.8 + after * 6 * random('gz' + i)]} rotation={[after * 10 * random('gr' + i), after * 8, 0]}>
          <planeGeometry args={[0.12, 0.08]} />
          <meshPhysicalMaterial color="#cfe6ee" transparent opacity={0.6} roughness={0.05} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  );
};

// ---------- shot 11: alive again under the table ----------
export const S11: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const rise = clamp01((f - d * 0.25) / (d * 0.55));
  return (
    <>
      <CameraRig t={t} from={[0.5, 0.95, 3.0]} to={[0.2, 0.95, 2.0]} look={[0, 0.8, 0.2]} lookTo={[0, 0.9, 0.2]} fov={36} f={f} shake={0.003} />
      <Office f={f} ruin={1} dust={1} tables />
      <DraftTable position={[0, 0, 0.55]} k="ruin" fallen={0.1} />
      <pointLight position={[0.6, 1.4, 1.8]} color="#ffd8a8" intensity={6} distance={6} />
      <Figure look={YAMA_HURT} position={[0, 0, 0.2]} pose={{crouch: 1 - rise * 0.2, lean: 0.3 - rise * 0.25, headPitch: 0.6 - rise * 0.75, armL: 1.2, armR: 1.2, elbowL: 1.0, elbowR: 1.0, blink: rise < 0.2}} />
      {Array.from({length: 12}, (_, i) => (
        <Puff key={i} position={[(random('rp' + i) - 0.5) * 5, 0.4 + random('rq' + i) * 2, -1 - random('rz' + i) * 3]} r={0.6 + random('rr' + i)} opacity={0.25} color="#b8a688" />
      ))}
      <spotLight position={[-1, 4, -3]} angle={0.5} penumbra={0.8} intensity={40} color="#ffe2b0" castShadow />
    </>
  );
};

// ---------- shot 12: the certificate, 2009 ----------
const certTex = () => canvasTex('cert', 512, 720, (c, w, h) => {
  c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#a88a4a'; c.lineWidth = 8; c.strokeRect(20, 20, w - 40, h - 40);
  c.fillStyle = '#2a2420';
  for (let col = 0; col < 8; col++) for (let row = 0; row < 14; row++) if (random('ck' + col + ':' + row) > 0.25) c.fillRect(w - 80 - col * 52, 80 + row * 38, 26, 26 * (0.6 + random('cl' + col + row) * 0.6));
  c.fillStyle = '#c4302a';
  c.beginPath(); c.arc(w * 0.28, h * 0.82, 50, 0, Math.PI * 2); c.fill();
  c.fillRect(w * 0.55, h * 0.76, 90, 90);
  c.fillStyle = '#f4efe2'; c.font = 'bold 40px "DejaVu Sans"'; c.fillText('印', w * 0.25 - 10, h * 0.835);
});

export const S12: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const tatami = canvasTex('tatami', 512, 512, (c, w, h) => {
    c.fillStyle = '#c8b77a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,100,50,0.25)'; c.lineWidth = 2;
    for (let y = 0; y < h; y += 5) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#2a3a2a'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14);
  }, [2, 2]);
  return (
    <>
      <CameraRig t={t} from={[0.05, 1.5, 0.5]} to={[0.02, 0.95, 0.25]} look={[0, 0, 0]} lookTo={[0, 0, 0.02]} fov={38} f={f} />
      <Atmos bg="#3a2a1a" fog={0.05} />
      <hemisphereLight args={['#ffe8c0', '#4a3a2a', 0.8]} />
      <Sun pos={[-3, 4, 2]} intensity={2.4} color="#ffd8a0" size={3} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6]} /><meshStandardMaterial map={tatami} roughness={0.9} /></mesh>
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0.08]} receiveShadow castShadow><planeGeometry args={[0.42, 0.59]} /><meshStandardMaterial map={certTex()} roughness={0.9} /></mesh>
      {/* old round glasses */}
      <group position={[0.36, 0.012, 0.12]} rotation={[-Math.PI / 2, 0, 0.5]}>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.045, 0, 0]}><torusGeometry args={[0.035, 0.004, 8, 28]} /><meshStandardMaterial color="#5a3a22" metalness={0.3} roughness={0.4} /></mesh>)}
        <mesh><boxGeometry args={[0.02, 0.004, 0.004]} /><meshStandardMaterial color="#5a3a22" /></mesh>
      </group>
      {/* elderly hands at the edges of the paper */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 0.24, 0.03, 0.22]} rotation={[0, sd * 0.4, 0]}>
          <mesh scale={[1, 0.45, 1.4]} castShadow><sphereGeometry args={[0.05, 16, 12]} /><meshStandardMaterial color="#c9a07a" roughness={0.7} /></mesh>
          <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.03, 0.14, 6, 12]} /><meshStandardMaterial color="#e8e2d4" roughness={0.9} /></mesh>
        </group>
      ))}
    </>
  );
};

// ---------- shot 13: Nagasaki harbour today, paper cranes ----------
const Crane: React.FC<{position: V3; rot: number; color: string; flap: number}> = ({position, rot, color, flap}) => (
  <group position={position} rotation={[0, rot, 0]} scale={0.25}>
    <mesh rotation={[0, 0, 0]} castShadow><tetrahedronGeometry args={[0.4]} /><meshStandardMaterial color={color} roughness={0.8} flatShading /></mesh>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.35, 0.1, 0]} rotation={[0, 0, sd * (0.4 + flap)]}><boxGeometry args={[0.7, 0.01, 0.35]} /><meshStandardMaterial color={color} roughness={0.8} flatShading /></mesh>
    ))}
    <mesh position={[0, 0.25, 0.4]} rotation={[0.8, 0, 0]}><coneGeometry args={[0.05, 0.5, 4]} /><meshStandardMaterial color={color} flatShading /></mesh>
  </group>
);

export const S13: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const sea = canvasTex('sea', 512, 512, (c, w, h) => {
    c.fillStyle = '#2a4a66'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,${170 + random('sw' + i) * 60},120,${0.1 + random('sa' + i) * 0.3})`; c.fillRect(random('sx' + i) * w, random('sy' + i) * h, 8 + random('sl' + i) * 24, 2); }
  }, [20, 20]);
  const colors = ['#f2efe6', '#e64a3a', '#f2c84a', '#4a8ae6', '#f2efe6', '#e88aa0'];
  return (
    <>
      <CameraRig t={t} from={[0, 1.2, 4]} to={[0, 6, 9]} look={[0, 0.8, -10]} lookTo={[0, 2, -30]} fov={40} f={f} />
      <Atmos bg="#e8a070" fog={0.012} />
      <hemisphereLight args={['#ffc890', '#2a3a5a', 0.9]} />
      <Sun pos={[0, 6, -60]} intensity={3} color="#ffb070" size={20} target={[0, 0, 0]} />
      <mesh position={[0, 10, -95]}><circleGeometry args={[7, 32]} /><meshBasicMaterial color="#fff0c0" fog={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshPhysicalMaterial map={sea} roughness={0.25} metalness={0.2} clearcoat={0.6} /></mesh>
      {/* hills and a modern city line */}
      {Array.from({length: 8}, (_, i) => <mesh key={i} position={[-80 + i * 24, 0, -70 - random('nh' + i) * 20]}><sphereGeometry args={[18 + random('nr' + i) * 10, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#4a3a4a" roughness={1} /></mesh>)}
      {Array.from({length: 30}, (_, i) => <mesh key={'b' + i} position={[-40 + i * 2.8, 2 + random('bh' + i) * 3, -50]}><boxGeometry args={[2, 4 + random('bh' + i) * 6, 2]} /><meshStandardMaterial color="#3a2e3a" emissive="#ffb060" emissiveIntensity={random('be' + i) > 0.6 ? 0.3 : 0} /></mesh>)}
      {/* fishing boats and a ferry heading out */}
      {[[-9, -22, 1.4, 0.3], [7, -30, 1.0, -0.2], [-2, -40, 2.4, 0.1]].map(([x, z, sc, r], i) => (
        <group key={'boat' + i} position={[x + f * 0.01 * (i % 2 ? -1 : 1), Math.sin(f * 0.05 + i) * 0.05, z]} rotation={[0, r + Math.PI / 2, Math.sin(f * 0.04 + i) * 0.03]} scale={sc}>
          <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[3, 0.5, 1]} /><meshStandardMaterial color={i === 2 ? '#e8e4dc' : '#3a2a22'} roughness={0.6} /></mesh>
          <mesh position={[-0.3, 0.75, 0]}><boxGeometry args={[1.1, 0.6, 0.8]} /><meshStandardMaterial color="#f2ece0" emissive="#ffc070" emissiveIntensity={0.25} /></mesh>
          <mesh position={[0.6, 1.4, 0]}><cylinderGeometry args={[0.03, 0.03, 1.8, 6]} /><meshStandardMaterial color="#2a2420" /></mesh>
        </group>
      ))}
      {/* gulls */}
      {Array.from({length: 6}, (_, i) => (
        <group key={'gull' + i} position={[(random('gx' + i) - 0.5) * 16 + f * 0.03, 5 + random('gy' + i) * 4 + Math.sin(f * 0.03 + i) * 0.4, -10 - random('gz' + i) * 15]}>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.22, 0, 0]} rotation={[0, 0, sd * (0.3 + Math.sin(f * 0.3 + i) * 0.4)]}><boxGeometry args={[0.45, 0.02, 0.1]} /><meshBasicMaterial color="#2a2028" /></mesh>)}
        </group>
      ))}
      {Array.from({length: 14}, (_, i) => (
        <Crane key={i} position={[(random('cx' + i) - 0.5) * 5, 0.08 + Math.sin(f * 0.05 + i) * 0.03, 1.8 - random('cz' + i) * 6 - f * 0.002]} rot={random('cr' + i) * 6} color={colors[i % colors.length]} flap={Math.sin(f * 0.04 + i) * 0.05} />
      ))}
    </>
  );
};

export const SHOTS = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13];
