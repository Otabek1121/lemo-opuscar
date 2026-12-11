// The 13 shots of "Osmondan qulagan qiz" (Juliane Koepcke, 1971), built in three.js. Each shot gets its local frame f and length d.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {Atmos, CameraRig, canvasTex, Dust, lerp, prog, Puff, Shaft, speckle, Sun, V3} from '../kit';
import {Actor} from './cast';

export type ShotProps = {f: number; d: number};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const T = (f: number) => f / 30;

// ---------- shared pieces ----------
const MUSTARD = '#c9962e';

/** A row of three 1970s airline seats. */
const SeatRow: React.FC<{position?: V3; rotation?: V3; seats?: number}> = ({position = [0, 0, 0], rotation = [0, 0, 0], seats = 3}) => (
  <group position={position} rotation={rotation}>
    {Array.from({length: seats}, (_, i) => (
      <group key={i} position={[(i - (seats - 1) / 2) * 0.52, 0, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[0.48, 0.12, 0.48]} /><meshStandardMaterial color={MUSTARD} roughness={0.8} /></mesh>
        <mesh position={[0, 0.85, -0.22]} rotation={[-0.15, 0, 0]} castShadow><boxGeometry args={[0.46, 0.75, 0.1]} /><meshStandardMaterial color={MUSTARD} roughness={0.8} /></mesh>
        <mesh position={[0, 1.18, -0.27]} castShadow><boxGeometry args={[0.36, 0.14, 0.12]} /><meshStandardMaterial color="#f2ece0" roughness={0.9} /></mesh>
        <mesh position={[0.25, 0.62, 0]}><boxGeometry args={[0.04, 0.05, 0.42]} /><meshStandardMaterial color="#5a4a3a" /></mesh>
      </group>
    ))}
    <mesh position={[0, 0.2, 0]}><boxGeometry args={[seats * 0.52, 0.06, 0.06]} /><meshStandardMaterial color="#888" metalness={0.8} roughness={0.3} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * seats * 0.2, 0.1, 0]}><boxGeometry args={[0.05, 0.22, 0.4]} /><meshStandardMaterial color="#777" metalness={0.8} /></mesh>)}
  </group>
);

/** Juliane sitting strapped in the middle seat. */
const SeatedGirl: React.FC<{f: number; wind?: number; who?: 'juliane' | 'juliane_hurt'}> = ({f, wind = 0, who = 'juliane'}) => (
  <Actor who={who} act="sit" t={T(f)} position={[0, 0.0, 0.08]}
    pose={{crouch: 0.62, lean: -0.1, armL: 0.4 + wind * Math.sin(f * 0.9) * 0.6, armR: 0.4 + wind * Math.sin(f * 1.1 + 1) * 0.6, armLSide: 0.2 + wind * 0.5, armRSide: 0.2 + wind * 0.5, elbowL: 0.6, elbowR: 0.6, headPitch: wind * Math.sin(f * 0.7) * 0.2}} />
);

const canopyTex = () => canvasTex('canopy', 1024, 1024, (c, w, h) => {
  c.fillStyle = '#2f5a2a'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    const x = random('cx' + i) * w, y = random('cy' + i) * h, r = 6 + random('cr' + i) * 26;
    c.fillStyle = ['#3d7034', '#2a4f26', '#4f8a3e', '#5f9a44', '#24461f'][i % 5];
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
}, [8, 8]);

