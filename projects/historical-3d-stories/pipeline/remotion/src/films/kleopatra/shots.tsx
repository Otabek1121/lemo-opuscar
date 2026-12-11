// "Kleopatra. 1-qism: Gilamdagi malika": 11 shots in the toon look. Each shot gets its local frame f and length d.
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

const SAND = '#d8b47a', STONE = '#e6d2a8', GOLD = '#e0b04a', LAPIS = '#1f4fa0', TURQ = '#1aa3a8', RED = '#a01818', NILE = '#1d5a78';

// ---------- shared pieces ----------
export const Sky: React.FC<{top: string; low: string; mid?: string}> = ({top, low, mid}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {top: {value: new THREE.Color(top)}, low: {value: new THREE.Color(low)}, mid: {value: new THREE.Color(mid ?? top)}},
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 low; uniform vec3 mid; varying vec3 vp; void main(){ float h = clamp(vp.y*1.6+0.08,0.0,1.0); vec3 c = mix(low, mid, smoothstep(0.0,0.35,h)); c = mix(c, top, smoothstep(0.3,1.0,h)); gl_FragColor = vec4(c,1.0); }',
  }), [top, low, mid]);
  return <mesh material={mat}><sphereGeometry args={[300, 32, 16]} /></mesh>;
};

export const Stars: React.FC<{n?: number; on?: number}> = ({n = 900, on = 1}) => {
  const geo = useMemo(() => {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = random('sa' + i) * Math.PI * 2, e = 0.08 + random('se' + i) * 1.3; p.set([Math.cos(a) * Math.cos(e) * 250, Math.sin(e) * 250, Math.sin(a) * Math.cos(e) * 250], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g;
  }, [n]);
  return <points geometry={geo}><pointsMaterial color="#fff6dc" size={2} sizeAttenuation={false} transparent opacity={on} fog={false} /></points>;
};

export const Fire: React.FC<{position: V3; f: number; power?: number; s?: number}> = ({position, f, power = 1, s = 1}) => (
  <group position={position} scale={s}>
    {[0, 1, 2, 3].map((i) => {
      const h = 0.35 + 0.15 * Math.sin(f * 0.6 + i * 1.7) * Math.sin(f * 0.23 + i);
      return <mesh key={i} position={[Math.sin(i * 1.6) * 0.07, h / 2, Math.cos(i * 1.6) * 0.07]} userData={{noInk: true}}><coneGeometry args={[0.1 - i * 0.012, h, 8]} /><meshBasicMaterial color={i % 2 ? '#ffb030' : '#ff6a1a'} toneMapped={false} /></mesh>;
    })}
    <pointLight position={[0, 0.5, 0]} color="#ff8a3a" intensity={(10 + 3 * Math.sin(f * 0.7)) * power} distance={8} decay={1.6} />
  </group>
);

/** Brazier: a bronze bowl on a stand with fire. */
export const Brazier: React.FC<{position: V3; f: number; power?: number}> = ({position, f, power = 1}) => (
  <group position={position}>
    <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.05, 0.12, 1, 8]} /><T c="#6a4a24" /></mesh>
    <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.28, 0.12, 0.18, 16]} /><T c="#b07a30" /></mesh>
    <Fire position={[0, 1.12, 0]} f={f} power={power} s={1.2} />
  </group>
);

const lotusTex = () => canvasTex('lotus', 256, 512, (c, w, h) => {
  c.fillStyle = STONE; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 3 === 0 ? LAPIS : i % 3 === 1 ? '#c9452a' : TURQ; c.fillRect(0, 40 + i * 36, w, 10); }
  c.fillStyle = GOLD; c.fillRect(0, 0, w, 24); c.fillRect(0, h - 24, w, 24);
});
export const Column: React.FC<{position: V3; h?: number}> = ({position, h = 6}) => {
  const tex = useMemo(() => lotusTex(), []);
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.38, 0.45, h, 16]} /><meshToonMaterial map={tex} /></mesh>
      <mesh position={[0, h + 0.25, 0]}><cylinderGeometry args={[0.7, 0.4, 0.5, 16]} /><T c={TURQ} /></mesh>
      <mesh position={[0, h + 0.6, 0]}><boxGeometry args={[1.2, 0.2, 1.2]} /><T c={STONE} /></mesh>
    </group>
  );
};

