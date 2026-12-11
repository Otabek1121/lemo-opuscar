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


// ---------- more pieces ----------
/** Campfire: glowing logs and flickering flames (emissive, picked up by bloom) + a warm point light. */
const Fire: React.FC<{position: V3; f: number; power?: number}> = ({position, f, power = 1}) => (
  <group position={position}>
    {[0, 1, 2].map((i) => <mesh key={i} rotation={[0, i * 2.1, Math.PI / 2 - 0.2]} position={[0, 0.06, 0]}><cylinderGeometry args={[0.04, 0.05, 0.6, 6]} /><T c="#3a2414" /></mesh>)}
    {[0, 1, 2, 3].map((i) => {
      const h = 0.35 + 0.15 * Math.sin(f * 0.6 + i * 1.7) * Math.sin(f * 0.23 + i);
      return <mesh key={'f' + i} position={[Math.sin(i * 1.6) * 0.08, 0.1 + h / 2, Math.cos(i * 1.6) * 0.08]} userData={{noInk: true}}><coneGeometry args={[0.1 - i * 0.012, h, 8]} /><meshBasicMaterial color={i % 2 ? '#ffb030' : '#ff6a1a'} toneMapped={false} /></mesh>;
    })}
    <pointLight position={[0, 0.6, 0]} color="#ff8a3a" intensity={(18 + 4 * Math.sin(f * 0.7)) * power} distance={9} decay={1.6} castShadow />
  </group>
);

/** A Timurid madrasa facade: tall portal (pishtaq) with a tiled frame, two minarets, ribbed turquoise dome behind. */
const portalTex = () => canvasTex('portal', 512, 768, (c, w, h) => {
  c.fillStyle = '#c99a62'; c.fillRect(0, 0, w, h);
  c.fillStyle = LAPIS; c.fillRect(30, 30, w - 60, h - 30);
  c.fillStyle = '#e8c36a'; for (let i = 0; i < 40; i++) { c.fillRect(30 + (i % 10) * 45, 40 + Math.floor(i / 10) * 18, 20, 6); }
  c.fillStyle = '#0b1e3c'; c.beginPath(); c.moveTo(110, h); c.lineTo(110, 330); c.quadraticCurveTo(110, 150, w / 2, 110); c.quadraticCurveTo(w - 110, 150, w - 110, 330); c.lineTo(w - 110, h); c.fill();
  c.strokeStyle = TURQ; c.lineWidth = 16; c.stroke();
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? TURQ : '#f3e9c8'; c.fillRect(150 + i * 36, 380, 24, 24); }
});
const Madrasa: React.FC<{position: V3; rotation?: number; s?: number}> = ({position, rotation = 0, s: k = 1}) => {
  const tex = useMemo(() => portalTex(), []);
  const wall = useMemo(() => mosaic('mwall', '#c99a62', TURQ, '#7a5a3a'), []);
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={k}>
      <mesh position={[0, 3, -3]} castShadow receiveShadow><boxGeometry args={[16, 6, 6]} /><T c="#ffffff" map={wall} /></mesh>
      <mesh position={[0, 5.2, 0.2]} castShadow><boxGeometry args={[6, 10.4, 1.2]} /><T c="#c99a62" /></mesh>
      <mesh position={[0, 5, 0.82]}><planeGeometry args={[5.4, 9.6]} /><T c="#ffffff" map={tex} /></mesh>
      {[-8.2, 8.2].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 7, 0]} castShadow><cylinderGeometry args={[0.65, 0.85, 14, 20]} /><T c="#c99a62" /></mesh>
          {[3, 6, 9, 12].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.8, 0.8, 0.5, 20]} /><T c={TURQ} /></mesh>)}
          <mesh position={[0, 14.4, 0]}><cylinderGeometry args={[1.0, 0.7, 0.6, 20]} /><T c={SAND} /></mesh>
        </group>
      ))}
      <mesh position={[0, 7.4, -3]} castShadow><cylinderGeometry args={[2.6, 2.6, 2.2, 24]} /><T c={LAPIS} /></mesh>
      <mesh position={[0, 8.5, -3]} scale={[1, 1.25, 1]} castShadow><sphereGeometry args={[2.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c={TURQ} /></mesh>
    </group>
  );
};