/** Endless rainforest canopy seen from above, with a winding river. */
const Canopy: React.FC<{y?: number; river?: boolean}> = ({y = 0, river = false}) => {
  const tex = canopyTex();
  const riverTex = canvasTex('riverp', 512, 2048, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = '#8a7048'; c.lineWidth = 46; c.lineCap = 'round';
    c.beginPath(); c.moveTo(w * 0.5, 0);
    for (let yy = 0; yy <= h; yy += 32) c.lineTo(w * (0.5 + 0.3 * Math.sin(yy * 0.004) + 0.08 * Math.sin(yy * 0.017)), yy);
    c.stroke(); c.strokeStyle = '#a88a5a'; c.lineWidth = 30; c.stroke();
  });
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1200, 1200]} /><meshStandardMaterial map={tex} roughness={1} /></mesh>
      {river && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}><planeGeometry args={[220, 900]} /><meshStandardMaterial map={riverTex} transparent roughness={0.3} metalness={0.1} /></mesh>}
      {Array.from({length: 160}, (_, i) => (
        <mesh key={i} position={[(random('bx' + i) - 0.5) * 300, 2 + random('by' + i) * 4, (random('bz' + i) - 0.5) * 300]}>
          <icosahedronGeometry args={[4 + random('br' + i) * 6, 1]} />
          <meshStandardMaterial color={['#3d7034', '#2a4f26', '#4f8a3e', '#5f9a44'][i % 4]} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
};

/** Grey storm clouds around a point, drifting. */
const StormClouds: React.FC<{f: number; n?: number; spread?: number; center?: V3; dark?: number; seed?: string}> = ({f, n = 40, spread = 40, center = [0, 0, 0], dark = 0.5, seed = 'sc'}) => (
  <group position={center}>
    {Array.from({length: n}, (_, i) => (
      <Puff key={i} position={[(random(seed + 'x' + i) - 0.5) * spread + Math.sin(f * 0.01 + i) * 0.5, (random(seed + 'y' + i) - 0.5) * spread * 0.4, (random(seed + 'z' + i) - 0.5) * spread]}
        r={3 + random(seed + 'r' + i) * 6} opacity={0.85} color={new THREE.Color('#9aa0a8').lerp(new THREE.Color('#2a2e36'), dark * random(seed + 'd' + i)).getStyle()} />
    ))}
  </group>
);

/** Lockheed Electra-like four-engine turboprop. */
const Electra: React.FC<{position: V3; rotation?: V3; scale?: number; f: number; broken?: number}> = ({position, rotation = [0, 0, 0], scale = 1, f, broken = 0}) => {
  const body = '#d8dcdf', stripe = '#2a5a9a';
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[broken * -0.6, -broken * 0.4, broken * 0.8]} rotation={[broken * 0.3, 0, broken * 0.4]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 6, 20]} /><meshStandardMaterial color={body} metalness={0.6} roughness={0.35} /></mesh>
        <mesh position={[0, 0, -3.3]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.55, 0.9, 20]} /><meshStandardMaterial color={body} metalness={0.6} roughness={0.35} /></mesh>
        <mesh position={[0.56, 0.05, 0]} rotation={[0, 0, 0]}><boxGeometry args={[0.02, 0.12, 6]} /><meshStandardMaterial color={stripe} /></mesh>
        <mesh position={[-0.56, 0.05, 0]}><boxGeometry args={[0.02, 0.12, 6]} /><meshStandardMaterial color={stripe} /></mesh>
        {/* wings with four engines */}
        <mesh position={[0, -0.2, -0.6]}><boxGeometry args={[9, 0.12, 1.4]} /><meshStandardMaterial color={body} metalness={0.6} roughness={0.35} /></mesh>
        {[-3.2, -1.7, 1.7, 3.2].map((x, i) => (
          <group key={i} position={[x, -0.15, -1.3]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.22, 0.25, 1.4, 12]} /><meshStandardMaterial color="#b8bcc0" metalness={0.7} roughness={0.3} /></mesh>
            <group position={[0, 0, -0.75]} rotation={[0, 0, f * 1.3 + i]}>
              {[0, 1, 2, 3].map((b) => <mesh key={b} rotation={[0, 0, b * Math.PI / 2]} position={[0, 0, 0]}><boxGeometry args={[0.08, 1.3, 0.02]} /><meshStandardMaterial color="#2a2a2a" transparent opacity={0.45} /></mesh>)}
            </group>
          </group>
        ))}
      </group>
      {/* tail section: drifts away when broken */}
      <group position={[0, broken * 0.8, 3.6 + broken * 2.5]} rotation={[broken * -0.8, broken * 0.5, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.25, 2, 16]} /><meshStandardMaterial color={body} metalness={0.6} roughness={0.35} /></mesh>
        <mesh position={[0, 0.8, 0.6]}><boxGeometry args={[0.08, 1.4, 1]} /><meshStandardMaterial color={stripe} /></mesh>
        <mesh position={[0, 0.1, 0.7]}><boxGeometry args={[3, 0.08, 0.8]} /><meshStandardMaterial color={body} metalness={0.6} /></mesh>
      </group>
    </group>
  );
};

/** Jagged lightning bolt from top to bottom, regenerated per seed. */
const Bolt: React.FC<{from: V3; to: V3; seed: string; opacity: number}> = ({from, to, seed, opacity}) => {
  const pts = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to); const out: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) { const p = a.clone().lerp(b, i / 12); if (i && i < 12) p.add(new THREE.Vector3((random(seed + i) - 0.5) * 3, 0, (random(seed + 'z' + i) - 0.5) * 2)); out.push(p); }
    return out;
  }, [seed, from[0], to[0]]);
  if (opacity <= 0) return null;
  return (
    <group>
      {pts.slice(1).map((p, i) => {
        const q = pts[i]; const mid = q.clone().add(p).multiplyScalar(0.5); const len = q.distanceTo(p);
        const dir = p.clone().sub(q).normalize(); const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        return <mesh key={i} position={mid} quaternion={quat}><cylinderGeometry args={[0.12, 0.12, len, 6]} /><meshBasicMaterial color="#eef4ff" transparent opacity={opacity} toneMapped={false} fog={false} /></mesh>;
      })}
    </group>
  );
};

// ---------- jungle ----------
const barkTex = () => canvasTex('bark', 256, 512, (c, w, h) => {
  speckle(c, w, h, '#5a4632', ['#3a2a1e', '#6e5a42', '#4a5a30'], 5000, 'bk');
  c.strokeStyle = 'rgba(30,20,10,0.4)'; c.lineWidth = 3;
  for (let x = 0; x < w; x += 18) { c.beginPath(); c.moveTo(x + random('bkx' + x) * 8, 0); c.bezierCurveTo(x - 6, h * 0.3, x + 10, h * 0.6, x, h); c.stroke(); }
}, [2, 3]);
const leafColors = ['#2e5a26', '#3d7034', '#4f8a3e', '#24461f', '#5f9a44'];