/** The Ptolemaic throne hall: lotus columns, a wall with a winged sun, braziers, red-and-gold floor runner. */
export const Palace: React.FC<{f: number; dark?: number; throne?: boolean}> = ({f, dark = 0, throne = true}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><T c="#c8b088" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[2.2, 30]} /><T c="#8a1c1c" /></mesh>
    <mesh position={[0, 5, -7]} receiveShadow><boxGeometry args={[20, 10, 0.4]} /><T c="#b89868" /></mesh>
    <group position={[0, 6.4, -6.78]}>
      <mesh><circleGeometry args={[0.7, 32]} /><T c={GOLD} e="#a06010" ei={0.4} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 1.7, 0, 0]}><planeGeometry args={[2.4, 0.5]} /><T c={LAPIS} /></mesh>)}
    </group>
    {[-3.2, 3.2].flatMap((x) => [-5, -1.5, 2, 5.5].map((z) => <Column key={x + ':' + z} position={[x, 0, z]} />))}
    {throne ? (
      <group position={[0, 0, -5.4]}>
        <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[3, 0.5, 2]} /><T c="#d9c79a" /></mesh>
        <mesh position={[0, 0.9, -0.2]} castShadow><boxGeometry args={[1.2, 0.8, 0.9]} /><T c={GOLD} /></mesh>
        <mesh position={[0, 1.8, -0.62]} castShadow><boxGeometry args={[1.2, 1.4, 0.12]} /><T c={LAPIS} /></mesh>
      </group>
    ) : null}
    <Brazier position={[-1.8, 0, -2.5]} f={f} power={1 - dark * 0.5} />
    <Brazier position={[1.8, 0, -2.5]} f={f + 13} power={1 - dark * 0.5} />
  </>
);

export const Pyramid: React.FC<{position: V3; s: number}> = ({position, s}) => (
  <mesh position={[position[0], position[1] + s * 0.5, position[2]]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[s * 0.8, s, 4]} /><T c="#d9a868" /></mesh>
);

export const Dunes: React.FC<{color?: string}> = ({color = SAND}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(200, 200, 80, 80); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 0.12) * 1.2 + Math.sin(y * 0.09 + x * 0.05) * 1.6 + Math.sin(x * 0.4 + y * 0.3) * 0.2 - (Math.abs(x) < 6 && y > -30 ? 1.2 : 0)); }
    g.computeVertexNormals(); return g;
  }, []);
  return <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]} receiveShadow><T c={color} /></mesh>;
};

/** A Roman galley: a long hull, a red sail with a gold stripe, a row of oars that sweep. */
export const Galley: React.FC<{position: V3; f: number; rot?: number; s?: number}> = ({position, f, rot = 0, s = 1}) => (
  <group position={position} rotation={[0, rot, 0]} scale={s}>
    <mesh position={[0, 0.4, 0]} scale={[1, 0.5, 0.24]}><sphereGeometry args={[4, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><T c="#5a3a20" /></mesh>
    <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[7.6, 1.6]} /><T c="#8a6a40" /></mesh>
    <mesh position={[0, 2.6, 0]}><cylinderGeometry args={[0.06, 0.08, 4.4, 8]} /><T c="#4a2e18" /></mesh>
    <mesh position={[0, 3.0, 0.05]}><planeGeometry args={[2.6, 2.4]} /><T c={RED} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 3.0, 0.06]}><planeGeometry args={[2.6, 0.3]} /><T c={GOLD} side={THREE.DoubleSide} /></mesh>
    {Array.from({length: 9}, (_, i) => [-1, 1].map((sd) => (
      <mesh key={i + ':' + sd} position={[-3 + i * 0.75, 0.2, sd * 1.1]} rotation={[sd * (0.5 + 0.25 * Math.sin(f * 0.18 + i * 0.1)), Math.sin(f * 0.18) * 0.35, 0]}>
        <boxGeometry args={[0.05, 0.05, 1.8]} /><T c="#6a4a2a" />
      </mesh>
    )))}
  </group>
);

export const Sea: React.FC<{color?: string; f: number}> = ({color = NILE, f}) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(400, 400, 100, 100), []);
  useMemo(() => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 0.5 + f * 0.08) * 0.08 + Math.sin(y * 0.7 - f * 0.06) * 0.08); }
    p.needsUpdate = true; geo.computeVertexNormals();
  }, [geo, f]);
  return <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}><T c={color} /></mesh>;
};