const Flag: React.FC<{position: V3; color: string; f: number; fall?: number}> = ({position, color, f, fall = 0}) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1.6, 1, 12, 4), []);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = (i % 13) / 12; p.setZ(i, Math.sin(x * 5 - f * 0.35) * 0.18 * x); }
  p.needsUpdate = true; geo.computeVertexNormals();
  return (
    <group position={position} rotation={[0, 0, -fall * 1.3]}>
      <mesh position={[0, 1.8, 0]}><cylinderGeometry args={[0.04, 0.04, 3.6, 8]} /><T c="#4a3220" /></mesh>
      <mesh geometry={geo} position={[0.82, 3.1, 0]}><T c={color} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** Big glowing text in 3D (a sprite). */
const bigTex = (s: string, col: string) => canvasTex('big' + s + col, 1024, 256, (c, w, h) => { c.clearRect(0, 0, w, h); let px = 150; c.font = `bold ${px}px "DejaVu Sans", sans-serif`; while (c.measureText(s).width > w * 0.94 && px > 40) { px -= 6; c.font = `bold ${px}px "DejaVu Sans", sans-serif`; } c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, h / 2); });
const Big: React.FC<{s: string; position: V3; o?: number; scale?: number; col?: string}> = ({s, position, o = 1, scale = 1, col = '#ffe2a0'}) => (
  <sprite position={position} scale={[4 * scale, 1 * scale, 1]}><spriteMaterial map={bigTex(s, col)} transparent opacity={o} toneMapped={false} fog={false} depthWrite={false} /></sprite>
);

const Road: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><T c="#2a2018" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[3, 200]} /><T c="#4a3a28" /></mesh>
    {Array.from({length: 30}, (_, i) => <mesh key={i} position={[(random('rk' + i) - 0.5) * 30, 0.1, -random('rz' + i) * 60 + 5]} scale={0.3 + random('rs' + i) * 0.6}><dodecahedronGeometry args={[0.5, 0]} /><T c="#3a3026" /></mesh>)}
  </group>
);

/** 1. Hook: night road, the old ruler kneels by a fire; a hooded killer raises a sword behind him. */
const S1: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  return (
    <>
      <Atmos bg="#070a18" fog={0.05} />
      <Sky top="#03050f" low="#1a1030" />
      <Stars on={0.6} />
      <hemisphereLight args={['#5a6aa0', '#100806', 0.35]} />
      <directionalLight position={[-6, 8, -8]} intensity={1.4} color="#9ab0ff" />
      <Toonify w={0.02}>
        <Road />
        <Character who="ulugbek" act="kneel" t={1.2 + sec(f) * 0.2} position={[0, 0, 0]} rotation={0.3} />
        <Character who="killer" act="swing" t={0.25 + t * 0.35} position={[0.3, 0, -1.1]} rotation={0.2} held="sword" />
        <Fire position={[1.2, 0, 1.0]} f={f} />
      </Toonify>
      <CameraRig t={smooth(t)} from={[-1.8, 0.6, 3.6]} to={[-0.9, 0.9, 2.2]} look={[0.1, 1.2, -0.4]} lookTo={[0.2, 1.5, -0.6]} fov={45} shake={0.01} f={f} />
      <Post bloom={1.3} threshold={0.5} />
    </>
  );
};

/** 2. "Why?": the camera whips up from the blade into a spinning sky. */
const S2: React.FC<ShotProps> = ({f, d}) => {
  const t = smooth(prog(f, d, false));
  return (
    <>
      <Atmos bg={NIGHT} fog={0} />
      <Sky top="#040817" mid="#0d1840" low="#3a2a60" />
      <Stars on={1} spin={t * 2.5} size={2.6} />
      <Big s="?" position={[0, 6 + t * 4, -30]} scale={6 + t * 4} o={0.9} />
      <CameraRig t={t} from={[0, 1, 0]} to={[0, 1, 0]} look={[0, 1, -10]} lookTo={[0, 12, -8]} fov={60} fovTo={80} f={f} />
      <Post bloom={1.6} threshold={0.4} />
    </>
  );
};

/** 3. Samarkand: drone glide over the madrasas, the ruler walks across the square. */
const S3: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#e8a060" fog={0.008} />
      <Sky top="#4a6ab0" mid="#e8b080" low="#f0a050" />
      <hemisphereLight args={['#ffe0b0', '#6a4a2a', 0.8]} />
      <directionalLight position={[-20, 14, 10]} intensity={2.2} color="#ffc080" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
      <Toonify w={0.06}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><T c="#cfae7a" /></mesh>
        <Madrasa position={[0, 0, -14]} />
        <Madrasa position={[-14, 0, 0]} rotation={Math.PI / 2} />
        <Madrasa position={[14, 0, 0]} rotation={-Math.PI / 2} />
        <Character who="ulugbek" act="formal" t={sec(f)} position={[0, 0, 2 - t * 2.4]} rotation={Math.PI} scale={1.1} />
        <City seed="sam" lights={0} />
      </Toonify>
      <CameraRig t={smooth(t)} from={[6, 16, 22]} to={[2, 3.2, 6.5]} look={[0, 3, -8]} lookTo={[0, 1.8, -1]} fov={42} f={f} />
      <Post bloom={0.7} threshold={0.8} />
    </>
  );
};

