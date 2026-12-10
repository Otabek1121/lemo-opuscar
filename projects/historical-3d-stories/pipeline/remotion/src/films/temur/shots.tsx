// The 14 shots of "Temur maqbarasi la'nati", built in three.js. Each shot gets its local frame f and length d (frames).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {
  Atmos, brickTex, calligraphyTex, CameraRig, canvasTex, Dust, Figure, FigureLook, Ground, lerp, Mausoleum, OilLamp, prog, Puff, Shaft, speckle, Sun, V3,
} from '../kit';

export type ShotProps = {f: number; d: number};

// ---------- cast (same look in every shot) ----------
export const GERASIMOV: FigureLook = {shirt: '#efe9dc', trousers: '#8a7a55', glasses: true, hair: '#2a1d14', skin: '#e0b48e', height: 1.78};
export const ELDER: FigureLook = {robe: '#24467f', robe2: '#d4a640', long: true, hat: 'turban', hatColor: '#f1ede2', beard: 'long', beardColor: '#eeece6', skin: '#b98762', height: 1.7};
export const WORKER: FigureLook = {shirt: '#d9cdb4', trousers: '#3b3228', hat: 'doppi', skin: '#b07e58', hair: '#1a120c'};
const WORKER2: FigureLook = {...WORKER, shirt: '#c9b48c', skin: '#a8754f'};
const WORKER3: FigureLook = {...WORKER, shirt: '#e6dcc4', trousers: '#54463a', skin: '#b88a62'};
const MOURNER: FigureLook = {...ELDER, robe: '#5a3b2a', robe2: '#c0a060', beard: 'short', beardColor: '#3a2a20', hatColor: '#e9e4d8'};

// ---------- crypt set ----------
const jadeTex = () => canvasTex('jade', 1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0e2a22'); g.addColorStop(0.5, '#173d31'); g.addColorStop(1, '#0b221b');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(120,180,150,0.12)'; c.lineWidth = 2;
  for (let i = 0; i < 40; i++) { c.beginPath(); const y = random('jv' + i) * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 40 * random('a' + i), w * 0.6, y - 60 * random('b' + i), w, y + 20); c.stroke(); }
  c.fillStyle = 'rgba(200,230,210,0.18)'; c.font = 'bold 60px "DejaVu Sans"'; c.textAlign = 'center'; c.direction = 'rtl';
  c.fillText('بسم الله الرحمن الرحيم', w / 2, h * 0.32); c.fillText('لا اله الا الله', w / 2, h * 0.62);
});

const Crypt: React.FC<{f: number; lamps?: V3[]; slabLift?: number; coffin?: boolean; ceiling?: boolean}> = ({f, lamps = [[-1.6, 1.2, 0.8], [1.8, 1.0, -0.6]], slabLift = 0, coffin = false, ceiling = true}) => {
  const brick = brickTex('crypt', '#8f6a48', '#b39a78', [6, 2]);
  const floor = canvasTex('cryptfloor', 512, 512, (c, w, h) => speckle(c, w, h, '#6b5a48', ['#3a2e24', '#a08a70'], 12000, 'cf'), [4, 4]);
  return (
    <group>
      <Atmos bg="#140d08" fog={0.09} />
      <hemisphereLight args={['#a07a52', '#20140c', 0.9]} />
      {/* floor, walls, vault */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><meshStandardMaterial map={floor} roughness={0.95} /></mesh>
      <mesh position={[0, 2.2, -3.5]} receiveShadow><planeGeometry args={[12, 4.4]} /><meshStandardMaterial map={brick} roughness={0.95} /></mesh>
      {[-4, 4].map((x) => <mesh key={x} position={[x, 2.2, 0]} rotation={[0, -Math.sign(x) * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[10, 4.4]} /><meshStandardMaterial map={brick} roughness={0.95} /></mesh>)}
      {ceiling && <mesh position={[0, 4.4, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[10, 10]} /><meshStandardMaterial map={brick} roughness={0.95} /></mesh>}
      {/* the jade slab on its plinth */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow><boxGeometry args={[2.4, 0.5, 1.1]} /><meshStandardMaterial color="#5e5244" roughness={0.9} /></mesh>
      <mesh position={[0, 0.62 + slabLift, 0]} castShadow receiveShadow rotation={[0, 0, slabLift * 0.08]}>
        <boxGeometry args={[2.2, 0.24, 0.95]} />
        <meshPhysicalMaterial map={jadeTex()} roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      {coffin && <mesh position={[0, 0.52, 0]}><boxGeometry args={[1.9, 0.08, 0.7]} /><meshStandardMaterial color="#2a1c12" /></mesh>}
      {/* other plain tombstones */}
      {[[-2.6, -1.6], [2.6, -1.6], [-2.6, 1.6]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.3, z]} castShadow receiveShadow><boxGeometry args={[1.6, 0.6, 0.7]} /><meshStandardMaterial color="#7a6c5c" roughness={0.9} /></mesh>
      ))}
      {lamps.map((p, i) => <OilLamp key={i} position={p} f={f} seed={'cl' + i} intensity={22} />)}
      <spotLight position={[1.2, 4.2, 2.2]} angle={0.7} penumbra={0.9} color="#ffb070" intensity={30} distance={12} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0005} />
      <Dust f={f} count={500} box={[7, 3.5, 6]} center={[0, 1.8, 0]} color="#ffcf9a" size={0.025} fall={0.0015} seed="cd" opacity={0.55} />
    </group>
  );
};

