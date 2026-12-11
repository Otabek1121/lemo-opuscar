// The 13 shots of "Yulduzlar uchun o'ldirilgan shoh" (Ulugh Beg), toon look. Each shot gets its local frame f and length d.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {Atmos, CameraRig, canvasTex, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Character} from './cast';

export type ShotProps = {f: number; d: number};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sec = (f: number) => f / 30;
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };

// ---------- palette ----------
const NIGHT = '#0b1430', DUSK_TOP = '#1b2350', DUSK_LOW = '#e0774a', TURQ = '#1aa3a8', LAPIS = '#1f4f9a', SAND = '#c9a77a', MARBLE = '#e9e2d2';

// ---------- sky ----------
/** Gradient sky dome (not lit, no fog). */
const Sky: React.FC<{top: string; low: string; mid?: string}> = ({top, low, mid}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {top: {value: new THREE.Color(top)}, low: {value: new THREE.Color(low)}, mid: {value: new THREE.Color(mid ?? top)}},
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 low; uniform vec3 mid; varying vec3 vp; void main(){ float h = clamp(vp.y*1.6+0.08,0.0,1.0); vec3 c = mix(low, mid, smoothstep(0.0,0.35,h)); c = mix(c, top, smoothstep(0.3,1.0,h)); gl_FragColor = vec4(c,1.0); }',
  }), [top, low, mid]);
  return <mesh material={mat} renderOrder={-10}><sphereGeometry args={[300, 32, 16]} /></mesh>;
};

/** Star field on a dome; `on` 0..1 reveals stars one by one, `spin` turns the sky. */
const Stars: React.FC<{n?: number; on?: number; spin?: number; size?: number; seed?: string}> = ({n = 1400, on = 1, spin = 0, size = 2.2, seed = 'st'}) => {
  const {geo, big} = useMemo(() => {
    const p = new Float32Array(n * 3); const c = new Float32Array(n * 3); const bp: number[] = []; const bc: number[] = [];
    for (let i = 0; i < n; i++) {
      const u = random(seed + 'u' + i), v = random(seed + 'v' + i);
      const th = u * Math.PI * 2, ph = Math.acos(1 - v * 1.05); const r = 250;
      const x = r * Math.sin(ph) * Math.cos(th), y = r * Math.cos(ph), z = r * Math.sin(ph) * Math.sin(th);
      const warm = random(seed + 'w' + i); const col = warm > 0.8 ? [1, 0.85, 0.6] : warm < 0.2 ? [0.7, 0.8, 1] : [1, 1, 1];
      if (random(seed + 'b' + i) > 0.93) { bp.push(x, y, z); bc.push(...col); } else { p.set([x, y, z], i * 3); c.set(col, i * 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3));
    return {geo: g, big: b};
  }, [n, seed]);
  const cnt = Math.floor(n * on);
  geo.setDrawRange(0, cnt); big.setDrawRange(0, Math.floor((big.attributes.position.count) * on));
  return (
    <group rotation={[0.35, spin, 0]}>
      <points geometry={geo}><pointsMaterial size={size} sizeAttenuation={false} vertexColors toneMapped={false} fog={false} transparent opacity={0.9} /></points>
      <points geometry={big}><pointsMaterial size={size * 2.6} sizeAttenuation={false} vertexColors toneMapped={false} fog={false} /></points>
    </group>
  );
};

// ---------- architecture ----------
const mosaic = (key: string, a: string, b: string, c: string) => canvasTex(key, 512, 256, (x, w, h) => {
  x.fillStyle = a; x.fillRect(0, 0, w, h);
  // pointed arch niches with a geometric band above
  for (let i = 0; i < 4; i++) {
    const cx = (i + 0.5) * (w / 4), aw = w / 4 * 0.62;
    x.fillStyle = c; x.beginPath(); x.moveTo(cx - aw / 2, h); x.lineTo(cx - aw / 2, h * 0.42); x.quadraticCurveTo(cx - aw / 2, h * 0.16, cx, h * 0.1); x.quadraticCurveTo(cx + aw / 2, h * 0.16, cx + aw / 2, h * 0.42); x.lineTo(cx + aw / 2, h); x.fill();
    x.strokeStyle = b; x.lineWidth = 10; x.stroke();
  }
  x.fillStyle = b; x.fillRect(0, 0, w, 14);
  for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? b : '#f3e9c8'; x.fillRect(i * 16, 14, 8, 8); }
}, [6, 1]);