/** 4. "Other kings made war" (red sky, swords) → cut → "he counted stars" (astrolabe under the stars). */
const S4: React.FC<ShotProps> = ({f, d}) => {
  const cutAt = Math.round(d * 0.47);
  if (f < cutAt) {
    const t = f / cutAt;
    return (
      <>
        <Atmos bg="#3a0c08" fog={0.03} />
        <Sky top="#1a0404" mid="#7a1a0a" low="#e0501a" />
        <hemisphereLight args={['#ff8a5a', '#200808', 0.6]} />
        <directionalLight position={[0, 4, -10]} intensity={2.4} color="#ff7040" />
        <Toonify w={0.02}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#3a1a10" /></mesh>
          {[-2.4, -0.8, 0.8, 2.4].map((x, i) => <Character key={i} who="son" act="sword" t={sec(f) + i * 0.3} position={[x, 0, -i * 0.6]} rotation={0} held="sword" />)}
        </Toonify>
        <CameraRig t={t} from={[0, 1.0, 6]} to={[0, 1.2, 4.6]} look={[0, 1.4, 0]} fov={45} shake={0.03} f={f} />
        <Post bloom={1.1} threshold={0.6} />
      </>
    );
  }
  const t = (f - cutAt) / (d - cutAt);
  return (
    <>
      <Atmos bg={NIGHT} fog={0.004} />
      <Sky top="#040817" mid="#0d1840" low="#263868" />
      <Stars on={0.5 + t * 0.5} spin={sec(f) * 0.02} />
      <Lights moon={1.4} warm={0.3} />
      <pointLight position={[0.8, 1.6, 1.2]} color="#ffd080" intensity={3} distance={4} />
      <Toonify w={0.015}>
        <Character who="ulugbek" act="look" t={sec(f)} position={[0, 0, 0]} rotation={0.4} held="astrolabe" />
        <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[4, 4, 0.1, 32]} /><T c={SAND} /></mesh>
      </Toonify>
      <CameraRig t={smooth(t)} from={[1.4, 1.5, 2.2]} to={[1.0, 1.4, 1.6]} look={[0.2, 1.7, 0]} fov={40} f={f} />
      <Post bloom={1.3} threshold={0.5} />
    </>
  );
};

/** 7. The year: a glowing sun ring and the number. */
const S7b: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const a = t * Math.PI * 2;
  return (
    <>
      <Atmos bg="#050816" fog={0} />
      <Sky top="#02040c" low="#101a3a" />
      <Stars on={0.7} spin={sec(f) * 0.03} />
      <mesh rotation={[Math.PI / 2.3, 0, 0]}><torusGeometry args={[4, 0.03, 8, 128]} /><meshBasicMaterial color="#ffcf70" toneMapped={false} /></mesh>
      <mesh><sphereGeometry args={[0.9, 32, 16]} /><T c="#3a7ad0" e="#123060" ei={0.6} /></mesh>
      <mesh position={[Math.cos(a) * 4, Math.sin(a) * 4 * Math.cos(Math.PI / 2.3), Math.sin(a) * 4 * Math.sin(Math.PI / 2.3)]}><sphereGeometry args={[0.45, 24, 12]} /><meshBasicMaterial color="#fff0b0" toneMapped={false} /></mesh>
      <ambientLight intensity={0.5} />
      <Big s="365 kun" position={[0, 2.6, 0]} scale={1.4} o={clamp01(t * 4)} />
      <Big s="6 soat 10 daqiqa" position={[0, 1.4, 0]} scale={1.1} o={clamp01(t * 4 - 1)} col="#9fd8ff" />
      <CameraRig t={t} from={[0, 0.5, 11]} to={[0, 0.2, 9]} look={[0, 0, 0]} fov={45} f={f} />
      <Post bloom={1.6} threshold={0.4} />
    </>
  );
};