// ---------- shot 1: crowbar into the jade seam ----------
export const S1: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const lever = Math.min(1, Math.max(0, (f - d * 0.45) / (d * 0.4)));
  return (
    <>
      <CameraRig t={t} from={[1.3, 1.2, 1.9]} to={[0.8, 0.95, 1.25]} look={[0.2, 0.62, 0.2]} lookTo={[0.3, 0.6, 0.4]} fov={36} shake={0.006} f={f} />
      <Crypt f={f} lamps={[[1.3, 0.95, 1.1], [-1.2, 1.1, 0.4]]} slabLift={lever * 0.025} />
      {/* crowbar + worker hands */}
      <group position={[0.35, 0.6, 0.5]} rotation={[0, 0.3, -0.5 - lever * 0.35]}>
        <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.018, 0.022, 1.2, 12]} /><meshStandardMaterial color="#3a3a3c" metalness={0.85} roughness={0.35} /></mesh>
        <mesh position={[0, 0.7, 0.01]} castShadow><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial color="#b07e58" roughness={0.6} /></mesh>
        <mesh position={[0, 0.95, 0.01]} castShadow><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial color="#a8754f" roughness={0.6} /></mesh>
      </group>
      <Dust f={f * 3} count={160} box={[0.5, 0.6, 0.3]} center={[0.3, 0.45, 0.5]} color="#d8c0a0" size={0.012} fall={0.004 * (0.3 + lever)} seed="dust1" opacity={0.8} />
    </>
  );
};

// ---------- tank (simple 1941 silhouette) ----------
const Tank: React.FC<{position: V3; f: number; burned?: boolean}> = ({position, f, burned}) => {
  const c = burned ? '#2a2622' : '#4a4d44';
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]} castShadow><boxGeometry args={[2.9, 0.8, 5.6]} /><meshStandardMaterial color={c} roughness={0.8} /></mesh>
      <mesh position={[0, 1.45, -0.3]} castShadow><boxGeometry args={[1.9, 0.7, 2.2]} /><meshStandardMaterial color={c} roughness={0.8} /></mesh>
      <mesh position={[0, 1.5, 1.9]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.09, 2.6, 10]} /><meshStandardMaterial color={c} roughness={0.7} /></mesh>
      {[-1.5, 1.5].map((x) => (
        <group key={x} position={[x, 0.45, 0]}>
          <mesh castShadow><boxGeometry args={[0.55, 0.9, 6]} /><meshStandardMaterial color="#26241f" roughness={0.9} /></mesh>
          {[-2.2, -1.1, 0, 1.1, 2.2].map((z) => <mesh key={z} position={[x > 0 ? 0.29 : -0.29, 0, z]} rotation={[f * 0.25, 0, Math.PI / 2]}><cylinderGeometry args={[0.33, 0.33, 0.05, 14]} /><meshStandardMaterial color="#3a382f" /></mesh>)}
        </group>
      ))}
    </group>
  );
};

// ---------- shot 2: tanks at dawn ----------
export const S2: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const drive = f * 0.09;
  const tanks: V3[] = [[-6, 0, 10], [0, 0, 4], [6, 0, -2], [-3, 0, -10], [4, 0, -16], [-7, 0, -22], [1, 0, -28]];
  return (
    <>
      <Atmos bg="#b8574a" fog={0.022} />
      <CameraRig t={t} from={[14, 9, 26]} to={[9, 6, 12]} look={[0, 1, 0]} lookTo={[0, 1, -10]} fov={42} shake={0.03} f={f} />
      <hemisphereLight args={['#ffb08a', '#3a2620', 0.6]} />
      <Sun pos={[-30, 6, -40]} color="#ff7a4a" intensity={3.5} size={40} />
      <mesh position={[-60, 8, -150]}><sphereGeometry args={[9, 32, 16]} /><meshBasicMaterial color="#ffb070" fog={false} /></mesh>
      <Ground color="#5b4a38" dots={['#2e241a', '#7a6650']} seed="mud" />
      {tanks.map((p, i) => <Tank key={i} position={[p[0], 0, p[2] + drive]} f={f} />)}
      {tanks.map((p, i) => Array.from({length: 4}, (_, k) => {
        const age = ((f * 0.02 + k * 0.25 + i * 0.13) % 1);
        return <Puff key={i + '-' + k} position={[p[0] + Math.sin(i + k) * 0.6, 1.2 + age * 4, p[2] + drive - 3.2 - age * 3]} r={0.6 + age * 2.2} opacity={0.35 * (1 - age)} color="#5a4c44" />;
      }))}
      {[[-40, -90], [25, -110], [60, -80]].map(([x, z], i) => <mesh key={i} position={[x, 12, z]}><cylinderGeometry args={[3, 7, 26, 16, 1, true]} /><meshBasicMaterial color="#3a2a26" transparent opacity={0.35} depthWrite={false} /></mesh>)}
      {f % 37 < 3 && <pointLight position={[30, 4, -60]} color="#ffb060" intensity={400} distance={120} />}
    </>
  );
};

