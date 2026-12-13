// Egypt series props (toon look): embalming table, lying body / mummy, canopic jars, hook, balance + feather, Ammit,
// sarcophagus, tomb walls with painted bands, pyramid field. Reused by every Egypt episode.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex, V3} from '../kit';
import {T} from '../Toon';
import {Fire, Pyramid} from '../kleopatra/shots';

export const GOLD = '#e0b04a', LAPIS = '#1f4fa0', TURQ = '#1aa3a8', LINEN = '#efe6cf', SAND = '#d8b47a', STONE = '#c8a878';
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const bandTex = () => canvasTex('egbands', 512, 512, (c, w, h) => {
  c.fillStyle = '#b8955f'; c.fillRect(0, 0, w, h);
  const rows = [['#1f4fa0', 0.08], ['#e0b04a', 0.03], ['#a83a22', 0.05], ['#e0b04a', 0.03]] as const;
  let y = h * 0.1; rows.forEach(([col, k]) => { c.fillStyle = col; c.fillRect(0, y, w, h * k); y += h * k; });
  c.fillStyle = '#2a1a0c';
  for (let i = 0; i < 6; i++) { const x = 30 + i * 80; // painted walking figures (silhouettes)
    c.beginPath(); c.arc(x, h * 0.45, 12, 0, 7); c.fill(); c.fillRect(x - 9, h * 0.47, 18, 60); c.fillRect(x - 14, h * 0.58, 8, 50); c.fillRect(x + 6, h * 0.58, 8, 50); }
  c.fillStyle = '#7a1e12';
  for (let i = 0; i < 14; i++) { c.fillRect(20 + i * 35, h * 0.82, 20, 20); }
});
/** Tomb / embalming room: floor, back wall with painted bands, two braziers. */
export const Tomb: React.FC<{f: number; fire?: number}> = ({f, fire = 1}) => {
  const tex = useMemo(() => bandTex(), []);
  return (<>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><T c="#8a7050" /></mesh>
    <mesh position={[0, 3, -3.4]}><planeGeometry args={[16, 6]} /><meshToonMaterial map={tex} /></mesh>
    <mesh position={[-5, 3, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[12, 6]} /><meshToonMaterial map={tex} /></mesh>
    {fire > 0 ? <><Fire position={[-2.6, 1.2, -2.4]} f={f} power={fire} /><Fire position={[2.8, 1.2, -2.2]} f={f + 9} power={fire} />
      {[-2.6, 2.8].map((x) => <mesh key={x} position={[x, 0.55, x < 0 ? -2.4 : -2.2]}><cylinderGeometry args={[0.18, 0.12, 1.1, 10]} /><T c="#5a4028" /></mesh>)}</> : null}
  </>);
};

/** Stone embalming table. */
export const Table: React.FC<{position?: V3}> = ({position = [0, 0, 0]}) => (
  <group position={position}>
    <mesh position={[0, 0.75, 0]} castShadow><boxGeometry args={[2.3, 0.14, 0.8]} /><T c="#d9c8a0" /></mesh>
    {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 0.36, 0]}><boxGeometry args={[0.3, 0.72, 0.6]} /><T c="#b8a07a" /></mesh>)}
  </group>
);