export const Lighthouse: React.FC<{position: V3; f: number}> = ({position, f}) => (
  <group position={position}>
    <mesh position={[0, 6, 0]}><boxGeometry args={[6, 12, 6]} /><T c={STONE} /></mesh>
    <mesh position={[0, 16, 0]}><cylinderGeometry args={[2.2, 2.6, 8, 8]} /><T c={STONE} /></mesh>
    <mesh position={[0, 22, 0]}><cylinderGeometry args={[1.3, 1.5, 4, 16]} /><T c={STONE} /></mesh>
    <mesh position={[0, 25, 0]} userData={{noInk: true}}><sphereGeometry args={[1.3, 16, 12]} /><meshBasicMaterial color="#ffc060" toneMapped={false} /></mesh>
    <pointLight position={[0, 25, 0]} color="#ffb040" intensity={40 + 8 * Math.sin(f * 0.4)} distance={80} decay={1.2} />
  </group>
);

/** Rolled carpet: red with gold bands, `open` 0..1 unrolls it along +z (the roll shrinks while the flat part grows). */
export const Carpet: React.FC<{position?: V3; rotation?: V3; open?: number}> = ({position = [0, 0, 0], rotation = [0, 0, 0], open = 0}) => {
  const L = 2.4, r = lerp(0.24, 0.05, open);
  const flat = L * open;
  const tex = useMemo(() => canvasTex('carpet', 256, 512, (c, w, h) => {
    c.fillStyle = '#9a1a1a'; c.fillRect(0, 0, w, h); c.strokeStyle = GOLD; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#1f3f80'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w / 2, 80 + i * 80); c.lineTo(w / 2 + 50, 120 + i * 80); c.lineTo(w / 2, 160 + i * 80); c.lineTo(w / 2 - 50, 120 + i * 80); c.fill(); }
  }), []);
  return (
    <group position={position} rotation={rotation}>
      {flat > 0.01 ? <mesh position={[0, 0.02, flat / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.3, flat]} /><meshToonMaterial map={tex} side={THREE.DoubleSide} /></mesh> : null}
      <mesh position={[0, r, flat]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r, r, 1.3, 20]} /><T c="#9a1a1a" /></mesh>
      {[-0.55, 0.55].map((x) => <mesh key={x} position={[x, r, flat]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r + 0.005, r + 0.005, 0.08, 20]} /><T c={GOLD} /></mesh>)}
    </group>
  );
};

