// Mystery series props (toon 3D): Qin tomb + terracotta army, Pompeii + Vesuvius, Flight 19 planes + compass,
// Voynich book, Easter Island moai. Shared by 25-qin, 26-pompey, 27-bermuda, 28-voynich, 29-moai.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {canvasTex, V3} from '../kit';
import {T} from '../Toon';
import {clamp01, smooth} from './jp';

export const CLAY = '#b0643a', CLAYD = '#7a3e22', MERC = '#cfd8e4', ASH = '#6a6460', PLASTER = '#d8d2c4', STONE = '#6e6a62';

/** Terracotta warrior (primitives). pose 0 standing, 1 arm raised. */
export const Warrior: React.FC<{position?: V3; rot?: number; s?: number; seed?: number; c?: string}> = ({position = [0, 0, 0], rot = 0, s = 1, seed = 0, c = CLAY}) => {
  const tilt = (random('w' + seed) - 0.5) * 0.2;
  return (
    <group position={position} rotation={[0, rot, 0]} scale={s}>
      <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.6, 0.12, 0.5]} /><T c={CLAYD} /></mesh>
      {[-0.12, 0.12].map((x) => <mesh key={x} position={[x, 0.45, 0]}><cylinderGeometry args={[0.09, 0.1, 0.7, 10]} /><T c={c} /></mesh>)}
      <mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.27, 0.32, 0.5, 14]} /><T c={c} /></mesh>
      <mesh position={[0, 1.22, 0]}><cylinderGeometry args={[0.25, 0.27, 0.45, 14]} /><T c={CLAYD} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.08 + i * 0.13, 0.2]}><boxGeometry args={[0.46, 0.05, 0.12]} /><T c={c} /></mesh>)}
      {[-1, 1].map((k) => <group key={k} position={[k * 0.32, 1.35, 0]} rotation={[k * 0 + 0.35, 0, k * 0.15]}>
        <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.07, 0.08, 0.55, 8]} /><T c={c} /></mesh>
        <mesh position={[0, -0.55, 0.02]}><sphereGeometry args={[0.07, 8, 6]} /><T c={c} /></mesh>
      </group>)}
      <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.08, 0.1, 0.1, 8]} /><T c={c} /></mesh>
      <group position={[0, 1.7, 0]} rotation={[tilt * 0.5, tilt, 0]}>
        <mesh scale={[0.95, 1.12, 1]}><sphereGeometry args={[0.16, 14, 12]} /><T c={c} /></mesh>
        <mesh position={[0.06 + seed % 2 * 0.0, 0.16, -0.05]}><sphereGeometry args={[0.07, 8, 6]} /><T c={CLAYD} /></mesh>
        <mesh position={[0, -0.06, 0.15]}><boxGeometry args={[0.1, 0.02, 0.02]} /><T c={CLAYD} /></mesh>
      </group>
    </group>
  );
};
/** Rows x cols of warriors in a pit. */
export const Army: React.FC<{rows?: number; cols?: number; gap?: number; on?: number; c?: string}> = ({rows = 5, cols = 7, gap = 1.1, on = 1, c}) => {
  const n = rows * cols;
  return (<>{Array.from({length: n}, (_, i) => {
    const r = Math.floor(i / cols), k = i % cols; const vis = clamp01(on * n - i);
    if (vis <= 0) return null;
    return <Warrior key={i} seed={i} c={c} position={[(k - (cols - 1) / 2) * gap, (vis - 1) * 0.4, -r * gap * 1.3]} s={vis} />;
  })}</>);
};
/** Grassy burial mound (stepped pyramid of earth). */
export const Mound: React.FC<{position?: V3; s?: number}> = ({position = [0, 0, 0], s = 1}) => (
  <group position={position} scale={s}>
    <mesh position={[0, 1.4, 0]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[3.2, 6.5, 2.8, 4]} /><T c="#5a7a3a" /></mesh>
    <mesh position={[0, 3.1, 0]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[2, 3.2, 0.7, 4]} /><T c="#4a6a32" /></mesh>
    {Array.from({length: 26}, (_, i) => { const a = random('tr' + i) * Math.PI * 2, r = 7 + random('tq' + i) * 5; return (
      <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]}>
        <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.06, 0.08, 1, 6]} /><T c="#4a3020" /></mesh>
        <mesh position={[0, 1.2, 0]}><coneGeometry args={[0.45, 1.1, 8]} /><T c="#2f5a2a" /></mesh>
      </group>); })}
  </group>
);
/** Shiny mercury river: wavy silver ribbon on the ground. */
export const Mercury: React.FC<{f: number; w?: number; len?: number; position?: V3; rot?: number}> = ({f, w = 1.6, len = 30, position = [0, 0.03, 0], rot = 0}) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(w, len, 8, 60), [w, len]);
  useMemo(() => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(y * 1.3 - f * 0.12) * 0.04 + Math.sin(x * 4 + y) * 0.01); }
    p.needsUpdate = true; geo.computeVertexNormals();
  }, [geo, f]);
  return <mesh geometry={geo} position={position} rotation={[-Math.PI / 2, 0, rot]}><meshStandardMaterial color={MERC} metalness={1} roughness={0.12} emissive="#8a9ab0" emissiveIntensity={0.25} /></mesh>;
};
/** Chinese hall roof + red columns. */
export const Hall: React.FC<{position?: V3; s?: number}> = ({position = [0, 0, 0], s = 1}) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.2, 0]}><boxGeometry args={[7, 0.4, 4]} /><T c="#8a8070" /></mesh>
    {[-2.8, -1.4, 0, 1.4, 2.8].map((x) => <mesh key={x} position={[x, 1.6, 1.6]}><cylinderGeometry args={[0.16, 0.16, 2.6, 10]} /><T c="#a8201a" /></mesh>)}
    <mesh position={[0, 1.6, 0]}><boxGeometry args={[6.4, 2.6, 3]} /><T c="#6a1a14" /></mesh>
    <mesh position={[0, 3.3, 0]} scale={[1, 0.5, 0.62]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[0.6, 6.2, 1.6, 4]} /><T c="#2a2a2a" /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 4.2, 2.7, 0]} rotation={[0, 0, k * 0.5]}><coneGeometry args={[0.15, 0.6, 6]} /><T c="#c8a24a" /></mesh>)}
  </group>
);
/** Little gold elixir bowl with silver drops. */
export const Elixir: React.FC<{position?: V3; f: number}> = ({position = [0, 0, 0], f}) => (
  <group position={position}>
    <mesh><cylinderGeometry args={[0.35, 0.2, 0.25, 20, 1, true]} /><T c="#d8a830" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.32, 20]} /><meshStandardMaterial color={MERC} metalness={1} roughness={0.1} emissive="#aab8cc" emissiveIntensity={0.3} /></mesh>
    {[0, 1, 2, 3].map((i) => { const k = ((f * 0.03 + i * 0.25) % 1); return <mesh key={i} position={[Math.sin(i * 2) * 0.12, 0.1 + k * 0.6, Math.cos(i * 2) * 0.12]}><sphereGeometry args={[0.035 * (1 - k), 8, 6]} /><meshStandardMaterial color={MERC} metalness={1} roughness={0.1} /></mesh>; })}
  </group>
);