const GiantTree: React.FC<{position: V3; s?: number; k: string}> = ({position, s = 1, k}) => (
  <group position={position} scale={s}>
    <mesh position={[0, 8, 0]} castShadow receiveShadow><cylinderGeometry args={[0.55, 0.9, 16, 14]} /><meshStandardMaterial map={barkTex()} roughness={1} /></mesh>
    {/* buttress roots */}
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[Math.cos(i * 1.26 + random(k)) * 0.8, 0.8, Math.sin(i * 1.26 + random(k)) * 0.8]} rotation={[0, -(i * 1.26 + random(k)), 0]} castShadow>
        <boxGeometry args={[1.2, 1.6, 0.12]} /><meshStandardMaterial map={barkTex()} roughness={1} />
      </mesh>
    ))}
    {Array.from({length: 6}, (_, i) => (
      <mesh key={'c' + i} position={[(random(k + 'cx' + i) - 0.5) * 5, 15 + random(k + 'cy' + i) * 3, (random(k + 'cz' + i) - 0.5) * 5]} castShadow>
        <icosahedronGeometry args={[2.2 + random(k + 'cr' + i) * 1.5, 1]} /><meshStandardMaterial color={leafColors[i % 5]} roughness={0.9} flatShading />
      </mesh>
    ))}
  </group>
);

const Liana: React.FC<{position: V3; len: number; f: number; k: string}> = ({position, len, f, k}) => (
  <group position={position} rotation={[Math.sin(f * 0.02 + random(k) * 6) * 0.03, 0, Math.sin(f * 0.015 + random(k) * 4) * 0.04]}>
    <mesh position={[0, -len / 2, 0]}><cylinderGeometry args={[0.025, 0.035, len, 6]} /><meshStandardMaterial color="#4a5a2a" roughness={1} /></mesh>
    {Array.from({length: Math.floor(len * 1.5)}, (_, i) => (
      <mesh key={i} position={[0.05 * (i % 2 ? 1 : -1), -i * 0.66 - 0.3, 0]} rotation={[0, i, 0.6 * (i % 2 ? 1 : -1)]}><planeGeometry args={[0.18, 0.1]} /><meshStandardMaterial color="#5f9a44" side={THREE.DoubleSide} /></mesh>
    ))}
  </group>
);