const bigTex = (s: string, col: string) => canvasTex('big' + s + col, 1024, 256, (c, w, h) => { c.clearRect(0, 0, w, h); let px = 150; c.font = `bold ${px}px "DejaVu Serif", serif`; while (c.measureText(s).width > w * 0.94 && px > 40) { px -= 6; c.font = `bold ${px}px "DejaVu Serif", serif`; } c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#000'; c.shadowBlur = 18; c.fillText(s, w / 2, h / 2); });
export const Big: React.FC<{s: string; position: V3; o?: number; scale?: number; col?: string}> = ({s, position, o = 1, scale = 1, col = '#ffe2a0'}) => (
  <sprite position={position} scale={[4 * scale, 1 * scale, 1]} renderOrder={10}><spriteMaterial map={bigTex(s, col)} transparent opacity={o} toneMapped={false} fog={false} depthTest={false} depthWrite={false} /></sprite>
);

export const Warm: React.FC<{k?: number}> = ({k = 1}) => (
  <>
    <hemisphereLight args={['#ffe0b0', '#3a2410', 0.5 * k]} />
    <directionalLight position={[-6, 10, 8]} intensity={1.6 * k} color="#ffd8a0" castShadow shadow-mapSize={[1024, 1024]} />
  </>
);
export const Night: React.FC<{k?: number}> = ({k = 1}) => (
  <>
    <hemisphereLight args={['#5a6aa0', '#100806', 0.35 * k]} />
    <directionalLight position={[-6, 8, -8]} intensity={1.2 * k} color="#9ab0ff" />
  </>
);

// ---------- shots ----------
/** 1. Hook: the young queen on the throne, "1-QISM" flares up; her boy-husband walks in beside her. */
const S1: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  return (
    <>
      <Atmos bg="#2a1608" fog={0.03} />
      <Warm k={0.8} />
      <Toonify w={0.014}>
        <Palace f={f} />
        <Character who="kleopatra" act="talk" t={sec(f)} position={[0, 0.5, -4.6]} />
        <Character who="ptolemy" act="formal" t={sec(f)} position={[lerp(3.2, 1.1, smooth(t * 1.6 - 0.5)), 0, lerp(-1.5, -4.2, smooth(t * 1.6 - 0.5))]} rotation={-0.6} scale={0.82} />
      </Toonify>
      <Big s="1-QISM" position={[0.12, 2.45, -3.2]} scale={0.34} o={clamp01(1 - Math.abs(t - 0.2) * 5)} col="#ffd36a" />
      <CameraRig t={smooth(t)} from={[0.4, 1.9, 0.5]} to={[0.2, 1.75, -1.6]} look={[0, 1.8, -4.8]} lookTo={[0.3, 1.8, -4.8]} fov={40} f={f} />
      <Post bloom={0.8} threshold={0.85} />
    </>
  );
};

/** 2. "This is Cleopatra": a barge on the Nile at sunset, pyramids on the far bank. */
const S2: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#e08a4a" fog={0.012} />
      <Sky top="#3a2a5a" mid="#e07a4a" low="#ffc070" />
      <mesh position={[30, 14, -140]}><circleGeometry args={[9, 32]} /><meshBasicMaterial color="#ffe0a0" toneMapped={false} fog={false} /></mesh>
      <Warm k={0.9} />
      <Sea color="#2a6a88" f={f} />
      <mesh position={[0, 0.2, -60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[400, 60]} /><T c={SAND} /></mesh>
      <Pyramid position={[-12, 0, -70]} s={22} /><Pyramid position={[14, 0, -82]} s={28} /><Pyramid position={[34, 0, -66]} s={14} />
      <Toonify w={0.014}>
        <group position={[lerp(-1.5, 1.5, t), 0, 0]}>
          <mesh position={[0, 0.3, 0]} scale={[1, 0.35, 0.28]}><sphereGeometry args={[3, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><T c={GOLD} /></mesh>
          <mesh position={[0, 0.32, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5.6, 1.5]} /><T c="#7a4a20" /></mesh>
          <Character who="kleopatra" act="idle" t={sec(f)} position={[0, 0.33, 0]} rotation={0.2} />
        </group>
      </Toonify>
      <CameraRig t={smooth(t)} from={[3, 1.6, 6]} to={[1.4, 1.8, 4]} look={[0, 1.4, 0]} lookTo={[1.2, 1.6, 0]} fov={42} f={f} />
      <Post bloom={1.0} threshold={0.7} />
    </>
  );
};

/** 3. Nine languages: letters of many alphabets light up and circle her among the scroll shelves. */
const GLYPHS = ['Α', 'Ω', 'Δ', 'ب', 'ש', 'Ж', 'Σ', 'ع', 'Ψ'];
const S3: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#20140a" fog={0.04} />
      <Warm k={0.6} />
      <Toonify w={0.014}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><T c="#a8885a" /></mesh>
        {[-2.6, 2.6].map((x) => (
          <group key={x} position={[x, 0, -1.5]} rotation={[0, x > 0 ? -0.5 : 0.5, 0]}>
            <mesh position={[0, 2, 0]}><boxGeometry args={[1.6, 4, 0.6]} /><T c="#6a4422" /></mesh>
            {Array.from({length: 24}, (_, i) => <mesh key={i} position={[-0.6 + (i % 6) * 0.24, 0.5 + Math.floor(i / 6) * 0.9, 0.25]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 0.5, 10]} /><T c="#e8d9a8" /></mesh>)}
          </group>
        ))}
        <Character who="kleopatra" act="look" t={sec(f)} position={[0, 0, 0]} />
      </Toonify>
      {GLYPHS.map((g, i) => {
        const on = clamp01(t * 9 - i * 0.7); const a = i / GLYPHS.length * Math.PI * 2 + sec(f) * 0.6;
        return <Big key={g + i} s={g} position={[Math.cos(a) * 1.3, 1.3 + Math.sin(i * 1.3) * 0.45, Math.sin(a) * 1.3]} scale={0.5} o={on} col={i % 2 ? '#ffd36a' : '#9fe0ff'} />;
      })}
      <Big s={String(Math.min(9, Math.floor(t * 10.5)))} position={[0, 2.5, 0]} scale={0.8} o={clamp01(t * 3)} col="#ffffff" />
      <pointLight position={[0.8, 2.2, 1.6]} color="#ffd890" intensity={2} distance={6} />
      <CameraRig t={smooth(t)} from={[0, 1.4, 3.6]} to={[0.6, 1.6, 2.6]} look={[0, 1.4, 0]} fov={44} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** 4. Thrown out: the boy king points from the throne, guards push her down the hall. */
const S4: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const z = lerp(-3.4, 0.6, smooth(t));
  return (
    <>
      <Atmos bg="#1a0c06" fog={0.04} />
      <Warm k={0.6} />
      <Toonify w={0.014}>
        <Palace f={f} dark={0.4} />
        <Character who="ptolemy" act={t < 0.3 ? 'idle' : 'point'} t={t < 0.3 ? sec(f) : (t - 0.3) * 2.2} position={[0, 0.5, -5.2]} scale={0.82} />
        <Character who="kleopatra" act="walk" t={sec(f)} position={[0, 0, z]} rotation={0} />
        <Character who="guard" act="push" t={sec(f)} position={[-0.55, 0, z - 0.9]} held="spear" />
        <Character who="guard" act="push" t={sec(f) + 0.4} position={[0.55, 0, z - 0.9]} held="spear" />
      </Toonify>
      <CameraRig t={smooth(t)} from={[1.6, 1.5, 3.2]} to={[1.1, 1.4, 2.6]} look={[0, 1.3, -2.5]} lookTo={[0, 1.3, -0.5]} fov={46} f={f} />
      <Post bloom={0.8} threshold={0.85} />
    </>
  );
};