/** Throne hall in firelight (son shots). */
const Hall: React.FC<{f: number}> = ({f}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><T c="#3a2618" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.5]} receiveShadow><planeGeometry args={[2.2, 6]} /><T c="#6a1414" /></mesh>
    <mesh position={[0, 4, -4]} receiveShadow><boxGeometry args={[14, 8, 0.4]} /><T c="#4a3020" /></mesh>
    {[-4.6, -1.6, 1.6, 4.6].map((x) => (
      <group key={x} position={[x, 0, -3.78]}>
        <mesh position={[0, 1.6, 0]}><planeGeometry args={[1.5, 3.2]} /><T c="#1c2c4a" /></mesh>
        <mesh position={[0, 3.2, 0]}><circleGeometry args={[0.75, 24, 0, Math.PI]} /><T c="#1c2c4a" /></mesh>
        <mesh position={[0, 3.2, 0.01]}><ringGeometry args={[0.75, 0.86, 24, 1, 0, Math.PI]} /><T c="#2f8a9a" /></mesh>
      </group>
    ))}
    {[-3, 3].map((x) => <mesh key={x} position={[x, 3, -3]} castShadow><cylinderGeometry args={[0.3, 0.35, 6, 12]} /><T c="#7a5a3a" /></mesh>)}
    <group position={[0, 0, -3]}>
      <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[1.8, 0.5, 1.2]} /><T c="#5a2a18" /></mesh>
      <mesh position={[0, 0.62, 0]} castShadow><boxGeometry args={[1.3, 0.24, 0.9]} /><T c="#7a1616" /></mesh>
      <mesh position={[0, 1.25, -0.48]} castShadow><boxGeometry args={[1.3, 1.1, 0.14]} /><T c="#6a4a20" /></mesh>
      <mesh position={[0, 1.8, -0.48]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.65, 0.65, 0.14, 24, 1, false, Math.PI / 2, Math.PI]} /><T c="#6a4a20" /></mesh>
      <mesh position={[0, 1.45, -0.4]}><circleGeometry args={[0.28, 6]} /><T c="#b08a3a" /></mesh>
    </group>
    <Fire position={[-2.2, 0, -1.6]} f={f} power={0.8} />
    <Fire position={[2.2, 0, -1.6]} f={f + 20} power={0.8} />
  </>
);

/** 8. The son: armour, firelight, hand on the sword. */
const S8: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#140806" fog={0.06} />
      <hemisphereLight args={['#6a3a2a', '#100604', 0.4]} />
      <Toonify w={0.015}>
        <Hall f={f} />
        <Character who="son" act="sword" t={sec(f)} position={[0, 0, 0]} rotation={0} held="sword" />
      </Toonify>
      <CameraRig t={smooth(t)} from={[0.6, 1.3, 3.2]} to={[0.3, 1.6, 1.9]} look={[0, 1.6, 0]} fov={42} f={f} />
      <Post bloom={1.2} threshold={0.5} />
    </>
  );
};

/** 9. Battle: two lines charge in dust, the father's banner falls. */
const S9: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  return (
    <>
      <Atmos bg="#a07a50" fog={0.05} />
      <Sky top="#7a6a5a" low="#d0a070" />
      <hemisphereLight args={['#ffd0a0', '#4a3020', 0.8]} />
      <directionalLight position={[-10, 10, 6]} intensity={1.8} color="#ffc890" castShadow />
      <Toonify w={0.02}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><T c="#a8865a" /></mesh>
        {[0, 1, 2].map((i) => <Character key={'a' + i} who="ulugbek" act="walk" t={sec(f) * 1.6 + i} position={[-3 + t * 1.6, 0, -1 - i * 1.3]} rotation={Math.PI / 2} held={i === 0 ? 'banner' : 'sword'} />)}
        {[0, 1, 2].map((i) => <Character key={'b' + i} who="son" act="walk" t={sec(f) * 1.6 + i * 0.7} position={[3 - t * 1.6, 0, -0.6 - i * 1.3]} rotation={-Math.PI / 2} held="sword" />)}
        <Flag position={[-5.5, 0, -4]} color={LAPIS} f={f} fall={smooth((t - 0.55) / 0.4)} />
        <Flag position={[5.5, 0, -4]} color="#8e1b1b" f={f} />
      </Toonify>
      <CameraRig t={t} from={[0, 1.4, 7]} to={[0, 1.6, 5.4]} look={[0, 1.3, -1.5]} fov={50} shake={0.05} f={f} />
      <Post bloom={0.8} threshold={0.7} />
    </>
  );
};

