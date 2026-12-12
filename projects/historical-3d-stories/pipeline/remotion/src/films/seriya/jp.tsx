// Japanese sets and props for the series (toon look): restaurant counter, lanterns, fugu, plate, knife, sea, gate, pines.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {canvasTex, V3} from '../kit';
import {T} from '../Toon';
import {Fire} from '../kleopatra/shots';

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const sec = (f: number) => f / 30;
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const WOOD = '#8a5a34', WOODD = '#4a2e1a', PAPER = '#f1e6c8', RED = '#c0262e', SUMI = '#1a1410';

export const Lantern: React.FC<{position: V3; s?: number; col?: string; f?: number}> = ({position, s = 1, col = RED, f = 0}) => (
  <group position={position} scale={s}>
    <mesh scale={[1, 1.25, 1]} userData={{noInk: true}}><sphereGeometry args={[0.32, 20, 14]} /><meshBasicMaterial color={col} toneMapped={false} /></mesh>
    <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.16, 0.16, 0.08, 14]} /><T c={SUMI} /></mesh>
    <mesh position={[0, -0.42, 0]}><cylinderGeometry args={[0.16, 0.16, 0.08, 14]} /><T c={SUMI} /></mesh>
    <pointLight color="#ff9a50" intensity={4 + Math.sin(f * 0.3) * 0.5} distance={6} decay={1.5} />
  </group>
);
const norenTex = (txt: string) => canvasTex('noren' + txt, 512, 512, (c, w, h) => { c.fillStyle = '#1f2f55'; c.fillRect(0, 0, w, h); c.fillStyle = PAPER; c.font = 'bold 180px "Noto Sans CJK JP", "Noto Sans JP", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2); });
/** Restaurant interior: wooden counter along x at z=-1, back wall with noren, lanterns, shelves. */
export const Restaurant: React.FC<{f: number; noren?: string}> = ({f, noren = 'ふぐ'}) => {
  const tex = useMemo(() => norenTex(noren), [noren]);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><T c="#6a4a2e" /></mesh>
      <mesh position={[0, 3, -4]} receiveShadow><boxGeometry args={[16, 6, 0.3]} /><T c="#d8c49a" /></mesh>
      {[-6, -3, 0, 3, 6].map((x) => <mesh key={x} position={[x, 3, -3.8]}><boxGeometry args={[0.18, 6, 0.2]} /><T c={WOODD} /></mesh>)}
      <mesh position={[0, 3.2, -3.82]}><planeGeometry args={[2.4, 1.8]} /><meshToonMaterial map={tex} /></mesh>
      <mesh position={[0, 1.6, -3.7]}><boxGeometry args={[6, 0.08, 0.5]} /><T c={WOOD} /></mesh>
      {[-2.4, -1.2, 1.2, 2.4].map((x, i) => <mesh key={x} position={[x, 1.85, -3.65]}><cylinderGeometry args={[0.16, 0.18, 0.42, 12]} /><T c={i % 2 ? '#e8e0cc' : '#3a5a7a'} /></mesh>)}
      <mesh position={[0, 0.55, -1]} castShadow receiveShadow><boxGeometry args={[9, 1.1, 1]} /><T c={WOODD} /></mesh>
      <mesh position={[0, 1.13, -1]} receiveShadow><boxGeometry args={[9.2, 0.08, 1.2]} /><T c="#c89a62" /></mesh>
      <Lantern position={[-2.6, 3.6, -2.2]} f={f} /><Lantern position={[2.6, 3.6, -2.2]} f={f + 7} />
      <hemisphereLight args={['#ffe0b0', '#3a2410', 0.55]} />
      <directionalLight position={[-4, 8, 6]} intensity={1.3} color="#ffd8a0" castShadow shadow-mapSize={[1024, 1024]} />
    </>
  );
};
const fishTex = () => canvasTex('fugu', 512, 256, (c, w, h) => {
  c.fillStyle = '#f3ead2'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a4026'); g.addColorStop(0.55, '#8a6a3a'); g.addColorStop(0.62, '#f3ead2'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#20160c'; for (let i = 0; i < 70; i++) { c.beginPath(); c.arc(random('fx' + i) * w, random('fy' + i) * h * 0.5, 4 + random('fr' + i) * 7, 0, Math.PI * 2); c.fill(); }
});
/** Pufferfish: body faces +x; puff 0..1 inflates and raises spikes. */
export const Fugu: React.FC<{position?: V3; s?: number; puff?: number; f?: number; rot?: number; glow?: number}> = ({position = [0, 0, 0], s = 1, puff = 0, f = 0, rot = 0, glow = 0}) => {
  const tex = useMemo(() => fishTex(), []); const k = 1 + puff * 0.45;
  const spikes = useMemo(() => Array.from({length: 60}, (_, i) => { const y = 1 - (i / 59) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); }), []);
  return (
    <group position={position} rotation={[0, rot, Math.sin(f * 0.1) * 0.06]} scale={s}>
      <mesh scale={[0.62 * k, 0.5 * k, 0.48 * k]} castShadow><sphereGeometry args={[1, 32, 20]} /><meshToonMaterial map={tex} emissive={new THREE.Color('#7dff6a')} emissiveIntensity={glow} /></mesh>
      {puff > 0.05 ? spikes.map((v, i) => (
        <mesh key={i} position={[v.x * 0.62 * k, v.y * 0.5 * k, v.z * 0.48 * k]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)} scale={puff}>
          <coneGeometry args={[0.035, 0.18, 6]} /><T c="#3a2a18" />
        </mesh>)) : null}
      <mesh position={[-0.72 * k, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.3 + 0.1 * Math.sin(f * 0.5)]}><coneGeometry args={[0.28, 0.4, 4]} /><T c="#c79a4a" /></mesh>
      {[-1, 1].map((sd) => <group key={sd}>
        <mesh position={[0.36 * k, 0.16 * k, sd * 0.36 * k]}><sphereGeometry args={[0.1, 14, 10]} /><T c="#fbf6e8" /></mesh>
        <mesh position={[0.42 * k, 0.16 * k, sd * 0.4 * k]}><sphereGeometry args={[0.05, 10, 8]} /><T c={SUMI} /></mesh>
        <mesh position={[0.05, -0.05, sd * 0.46 * k]} rotation={[0, 0, -0.6 + Math.sin(f * 0.6) * 0.3]}><boxGeometry args={[0.2, 0.08, 0.02]} /><T c="#c79a4a" /></mesh>
      </group>)}
      <mesh position={[0.62 * k, -0.02, 0]} scale={[0.5, 0.8, 1]}><torusGeometry args={[0.06, 0.025, 8, 14]} /><T c="#e8a08a" /></mesh>
    </group>
  );
};
/** Round plate with a chrysanthemum of thin fugu slices. */
export const Plate: React.FC<{position: V3; s?: number; slices?: number; liver?: boolean}> = ({position, s = 1, slices = 1, liver}) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.02, 0]} castShadow><cylinderGeometry args={[0.5, 0.42, 0.04, 40]} /><T c="#e8e4dc" /></mesh>
    <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.42, 0.012, 6, 40]} /><T c="#2a4a8a" /></mesh>
    {Array.from({length: Math.round(22 * slices)}, (_, i) => { const a = (i / 22) * Math.PI * 2; return (
      <mesh key={i} position={[Math.cos(a) * 0.24, 0.05 + i * 0.0006, Math.sin(a) * 0.24]} rotation={[-Math.PI / 2 + 0.12, 0, -a + Math.PI / 2]} userData={{noInk: true}}>
        <circleGeometry args={[0.13, 16, 0, Math.PI]} /><meshToonMaterial color="#f6f1e6" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>); })}
    {liver ? [0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.15 + i * 0.1, 0.08, 0]} scale={[1, 0.5, 0.7]}><sphereGeometry args={[0.07, 12, 8]} /><T c="#d9b26a" /></mesh>) : null}
  </group>
);
export const Knife: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0, 0, 0], s = 1}) => (
  <group position={position} rotation={rotation} scale={s}>
    <mesh position={[0.45, 0, 0]}><boxGeometry args={[0.9, 0.08, 0.012]} /><meshStandardMaterial color="#d8dde4" metalness={0.8} roughness={0.2} /></mesh>
    <mesh position={[-0.2, 0, 0]}><boxGeometry args={[0.4, 0.06, 0.05]} /><T c={WOODD} /></mesh>
  </group>
);
export const Chopsticks: React.FC<{position: V3; rot?: number}> = ({position, rot = 0}) => (
  <group position={position} rotation={[0, rot, 0]}>{[-0.03, 0.03].map((z) => <mesh key={z} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.012, 0.6, 6]} /><T c={RED} /></mesh>)}</group>
);
/** Underwater: blue gradient fog, sandy floor, swaying weeds, light shafts. */
export const Underwater: React.FC<{f: number; tint?: string}> = ({f, tint = '#1b5d82'}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}><planeGeometry args={[60, 60]} /><T c="#c8b27a" /></mesh>
    {Array.from({length: 18}, (_, i) => { const x = -6 + random('wx' + i) * 12, z = -6 + random('wz' + i) * 5, h = 1.5 + random('wh' + i) * 2.5; return (
      <mesh key={i} position={[x, -2 + h / 2, z]} rotation={[0, 0, Math.sin(f * 0.05 + i) * 0.15]}><cylinderGeometry args={[0.03, 0.07, h, 6]} /><T c={i % 2 ? '#3a7a4a' : '#2a5a3a'} /></mesh>); })}
    {Array.from({length: 40}, (_, i) => { const y = ((random('by' + i) * 6 + f * 0.02 * (1 + random('bs' + i))) % 6) - 2; return (
      <mesh key={'b' + i} position={[-4 + random('bx' + i) * 8, y, -3 + random('bz' + i) * 4]} userData={{noInk: true}}><sphereGeometry args={[0.03 + random('br' + i) * 0.04, 8, 6]} /><meshBasicMaterial color="#cfe8ff" transparent opacity={0.6} /></mesh>); })}
    <hemisphereLight args={['#9ad0ff', '#0a2030', 0.9]} />
    <directionalLight position={[2, 10, 3]} intensity={1.4} color="#bfe6ff" />
  </>
);
export const Pine: React.FC<{position: V3; s?: number}> = ({position, s = 1}) => (
  <group position={position} scale={s}>
    <mesh position={[0, 1.2, 0]} rotation={[0, 0, 0.1]}><cylinderGeometry args={[0.1, 0.16, 2.4, 8]} /><T c="#4a3020" /></mesh>
    {[[0, 2.4, 0, 1.1], [0.5, 1.9, 0.2, 0.8], [-0.5, 2.1, -0.1, 0.9]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.45, 1]}><sphereGeometry args={[r, 14, 10]} /><T c="#2f5a34" /></mesh>)}
  </group>
);
/** Castle gate: stone base, white wall, dark curved roof. */
export const CastleGate: React.FC = () => (
  <group>
    <mesh position={[0, 1.2, 0]}><boxGeometry args={[10, 2.4, 2]} /><T c="#8a8478" /></mesh>
    <mesh position={[0, 3.4, 0]}><boxGeometry args={[7, 2, 1.6]} /><T c="#f2eee4" /></mesh>
    <mesh position={[0, 4.9, 0]} scale={[1, 0.45, 0.5]}><coneGeometry args={[5.2, 2.4, 4, 1]} /><T c="#2a2e36" /></mesh>
    <mesh position={[0, 1.1, 1.02]}><planeGeometry args={[2.4, 2.2]} /><T c={WOODD} /></mesh>
    {[-1.5, 1.5].map((x) => <mesh key={x} position={[x, 3.4, 0.82]}><planeGeometry args={[0.6, 0.5]} /><T c={SUMI} /></mesh>)}
  </group>
);
export const Candle: React.FC<{position: V3; f: number; on?: number}> = ({position, f, on = 1}) => (
  <group position={position}>
    <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.06, 0.06, 0.3, 12]} /><T c="#f2eee0" /></mesh>
    {on > 0.02 ? <Fire position={[0, 0.3, 0]} f={f} power={on * 0.3} s={0.35 * on} /> : null}
  </group>
);