/** Volcano cone with glowing crater. erupt 0..1 makes a column of ash. */
export const Volcano: React.FC<{position?: V3; s?: number; f: number; erupt?: number}> = ({position = [0, 0, 0], s = 1, f, erupt = 0}) => (
  <group position={position} scale={s}>
    <mesh position={[0, 4, 0]}><cylinderGeometry args={[1.6, 9, 8, 24]} /><T c="#5a5040" /></mesh>
    <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[8, 11, 2.4, 24]} /><T c="#4a6a32" /></mesh>
    <mesh position={[0, 8.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.5, 20]} /><meshBasicMaterial color={erupt > 0 ? '#ff6a1a' : '#3a3028'} toneMapped={false} /></mesh>
    {erupt > 0 ? Array.from({length: 22}, (_, i) => {
      const h = i / 22; const rise = clamp01(erupt * 1.4 - h * 0.6); if (rise <= 0) return null;
      const y = 8 + h * 26 * rise; const r = 1.4 + h * 5 + Math.sin(f * 0.05 + i) * 0.3;
      return <mesh key={i} position={[Math.sin(i * 1.7 + f * 0.02) * h * 2, y, Math.cos(i * 2.3) * h * 1.5]}><sphereGeometry args={[r, 14, 10]} /><meshStandardMaterial color={i < 3 ? '#8a5a3a' : '#4a4440'} roughness={1} transparent opacity={0.92} /></mesh>;
    }) : null}
    {erupt > 0 ? <pointLight position={[0, 9, 0]} color="#ff7a2a" intensity={40 * erupt} distance={30} /> : null}
  </group>
);
/** Roman house: white walls, terracotta roof. */
export const House: React.FC<{position: V3; w?: number; h?: number; d?: number; rot?: number; c?: string; ash?: number}> = ({position, w = 2, h = 1.6, d = 2, rot = 0, c = '#e8dcc4', ash = 0}) => {
  const wall = ash ? new THREE.Color(c).lerp(new THREE.Color(ASH), ash).getStyle() : c;
  const roof = ash ? new THREE.Color('#b0502a').lerp(new THREE.Color(ASH), ash).getStyle() : '#b0502a';
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh position={[0, h / 2, 0]}><boxGeometry args={[w, h, d]} /><T c={wall} /></mesh>
      <mesh position={[0, h + 0.3, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w / 2.4, 1, d / 2.4]}><cylinderGeometry args={[0.1, 1.75, 0.6, 4]} /><T c={roof} /></mesh>
      <mesh position={[0, 0.5, d / 2 + 0.01]}><planeGeometry args={[0.45, 0.9]} /><T c="#4a2a1a" /></mesh>
    </group>
  );
};
export const RomanColumn: React.FC<{position: V3; h?: number; c?: string}> = ({position, h = 3, c = '#ece4d2'}) => (
  <group position={position}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.2, 0.24, h, 14]} /><T c={c} /></mesh>
    <mesh position={[0, h + 0.08, 0]}><boxGeometry args={[0.6, 0.16, 0.6]} /><T c={c} /></mesh>
    <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.6, 0.16, 0.6]} /><T c={c} /></mesh>
  </group>
);
/** Pompeii town block (grid of houses + temple columns). */
export const Town: React.FC<{ash?: number; n?: number}> = ({ash = 0, n = 26}) => (<>
  {Array.from({length: n}, (_, i) => { const x = (i % 6 - 2.5) * 3.2 + (random('hx' + i) - 0.5), z = -Math.floor(i / 6) * 3.4 - 2; return (
    <House key={i} position={[x, 0, z]} w={1.8 + random('hw' + i)} h={1.3 + random('hh' + i) * 1.2} d={1.8 + random('hd' + i) * 0.8} rot={(random('hr' + i) - 0.5) * 0.1} c={i % 3 ? '#e8dcc4' : '#d8a878'} ash={ash} />); })}
  {[-2.4, -1.2, 0, 1.2, 2.4].map((x) => <RomanColumn key={x} position={[x, 0, 1.2]} h={3} c={ash ? '#9a948a' : '#ece4d2'} />)}
  <mesh position={[0, 3.15, 1.2]}><boxGeometry args={[5.6, 0.3, 0.9]} /><T c={ash ? '#9a948a' : '#ece4d2'} /></mesh>
</>);
/** Falling ash / pumice particles. */
export const Ashfall: React.FC<{f: number; n?: number; box?: number; col?: string}> = ({f, n = 260, box = 14, col = '#5a5450'}) => (<>
  {Array.from({length: n}, (_, i) => { const y = ((random('ay' + i) * 12 - f * (0.06 + random('as' + i) * 0.05)) % 12 + 12) % 12; return (
    <mesh key={i} position={[(random('ax' + i) - 0.5) * box, y, (random('az' + i) - 0.5) * box - 3]}><sphereGeometry args={[0.03 + random('ar' + i) * 0.05, 5, 4]} /><meshBasicMaterial color={col} /></mesh>); })}
</>);
/** Bread oven with round loaves. */
export const Oven: React.FC<{position?: V3; glow?: number; burnt?: number}> = ({position = [0, 0, 0], glow = 1, burnt = 0}) => {
  const bread = new THREE.Color('#c8843a').lerp(new THREE.Color('#2a1a10'), burnt).getStyle();
  return (
    <group position={position}>
      <mesh position={[0, 0.6, 0]}><boxGeometry args={[2.4, 1.2, 1.8]} /><T c="#a89a84" /></mesh>
      <mesh position={[0, 1.5, 0]} scale={[1, 0.6, 0.8]}><sphereGeometry args={[1.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c="#9a8a74" /></mesh>
      <mesh position={[0, 1.55, 0.92]}><circleGeometry args={[0.55, 20, 0, Math.PI]} /><meshBasicMaterial color={glow > 0 ? '#ff7a2a' : '#1a1410'} toneMapped={false} /></mesh>
      {[-0.35, 0, 0.35].map((x, i) => <group key={x} position={[x, 1.32 + (i === 1 ? 0.02 : 0), 1.0]}>
        <mesh scale={[1, 0.45, 1]}><sphereGeometry args={[0.18, 14, 10]} /><T c={bread} /></mesh>
        {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, 0.07, 0]} rotation={[0, (k * Math.PI) / 4, 0]}><boxGeometry args={[0.34, 0.015, 0.015]} /><T c="#4a2a14" /></mesh>)}
      </group>)}
      {glow > 0 ? <pointLight position={[0, 1.5, 1.5]} color="#ff8a3a" intensity={6 * glow} distance={5} /> : null}
    </group>
  );
};
/** Plaster cast of a crouching person (pale grey, no face). */
export const Cast: React.FC<{position?: V3; rot?: number; s?: number; lie?: boolean}> = ({position = [0, 0, 0], rot = 0, s = 1, lie}) => (
  <group position={position} rotation={[0, rot, lie ? Math.PI / 2 : 0]} scale={s}>
    <mesh position={[0, 0.35, 0]} rotation={[0.9, 0, 0]} scale={[1, 1.3, 0.8]}><sphereGeometry args={[0.34, 14, 10]} /><T c={PLASTER} /></mesh>
    <mesh position={[0, 0.62, 0.32]}><sphereGeometry args={[0.16, 12, 10]} /><T c={PLASTER} /></mesh>
    <mesh position={[0.2, 0.55, 0.38]} rotation={[0.4, 0, -0.6]}><capsuleGeometry args={[0.06, 0.3, 4, 8]} /><T c={PLASTER} /></mesh>
    <mesh position={[-0.2, 0.55, 0.38]} rotation={[0.4, 0, 0.6]}><capsuleGeometry args={[0.06, 0.3, 4, 8]} /><T c={PLASTER} /></mesh>
    <mesh position={[0.15, 0.12, 0.25]} rotation={[1.4, 0, 0]}><capsuleGeometry args={[0.08, 0.38, 4, 8]} /><T c={PLASTER} /></mesh>
    <mesh position={[-0.15, 0.12, 0.25]} rotation={[1.4, 0, 0]}><capsuleGeometry args={[0.08, 0.38, 4, 8]} /><T c={PLASTER} /></mesh>
  </group>
);
/** Simple dog on a chain (primitives). */
export const Dog: React.FC<{position?: V3; rot?: number; f?: number; c?: string}> = ({position = [0, 0, 0], rot = 0, f = 0, c = '#8a5a30'}) => (
  <group position={position} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.45, 0]} scale={[1.6, 1, 1]}><sphereGeometry args={[0.22, 14, 10]} /><T c={c} /></mesh>
    <mesh position={[0.4, 0.66, 0]}><sphereGeometry args={[0.15, 12, 10]} /><T c={c} /></mesh>
    <mesh position={[0.56, 0.62, 0]}><boxGeometry args={[0.14, 0.08, 0.1]} /><T c="#2a1a10" /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[0.4, 0.8, k * 0.08]} rotation={[k * 0.3, 0, 0]}><coneGeometry args={[0.05, 0.14, 6]} /><T c={c} /></mesh>)}
    {[[0.22, 0.1], [0.22, -0.1], [-0.22, 0.1], [-0.22, -0.1]].map(([x, z], i) => <mesh key={i} position={[x, 0.18, z]}><cylinderGeometry args={[0.04, 0.04, 0.36, 6]} /><T c={c} /></mesh>)}
    <mesh position={[-0.42, 0.6, 0]} rotation={[0, 0, 0.8 + Math.sin(f * 0.5) * 0.3]}><cylinderGeometry args={[0.025, 0.03, 0.3, 6]} /><T c={c} /></mesh>
    <mesh position={[0.3, 0.56, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.1, 0.02, 6, 12]} /><T c="#3a3a3a" /></mesh>
  </group>
);