const wrapTex = () => canvasTex('egwrap', 256, 512, (c, w, h) => {
  c.fillStyle = LINEN; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { c.strokeStyle = i % 2 ? '#cbbd98' : '#ddd0ae'; c.lineWidth = 6; c.beginPath(); const y = i * 10; c.moveTo(0, y); c.lineTo(w, y + 24); c.stroke(); }
});
/** A body lying on its back along +x (head at +x). wrap 0..1 bandages it from feet to head; dry darkens skin. */
export const Body: React.FC<{position?: V3; wrap?: number; dry?: number; heart?: number; f?: number; mask?: boolean}> = ({position = [0, 0.82, 0], wrap = 0, dry = 0, heart = 0, f = 0, mask}) => {
  const tex = useMemo(() => wrapTex(), []);
  const skin = new THREE.Color('#b07c56').lerp(new THREE.Color('#5a3a22'), dry).getStyle();
  const seg = (x: number) => clamp01(wrap * 1.25 - (x + 0.95) / 2.1 * 0.9) > 0.01; // wrapped yet?
  const Part: React.FC<{p: V3; r: number; l: number; x: number}> = ({p, r, l, x}) => (
    <mesh position={p} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[r, l, 6, 14]} />{seg(x) ? <meshToonMaterial map={tex} /> : <T c={skin} />}</mesh>
  );
  return (
    <group position={position}>
      <Part p={[-0.62, 0.0, -0.1]} r={0.08} l={0.7} x={-0.62} />
      <Part p={[-0.62, 0.0, 0.1]} r={0.08} l={0.7} x={-0.62} />
      <Part p={[0.12, 0.02, 0]} r={0.2} l={0.6} x={0.12} />
      {seg(0.12) ? null : <mesh position={[0.12, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.7, 0.36]} /><T c={LINEN} /></mesh>}
      <mesh position={[0.72, 0.05, 0]}>{<sphereGeometry args={[0.15, 18, 14]} />}{mask ? <T c={GOLD} e="#6a4010" ei={0.3} /> : seg(0.72) ? <meshToonMaterial map={tex} /> : <T c={skin} />}</mesh>
      {!seg(0.72) || mask ? <mesh position={[0.78, 0.16, 0]} rotation={[0, 0, -0.3]}><coneGeometry args={[0.03, 0.08, 6]} /><T c={mask ? GOLD : skin} /></mesh> : null}
      {mask ? <mesh position={[0.66, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.2, 0.24, 0.24, 18, 1, true]} /><T c={LAPIS} side={THREE.DoubleSide} /></mesh> : null}
      {heart > 0 ? <Heart position={[0.26, 0.25, 0]} s={0.12 * (1 + 0.12 * Math.sin(f * 0.5))} glow={heart} /> : null}
      {wrap > 0.6 ? [0.0, 0.3, -0.35].map((x, i) => <mesh key={i} position={[x, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 12]} /><T c={GOLD} e="#ffb030" ei={clamp01((wrap - 0.6) * 4)} /></mesh>) : null}
    </group>
  );
};

/** Heart shape (two spheres + cone), glowing red. */
export const Heart: React.FC<{position: V3; s?: number; glow?: number}> = ({position, s = 0.2, glow = 1}) => (
  <group position={position} scale={s}>
    <mesh position={[-0.42, 0.3, 0]}><sphereGeometry args={[0.55, 16, 12]} /><T c="#c8202a" e="#ff2030" ei={glow * 0.8} /></mesh>
    <mesh position={[0.42, 0.3, 0]}><sphereGeometry args={[0.55, 16, 12]} /><T c="#c8202a" e="#ff2030" ei={glow * 0.8} /></mesh>
    <mesh position={[0, -0.4, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.92, 1.3, 16]} /><T c="#c8202a" e="#ff2030" ei={glow * 0.8} /></mesh>
  </group>
);

/** The bronze excerebration hook. */
export const Hook: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0, 0, 0], s = 1}) => (
  <group position={position} rotation={rotation} scale={s}>
    <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.8, 8]} /><T c="#c08a3a" e="#4a2a08" ei={0.3} /></mesh>
    <mesh position={[0.4, 0.03, 0]}><torusGeometry args={[0.035, 0.01, 6, 12, Math.PI * 1.3]} /><T c="#c08a3a" /></mesh>
    <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.18, 8]} /><T c="#4a2a14" /></mesh>
  </group>
);

/** Canopic jar with a god-head lid. kind 0..3 = human, baboon, jackal, falcon (by colour + shape). */
export const Jar: React.FC<{position: V3; kind: number; s?: number}> = ({position, kind, s = 1}) => {
  const lid = ['#d8a878', '#8a7a6a', '#2a2420', '#a86a3a'][kind];
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0.32, 0]}><cylinderGeometry args={[0.2, 0.14, 0.64, 16]} /><T c="#e8dcc0" /></mesh>
      <mesh position={[0, 0.3, 0.17]}><planeGeometry args={[0.16, 0.3]} /><T c={[LAPIS, TURQ, '#a83a22', GOLD][kind]} /></mesh>
      <mesh position={[0, 0.76, 0]}><sphereGeometry args={[0.16, 14, 12]} /><T c={lid} /></mesh>
      {kind === 2 ? [-1, 1].map((k) => <mesh key={k} position={[k * 0.08, 0.95, 0]}><coneGeometry args={[0.04, 0.16, 6]} /><T c={lid} /></mesh>) : null}
      {kind >= 1 ? <mesh position={[0, 0.72, 0.15]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.06, kind === 3 ? 0.12 : 0.16, 8]} /><T c={kind === 3 ? '#e0b04a' : lid} /></mesh> : null}
    </group>
  );
};