// ---------- birds around the dome ----------
const Birds: React.FC<{f: number; center: V3; r: number; n?: number; speed?: number}> = ({f, center, r, n = 9, speed = 0.02}) => (
  <group position={center}>
    {Array.from({length: n}, (_, i) => {
      const a = f * speed * (1 + (i % 3) * 0.2) + i * 0.7;
      const flap = Math.sin(f * 0.8 + i) * 0.6;
      return (
        <group key={i} position={[Math.cos(a) * (r + i * 0.6), Math.sin(a * 2 + i) * 1.5 + i * 0.4, Math.sin(a) * (r + i * 0.6)]} rotation={[0, -a, 0]}>
          {[-1, 1].map((s) => <mesh key={s} rotation={[0, 0, s * (0.3 + flap)]} position={[s * 0.25, 0, 0]}><boxGeometry args={[0.5, 0.02, 0.14]} /><meshBasicMaterial color="#2a1e18" /></mesh>)}
        </group>
      );
    })}
  </group>
);

// ---------- shot 3: dome at golden hour, time rewinds ----------
export const S3: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const rewind = Math.max(0, 1 - f / (d * 0.35));
  return (
    <>
      <Atmos bg="#e7a76a" fog={0.006} />
      <CameraRig t={t} from={[4, 2, 34]} to={[2, 10, 30]} look={[0, 9, 0]} lookTo={[0, 15, 0]} fov={46} shake={rewind * 0.25} f={f} />
      <hemisphereLight args={['#ffd9a8', '#7a5030', 0.65]} />
      <Sun pos={[-30, 14, 30]} color="#ffbe7a" intensity={3.4} size={30} />
      <Mausoleum />
      <Ground color="#c49a62" dots={['#8a6a40', '#e8d0a0']} seed="court" />
      <Birds f={f - rewind * 120} center={[0, 18, 0]} r={9} />
      {/* poplar trees */}
      {[[-14, 6], [13, 8], [-18, -4], [17, -2]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.15, 0.25, 4, 8]} /><meshStandardMaterial color="#5a4030" /></mesh>
          <mesh position={[0, 7, 0]} castShadow scale={[1, 2.6, 1]}><sphereGeometry args={[1.6, 16, 12]} /><meshStandardMaterial color="#5f7a3a" roughness={0.9} /></mesh>
        </group>
      ))}
    </>
  );
};

// ---------- 1940s truck and crates ----------
const Truck: React.FC<{position: V3; rotation?: number}> = ({position, rotation = 0}) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 1.1, 1.6]} castShadow><boxGeometry args={[1.9, 1.2, 1.6]} /><meshStandardMaterial color="#4a5a3a" roughness={0.7} /></mesh>
    <mesh position={[0, 0.9, 2.7]} castShadow><boxGeometry args={[1.6, 0.8, 1]} /><meshStandardMaterial color="#4a5a3a" roughness={0.7} /></mesh>
    <mesh position={[0, 1.35, 1.95]}><planeGeometry args={[1.5, 0.5]} /><meshStandardMaterial color="#9ab0b8" metalness={0.5} roughness={0.2} /></mesh>
    <mesh position={[0, 1.0, -0.9]} castShadow><boxGeometry args={[2.1, 0.9, 3.2]} /><meshStandardMaterial color="#6a5a40" roughness={0.9} /></mesh>
    {[[-1, 2.5], [1, 2.5], [-1, -1.6], [1, -1.6]].map(([x, z], i) => <mesh key={i} position={[x, 0.42, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.42, 0.42, 0.28, 18]} /><meshStandardMaterial color="#1e1c1a" /></mesh>)}
  </group>
);
const Crate: React.FC<{position: V3; s?: number; rot?: number}> = ({position, s = 0.5, rot = 0}) => (
  <mesh position={position} rotation={[0, rot, 0]} castShadow receiveShadow><boxGeometry args={[s * 1.4, s, s]} /><meshStandardMaterial color="#9a7448" roughness={0.9} /></mesh>
);

const Courtyard: React.FC<{f: number; sunPos?: V3}> = ({sunPos = [-20, 18, 22]}) => (
  <>
    <Atmos bg="#efc597" fog={0.01} />
    <hemisphereLight args={['#ffe8c8', '#7a5634', 0.7]} />
    <Sun pos={sunPos} color="#ffd6a0" intensity={3.2} size={14} />
    <Mausoleum position={[0, 0, -26]} />
    <Ground color="#c9a46a" dots={['#8a6a40', '#e8d0a0']} seed="court2" />
  </>
);