/** 10. Night road: he sits by the fire; the killer steps out of the dark. Cut to black on the swing. */
const S10: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  if (t > 0.86) return <Atmos bg="#000000" fog={0} />;
  return (
    <>
      <Atmos bg="#05060e" fog={0.07} />
      <Sky top="#02030a" low="#0c0c20" />
      <Stars on={0.5} />
      <hemisphereLight args={['#3a4a7a', '#080404', 0.3]} />
      <Toonify w={0.02}>
        <Road />
        <Character who="ulugbek" act="look" t={sec(f)} position={[0, 0, 0]} rotation={0.5} />
        <Character who="killer" act={t < 0.6 ? 'walk' : 'swing'} t={t < 0.6 ? sec(f) : (t - 0.6) * 3} position={[-0.6 + Math.min(t, 0.6) * 1.2, 0, -4 + Math.min(t, 0.6) * 5]} rotation={0.3} held="sword" />
        <Fire position={[1.1, 0, -0.9]} f={f} power={0.55} />
      </Toonify>
      <CameraRig t={smooth(t)} from={[2.6, 0.7, 3.2]} to={[2.0, 0.9, 2.4]} look={[-0.2, 0.9, -1]} fov={46} f={f} />
      <Post bloom={1.3} threshold={0.5} />
    </>
  );
};

/** 11. The observatory is torn down. */
const S11: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  return (
    <>
      <Atmos bg="#5a4a40" fog={0.01} />
      <Sky top="#3a3a4a" mid="#8a6a5a" low="#c08a60" />
      <Lights moon={1.2} warm={1.2} dir={[-10, 8, 12]} />
      <Toonify w={0.05}>
        <Hill />
        <Observatory rise={1} ruin={smooth(t * 1.2)} />
      </Toonify>
      {Array.from({length: 24}, (_, i) => { const a = random('du' + i) * Math.PI * 2, r = 5 + random('dr' + i) * 4; const k = clamp01(t * 1.5 - random('dt' + i) * 0.4); return k > 0 ? <mesh key={i} position={[Math.cos(a) * r, 1 + k * 5 * random('dh' + i), Math.sin(a) * r]} scale={1 + k * 3}><sphereGeometry args={[0.8, 10, 8]} /><meshBasicMaterial color="#b09a80" transparent opacity={0.45 * (1 - k * 0.6)} depthWrite={false} /></mesh> : null; })}
      <CameraRig t={t} from={[22, 6, 24]} to={[19, 5, 21]} look={[0, 3, 0]} fov={40} shake={0.06} f={f} />
      <Post bloom={0.7} threshold={0.8} />
    </>
  );
};

/** 12. The son is killed too: empty throne, his helmet rolls on the floor, red flash. */
const S12: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const roll = smooth((t - 0.35) / 0.5);
  return (
    <>
      <Atmos bg="#140806" fog={0.06} />
      <hemisphereLight args={['#6a3a2a', '#100604', 0.4]} />
      <Toonify w={0.015}>
        <Hall f={f} />
        <group position={[lerp(0.2, 1.6, roll), 0.12, lerp(-2.2, 0.6, roll)]} rotation={[0, 0, -roll * 6]}>
          <mesh scale={[1, 1.05, 1.12]}><sphereGeometry args={[0.13, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c="#80858c" side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, 0.16, 0]}><coneGeometry args={[0.05, 0.16, 12]} /><T c="#80858c" /></mesh>
        </group>
      </Toonify>
      <CameraRig t={smooth(t)} from={[2.4, 1.2, 3.2]} to={[1.6, 0.8, 2.6]} look={[0.2, 0.8, -2]} lookTo={[1.2, 0.2, 0.4]} fov={44} f={f} />
      <Post bloom={1.2} threshold={0.5} />
    </>
  );
};

/** 13. Ending: the excavated arc in the hill, the camera rises into a sky full of stars; his figure on the steps. */
const S13: React.FC<ShotProps> = ({f, d}) => {
  const t = smooth(prog(f, d, false));
  const R = 14;
  return (
    <>
      <Atmos bg={NIGHT} fog={0.006} />
      <Sky top="#040817" mid="#0d1840" low="#2a3a70" />
      <Stars on={0.6 + t * 0.4} spin={sec(f) * 0.03} size={2.4} />
      <Constellation pts={CONST} t={clamp01(t * 1.4)} />
      <Lights moon={1.8} warm={0.2} dir={[6, 20, 4]} />
      <Toonify w={0.03}>
        <group position={[0, -R * 0.55, 0]}>
          <Sextant R={R} glow={0.6} />
          <Character who="ulugbek" act="look" t={sec(f)} position={[0, R + Math.sin(-0.62) * (R - 0.15) + 0.03, Math.cos(-0.62) * (R - 0.15)]} rotation={Math.PI} />
        </group>
      </Toonify>
      <CameraRig t={t} from={[3, 4, 16]} to={[4, 14, 26]} look={[0, 2, 6]} lookTo={[0, 30, -40]} fov={50} f={f} />
      <Post bloom={1.5} threshold={0.45} />
    </>
  );
};

export const SHOTS = [S1, S2, S3, S4, S6, S7, S7b, S8, S9, S10, S11, S12, S13];