/** Golden balance. tilt > 0 = left pan down. Left pan holds the heart, right the feather. */
export const Balance: React.FC<{position?: V3; tilt?: number; heart?: boolean}> = ({position = [0, 0, 0], tilt = 0, heart = true}) => (
  <group position={position}>
    <mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.06, 0.1, 2.2, 10]} /><T c={GOLD} /></mesh>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.5, 0.6, 0.1, 16]} /><T c={GOLD} /></mesh>
    <group position={[0, 2.2, 0]} rotation={[0, 0, tilt]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 2.2, 8]} /><T c={GOLD} /></mesh>
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 1.05, 0, 0]} rotation={[0, 0, -tilt]}>
          <mesh position={[0, -0.45, 0]}><cylinderGeometry args={[0.006, 0.006, 0.9, 4]} /><T c="#8a6a2a" /></mesh>
          <mesh position={[0, -0.9, 0]}><cylinderGeometry args={[0.38, 0.28, 0.08, 16]} /><T c={GOLD} /></mesh>
          {k < 0 && heart ? <Heart position={[0, -0.72, 0]} s={0.16} glow={0.8} /> : null}
          {k > 0 ? <mesh position={[0, -0.6, 0]} rotation={[0, 0, 0.15]} scale={[0.35, 1, 0.06]}><sphereGeometry args={[0.28, 12, 10]} /><T c="#f8f4ea" e="#ffffff" ei={0.4} /></mesh> : null}
        </group>
      ))}
    </group>
  </group>
);

/** Ammit, the devourer: crocodile head on a lion body (blocky toon). open 0..1 jaw. */
export const Ammit: React.FC<{position: V3; rot?: number; open?: number; s?: number}> = ({position, rot = 0, open = 0, s = 1}) => (
  <group position={position} rotation={[0, rot, 0]} scale={s}>
    <mesh position={[0, 0.7, -0.4]} scale={[0.55, 0.5, 1]}><sphereGeometry args={[0.8, 16, 12]} /><T c="#b8863a" /></mesh>
    <mesh position={[0, 1.15, 0.45]} scale={[0.5, 0.42, 0.5]}><sphereGeometry args={[0.6, 14, 12]} /><T c="#3a6a3a" /></mesh>
    <mesh position={[0, 1.2, 0.95]} rotation={[-open * 0.4, 0, 0]}><boxGeometry args={[0.36, 0.14, 0.8]} /><T c="#3a6a3a" /></mesh>
    <mesh position={[0, 1.02, 0.95]} rotation={[open * 0.35, 0, 0]}><boxGeometry args={[0.34, 0.1, 0.78]} /><T c="#2e5a2e" /></mesh>
    {[-0.12, 0.12].map((x) => <mesh key={x} position={[x, 1.38, 0.62]}><sphereGeometry args={[0.05, 8, 8]} /><meshBasicMaterial color="#ffdd33" toneMapped={false} /></mesh>)}
    {[-0.3, 0.3].flatMap((x) => [-0.8, 0.1].map((z) => <mesh key={x + ':' + z} position={[x, 0.3, z]}><cylinderGeometry args={[0.1, 0.09, 0.6, 8]} /><T c="#a87a30" /></mesh>))}
  </group>
);

/** Sarcophagus, lid slid by `open` (0 closed). */
export const Sarcophagus: React.FC<{position?: V3; open?: number}> = ({position = [0, 0, 0], open = 0}) => (
  <group position={position}>
    <mesh position={[0, 0.4, 0]}><boxGeometry args={[2.4, 0.8, 1]} /><T c="#5a5048" /></mesh>
    <mesh position={[0, 0.82, open * 1.0]} rotation={[0, 0, 0]}><boxGeometry args={[2.5, 0.12, 1.06]} /><T c="#6a6058" /></mesh>
    <mesh position={[0, 0.89, open * 1.0 + 0.0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.8, 0.5]} /><T c={GOLD} /></mesh>
  </group>
);

/** Natron salt mound over the table. h 0..1 grows. */
export const Natron: React.FC<{position?: V3; h?: number}> = ({position = [0, 0.82, 0], h = 1}) => (
  <mesh position={position} scale={[1.25, 0.35 * h + 0.01, 0.45]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c="#f4f0e6" /></mesh>
);

/** Sunset pyramid field at Giza scale. */
export const Giza: React.FC = () => (<>
  <Pyramid position={[0, 0, -40]} s={22} /><Pyramid position={[-26, 0, -60]} s={20} /><Pyramid position={[20, 0, -30]} s={9} />
</>);