// ---------- shot 4: Gerasimov arrives ----------
export const S4: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const walk = prog(f, d * 0.75, false);
  const gx = lerp(-0.6, 1.4, walk);
  const lift = Math.sin(Math.min(1, f / d) * Math.PI);
  return (
    <>
      <Courtyard f={f} />
      <CameraRig t={t} from={[-3.5, 1.5, 7.5]} to={[0.6, 1.5, 5.6]} look={[-0.8, 1.3, 0]} lookTo={[1.3, 1.45, -0.2]} fov={40} />
      <Truck position={[-3.2, 0, -1.5]} rotation={0.4} />
      <Figure look={GERASIMOV} position={[gx, 0, 0.3]} rotation={Math.PI / 2 - 0.4 + walk * 0.4} pose={{walk: walk < 1 ? f * 0.32 : 0, headYaw: walk >= 1 ? -0.6 : 0, headPitch: walk >= 1 ? -0.25 : 0, blink: f % 70 < 3}} />
      <Figure look={WORKER} position={[-2.2, 0, 0.9]} rotation={0.8} pose={{crouch: 0.2 + lift * 0.3, armL: 1.2, armR: 1.2, elbowL: 0.6, elbowR: 0.6, lean: 0.3}} />
      <Crate position={[-2.0, 0.4 + lift * 0.35, 1.35]} />
      <Figure look={WORKER2} position={[-1.2, 0, -0.8]} rotation={1.6} pose={{armL: 1.3, armR: 1.3, elbowL: 0.4, elbowR: 0.4}} />
      <Crate position={[-0.8, 1.05, -0.8]} s={0.45} rot={0.2} />
      {[[-3.8, 0.25, 1.2], [-4.3, 0.25, 1.7], [-3.9, 0.75, 1.4]].map((p, i) => <Crate key={i} position={p as V3} rot={i} />)}
      <Dust f={f} count={200} box={[8, 1.2, 4]} center={[0, 0.5, 0.5]} color="#e8d0a8" size={0.03} fall={-0.001} seed="cdust" opacity={0.4} />
    </>
  );
};