const Fern: React.FC<{position: V3; s?: number; k: string; f?: number}> = ({position, s = 1, k, f = 0}) => (
  <group position={position} scale={s} rotation={[0, random(k) * 6, 0]}>
    {Array.from({length: 9}, (_, i) => (
      <mesh key={i} rotation={[-0.9 - random(k + i) * 0.4 + Math.sin(f * 0.04 + i) * 0.03, (i / 9) * Math.PI * 2, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[0.22, 1.1]} />
        <meshStandardMaterial color={leafColors[(i + 1) % 5]} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
    ))}
  </group>
);

const Jungle: React.FC<{f: number; light?: string; haze?: string; dense?: number; seed?: string; noCenter?: boolean}> = ({f, light = '#ffe6a0', haze = '#3e5a3a', dense = 1, seed = 'j', noCenter = true}) => {
  const ground = canvasTex('jground', 512, 512, (c, w, h) => speckle(c, w, h, '#3a3020', ['#2a2216', '#4a5a2a', '#5a4a30', '#6a5a3a'], 16000, 'jg'), [12, 12]);
  const trees = useMemo(() => Array.from({length: Math.round(26 * dense)}, (_, i) => {
    let x = (random(seed + 'tx' + i) - 0.5) * 40, z = -random(seed + 'tz' + i) * 40 + 6;
    if (noCenter && Math.abs(x) < 2.5 && z > -8) x += Math.sign(x || 1) * 3.5;
    return {x, z, s: 0.7 + random(seed + 'ts' + i) * 0.7};
  }), [seed, dense, noCenter]);
  return (
    <group>
      <Atmos bg={haze} fog={0.06} />
      <hemisphereLight args={['#c8e0a0', '#2a2416', 0.7]} />
      <Sun pos={[4, 30, -6]} intensity={2.2} color={light} size={20} target={[0, 0, -4]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow><planeGeometry args={[120, 120]} /><meshStandardMaterial map={ground} roughness={1} /></mesh>
      {trees.map((t, i) => <GiantTree key={i} position={[t.x, 0, t.z]} s={t.s} k={seed + i} />)}
      {Array.from({length: Math.round(30 * dense)}, (_, i) => <Fern key={'f' + i} position={[(random(seed + 'fx' + i) - 0.5) * 14, 0, 3 - random(seed + 'fz' + i) * 18]} s={0.6 + random(seed + 'fs' + i) * 0.9} k={seed + 'f' + i} f={f} />)}
      {Array.from({length: Math.round(14 * dense)}, (_, i) => <Liana key={'l' + i} position={[(random(seed + 'lx' + i) - 0.5) * 12, 9, 2 - random(seed + 'lz' + i) * 14]} len={4 + random(seed + 'll' + i) * 5} f={f} k={seed + 'l' + i} />)}
      {[[-2, 6, -6], [2.5, 6, -9], [0, 6, -3]].map((p, i) => <Shaft key={'s' + i} position={p as V3} rotation={[0.25, 0, 0.15 * (i - 1)]} length={14} radius={0.9} opacity={0.09} color={light} />)}
      <Dust f={f} count={500} box={[10, 5, 10]} center={[0, 2, -3]} color="#fff2c0" size={0.02} fall={0.0004} seed={seed + 'd'} opacity={0.5} />
    </group>
  );
};

const waterTex = () => canvasTex('creek', 512, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#5a4a2a'); g.addColorStop(0.5, '#7a6a42'); g.addColorStop(1, '#5a4a2a');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,240,200,${0.08 + random('wv' + i) * 0.2})`; c.fillRect(random('wx' + i) * w, random('wy' + i) * h, 2, 10 + random('wl' + i) * 40); }
}, [2, 6]);

const Creek: React.FC<{f: number; width?: number}> = ({f, width = 3.2}) => {
  const tex = waterTex();
  tex.offset.set(0, f * 0.01);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -10]}><planeGeometry args={[width, 60]} /><meshPhysicalMaterial map={tex} roughness={0.08} metalness={0.1} clearcoat={1} transparent opacity={0.92} /></mesh>
      {Array.from({length: 40}, (_, i) => (
        <mesh key={i} position={[(random('stx' + i) - 0.5) * width * 1.3, 0.05, 4 - random('stz' + i) * 30]} scale={[1, 0.5, 1.2]} castShadow>
          <icosahedronGeometry args={[0.12 + random('sts' + i) * 0.25, 0]} /><meshStandardMaterial color={['#6a6258', '#8a8072', '#5a5248'][i % 3]} roughness={0.7} flatShading />
        </mesh>
      ))}
      {[[-1.4, -3, 0.4], [1.2, -9, -0.5]].map(([x, z, r], i) => <mesh key={'log' + i} position={[x, 0.15, z]} rotation={[0, r, Math.PI / 2]} castShadow><cylinderGeometry args={[0.18, 0.22, 3.4, 10]} /><meshStandardMaterial map={barkTex()} /></mesh>)}
    </group>
  );
};

const Flies: React.FC<{f: number; center: V3; n?: number}> = ({f, center, n = 10}) => (
  <group position={center}>
    {Array.from({length: n}, (_, i) => (
      <mesh key={i} position={[Math.sin(f * 0.21 + i * 1.7) * 0.25, Math.sin(f * 0.17 + i) * 0.15, Math.cos(f * 0.19 + i * 2.3) * 0.25]}>
        <sphereGeometry args={[0.012, 6, 4]} /><meshBasicMaterial color="#111" />
      </mesh>
    ))}
  </group>
);

const Hut: React.FC<{position: V3; rotation?: number}> = ({position, rotation = 0}) => (
  <group position={position} rotation={[0, rotation, 0]}>
    {[[-1.4, -1], [1.4, -1], [-1.4, 1], [1.4, 1]].map(([x, z], i) => <mesh key={i} position={[x, 1.1, z]} castShadow><cylinderGeometry args={[0.07, 0.08, 2.2, 8]} /><meshStandardMaterial map={barkTex()} /></mesh>)}
    <mesh position={[0, 0.5, 0]} receiveShadow castShadow><boxGeometry args={[3, 0.1, 2.2]} /><meshStandardMaterial color="#7a6040" roughness={0.9} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[0, 2.6, s * 0.65]} rotation={[s * 0.75, 0, 0]} castShadow><boxGeometry args={[3.6, 0.12, 1.9]} /><meshStandardMaterial color="#b89a5a" roughness={1} /></mesh>)}
  </group>
);

const Boat: React.FC<{position: V3; rotation?: number; f: number}> = ({position, rotation = 0, f}) => (
  <group position={[position[0], position[1] + Math.sin(f * 0.06) * 0.02, position[2]]} rotation={[0, rotation, Math.sin(f * 0.05) * 0.02]}>
    <mesh castShadow><boxGeometry args={[0.9, 0.35, 4.2]} /><meshStandardMaterial color="#6a4a2a" roughness={0.8} /></mesh>
    <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.75, 0.2, 4]} /><meshStandardMaterial color="#3a2818" /></mesh>
    <mesh position={[0, 0.35, 2.2]} castShadow><boxGeometry args={[0.3, 0.4, 0.35]} /><meshStandardMaterial color="#2a2a2e" metalness={0.5} /></mesh>
    <mesh position={[0, -0.05, 2.45]}><boxGeometry args={[0.06, 0.6, 0.06]} /><meshStandardMaterial color="#222" /></mesh>
  </group>
);