/** 5. Army in the desert: a line of torches on the dunes, soldiers rise behind her. */
const S5: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#0a0c1c" fog={0.025} />
      <Sky top="#050814" low="#2a1c34" />
      <Stars on={0.8} />
      <Night k={1.1} />
      <Toonify w={0.014}>
        <Dunes color="#8a7058" />
        <Character who="kleopatra" act="idle" t={sec(f)} position={[0, 0, 1.5]} rotation={Math.PI} />
        {Array.from({length: 10}, (_, i) => {
          const x = (i - 4.5) * 1.1, z = -1.5 - (i % 2) * 1.2; const on = smooth(t * 3 - i * 0.12);
          return <Character key={i} who="guard" act="idle" t={sec(f) + i * 0.3} position={[x, (on - 1) * 2, z]} held="spear" />;
        })}
        {Array.from({length: 7}, (_, i) => <Fire key={i} position={[(i - 3) * 1.6, 0.9, -3.4]} f={f + i * 7} power={0.5} />)}
      </Toonify>
      <CameraRig t={smooth(t)} from={[0, 1.1, 5.5]} to={[0, 1.6, 4.6]} look={[0, 1.3, -1]} fov={46} f={f} />
      <Post bloom={1.3} threshold={0.5} />
    </>
  );
};

/** 6. Caesar arrives: galleys pass the Pharos lighthouse, then a push-in on Caesar at the bow. */
const S6: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const close = t > 0.55;
  return (
    <>
      <Atmos bg="#d89a60" fog={0.01} />
      <Sky top="#4a6aa0" mid="#e8a870" low="#ffd090" />
      <Warm k={1} />
      <Sea color="#2a6a8a" f={f} />
      <Lighthouse position={[-30, 0, -60]} f={f} />
      <Toonify w={close ? 0.014 : 0.03}>
        <Galley position={[lerp(14, 2, t), 0, -8]} f={f} rot={0.15} s={1.2} />
        <Galley position={[lerp(24, 12, t), 0, -20]} f={f + 9} rot={0.15} />
        <Galley position={[lerp(4, -6, t), 0, -26]} f={f + 4} rot={0.15} />
        <Character who="caesar" act="idle" t={sec(f)} position={[lerp(14, 2, t) - 3.2, 0.5, -8.3]} rotation={-1.2} scale={1.2} />
      </Toonify>
      {close
        ? <CameraRig t={smooth((t - 0.55) / 0.45)} from={[lerp(14, 2, t) - 5.6, 2.6, -6.5]} to={[lerp(14, 2, t) - 5.0, 2.5, -7.3]} look={[lerp(14, 2, t) - 3.2, 2.3, -8.3]} fov={34} f={f} />
        : <CameraRig t={smooth(t / 0.55)} from={[-4, 3, 8]} to={[-2, 3.5, 6]} look={[0, 3, -20]} lookTo={[4, 3, -14]} fov={50} f={f} />}
      <Post bloom={1.1} threshold={0.65} />
    </>
  );
};