// ---------- teahouse set ----------
const lattice = () => canvasTex('lattice', 512, 512, (c, w, h) => {
  c.fillStyle = '#3a2414'; c.fillRect(0, 0, w, h);
  c.clearRect(0, 0, 0, 0);
  c.globalCompositeOperation = 'destination-out';
  for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { c.beginPath(); c.arc(x + 32, y + 32, 22, 0, Math.PI * 2); c.fill(); }
});
const Teahouse: React.FC<{f: number}> = ({f}) => {
  const carpet = canvasTex('carpet', 512, 512, (c, w, h) => {
    c.fillStyle = '#7a1e1e'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d9a54a'; c.lineWidth = 10; c.strokeRect(24, 24, w - 48, h - 48);
    c.fillStyle = '#1e2f5a'; for (let i = 0; i < 6; i++) { c.save(); c.translate(w / 2, h / 2); c.rotate(i * Math.PI / 3); c.fillRect(-12, 40, 24, 120); c.restore(); }
    c.fillStyle = '#e8d6a8'; c.beginPath(); c.arc(w / 2, h / 2, 34, 0, Math.PI * 2); c.fill();
  });
  return (
    <>
      <Atmos bg="#2a1a10" fog={0.06} />
      <hemisphereLight args={['#ffcf98', '#2a160a', 0.45]} />
      <Sun pos={[-6, 5, 3]} color="#ffc27a" intensity={2.6} size={4} target={[0, 1, 0]} />
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow><boxGeometry args={[3.2, 0.5, 2.4]} /><meshStandardMaterial color="#6a4628" roughness={0.8} /></mesh>
      <mesh position={[0, 0.51, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[3, 2.2]} /><meshStandardMaterial map={carpet} roughness={0.95} /></mesh>
      <mesh position={[0, 2, -1.6]}><planeGeometry args={[8, 4]} /><meshStandardMaterial map={brickTex('tea', '#a8865e', '#cdb48c', [4, 2])} roughness={0.95} /></mesh>
      <mesh position={[-2.6, 2, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[4, 4]} /><meshStandardMaterial map={lattice()} transparent alphaTest={0.5} side={THREE.DoubleSide} /></mesh>
      <Shaft position={[-1.4, 1.8, 0.3]} rotation={[0, 0, 1.0]} length={3} radius={0.6} opacity={0.09} />
      {/* low table, teapot, cups */}
      <mesh position={[0.2, 0.62, 0.5]} castShadow><boxGeometry args={[1, 0.2, 0.7]} /><meshStandardMaterial color="#5a3820" /></mesh>
      <group position={[0.4, 0.78, 0.5]}>
        <mesh castShadow scale={[1, 0.85, 1]}><sphereGeometry args={[0.1, 20, 14]} /><meshPhysicalMaterial color="#2a5aa8" roughness={0.2} clearcoat={1} /></mesh>
        <mesh position={[0.11, 0.02, 0]} rotation={[0, 0, -0.8]}><cylinderGeometry args={[0.012, 0.02, 0.12, 8]} /><meshPhysicalMaterial color="#2a5aa8" clearcoat={1} /></mesh>
      </group>
      {[[-0.05, 0.4], [0.05, 0.7]].map(([x, z], i) => <mesh key={i} position={[x, 0.75, z]} castShadow><cylinderGeometry args={[0.045, 0.03, 0.05, 16]} /><meshPhysicalMaterial color="#f2f2ee" roughness={0.2} clearcoat={1} map={tileTex2()} /></mesh>)}
      <Dust f={f} count={250} box={[2, 2, 2]} center={[-0.8, 1.6, 0.3]} color="#ffdcae" size={0.012} fall={0.0008} seed="td" opacity={0.6} />
    </>
  );
};
const tileTex2 = () => canvasTex('piyola', 128, 32, (c, w, h) => { c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a5aa8'; for (let x = 0; x < w; x += 16) c.fillRect(x, 10, 8, 12); });

// ---------- shot 5: the elder warns ----------
export const S5: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const hand = prog(f - d * 0.35, d * 0.3);
  const steam = (f * 0.012) % 1;
  return (
    <>
      <Teahouse f={f} />
      <CameraRig t={t} from={[0.3, 1.45, 3.1]} to={[0.1, 1.48, 2.2]} look={[-0.1, 1.28, 0]} lookTo={[-0.12, 1.36, 0]} fov={30} />
      <Figure look={ELDER} position={[-0.15, 0.5, -0.1]} rotation={0.15} pose={{crouch: 0.95, lean: 0.25 + hand * 0.08, armR: 0.5 + hand * 1.1, elbowR: 1.4 - hand * 0.6, armRSide: 0.15, armL: 0.6, elbowL: 1.3, headPitch: 0.05, breathe: Math.sin(f * 0.1), blink: f % 80 < 3, mouth: hand > 0 ? Math.abs(Math.sin(f * 0.5)) * 0.4 : 0}} />
      {[0, 1, 2].map((k) => <Puff key={k} position={[0.42 + Math.sin(f * 0.05 + k) * 0.02, 0.92 + ((steam + k / 3) % 1) * 0.35, 0.5]} r={0.03 + ((steam + k / 3) % 1) * 0.05} opacity={0.18 * (1 - ((steam + k / 3) % 1))} color="#ffffff" />)}
    </>
  );
};

// ---------- shot 6: the old manuscript, top-down ----------
const pageTex = (k: string) => canvasTex('page' + k, 512, 720, (c, w, h) => {
  speckle(c, w, h, '#e3cf9f', ['#b89a62', '#f2e4c0'], 6000, 'pg' + k);
  c.strokeStyle = '#8a2a1a'; c.lineWidth = 4; c.strokeRect(30, 30, w - 60, h - 60);
  c.fillStyle = '#2a1a10'; c.font = '34px "DejaVu Sans"'; c.textAlign = 'right'; c.direction = 'rtl';
  const lines = ['هر که این گور را بگشاید', 'دشمنی سخت تر از من', 'بر این سرزمین خواهد آمد', 'افسانه', 'تیمور', 'سمرقند'];
  for (let i = 0; i < 14; i++) c.fillText(lines[i % lines.length], w - 60, 90 + i * 44);
});
export const S6: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const turn = prog(f - d * 0.2, d * 0.45);
  return (
    <>
      <Atmos bg="#1c120a" fog={0.04} />
      <hemisphereLight args={['#ffd8a0', '#1a0e06', 0.4]} />
      <Sun pos={[-2, 6, 1]} color="#ffd29a" intensity={3} size={2} />
      <CameraRig t={t} from={[0.05, 2.1, 0.25]} to={[0, 1.5, 0.12]} look={[0, 0, 0]} fov={34} />
      <group rotation={[0, t * 0.25, 0]}>
        <mesh position={[0, -0.02, 0]} receiveShadow><boxGeometry args={[1.12, 0.04, 0.78]} /><meshStandardMaterial color="#4a2614" roughness={0.6} /></mesh>
        <mesh position={[0.27, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.52, 0.72]} /><meshStandardMaterial map={pageTex('a')} roughness={0.9} /></mesh>
        <mesh position={[-0.27, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.52, 0.72]} /><meshStandardMaterial map={pageTex('b')} roughness={0.9} /></mesh>
        <group position={[0, 0.01, 0]} rotation={[0, 0, turn * Math.PI]}>
          <mesh position={[0.26, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow><planeGeometry args={[0.52, 0.72, 8, 1]} /><meshStandardMaterial map={pageTex('c')} side={THREE.DoubleSide} roughness={0.9} /></mesh>
        </group>
        {/* the elder's hands */}
        <mesh position={[0.55, 0.04, 0.3]} scale={[1.2, 0.5, 1.6]} castShadow><sphereGeometry args={[0.06, 14, 10]} /><meshStandardMaterial color="#b98762" roughness={0.6} /></mesh>
        <mesh position={[-0.58, 0.04, 0.32]} scale={[1.2, 0.5, 1.6]} castShadow><sphereGeometry args={[0.06, 14, 10]} /><meshStandardMaterial color="#b98762" roughness={0.6} /></mesh>
      </group>
      <Shaft position={[-0.4, 1.2, 0.1]} rotation={[0, 0, 0.35]} length={3} radius={0.5} opacity={0.1} />
      <Dust f={f} count={260} box={[1.4, 1.4, 1]} center={[0, 0.6, 0]} color="#ffe2b8" size={0.008} fall={0.0006} seed="md" opacity={0.7} />
    </>
  );
};

// ---------- shot 7: Gerasimov smiles and turns to the entrance ----------
export const S7: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const turn = prog(f - d * 0.3, d * 0.5);
  const a = lerp(-0.6, 0.6, t);
  return (
    <>
      <Courtyard f={f} sunPos={[-18, 16, 10]} />
      <CameraRig t={t} from={[Math.sin(a) * 3.6 + 0.2, 1.5, Math.cos(a) * 3.6 + 2]} to={[Math.sin(a + 0.5) * 3.6 + 0.2, 1.5, Math.cos(a + 0.5) * 3.6 + 2]} look={[0.2, 1.05, 2]} fov={42} />
      <Figure look={GERASIMOV} position={[0.2, 0, 2]} rotation={lerp(0.3, Math.PI - 0.2, turn)} pose={{armR: 0.9 * (1 - turn), elbowR: 1.6 * (1 - turn), headYaw: (1 - turn) * 0.2, mouth: (1 - turn) * 0.25, blink: f % 60 < 3}} />
      {[[-1.5, -2], [1.6, -3], [-0.6, -4.5]].map(([x, z], i) => (
        <group key={i}>
          <Figure look={i % 2 ? WORKER2 : WORKER3} position={[x, 0, z - f * 0.012]} rotation={Math.PI} pose={{walk: f * 0.3 + i, armR: 0.6, elbowR: 0.9}} />
          <OilLamp position={[x + 0.3, 0.95, z - f * 0.012 - 0.3]} f={f} seed={'w' + i} intensity={1.5} />
        </group>
      ))}
    </>
  );
};

// ---------- shot 8: lifting the slab ----------
export const S8: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const lift = prog(f - d * 0.2, d * 0.7);
  const strain = 0.25 + Math.sin(f * 0.25) * 0.05;
  return (
    <>
      <CameraRig t={t} from={[0.8, 0.5, 6.6]} to={[0.4, 1.7, 5.8]} look={[0, 0.9, 0]} lookTo={[0, 1.1, 0]} fov={58} shake={0.01} f={f} />
      <Crypt f={f} slabLift={lift * 0.9} />
      {/* ropes */}
      {[-0.8, 0.8].map((x) => <mesh key={x} position={[x, 1.6 + lift * 0.45, 0]}><cylinderGeometry args={[0.012, 0.012, 2 - lift * 0.9, 6]} /><meshStandardMaterial color="#b49a6a" /></mesh>)}
      <mesh position={[0, 3.1, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 3.4, 10]} /><meshStandardMaterial color="#6a4a2a" /></mesh>
      {[[-1.4, 0.9], [1.4, 0.9], [-1.4, -0.9], [1.4, -0.9]].map(([x, z], i) => (
        <Figure key={i} look={[WORKER, WORKER2, WORKER3, WORKER][i]} position={[x, 0, z]} rotation={x > 0 ? -Math.PI / 2 : Math.PI / 2} pose={{lean: -strain, armL: 2.4, armR: 2.4, elbowL: 0.3, elbowR: 0.3, crouch: 0.15 + lift * 0.1, mouth: 0.3}} />
      ))}
      <Figure look={GERASIMOV} position={[2.0, 0, 1.4]} rotation={-2.2} pose={{armR: 1.3, elbowR: 0.5, headPitch: 0.2}} />
      <OilLamp position={[1.75, 1.2, 1.05]} f={f} seed="gl" intensity={4} />
      <Dust f={f * 2} count={300} box={[3, 1.5, 2]} center={[0, 0.9, 0]} color="#e8c8a0" size={0.02} fall={-0.002 * lift} seed="sd" opacity={0.5 * lift + 0.1} />
    </>
  );
};

// ---------- shot 9: Gerasimov examines a bone ----------
export const S9: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const focus = prog(f, d * 0.6);
  return (
    <>
      <CameraRig t={t} from={[-0.7, 1.15, 2.9]} to={[-0.3, 1.0, 2.4]} look={[1.3, 0.55, 0.6]} lookTo={[1.35, 0.7, 0.6]} fov={44} shake={0.004} f={f} />
      <Crypt f={f} lamps={[[0.9, 0.9, 1.4], [-1.6, 1.2, 0.6]]} />
      <mesh position={[1.05, 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.7, 0.5]} /><meshStandardMaterial color="#d8d0bc" roughness={1} /></mesh>
      <Figure look={GERASIMOV} position={[1.55, 0, 0.6]} rotation={-Math.PI / 2 + 0.3} pose={{crouch: 0.9, lean: 0.45, armR: 1.2, elbowR: 0.9, armL: 1.0, elbowL: 1.0, headPitch: 0.45 - focus * 0.15, blink: f % 90 < 3}} />
      {/* bone + magnifier */}
      <mesh position={[1.05, 0.04, 0.6]} rotation={[0, 0.4, Math.PI / 2]} castShadow><capsuleGeometry args={[0.018, 0.3, 4, 10]} /><meshStandardMaterial color="#d8c8a2" roughness={0.7} /></mesh>
      <group position={[1.2, 0.35, 0.62]} rotation={[0, 0, 1.2]}>
        <mesh><torusGeometry args={[0.05, 0.007, 8, 24]} /><meshStandardMaterial color="#c8a050" metalness={0.8} roughness={0.3} /></mesh>
        <mesh><circleGeometry args={[0.048, 24]} /><meshPhysicalMaterial transmission={0.9} roughness={0.05} thickness={0.01} color="#ffffff" transparent opacity={0.35} /></mesh>
      </group>
    </>
  );
};

// ---------- shot 10: the radio announces war ----------
export const S10: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const fall = Math.max(0, (f - d * 0.45) / 10);
  const crowd: [V3, FigureLook, number][] = [
    [[-1.2, 0, 0.6], WORKER, 0.4], [[-0.4, 0, 1.2], GERASIMOV, 0.1], [[0.6, 0, 0.9], WORKER2, -0.2], [[1.4, 0, 0.2], WORKER3, -0.5],
    [[-2, 0, -0.4], ELDER, 0.6], [[0.1, 0, -0.5], WORKER, 0], [[2.1, 0, -0.9], WORKER2, -0.7], [[-0.9, 0, -1.4], WORKER3, 0.3],
  ];
  return (
    <>
      <Courtyard f={f} sunPos={[-14, 20, 16]} />
      <CameraRig t={t} from={[0.5, 1.7, 7.5]} to={[0.2, 2.0, 5.2]} look={[0, 1.7, -1]} lookTo={[0, 2.4, -2]} fov={44} />
      {crowd.map(([p, look, r], i) => <Figure key={i} look={look} position={p} rotation={Math.PI + r} pose={{headPitch: -0.25, blink: false, armR: i === 1 ? 0.8 : 0.1, elbowR: i === 1 ? 1.2 : 0.15}} />)}
      {/* pole + loudspeaker */}
      <mesh position={[0, 2, -2.5]} castShadow><cylinderGeometry args={[0.07, 0.09, 4, 10]} /><meshStandardMaterial color="#4a3a2a" /></mesh>
      <mesh position={[0, 3.7, -2.25]} rotation={[-Math.PI / 2 - 0.25, 0, 0]} castShadow><coneGeometry args={[0.35, 0.7, 24, 1, true]} /><meshStandardMaterial color="#5a5a52" metalness={0.5} roughness={0.5} side={THREE.DoubleSide} /></mesh>
      {/* the cup that slips */}
      <mesh position={[-0.25, Math.max(0.03, 1.0 - fall * fall * 0.6), 1.45]} rotation={[fall, 0, fall * 0.6]} castShadow><cylinderGeometry args={[0.04, 0.03, 0.05, 14]} /><meshPhysicalMaterial color="#f2f2ee" clearcoat={1} /></mesh>
    </>
  );
};