const Can: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow><boxGeometry args={[0.2, 0.28, 0.12]} /><meshStandardMaterial color="#b8302a" metalness={0.4} roughness={0.5} /></mesh>
    <mesh position={[0.06, 0.17, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.02, 0.02, 0.1, 8]} /><meshStandardMaterial color="#888" metalness={0.8} /></mesh>
  </group>
);

// ---------- 1: falling through the storm (hook) ----------
export const S1: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const y = lerp(60, 34, t);
  const spin = f * 0.035;
  return (
    <>
      <CameraRig t={t} from={[3.6, y + 2.2, 5.2]} to={[2.8, y + 2.6, 4.2]} look={[0, y + 0.6, 0]} fov={40} f={f} shake={0.02} seed="fall" />
      <Atmos bg="#8a96a2" fog={0.012} />
      <hemisphereLight args={['#dfe8f0', '#3a4a3a', 1.5]} />
      <Sun pos={[-6, 80, 4]} intensity={1.6} color="#dfe6ef" size={12} target={[0, y, 0]} />
      <group position={[0, y, 0]} rotation={[0.4 * Math.sin(f * 0.04), spin, 0.25 * Math.sin(f * 0.03)]}>
        <SeatRow />
        <SeatedGirl f={f} wind={1} />
      </group>
      <StormClouds f={f} n={30} spread={30} center={[0, y + 10 - f * 0.18, -16]} seed="s1a" />
      <StormClouds f={f} n={20} spread={24} center={[0, y - 16 + f * 0.05, -10]} seed="s1b" dark={0.2} />
      <Canopy y={0} />
      {Array.from({length: 40}, (_, i) => {
        const age = ((f * 0.05 + random('rs' + i)) % 1);
        return <mesh key={i} position={[(random('rx' + i) - 0.5) * 8, y - 6 + age * 14, (random('rz' + i) - 0.5) * 8]}><boxGeometry args={[0.01, 0.6, 0.01]} /><meshBasicMaterial color="#dfe6ef" transparent opacity={0.4} /></mesh>;
      })}
    </>
  );
};

// ---------- 2: the cabin, Christmas Eve ----------
const Cabin: React.FC<{f: number; storm?: number}> = ({f, storm = 0}) => {
  const wall = canvasTex('cabinwall', 256, 256, (c, w, h) => speckle(c, w, h, '#e8e2d4', ['#d8d0c0', '#f2ece0'], 3000, 'cw'));
  const carpet = canvasTex('carpet', 256, 256, (c, w, h) => speckle(c, w, h, '#6a3a2a', ['#5a2a1e', '#7a4a32'], 6000, 'cp'), [2, 10]);
  const flash = storm > 0 ? (Math.sin(f * 1.7) > 0.93 ? 1 : 0) * storm : 0;
  return (
    <group>
      <Atmos bg="#1a1e24" fog={0.04} />
      <hemisphereLight args={['#fff4e0', '#3a2a20', 0.9 - storm * 0.4]} />
      <pointLight position={[0, 2.1, 1]} intensity={3} color="#ffe8c8" distance={8} />
      <pointLight position={[0, 2.1, -3]} intensity={3} color="#ffe8c8" distance={8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, -4]}><planeGeometry args={[3.6, 20]} /><meshStandardMaterial map={carpet} roughness={1} /></mesh>
      {/* curved cabin shell */}
      <mesh position={[0, 1.1, -4]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.85, 1.85, 20, 32, 1, true, Math.PI * 0.1, Math.PI * 1.8]} /><meshStandardMaterial map={wall} side={THREE.BackSide} roughness={0.9} /></mesh>
      {/* oval windows, daylight that turns to storm */}
      {[-1, 1].flatMap((s) => Array.from({length: 8}, (_, i) => (
        <mesh key={s + ':' + i} position={[s * 1.72, 1.35, 1.5 - i * 1.1]} rotation={[0, -s * Math.PI / 2, 0]} scale={[0.7, 1, 1]}>
          <circleGeometry args={[0.2, 24]} />
          <meshBasicMaterial color={new THREE.Color('#cfe4f5').lerp(new THREE.Color('#3a4048'), storm).lerp(new THREE.Color('#ffffff'), flash)} toneMapped={false} />
        </mesh>
      )))}
      {/* overhead bins */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 1.25, 2.25, -4]}><boxGeometry args={[0.7, 0.4, 20]} /><meshStandardMaterial color="#efe8da" roughness={0.6} /></mesh>)}
      {Array.from({length: 7}, (_, i) => [-1, 1].map((s) => <SeatRow key={i + ':' + s} position={[s * 0.95, 0, 1.6 - i * 1.1]} seats={2} />))}
      {flash > 0 && <pointLight position={[1.8, 1.4, 0]} intensity={40 * flash} color="#dfe8ff" distance={10} />}
    </group>
  );
};