/** Ulugh Beg's observatory: a round three-storey tiled drum on a hill. `rise` 0..1 builds it from the ground up. */
const Observatory: React.FC<{rise?: number; ruin?: number}> = ({rise = 1, ruin = 0}) => {
  const tex = useMemo(() => [mosaic('obs1', TURQ, '#f3e9c8', '#0f2f5a'), mosaic('obs2', LAPIS, '#e8c36a', '#0b1e3c'), mosaic('obs3', TURQ, '#f3e9c8', '#0f2f5a')], []);
  const tiers: [number, number, number][] = [[7.2, 2.6, 0], [6.4, 2.3, 2.6], [5.6, 2.1, 4.9]];
  return (
    <group>
      {tiers.map(([r, h, y], i) => {
        const k = smooth((rise - i * 0.28) / 0.38);
        const sink = ruin * (1 + i * 0.6);
        if (k <= 0.001) return null;
        return (
          <group key={i} position={[0, y * k - sink * 2.4, 0]} scale={[1, Math.max(0.001, k * (1 - ruin * 0.4)), 1]}>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r * 1.02, h, 48, 1, true]} /><T c="#ffffff" map={tex[i]} side={THREE.DoubleSide} /></mesh>
            <mesh position={[0, h + 0.08, 0]}><cylinderGeometry args={[r + 0.18, r + 0.18, 0.16, 48]} /><T c={SAND} /></mesh>
          </group>
        );
      })}
      {/* the meridian slot of the sextant, cut through the drum */}
      {rise > 0.9 ? <mesh position={[0, 3.6, 0]}><boxGeometry args={[0.9, 7.1 * smooth((rise - 0.9) / 0.1), 14.0]} /><T c="#20160f" /></mesh> : null}
    </group>
  );
};

const Hill: React.FC<{color?: string}> = ({color = '#7c6a44'}) => (
  <group>
    <mesh position={[0, -16, 0]} receiveShadow><sphereGeometry args={[16, 48, 24, 0, Math.PI * 2, 0, Math.PI / 5]} /><T c={color} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.05, 0]} receiveShadow><circleGeometry args={[180, 48]} /><T c="#3e3424" /></mesh>
  </group>
);

/** City below at dusk: flat roofs, a few domes, warm windows. */
const City: React.FC<{seed?: string; lights?: number}> = ({seed = 'c', lights = 1}) => {
  const items = useMemo(() => Array.from({length: 140}, (_, i) => {
    const a = random(seed + 'a' + i) * Math.PI * 2, r = 22 + random(seed + 'r' + i) * 60;
    return {x: Math.cos(a) * r, z: Math.sin(a) * r, w: 1.5 + random(seed + 'w' + i) * 3, h: 0.8 + random(seed + 'h' + i) * 2.2, dome: random(seed + 'd' + i) > 0.9, lit: random(seed + 'l' + i) > 0.5};
  }), [seed]);
  return (
    <group position={[0, -3.05, 0]}>
      {items.map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]}>
          <mesh position={[0, b.h / 2, 0]}><boxGeometry args={[b.w, b.h, b.w * 0.8]} /><T c="#b08a5e" /></mesh>
          {b.dome ? <mesh position={[0, b.h + 0.2, 0]}><sphereGeometry args={[b.w * 0.45, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c={TURQ} /></mesh> : null}
          {b.lit ? <mesh position={[0, b.h * 0.5, b.w * 0.41]} userData={{noInk: true}}><planeGeometry args={[0.35, 0.45]} /><meshBasicMaterial color="#ffb050" toneMapped={false} transparent opacity={lights} /></mesh> : null}
        </group>
      ))}
    </group>
  );
};