/** Palace gate at night: a wall with a big door, guards with spears, torches. */
export const Gate: React.FC<{f: number}> = ({f}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><T c="#6a5a44" /></mesh>
    <mesh position={[0, 4, -4]}><boxGeometry args={[24, 8, 1]} /><T c="#a8906a" /></mesh>
    <mesh position={[0, 2.4, -3.45]}><boxGeometry args={[3, 4.8, 0.2]} /><T c="#4a2a14" /></mesh>
    {[-2.2, 2.2].map((x) => <mesh key={x} position={[x, 4, -3.2]}><boxGeometry args={[1.2, 8.4, 1.6]} /><T c="#b89c74" /></mesh>)}
    <Fire position={[-2.2, 3.0, -2.3]} f={f} power={0.9} /><Fire position={[2.2, 3.0, -2.3]} f={f + 11} power={0.9} />
  </>
);

/** 7. "If she walks in, she dies": guards at the gate, a slow push-in on a spear tip. */
const S7: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#060812" fog={0.05} />
      <Sky top="#03050c" low="#141a30" />
      <Stars on={0.5} />
      <Night k={0.8} />
      <Toonify w={0.016}>
        <Gate f={f} />
        {[-1.2, -0.4, 0.4, 1.2].map((x, i) => <Character key={x} who="guard" act="idle" t={sec(f) + i} position={[x, 0, -2.2 + (i % 2) * 0.3]} held="spear" />)}
      </Toonify>
      <CameraRig t={smooth(t)} from={[0, 1.6, 5.5]} to={[0.4, 1.9, 2.0]} look={[0, 1.8, -2.4]} lookTo={[0.4, 2.2, -2.2]} fov={44} f={f} />
      <Post bloom={1.2} threshold={0.55} />
    </>
  );
};

/** 8. The unbelievable: a small boat glides through the dark harbour, a rolled carpet in it. */
const S8: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#050814" fog={0.035} />
      <Sky top="#02040a" low="#1a2240" />
      <Stars on={0.8} />
      <mesh position={[-40, 50, -120]}><circleGeometry args={[6, 32]} /><meshBasicMaterial color="#f0f0ff" toneMapped={false} fog={false} /></mesh>
      <Night k={1} />
      <Sea color="#0e2238" f={f} />
      <Toonify w={0.016}>
        <group position={[lerp(-1, 1, t), 0.05 + Math.sin(f * 0.1) * 0.03, 0]} rotation={[0, 0.3, Math.sin(f * 0.08) * 0.03]}>
          <mesh scale={[1, 0.3, 0.32]}><sphereGeometry args={[1.8, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><T c="#4a2e18" /></mesh>
          <Carpet position={[0, 0.0, -0.1]} rotation={[0, Math.PI / 2, 0]} />
          <Character who="servant" act="crouch" t={sec(f)} position={[-1.0, -0.15, 0]} rotation={Math.PI / 2} />
        </group>
      </Toonify>
      <CameraRig t={smooth(t)} from={[4.5, 1.8, 6.5]} to={[3.4, 1.5, 5.0]} look={[0, 0.3, 0]} fov={42} f={f} />
      <Post bloom={1.2} threshold={0.55} />
    </>
  );
};

/** Caesar's chamber: lamps, a couch, a red curtain. */
export const Chamber: React.FC<{f: number}> = ({f}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><T c="#b89a70" /></mesh>
    <mesh position={[0, 3, -3.5]}><boxGeometry args={[14, 6, 0.3]} /><T c="#8a6a48" /></mesh>
    <mesh position={[2.4, 2.4, -3.3]}><planeGeometry args={[2.4, 4.8]} /><T c={RED} /></mesh>
    <mesh position={[-2.4, 0.35, -2.6]}><boxGeometry args={[2.2, 0.5, 0.9]} /><T c="#6a3a1a" /></mesh>
    <Brazier position={[-3.4, 0, -1.6]} f={f} power={0.9} />
    <Brazier position={[3.6, 0, -1.2]} f={f + 9} power={0.9} />
  </>
);