const Gift: React.FC<{position: V3; rotation?: number}> = ({position, rotation = 0}) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh castShadow><boxGeometry args={[0.3, 0.16, 0.22]} /><meshStandardMaterial color="#c4302a" roughness={0.5} /></mesh>
    <mesh><boxGeometry args={[0.04, 0.165, 0.225]} /><meshStandardMaterial color="#f2d060" metalness={0.5} /></mesh>
    <mesh><boxGeometry args={[0.305, 0.165, 0.04]} /><meshStandardMaterial color="#f2d060" metalness={0.5} /></mesh>
    <mesh position={[0, 0.1, 0]}><torusGeometry args={[0.04, 0.012, 6, 12]} /><meshStandardMaterial color="#f2d060" metalness={0.5} /></mesh>
  </group>
);

export const S2: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <CameraRig t={t} from={[0.25, 1.45, 3.9]} to={[0.45, 1.3, 2.9]} look={[0.95, 1.0, 1.6]} lookTo={[0.95, 1.05, 1.6]} fov={40} f={f} shake={0.002} />
      <Cabin f={f} />
      <group position={[0.95, 0, 1.6]}>
        <Actor who="juliane" act="sit" t={T(f)} position={[0.26, 0, 0.08]} rotation={0} pose={{crouch: 0.62, armL: 0.7, armR: 0.7, elbowL: 1.2, elbowR: 1.2, headYaw: -0.35 + Math.sin(f * 0.03) * 0.1, mouth: Math.max(0, Math.sin(f * 0.3)) * 0.3}} />
        <Actor who="mother" act="sit" t={T(f) + 1} position={[-0.26, 0, 0.08]} rotation={0} pose={{crouch: 0.62, armL: 0.6, armR: 0.9 + Math.sin(f * 0.08) * 0.1, elbowL: 1.1, elbowR: 1.0, headYaw: 0.35, mouth: Math.max(0, Math.sin(f * 0.25 + 1)) * 0.3}} />
        <Gift position={[0.26, 0.7, 0.32]} rotation={0.2} />
      </group>
    </>
  );
};

// ---------- 3: the plane flies into the storm ----------
export const S3: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const flick = Math.sin(f * 0.9) > 0.9 ? 1 : 0;
  return (
    <>
      <CameraRig t={t} from={[6, 1.6, 9]} to={[4, 1, 4]} look={[0, 0, -2]} lookTo={[0, 0, -9]} fov={42} f={f} shake={0.01} />
      <Atmos bg="#3e4854" fog={0.015} />
      <hemisphereLight args={['#c8d0dc', '#2a3a2a', 1.4]} />
      <pointLight position={[4, 4, 4 - t * 10]} intensity={30} color="#dfe6ef" distance={20} />
      <Sun pos={[10, 40, 10]} intensity={1.2} color="#c8d0dc" size={30} />
      <Electra position={[0, Math.sin(f * 0.15) * 0.15, -t * 10]} rotation={[0.03 * Math.sin(f * 0.2), 0, 0.05 * Math.sin(f * 0.13)]} f={f} />
      <StormClouds f={f} n={60} spread={70} center={[0, 6, -30]} dark={0.9} seed="s3" />
      <StormClouds f={f} n={20} spread={40} center={[0, -10, -10]} dark={0.6} seed="s3b" />
      {flick > 0 && <pointLight position={[-8, 14, -26]} intensity={900} color="#dfe8ff" distance={0} decay={0} />}
      <Canopy y={-40} />
    </>
  );
};

// ---------- 4: lightning, the plane breaks apart ----------
export const S4: React.FC<ShotProps> = ({f, d}) => {
  const strike = Math.round(d * 0.22);
  const after = clamp01((f - strike) / (d * 0.7));
  const bolt = f >= strike - 1 && f < strike + 8 ? 1 - (f - strike) / 9 : 0;
  return (
    <>
      <CameraRig t={after} from={[6, 1.5, 9]} to={[7, 2.5, 12]} look={[0, 0, 0]} fov={42} f={f} shake={0.02 + bolt * 0.25} seed="s4" />
      <Atmos bg={bolt > 0.5 ? '#cfd8ea' : '#20262e'} fog={0.025} />
      <hemisphereLight args={['#9aa4b0', '#1a2a1a', 0.8 + bolt * 3]} />
      <Sun pos={[10, 40, 10]} intensity={1.2} color="#c8d0dc" size={30} />
      <Bolt from={[-2, 30, -6]} to={[1.5, 0.2, -0.8]} seed={'b' + Math.floor(f / 3)} opacity={bolt} />
      {bolt > 0 && <pointLight position={[1, 1, -1]} intensity={bolt * 600} color="#e8f0ff" distance={0} decay={0} />}
      <Electra position={[0, -after * 3, 0]} rotation={[after * 0.4, 0, after * 0.6]} f={f} broken={after} />
      {after > 0 && Array.from({length: 40}, (_, i) => (
        <mesh key={i} position={[(random('dx' + i) - 0.5) * after * 12, -after * (2 + random('dy' + i) * 5), (random('dz' + i) - 0.5) * after * 10]} rotation={[after * 9 * random('r' + i), after * 7, 0]}>
          <boxGeometry args={[0.2 + random('ds' + i) * 0.4, 0.03, 0.2]} /><meshStandardMaterial color={i % 4 ? '#c8ccd0' : MUSTARD} metalness={0.5} />
        </mesh>
      ))}
      {after > 0.1 && <SeatRow position={[1, -after * 6, 1 + after * 3]} rotation={[after * 6, after * 4, after * 2]} />}
      <StormClouds f={f} n={50} spread={60} center={[0, 4, -20]} dark={0.9} seed="s4" />
    </>
  );
};