// ---------- shot 11: reburial with Islamic rites ----------
export const S11: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const lower = prog(f, d * 0.85);
  return (
    <>
      <CameraRig t={t} from={[0.01, 5.6, 1.4]} to={[0.01, 3.9, 1.0]} look={[0, 0, 0]} fov={44} />
      <Crypt f={f} ceiling={false} slabLift={0} lamps={[[-1.6, 0.9, 1.4], [1.6, 0.9, 1.4], [-1.6, 0.9, -1.4], [1.6, 0.9, -1.4]]} />
      <mesh position={[0, 1.6 - lower * 0.75, 0.1]} castShadow><boxGeometry args={[1.9, 0.3, 0.6]} /><meshStandardMaterial color="#1f5a3a" roughness={0.9} map={calligraphyTex('shroud', 'لا اله الا الله', '#1f5a3a', '#d8c070', 1024, 128)} /></mesh>
      {[[-1.2, 0.7], [1.2, 0.7], [-1.2, -0.5], [1.2, -0.5]].map(([x, z], i) => (
        <Figure key={i} look={i % 2 ? MOURNER : ELDER} position={[x, 0, z]} rotation={x > 0 ? -Math.PI / 2 : Math.PI / 2} pose={{armL: 1.2, armR: 1.2, elbowL: 0.8, elbowR: 0.8, lean: 0.2, crouch: lower * 0.3}} />
      ))}
      <Figure look={ELDER} position={[0, 0, 1.6]} rotation={Math.PI} pose={{armL: 1.0, armR: 1.0, elbowL: 1.6, elbowR: 1.6, armLSide: 0.4, armRSide: 0.4, headPitch: 0.2, mouth: Math.abs(Math.sin(f * 0.3)) * 0.3}} />
    </>
  );
};