/** The Fakhri sextant: two parallel marble rails on a quarter-circle going down into the ground, steps between them. */
const Sextant: React.FC<{R?: number; glow?: number}> = ({R = 14, glow = 0}) => {
  const steps = 60;
  return (
    <group>
      {[-0.55, 0.55].map((x) => (
        <group key={x} position={[x, R, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh rotation={[0, 0, -Math.PI / 2]} castShadow receiveShadow>
            <torusGeometry args={[R, 0.18, 8, 96, Math.PI / 3]} />
            <T c={MARBLE} e="#ffe3a0" ei={glow} />
          </mesh>
        </group>
      ))}
      {Array.from({length: steps}, (_, i) => {
        const a = -Math.PI / 2 + (i / steps) * (Math.PI / 3);
        return (
          <mesh key={i} position={[0, R + Math.sin(a) * (R - 0.15), Math.cos(a) * (R - 0.15)]} rotation={[a + Math.PI / 2, 0, 0]} receiveShadow>
            <boxGeometry args={[1.0, 0.05, 0.22]} />
            <T c={i % 5 === 0 ? '#c8a35a' : '#d9d0bc'} />
          </mesh>
        );
      })}
      {/* trench walls */}
      {[-1.1, 1.1].map((x) => (
        <mesh key={x} position={[x * 2, R * 0.2, R * 0.45]} receiveShadow><boxGeometry args={[0.4, R * 0.55, R * 1.0]} /><T c="#6e5a44" /></mesh>
      ))}
    </group>
  );
};

/** Thin gold lines between stars (a constellation drawing itself). */
const Constellation: React.FC<{pts: V3[]; t: number}> = ({pts, t}) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const segs = pts.length - 1; const done = t * segs; const arr: number[] = [];
  for (let i = 0; i < segs; i++) {
    const k = clamp01(done - i); if (k <= 0) break;
    const a = pts[i], b = pts[i + 1];
    arr.push(...a, lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  return (
    <group>
      <lineSegments geometry={geo}><lineBasicMaterial color="#ffd27a" toneMapped={false} fog={false} /></lineSegments>
      {pts.map((p, i) => (i <= done + 0.5 ? <mesh key={i} position={p}><sphereGeometry args={[0.9, 10, 8]} /><meshBasicMaterial color="#fff2c8" toneMapped={false} fog={false} /></mesh> : null))}
    </group>
  );
};

/** Floating numbers of the star table (sprite text). */
const numTex = (s: string) => canvasTex('num' + s, 512, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = 'bold 64px "DejaVu Serif", serif'; c.fillStyle = '#ffe2a0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, h / 2); });
const Num: React.FC<{s: string; position: V3; o: number; scale?: number}> = ({s, position, o, scale = 1}) => (
  <sprite position={position} scale={[5.3 * scale, 1 * scale, 1]}><spriteMaterial map={numTex(s)} transparent opacity={o} toneMapped={false} fog={false} depthWrite={false} /></sprite>
);

// ---------- shots ----------
const Lights: React.FC<{moon?: number; warm?: number; dir?: V3}> = ({moon = 1.6, warm = 0.6, dir = [-8, 14, 10]}) => (
  <>
    <hemisphereLight args={['#8aa0e0', '#2a1c12', 0.55 * moon]} />
    <directionalLight position={dir} intensity={moon} color="#cfd8ff" castShadow shadow-mapSize={[1024, 1024]} />
    <directionalLight position={[10, 3, -6]} intensity={warm} color="#ff9a5a" />
  </>
);

/** 5. The observatory rises on the hill at dusk. */
const S5: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#3a2a40" fog={0.006} />
      <Sky top={DUSK_TOP} mid="#6a3a5a" low={DUSK_LOW} />
      <Stars on={0.25} spin={sec(f) * 0.01} />
      <Lights moon={1.3} warm={1.4} dir={[-10, 8, 12]} />
      <Toonify w={0.05}>
        <Hill />
        <Observatory rise={0.12 + 0.88 * smooth(t * 1.3)} />
        <City />
      </Toonify>
      <CameraRig t={t} from={[26, 3, 30]} to={[18, 14, 22]} look={[0, 2, 0]} lookTo={[0, 4, 0]} fov={40} f={f} />
      <Post bloom={1.1} threshold={0.55} />
    </>
  );
};

/** 6. Inside: the camera dives down the sextant arc; a tiny Ulugh Beg on the steps. */
const S6: React.FC<ShotProps> = ({f, d}) => {
  const t = smooth(prog(f, d, false));
  const R = 14;
  const a = lerp(-0.3, -0.95, t);
  const cam: V3 = [0.25, R + Math.sin(a) * (R - 3.2), Math.cos(a) * (R - 3.2)];
  return (
    <>
      <Atmos bg={NIGHT} fog={0.012} />
      <Sky top="#050a1e" low="#1c2a5a" />
      <Stars on={1} spin={sec(f) * 0.02} />
      <Lights moon={2.2} warm={0.2} dir={[6, 20, 4]} />
      <pointLight position={[0, 2, 4]} color="#ffb060" intensity={5} distance={7} />
      <Toonify w={0.03}>
        <Sextant R={R} glow={0.25 + 0.35 * Math.sin(f * 0.08) ** 2} />
        <Character who="ulugbek" act="idle" t={sec(f)} position={[0, R + Math.sin(-1.4) * (R - 0.15) + 0.03, Math.cos(-1.4) * (R - 0.15)]} rotation={Math.PI} scale={1} />
        <mesh position={[0, 0.5, 4.2]}><cylinderGeometry args={[0.05, 0.05, 1, 8]} /><T c="#5a3a20" /></mesh>
      </Toonify>
      <mesh position={[0, 1.1, 4.2]} userData={{noInk: true}}><sphereGeometry args={[0.12, 12, 8]} /><meshBasicMaterial color="#ffcf80" toneMapped={false} /></mesh>
      <CameraRig t={t} from={cam} to={cam} look={[0, R + Math.sin(a - 0.45) * (R - 0.3), Math.cos(a - 0.45) * (R - 0.3)]} fov={52} f={f} />
      <Post bloom={1.2} threshold={0.5} />
    </>
  );
};

const CONST: V3[] = [[-40, 120, -180], [-10, 140, -175], [20, 128, -178], [45, 150, -170], [70, 132, -172], [60, 100, -180], [30, 96, -182]];

/** 7. On the roof under the stars: stars light up, a constellation draws itself, numbers of the table float up. */
const S7: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const nums = ['365', '6h 10m', '1018', '23° 30′ 17″', '49° 15′'];
  return (
    <>
      <Atmos bg={NIGHT} fog={0.004} />
      <Sky top="#040817" mid="#0d1840" low="#263868" />
      <Stars on={0.3 + 0.7 * smooth(t * 1.3)} spin={sec(f) * 0.015} />
      <Constellation pts={CONST} t={smooth((t - 0.15) / 0.7)} />
      {nums.map((s, i) => { const k = clamp01((t - 0.25 - i * 0.1) / 0.2); return <Num key={s} s={s} position={[-22 + i * 11, 40 + i * 9 + k * 6, -90]} o={k * (1 - clamp01((t - 0.9) / 0.1)) * 0.9} scale={2.2} />; })}
      <Lights moon={1.5} warm={0.3} />
      <Toonify w={0.025}>
        <mesh position={[0, -0.1, 0]} receiveShadow><cylinderGeometry args={[6, 6, 0.2, 48]} /><T c={SAND} /></mesh>
        <Character who="ulugbek" act="look" t={sec(f)} position={[0, 0, 0]} rotation={Math.PI} />
      </Toonify>
      <CameraRig t={t} from={[0.9, 0.9, 2.6]} to={[1.8, 1.6, 7.5]} look={[0, 2.2, -4]} lookTo={[0, 4.5, -14]} fov={50} fovTo={60} f={f} />
      <Post bloom={1.4} threshold={0.45} />
    </>
  );
};

/** Character sheet for checking the look. */
export const Sheet: React.FC<ShotProps> = ({f}) => (
  <>
    <Atmos bg="#2a2440" fog={0} />
    <Lights moon={1.8} warm={0.8} dir={[4, 8, 10]} />
    <Toonify w={0.012}>
      <Character who="ulugbek" act="idle" t={sec(f)} position={[-0.75, 0, 0]} />
      <Character who="son" act="sword" t={sec(f)} position={[0.75, 0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[6, 32]} /><T c="#4a3e30" /></mesh>
    </Toonify>
    <CameraRig t={0} from={[0, 1.3, 4.6]} to={[0, 1.3, 4.6]} look={[0, 1.05, 0]} fov={42} f={f} />
    <Post bloom={0.6} threshold={0.8} />
  </>
);

const Todo: React.FC<ShotProps> = () => (<><Atmos bg="#111" fog={0} /></>);
export const SHOTS = [Todo, Todo, Todo, Todo, S5, S6, S7, Todo, Todo, Todo, Todo, Todo, Todo];