// ---------- 5: strapped to her seat, falling ----------
export const S5: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const y = lerp(28, 12, t);
  return (
    <>
      <CameraRig t={t} from={[0.2, y + 3.2, 0.6]} to={[0.2, y + 2.6, 0.5]} look={[0, y, 0]} fov={46} f={f} shake={0.03} seed="s5" />
      <Atmos bg="#7a8a7a" fog={0.015} />
      <hemisphereLight args={['#c8d4c0', '#1a2a1a', 1]} />
      <Sun pos={[-6, 80, 4]} intensity={1.8} color="#e8efe0" size={12} target={[0, y, 0]} />
      <group position={[0, y, 0]} rotation={[-0.5 + Math.sin(f * 0.05) * 0.2, f * 0.05, Math.sin(f * 0.04) * 0.3]}>
        <SeatRow />
        <SeatedGirl f={f} wind={1} />
      </group>
      <Canopy y={0} />
      <StormClouds f={f} n={14} spread={20} center={[0, y + 8 + f * 0.1, 0]} dark={0.3} seed="s5" />
    </>
  );
};

// ---------- 6: wakes up on the jungle floor, alone ----------
export const S6: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const up = clamp01((f - d * 0.35) / (d * 0.5));
  return (
    <>
      <CameraRig t={t} from={[0, 6, 2]} to={[1.6, 1.4, 3.2]} look={[0, 0.3, 0]} lookTo={[0, 0.6, 0]} fov={38} f={f} />
      <Jungle f={f} seed="j6" />
      <SeatRow position={[0.8, 0.1, -0.4]} rotation={[0.2, 0.6, 1.2]} />
      <Actor who="juliane_hurt" act={up > 0.5 ? 'idle' : 'lie'} t={T(f)} position={[0, 0, 0.4]} rotation={-0.3}
        pose={{crouch: 0.9 - up * 0.4, lean: 0.5 - up * 0.5, headPitch: 0.4 - up * 0.6, headYaw: Math.sin(f * 0.05) * 0.4 * up, armL: 0.9, elbowL: 1.6, armR: 0.3, blink: up < 0.15}} />
    </>
  );
};

// ---------- 7: father's lesson: find water, follow it downstream ----------
export const S7: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <CameraRig t={t} from={[1.4, 1.3, 2.6]} to={[0.6, 1.0, 2.0]} look={[-1.1, 0.6, 0.1]} lookTo={[-1.0, 0.5, -1.5]} fov={38} f={f} />
      <Jungle f={f} seed="j7" light="#fff0b0" />
      <Creek f={f} />
      <Actor who="juliane_hurt" act="kneel" t={T(f)} position={[-1.2, 0, 0.2]} rotation={Math.PI / 2 + 0.3}
        pose={{crouch: 1, lean: 0.5, armR: 1.4, elbowR: 0.4, armL: 0.9, elbowL: 1.5, headPitch: 0.4}} />
    </>
  );
};

// ---------- 8: walking downstream, day after day ----------
export const S8: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const z = lerp(2, -3, t);
  return (
    <>
      <CameraRig t={t} from={[0.4, 1.1, z + 3.6]} to={[0.4, 1.1, z + 3.2]} look={[0, 0.9, z]} fov={40} f={f} shake={0.004} />
      <Jungle f={f} seed="j8" light="#ffd890" />
      <Creek f={f} />
      <Actor who="juliane_hurt" act="walk" t={T(f) * 0.8} position={[0.1, -0.08, z]} rotation={Math.PI} pose={{walk: f * 0.22, armL: 0.8, elbowL: 1.5, headPitch: 0.15}} />
    </>
  );
};

// ---------- 9: the wound, insects, hunger ----------
export const S9: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <CameraRig t={t} from={[1.3, 1.5, 2.0]} to={[1.0, 1.4, 1.5]} look={[0, 1.1, 0]} fov={34} f={f} shake={0.003} />
      <Jungle f={f} seed="j9" light="#d8a060" haze="#2a3626" />
      <Actor who="juliane_hurt" act="idle" t={T(f)} position={[0, 0, 0]} rotation={0.6} pose={{armR: 1.2, elbowR: 1.6, armL: 0.5, elbowL: 0.4, headPitch: 0.5, headYaw: -0.4, breathe: Math.sin(f * 0.12)}} />
      <Flies f={f} center={[0.12, 1.15, 0.25]} n={12} />
    </>
  );
};