/** WWII torpedo bomber (Avenger-like): fat body, prop, canopy, star roundel. */
export const Prop: React.FC<{position?: V3; s?: number; rot?: V3; f?: number; c?: string}> = ({position = [0, 0, 0], s = 1, rot = [0, 0, 0], f = 0, c = '#4a5a70'}) => (
  <group position={position} scale={s} rotation={rot}>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.32, 0.4, 3.4, 14]} /><T c={c} /></mesh>
    <mesh position={[1.8, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.42, 0.42, 0.3, 16]} /><T c="#2a2a2a" /></mesh>
    <group position={[2.0, 0, 0]} rotation={[f * 1.3, 0, 0]}>{[0, 1, 2].map((i) => <mesh key={i} rotation={[(i * Math.PI * 2) / 3, 0, 0]} position={[0, 0, 0]}><boxGeometry args={[0.04, 1.4, 0.1]} /><T c="#1a1a1a" /></mesh>)}</group>
    <mesh position={[0.3, 0.38, 0]} scale={[2.2, 0.7, 0.7]}><sphereGeometry args={[0.3, 14, 10]} /><meshStandardMaterial color="#9ac0d8" roughness={0.1} metalness={0.3} /></mesh>
    <mesh position={[0.4, -0.1, 0]}><boxGeometry args={[1.0, 0.08, 5.2]} /><T c={c} /></mesh>
    <mesh position={[-1.6, 0.05, 0]}><boxGeometry args={[0.6, 0.05, 1.8]} /><T c={c} /></mesh>
    <mesh position={[-1.6, 0.4, 0]}><boxGeometry args={[0.6, 0.7, 0.05]} /><T c={c} /></mesh>
    {[-1, 1].map((k) => <group key={k} position={[0.4, -0.05, k * 1.8]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.28, 16]} /><meshBasicMaterial color="#f2f2f2" side={2} /></mesh>
      <mesh position={[0, 0.001, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.16, 5]} /><meshBasicMaterial color="#1a3a8a" side={2} /></mesh>
    </group>)}
  </group>
);
/** Flying boat (Mariner-like): gull wing, two engines, boat hull. */
export const Boat: React.FC<{position?: V3; s?: number; rot?: V3; f?: number}> = ({position = [0, 0, 0], s = 1, rot = [0, 0, 0], f = 0}) => (
  <group position={position} scale={s} rotation={rot}>
    <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1.3]}><cylinderGeometry args={[0.4, 0.5, 4.6, 14]} /><T c="#5a6a80" /></mesh>
    <mesh position={[0.6, 0.6, 0]}><boxGeometry args={[1.1, 0.1, 7]} /><T c="#5a6a80" /></mesh>
    {[-1, 1].map((k) => <group key={k} position={[1.0, 0.55, k * 1.4]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.22, 0.22, 1, 10]} /><T c="#3a4a5a" /></mesh>
      <group position={[0.55, 0, 0]} rotation={[f * 1.3, 0, 0]}>{[0, 1, 2].map((i) => <mesh key={i} rotation={[(i * Math.PI * 2) / 3, 0, 0]}><boxGeometry args={[0.04, 1.0, 0.08]} /><T c="#1a1a1a" /></mesh>)}</group>
    </group>)}
    {[-1, 1].map((k) => <mesh key={'f' + k} position={[-2.2, 0.6, k * 0.8]} rotation={[0, 0, 0]}><boxGeometry args={[0.5, 0.9, 0.05]} /><T c="#5a6a80" /></mesh>)}
    <mesh position={[-2.2, 0.6, 0]}><boxGeometry args={[0.5, 0.05, 1.8]} /><T c="#5a6a80" /></mesh>
  </group>
);
/** Old cockpit compass: card spins wildly when crazy > 0. */
export const Compass: React.FC<{position?: V3; f: number; crazy?: number; s?: number}> = ({position = [0, 0, 0], f, crazy = 0, s = 1}) => {
  const tex = useMemo(() => canvasTex('compass', 512, 512, (c, w, h) => {
    c.fillStyle = '#101418'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8e0c8'; c.fillStyle = '#e8e0c8'; c.lineWidth = 4;
    c.beginPath(); c.arc(w / 2, h / 2, 230, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, r1 = i % 6 ? 215 : 195; c.beginPath(); c.moveTo(w / 2 + Math.sin(a) * r1, h / 2 - Math.cos(a) * r1); c.lineTo(w / 2 + Math.sin(a) * 228, h / 2 - Math.cos(a) * 228); c.stroke(); }
    c.font = 'bold 64px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle';
    [['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(([t, a]) => { const r = ((a as number) * Math.PI) / 180; c.fillStyle = t === 'N' ? '#ff4a3a' : '#e8e0c8'; c.fillText(t as string, w / 2 + Math.sin(r) * 150, h / 2 - Math.cos(r) * 150); });
  }), []);
  const ang = crazy * (Math.sin(f * 0.21) * 2.4 + Math.sin(f * 0.57) * 1.3 + f * 0.05);
  return (
    <group position={position} scale={s}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.15, 1.2, 0.3, 32]} /><T c="#2a2a2a" /></mesh>
      <mesh position={[0, 0, 0.16]} rotation={[0, 0, ang]}><circleGeometry args={[1.0, 48]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[0, 0.55, 0.18]}><coneGeometry args={[0.06, 0.2, 3]} /><meshBasicMaterial color="#ffcf4a" toneMapped={false} /></mesh>
      <mesh position={[0, 0, 0.2]}><circleGeometry args={[1.05, 48]} /><meshStandardMaterial color="#cfe8ff" transparent opacity={0.12} roughness={0.05} /></mesh>
    </group>
  );
};
/** Dark storm clouds layer. */
export const Storm: React.FC<{f: number; y?: number; n?: number; col?: string}> = ({f, y = 9, n = 30, col = '#3a4048'}) => (<>
  {Array.from({length: n}, (_, i) => <mesh key={i} position={[(random('cx' + i) - 0.5) * 60 + Math.sin(f * 0.01 + i) * 0.5, y + random('cy' + i) * 3, -random('cz' + i) * 50 + 5]}><sphereGeometry args={[2 + random('cr' + i) * 3, 12, 8]} /><meshStandardMaterial color={col} roughness={1} /></mesh>)}
</>);
/** Map with the Bermuda triangle (Miami, Bermuda, Puerto Rico). */
export const triangleTex = () => canvasTex('bermap', 1024, 1024, (c, w, h) => {
  c.fillStyle = '#1e4a6e'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2; for (let i = 0; i < w; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
  c.fillStyle = '#c8b27a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(380, 0); c.lineTo(330, 180); c.lineTo(250, 360); c.lineTo(220, 520); c.lineTo(160, 560); c.lineTo(120, 380); c.lineTo(0, 300); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(560, 850, 160, 30, 0.05, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(800, 880, 60, 18, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(320, 720, 150, 26, -0.2, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(760, 230, 10, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#ff3a2a'; c.lineWidth = 10; c.setLineDash([]); c.beginPath(); c.moveTo(230, 520); c.lineTo(760, 230); c.lineTo(800, 860); c.closePath(); c.stroke();
  c.fillStyle = 'rgba(255,40,30,.18)'; c.fill();
  c.fillStyle = '#fff'; c.font = 'bold 44px "DejaVu Sans"'; c.fillText('Mayami', 250, 560); c.fillText('Bermud', 700, 200); c.fillText('Puerto-Riko', 640, 940);
});
/** Voynich-like page: unreadable script + strange plant (or stars / bathers). */
export const voyPage = (kind: 'plant' | 'stars' | 'bath', seed = 1) => canvasTex('voy' + kind + seed, 768, 1024, (c, w, h) => {
  const rnd = (k: string) => random('vp' + kind + seed + k);
  c.fillStyle = '#e8d6a8'; c.fillRect(0, 0, w, h);
  const g = c.createRadialGradient(w / 2, h / 2, 200, w / 2, h / 2, 700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,60,20,.35)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.lineCap = 'round';
  const glyph = (x: number, y: number, k: string) => { const t = Math.floor(rnd(k) * 6); c.beginPath();
    if (t === 0) { c.arc(x, y, 7, 0, Math.PI * 2); } else if (t === 1) { c.moveTo(x - 6, y + 8); c.lineTo(x, y - 10); c.lineTo(x + 6, y + 8); } else if (t === 2) { c.arc(x, y, 7, Math.PI, 0); c.lineTo(x + 7, y + 10); }
    else if (t === 3) { c.moveTo(x - 7, y); c.quadraticCurveTo(x, y - 16, x + 7, y); c.moveTo(x, y - 8); c.lineTo(x, y + 10); } else if (t === 4) { c.arc(x - 4, y, 5, 0, Math.PI * 2); c.moveTo(x + 2, y); c.lineTo(x + 9, y - 12); } else { c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.bezierCurveTo(x, y, x, y, x - 4, y + 9); }
    c.stroke(); };
  const text = (y0: number, y1: number, x0 = 60, x1 = w - 60) => { for (let y = y0; y < y1; y += 40) { let x = x0; let n = 0; while (x < x1) { glyph(x, y, 'g' + y + '_' + n); x += 18; n++; if (rnd('s' + y + n) < 0.18) x += 20; } } };
  if (kind === 'plant') {
    text(60, 260);
    c.fillStyle = '#6a8a3a'; c.strokeStyle = '#2a3a1a';
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.35; c.beginPath(); c.ellipse(w / 2 + Math.cos(a) * 140, 560 + Math.sin(a) * 160, 70, 26, a, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.strokeStyle = '#4a5a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(w / 2, 900); c.lineTo(w / 2, 480); c.stroke();
    c.fillStyle = '#c84a4a'; c.beginPath(); c.arc(w / 2, 420, 50, 0, Math.PI * 2); c.fill(); c.fillStyle = '#3a5aa8'; c.beginPath(); c.arc(w / 2, 420, 22, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#8a5a2a'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w / 2, 900); c.quadraticCurveTo(w / 2 + (i - 4) * 30, 940, w / 2 + (i - 4) * 50, 990); c.stroke(); }
    c.lineWidth = 3; c.strokeStyle = '#3a2a1a'; text(300, 420, 60, 240);
  } else if (kind === 'stars') {
    text(60, 180); c.strokeStyle = '#3a2a1a';
    for (let r = 330; r > 60; r -= 90) { c.beginPath(); c.arc(w / 2, 600, r, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = '#d8a830'; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const x = w / 2 + Math.cos(a) * 280, y = 600 + Math.sin(a) * 280; c.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 9 : 22; c.lineTo(x + Math.cos(k * 0.628) * rr, y + Math.sin(k * 0.628) * rr); } c.fill(); }
    c.fillStyle = '#3a6ab0'; c.beginPath(); c.arc(w / 2, 600, 55, 0, Math.PI * 2); c.fill();
  } else {
    text(60, 200);
    c.fillStyle = '#5aa86a'; c.beginPath(); c.moveTo(60, 520); c.bezierCurveTo(250, 440, 500, 620, 710, 520); c.lineTo(710, 760); c.bezierCurveTo(500, 840, 250, 700, 60, 760); c.closePath(); c.fill();
    c.fillStyle = '#f0c8a8'; c.strokeStyle = '#3a2a1a';
    for (let i = 0; i < 5; i++) { const x = 140 + i * 120, y = 560 + (i % 2) * 40; c.beginPath(); c.arc(x, y - 40, 18, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.ellipse(x, y + 8, 24, 40, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.fillStyle = '#5aa86a'; c.beginPath(); c.moveTo(60, 600); c.bezierCurveTo(250, 560, 500, 680, 710, 600); c.lineTo(710, 760); c.lineTo(60, 760); c.closePath(); c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1;
    text(820, 980);
  }
});
/** Open book on a stand: two pages. */
export const Book: React.FC<{position?: V3; left: THREE.Texture; right: THREE.Texture; s?: number; open?: number}> = ({position = [0, 0, 0], left, right, s = 1, open = 1}) => {
  const a = (1 - open) * 1.4;
  return (
    <group position={position} scale={s}>
      <mesh position={[0, -0.04, 0]}><boxGeometry args={[1.6, 0.06, 1.1]} /><T c="#6a3a1a" /></mesh>
      <group rotation={[0, 0, a]}><mesh position={[-0.39, 0.02, 0]} rotation={[-Math.PI / 2, 0.08, 0]}><planeGeometry args={[0.76, 1.02]} /><meshBasicMaterial map={left} toneMapped={false} side={2} /></mesh></group>
      <group rotation={[0, 0, -a]}><mesh position={[0.39, 0.02, 0]} rotation={[-Math.PI / 2, -0.08, 0]}><planeGeometry args={[0.76, 1.02]} /><meshBasicMaterial map={right} toneMapped={false} side={2} /></mesh></group>
    </group>
  );
};

/** Moai: long-faced stone head-and-torso statue. walk -1..1 rocks it side to side. */
export const Moai: React.FC<{position?: V3; rot?: number; s?: number; walk?: number; hat?: boolean; c?: string}> = ({position = [0, 0, 0], rot = 0, s = 1, walk = 0, hat, c = STONE}) => (
  <group position={position} rotation={[0, rot, 0]} scale={s}>
    <group rotation={[0, walk * 0.12, walk * 0.12]} position={[walk * 0.15, 0, 0]}>
      <mesh position={[0, 1.2, 0]}><boxGeometry args={[1.4, 2.4, 1.0]} /><T c={c} /></mesh>
      <mesh position={[0, 3.3, 0.05]}><boxGeometry args={[1.25, 1.9, 1.05]} /><T c={c} /></mesh>
      <mesh position={[0, 3.55, 0.6]}><boxGeometry args={[1.3, 0.28, 0.3]} /><T c={c} /></mesh>
      <mesh position={[0, 3.05, 0.66]} rotation={[0.18, 0, 0]}><boxGeometry args={[0.28, 0.9, 0.36]} /><T c={c} /></mesh>
      <mesh position={[0, 2.5, 0.6]}><boxGeometry args={[0.7, 0.12, 0.12]} /><T c="#3a3832" /></mesh>
      <mesh position={[0, 2.25, 0.5]}><boxGeometry args={[0.9, 0.4, 0.3]} /><T c={c} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.68, 3.2, 0.05]}><boxGeometry args={[0.12, 1.1, 0.3]} /><T c={c} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={'h' + k} position={[k * 0.45, 1.0, 0.51]} rotation={[0, 0, k * 0.2]}><boxGeometry args={[0.18, 0.9, 0.04]} /><T c="#5a5650" /></mesh>)}
      {[-1, 1].map((k) => <mesh key={'e' + k} position={[k * 0.3, 3.35, 0.56]}><boxGeometry args={[0.32, 0.18, 0.06]} /><T c="#2a2824" /></mesh>)}
      {hat ? <mesh position={[0, 4.45, 0.05]}><cylinderGeometry args={[0.55, 0.6, 0.5, 18]} /><T c="#9a4a2a" /></mesh> : null}
    </group>
  </group>
);
/** Grassy island with a beach ring. */
export const Island: React.FC<{r?: number}> = ({r = 30}) => (<>
  <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[r, r + 4, 0.6, 48]} /><T c="#d8c890" /></mesh>
  <mesh position={[0, 0.0, 0]}><cylinderGeometry args={[r - 3, r, 0.5, 48]} /><T c="#6a9a4a" /></mesh>
  {Array.from({length: 14}, (_, i) => { const a = random('hl' + i) * Math.PI * 2, rr = 8 + random('hr' + i) * (r - 14); return <mesh key={i} position={[Math.cos(a) * rr, 0, Math.sin(a) * rr]} scale={[1, 0.35, 1]}><sphereGeometry args={[2 + random('hs' + i) * 3, 14, 8]} /><T c="#5a8a3e" /></mesh>; })}
</>);
/** Rope between two points (thin cylinder). */
export const Rope: React.FC<{a: V3; b: V3; c?: string}> = ({a, b, c = '#c8a870'}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b); const mid = va.clone().add(vb).multiplyScalar(0.5); const len = va.distanceTo(vb);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={mid} quaternion={q}><cylinderGeometry args={[0.03, 0.03, len, 6]} /><T c={c} /></mesh>;
};
export const ease01 = (f: number, a: number, b: number) => smooth(clamp01((f - a) / (b - a)));