// ---------- shot 12: Stalingrad, winter ----------
const Ruin: React.FC<{position: V3; w: number; h: number; seed: string}> = ({position, w, h, seed}) => (
  <group position={position}>
    {Array.from({length: Math.round(w / 1.6)}, (_, i) => {
      const colH = h * (0.45 + random(seed + i) * 0.55);
      return (
        <group key={i} position={[-w / 2 + i * 1.6, 0, 0]}>
          <mesh position={[0, colH / 2, 0]} castShadow receiveShadow><boxGeometry args={[0.6, colH, 0.5]} /><meshStandardMaterial color="#5e5650" roughness={0.95} /></mesh>
          {colH > h * 0.6 && <mesh position={[0.8, colH * 0.55, 0]} castShadow><boxGeometry args={[1.0, 0.4, 0.5]} /><meshStandardMaterial color="#4e4640" roughness={0.95} /></mesh>}
          <mesh position={[0.2, colH + 0.05, 0]}><boxGeometry args={[0.7, 0.12, 0.6]} /><meshStandardMaterial color="#f2f4f6" roughness={0.9} /></mesh>
        </group>
      );
    })}
  </group>
);
export const S12: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const flareY = 22 - f * 0.05;
  const SOLDIER: FigureLook = {shirt: '#e6eaee', trousers: '#dfe4e8', hat: 'helmet-snow', skin: '#e0b090'};
  return (
    <>
      <Atmos bg="#56606e" fog={0.035} />
      <CameraRig t={t} from={[-5, 1.6, 6]} to={[1, 1.6, 0]} look={[2, 1.3, -6]} lookTo={[6, 1.3, -10]} fov={40} shake={0.01} f={f} />
      <hemisphereLight args={['#aab8cc', '#3a3a44', 0.8]} />
      <Sun pos={[10, 14, -6]} color="#d8e4f2" intensity={1.4} size={20} />
      <pointLight position={[8, flareY, -16]} color="#ffb070" intensity={300} distance={60} />
      <mesh position={[8, flareY, -16]}><sphereGeometry args={[0.25, 10, 8]} /><meshBasicMaterial color="#fff0c0" /></mesh>
      <Ground color="#e9edf1" dots={['#b8c0ca', '#ffffff']} seed="snow" />
      <Ruin position={[-6, 0, -12]} w={12} h={9} seed="r1" />
      <Ruin position={[10, 0, -18]} w={14} h={11} seed="r2" />
      <Tank position={[-3, 0, -4]} f={0} burned />
      {Array.from({length: 7}, (_, i) => (
        <Figure key={i} look={SOLDIER} position={[-1 + i * 1.3 + f * 0.035, 0, -2 - (i % 3) * 1.6 - f * 0.03]} rotation={Math.PI * 0.8} pose={{walk: f * 0.35 + i, lean: 0.2, armR: 0.9, elbowR: 1.2, armL: 0.9, elbowL: 1.2}} />
      ))}
      <Dust f={f} count={900} box={[24, 10, 24]} center={[2, 5, -6]} color="#ffffff" size={0.06} fall={0.004} seed="snowfall" opacity={0.85} />
    </>
  );
};