// ---------- 10: day nine, a boat and a hut ----------
export const S10: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <CameraRig t={t} from={[-0.6, 1.5, 4.4]} to={[-0.4, 1.6, 3.4]} look={[1.2, 1, -6]} fov={42} f={f} />
      <Jungle f={f} seed="j10" light="#ffe6a0" dense={0.7} />
      <Creek f={f} width={7} />
      <Hut position={[3.6, 0, -7]} rotation={-0.4} />
      <Boat position={[1.4, 0.1, -5]} rotation={0.3} f={f} />
      <Actor who="juliane_hurt" act="idle" t={T(f)} position={[0.1, 0, 1.4]} rotation={Math.PI - 0.2} pose={{armL: 0.8, elbowL: 1.5, headPitch: -0.05}} />
    </>
  );
};

// ---------- 11: the loggers pour gasoline on the wound (side view) ----------
export const S11: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const pour = clamp01((f - d * 0.4) / (d * 0.3));
  return (
    <>
      <CameraRig t={t} from={[0, 1.2, 4]} to={[0.2, 1.1, 3.2]} look={[0, 0.8, 0]} fov={36} f={f} />
      <Jungle f={f} seed="j11" light="#ffe0a0" dense={0.5} />
      <Hut position={[0.5, 0, -3.5]} />
      <Actor who="juliane_hurt" act="sit" t={T(f)} position={[0, 0.3, 0]} rotation={Math.PI / 2} pose={{crouch: 0.62, armR: 1.3, armRSide: 0.4, elbowR: 0.2, headYaw: -0.5}} />
      <mesh position={[0, 0.15, 0]} castShadow><boxGeometry args={[0.6, 0.3, 0.5]} /><meshStandardMaterial map={barkTex()} /></mesh>
      <Actor who="logger" act="idle" t={T(f) + 2} position={[0.75, 0, 0.1]} rotation={-Math.PI / 2} pose={{armR: 1.4, elbowR: 0.6 - pour * 0.3, armL: 0.9, elbowL: 0.8, lean: 0.25, headPitch: 0.3}} />
      <Can position={[0.42, 1.18, 0.14]} rotation={[0, 0, 0.6 + pour * 1.2]} />
      {pour > 0 && Array.from({length: 8}, (_, i) => <mesh key={i} position={[0.32, 1.1 - i * 0.03, 0.14]}><sphereGeometry args={[0.012, 6, 4]} /><meshStandardMaterial color="#e8d090" transparent opacity={0.7} /></mesh>)}
      <Actor who="logger2" act="idle" t={T(f) + 4} position={[-0.9, 0, -0.8]} rotation={0.6} pose={{armL: 0.3, headYaw: 0.4}} />
    </>
  );
};

// ---------- 12: rescued, the river from above ----------
export const S12: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <CameraRig t={t} from={[0, 40, 30]} to={[0, 60, 10]} look={[0, 0, -20]} lookTo={[0, 0, -60]} fov={45} f={f} />
      <Atmos bg="#b8d0dc" fog={0.006} />
      <hemisphereLight args={['#e6f2ff', '#2a4a2a', 1]} />
      <Sun pos={[-30, 60, 20]} intensity={2.6} size={80} />
      <Canopy y={0} river />
      <Boat position={[0, 0.5, -20 - t * 15]} f={f} />
    </>
  );
};

// ---------- 13: years later, back as a scientist ----------
export const S13: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <CameraRig t={t} from={[0.9, 1.6, 2.4]} to={[2.6, 3, 6]} look={[0, 1.4, 0]} lookTo={[0, 2.6, -5]} fov={40} f={f} />
      <Jungle f={f} seed="j13" light="#ffd890" dense={0.8} />
      <Hut position={[-2.5, 0, -2.5]} rotation={0.4} />
      <Actor who="scientist" act="look" t={T(f)} position={[0, 0, 0]} rotation={-0.3} pose={{armL: 1.6, armR: 1.6, elbowL: 1.5, elbowR: 1.5, headPitch: -0.3, armLSide: -0.1, armRSide: -0.1}} />
      {/* binoculars */}
      <mesh position={[0.05, 1.5, 0.22]} rotation={[0.3 + Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.14, 10]} /><meshStandardMaterial color="#222" /></mesh>
      {/* a flock of parrots crossing */}
      {Array.from({length: 7}, (_, i) => (
        <group key={i} position={[-8 + f * 0.08 + i * 0.6, 7 + Math.sin(f * 0.05 + i) * 0.3 + (i % 3) * 0.4, -6 - i * 0.5]}>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.15, 0, 0]} rotation={[0, 0, s * (0.3 + Math.sin(f * 0.5 + i) * 0.5)]}><boxGeometry args={[0.3, 0.02, 0.1]} /><meshStandardMaterial color={i % 2 ? '#d83a2a' : '#2a8ad8'} /></mesh>)}
          <mesh><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#e8c02a" /></mesh>
        </group>
      ))}
    </>
  );
};

export const SHOTS = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13];