/** 9. The carpet is carried past the guards straight into Caesar's room. */
const S9: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const x = lerp(-3.2, 0.2, t);
  return (
    <>
      <Atmos bg="#1a0e06" fog={0.04} />
      <Warm k={0.5} />
      <Toonify w={0.014}>
        <Chamber f={f} />
        <Character who="servant" act="walk" t={sec(f)} position={[x, 0, -0.5]} rotation={Math.PI / 2} />
        <Carpet position={[x + 0.05, 1.3, -0.65]} rotation={[0, 0, 0]} />
        <Character who="guard" act="idle" t={sec(f)} position={[-1.6, 0, -1.8]} held="spear" />
        <Character who="caesar" act="talk" t={sec(f)} position={[2.0, 0, -1.6]} rotation={-0.9} />
      </Toonify>
      <CameraRig t={t} from={[-3.0, 1.5, 4.2]} to={[0.6, 1.5, 4.0]} look={[-3.0, 1.1, -0.6]} lookTo={[0.8, 1.1, -0.8]} fov={48} f={f} />
      <Post bloom={1.1} threshold={0.6} />
    </>
  );
};

/** 10. The carpet unrolls, she rises from it; Caesar freezes. */
const S10: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const open = smooth(t / 0.35);
  const rise = clamp01((t - 0.3) / 0.5);
  return (
    <>
      <Atmos bg="#1a0e06" fog={0.04} />
      <Warm k={0.55} />
      <Toonify w={0.014}>
        <Chamber f={f} />
        <Carpet position={[0, 0, -1.2]} open={open} />
        {t > 0.3 ? <Character who="kleopatra" act={rise < 0.6 ? 'crouch' : 'idle'} t={sec(f)} position={[0, 0, 0.2]} rotation={0.5} /> : null}
        <Character who="caesar" act="idle" t={sec(f) * 0.2} position={[1.4, 0, 1.4]} rotation={-2.3} />
      </Toonify>
      <CameraRig t={smooth(t)} from={[-2.8, 1.5, 4.4]} to={[-2.2, 1.6, 3.6]} look={[0.3, 0.6, 0.2]} lookTo={[0.6, 1.3, 0.6]} fov={44} f={f} />
      <Post bloom={1.1} threshold={0.6} />
    </>
  );
};

/** 11. Cliffhanger: the boy king in torchlight with a dagger; "2-QISM" burns in. */
const S11: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  return (
    <>
      <Atmos bg="#0a0402" fog={0.06} />
      <hemisphereLight args={['#3a2a4a', '#000', 0.25]} />
      <Toonify w={0.016}>
        <Palace f={f} dark={1} throne={false} />
        <Character who="ptolemy" act="sword" t={sec(f)} position={[0, 0, -1.5]} scale={0.82} held="dagger" />
        <Fire position={[1.3, 0.9, -1.4]} f={f} power={0.5} />
      </Toonify>
      <Big s="DAVOMI — 2-QISM" position={[0, 1.9, -0.6]} scale={0.55} o={clamp01((t - 0.62) * 5)} col="#ffd36a" />
      <CameraRig t={smooth(t)} from={[0.3, 1.3, 1.2]} to={[0.15, 1.35, 0.4]} look={[0, 1.3, -1.5]} fov={40} shake={0.006} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** Character check sheet. */
export const Sheet: React.FC<ShotProps> = ({f}) => (
  <>
    <Atmos bg="#3a2a20" fog={0} />
    <Warm k={1} />
    <Toonify w={0.012}>
      <Character who="kleopatra" act="idle" t={sec(f)} position={[-1.2, 0, 0]} />
      <Character who="ptolemy" act="idle" t={sec(f)} position={[-0.4, 0, 0]} scale={0.82} />
      <Character who="caesar" act="idle" t={sec(f)} position={[0.4, 0, 0]} />
      <Character who="guard" act="idle" t={sec(f)} position={[1.2, 0, 0]} held="spear" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[6, 32]} /><T c="#6a5a44" /></mesh>
    </Toonify>
    <CameraRig t={0} from={[0, 1.3, 7]} to={[0, 1.3, 7]} look={[0, 1.05, 0]} fov={42} f={f} />
    <Post bloom={0.6} threshold={0.8} />
  </>
);

export const SHOTS = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11];