// ---------- shot 13: macro on the prayer inscription ----------
export const S13: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const lx = lerp(-1.2, 1.2, t);
  const stone = calligraphyTex('prayer', 'بسم الله الرحمن الرحيم', '#2a2620', '#c9a24a', 2048, 512);
  return (
    <>
      <Atmos bg="#0c0906" fog={0.12} />
      <ambientLight intensity={0.18} />
      <CameraRig t={t} from={[-0.7, 0.12, 2.7]} to={[0.7, 0.1, 2.6]} look={[-0.4, 0, 0]} lookTo={[0.4, 0, 0]} fov={32} />
      <mesh rotation={[0, 0, 0]} receiveShadow><planeGeometry args={[2.4, 0.6]} /><meshStandardMaterial map={stone} roughness={0.55} metalness={0.25} bumpMap={stone} bumpScale={0.02} /></mesh>
      <pointLight position={[lx, 0.45, 0.35]} intensity={3} color="#ffbf73" distance={3} decay={2} />
      <Dust f={f} count={200} box={[2.5, 0.8, 0.6]} center={[0, 0, 0.4]} color="#ffd8a0" size={0.008} fall={0.0005} seed="pd" opacity={0.6} />
    </>
  );
};

// ---------- shot 14: the dome at night ----------
const Stars: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 1400; const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = random('sa' + i) * Math.PI * 2; const e = random('se' + i) * 1.2 + 0.05; const r = 250; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#ffffff" size={1.2} sizeAttenuation={false} fog={false} /></points>;
};
export const S14: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#0b1630" fog={0.008} />
      <CameraRig t={t} from={[3, 4, 32]} to={[6, 14, 60]} look={[0, 11, 0]} lookTo={[0, 12, 0]} fov={42} />
      <hemisphereLight args={['#4a6aa8', '#1a1420', 0.5]} />
      <Sun pos={[20, 30, 10]} color="#9ab4ff" intensity={0.6} size={30} />
      <spotLight position={[0, 1, 22]} angle={0.6} penumbra={1} intensity={600} color="#ffcf8a" target-position={[0, 12, 0]} distance={60} />
      <Stars />
      <Mausoleum night />
      <Ground color="#1a1a22" dots={['#2a2a36']} seed="night" />
      {Array.from({length: 60}, (_, i) => <mesh key={i} position={[(random('cx' + i) - 0.5) * 220, 0.5 + random('cy' + i) * 3, -60 - random('cz' + i) * 60]}><sphereGeometry args={[0.35, 6, 4]} /><meshBasicMaterial color={random('cc' + i) > 0.5 ? '#ffcf7a' : '#ffe9c0'} /></mesh>)}
    </>
  );
};

export const SHOTS = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14];
