// Shared 3D kit for code-made historical Shorts: camera rig, figures, props, particles, textures.
import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {interpolate, Easing, random} from 'remotion';

export type V3 = [number, number, number];
export const ease = Easing.bezier(0.45, 0, 0.25, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const prog = (f: number, d: number, e = true) => {
  const t = interpolate(f, [0, Math.max(1, d)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return e ? ease(t) : t;
};

/** Camera moved every frame from `from` to `to`, looking from lookA to lookB. Optional handheld shake. */
export const CameraRig: React.FC<{
  t: number; from: V3; to: V3; look: V3; lookTo?: V3; fov?: number; fovTo?: number; shake?: number; seed?: string; f?: number;
}> = ({t, from, to, look, lookTo, fov = 35, fovTo, shake = 0, seed = 's', f = 0}) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const p = lerp3(from, to, t);
    const l = lerp3(look, lookTo ?? look, t);
    const sx = shake ? (Math.sin(f * 0.37 + random(seed) * 9) + Math.sin(f * 0.91) * 0.5) * shake : 0;
    const sy = shake ? (Math.sin(f * 0.29 + 2) + Math.sin(f * 1.13) * 0.4) * shake : 0;
    cam.position.set(p[0] + sx, p[1] + sy, p[2]);
    cam.fov = lerp(fov, fovTo ?? fov, t);
    cam.near = 0.05;
    cam.far = 400;
    cam.updateProjectionMatrix();
    cam.lookAt(l[0] + sx * 0.5, l[1] + sy * 0.5, l[2]);
  });
  return null;
};

/** Scene-wide atmosphere: background colour, exponential fog, tone mapping. */
export const Atmos: React.FC<{bg: string; fog?: number}> = ({bg, fog = 0.02}) => {
  const {scene, gl} = useThree();
  useLayoutEffect(() => {
    scene.background = new THREE.Color(bg);
    scene.fog = fog > 0 ? new THREE.FogExp2(bg, fog) : null;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }, [bg, fog, scene, gl]);
  return null;
};

export const Sun: React.FC<{pos: V3; color?: string; intensity?: number; size?: number; target?: V3}> = ({pos, color = '#ffd9a8', intensity = 3, size = 12, target = [0, 0, 0]}) => {
  const light = useMemo(() => new THREE.DirectionalLight(color, intensity), [color, intensity]);
  useLayoutEffect(() => {
    light.position.set(...pos);
    light.target.position.set(...target);
    light.target.updateMatrixWorld();
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    const c = light.shadow.camera as THREE.OrthographicCamera;
    c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 120;
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.02;
  });
  return <primitive object={light} />;
};

// ---------- canvas textures ----------
const texCache = new Map<string, THREE.Texture>();
export const canvasTex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, repeat: [number, number] = [1, 1]) => {
  const k = key + repeat.join('x');
  if (texCache.has(k)) return texCache.get(k)!;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  texCache.set(k, t);
  return t;
};

/** Seeded speckle noise used for stone, plaster, mud. */
export const speckle = (c: CanvasRenderingContext2D, w: number, h: number, base: string, dots: string[], n = 9000, seed = 'n') => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    c.fillStyle = dots[i % dots.length];
    c.globalAlpha = 0.08 + random(seed + i) * 0.25;
    const s = 1 + random(seed + 'r' + i) * 3;
    c.fillRect(random(seed + 'x' + i) * w, random(seed + 'y' + i) * h, s, s);
  }
  c.globalAlpha = 1;
};

export const brickTex = (key: string, base = '#b48a5f', mortar = '#d9c6a3', rep: [number, number] = [4, 4]) =>
  canvasTex('brick' + key, 512, 512, (c, w, h) => {
    speckle(c, w, h, mortar, ['#a08a6a', '#efe2c4'], 3000, key);
    const bh = 32, bw = 96;
    for (let y = 0; y < h; y += bh) for (let x = -bw; x < w; x += bw) {
      const off = (y / bh) % 2 ? bw / 2 : 0;
      const shade = 0.82 + random(key + x + ':' + y) * 0.3;
      const col = new THREE.Color(base).multiplyScalar(shade);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x + off + 3, y + 3, bw - 6, bh - 6);
    }
  }, rep);

/** Timurid tile band: cobalt/turquoise geometric stars on a sand ground. */
export const tileTex = (key: string, rep: [number, number] = [8, 2]) =>
  canvasTex('tile' + key, 512, 256, (c, w, h) => {
    c.fillStyle = '#d8c39a'; c.fillRect(0, 0, w, h);
    const cell = 64;
    for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
      c.save(); c.translate(x + cell / 2, y + cell / 2);
      c.fillStyle = '#1d4f8f';
      c.beginPath();
      for (let i = 0; i < 16; i++) { const r = i % 2 ? 13 : 28; const a = (i / 16) * Math.PI * 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.closePath(); c.fill();
      c.fillStyle = '#2bb3b1'; c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f4ead2'; c.beginPath(); c.arc(0, 0, 3.5, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }, rep);

/** Arabic calligraphy band (basmala) in gold on deep blue, or on stone. */
export const calligraphyTex = (key: string, text: string, bg: string, fg: string, w = 2048, h = 256) =>
  canvasTex('cal' + key, w, h, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `bold ${Math.round(h * 0.55)}px "DejaVu Sans", "Noto Naskh Arabic", serif`;
    c.direction = 'rtl';
    const reps = Math.max(1, Math.round(w / (h * 6)));
    for (let i = 0; i < reps; i++) c.fillText(text, (w / reps) * (i + 0.5), h * 0.52);
  });

// ---------- figures ----------
export type FigureLook = {
  skin?: string; robe?: string; robe2?: string; trousers?: string; shirt?: string;
  hat?: 'turban' | 'doppi' | 'cap' | 'helmet-snow' | 'none'; hatColor?: string;
  hair?: string; beard?: 'long' | 'short' | 'none'; beardColor?: string; glasses?: boolean;
  long?: boolean; // knee-length robe
  bandage?: boolean; // white bandage over the left side of the face
  height?: number;
};
export type Pose = {
  headYaw?: number; headPitch?: number; armL?: number; armR?: number; armLSide?: number; armRSide?: number;
  elbowL?: number; elbowR?: number; walk?: number; lean?: number; crouch?: number; breathe?: number; mouth?: number; blink?: boolean;
};

const Limb: React.FC<{len: number; r: number; color: string; rough?: number}> = ({len, r, color, rough = 0.8}) => (
  <mesh position={[0, -len / 2, 0]} castShadow>
    <capsuleGeometry args={[r, len - 2 * r, 6, 14]} />
    <meshStandardMaterial color={color} roughness={rough} />
  </mesh>
);

/** Stylised figurine with natural proportions. Units: metres, feet at y=0. */
export const Figure: React.FC<{look: FigureLook; pose?: Pose; position?: V3; rotation?: number; scale?: number}> = ({look, pose = {}, position = [0, 0, 0], rotation = 0, scale = 1}) => {
  const L = {skin: '#c99a73', robe: '#2f4f7f', robe2: '#c8a24a', trousers: '#4b3b2b', shirt: '#e9e2d0', hat: 'none', hatColor: '#f2eee4', hair: '#2a1d14', beard: 'none', beardColor: '#eeeeea', ...look} as Required<FigureLook>;
  const p = {headYaw: 0, headPitch: 0, armL: 0.1, armR: 0.1, armLSide: 0.08, armRSide: 0.08, elbowL: 0.15, elbowR: 0.15, walk: 0, lean: 0, crouch: 0, breathe: 0, mouth: 0, ...pose};
  const s = (L.height ?? 1.75) / 1.75 * scale;
  const swing = Math.sin(p.walk) * 0.45;
  const legL = 0.82 - p.crouch * 0.3;
  const hipY = 0.86 - p.crouch * 0.38;
  const torsoColor = L.long ? L.robe : L.shirt;
  const skinMat = <meshStandardMaterial color={L.skin} roughness={0.55} />;
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={s}>
      {/* legs */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.095, hipY, 0]} rotation={[side * swing - p.crouch * 1.1, 0, 0]}>
          <Limb len={legL * 0.52} r={0.066} color={L.trousers} />
          <group position={[0, -legL * 0.5, 0]} rotation={[p.crouch * 1.9 + Math.max(0, -side * swing) * 0.6, 0, 0]}>
            <Limb len={legL * 0.5} r={0.054} color={L.trousers} />
            <mesh position={[0, -legL * 0.5 + 0.03, 0.06]} castShadow>
              <boxGeometry args={[0.1, 0.07, 0.24]} />
              <meshStandardMaterial color="#2b2018" roughness={0.6} />
            </mesh>
          </group>
        </group>
      ))}
      {/* torso */}
      <group position={[0, hipY, 0]} rotation={[p.lean, 0, 0]}>
        <group scale={[1 + p.breathe * 0.02, 1, 1 + p.breathe * 0.03]}>
          {L.long ? (
            <mesh position={[0, 0.12, 0]} castShadow>
              <cylinderGeometry args={[0.19, 0.3, 0.95, 32, 1, true]} />
              <meshStandardMaterial color="#ffffff" roughness={0.75} side={THREE.DoubleSide} map={stripeTex(L.robe, L.robe2)} />
            </mesh>
          ) : null}
          <mesh position={[0, 0.34, 0]} castShadow scale={[1.12, 1, 0.78]}>
            <capsuleGeometry args={[0.165, 0.3, 8, 20]} />
            <meshStandardMaterial color={L.long ? '#ffffff' : torsoColor} roughness={0.8} map={L.long ? stripeTex(L.robe, L.robe2) : undefined} />
          </mesh>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.185, 0.18, 0.12, 20]} />
            <meshStandardMaterial color={L.long ? L.robe2 : '#3a2a1c'} roughness={0.7} />
          </mesh>
        </group>
        {/* arms */}
        {([[-1, p.armL, p.armLSide, p.elbowL], [1, p.armR, p.armRSide, p.elbowR]] as const).map(([side, fwd, out, elb]) => (
          <group key={side} position={[side * 0.21, 0.56, 0]} rotation={[-fwd - (p.walk ? -side * swing * 0.6 : 0), 0, side * out]}>
            <Limb len={0.31} r={0.052} color={L.long ? L.robe : L.shirt} />
            <group position={[0, -0.3, 0]} rotation={[-elb, 0, 0]}>
              <Limb len={0.27} r={0.044} color={L.long ? L.robe : L.shirt} />
              <mesh position={[0, -0.3, 0.005]} castShadow scale={[0.75, 1.15, 0.5]}>
                <sphereGeometry args={[0.05, 14, 12]} />
                {skinMat}
              </mesh>
            </group>
          </group>
        ))}
        {/* neck + head */}
        <mesh position={[0, 0.66, 0]}><cylinderGeometry args={[0.055, 0.06, 0.1, 12]} />{skinMat}</mesh>
        <group position={[0, 0.8, 0]} rotation={[p.headPitch, p.headYaw, 0]}>
          <mesh castShadow scale={[0.9, 1.1, 0.98]}>
            <sphereGeometry args={[0.125, 32, 24]} />
            {skinMat}
          </mesh>
          {/* ears, nose */}
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.11, 0, 0]} scale={[0.4, 1, 0.7]}><sphereGeometry args={[0.03, 10, 8]} />{skinMat}</mesh>)}
          <mesh position={[0, -0.01, 0.12]} scale={[0.8, 1.1, 1]}><sphereGeometry args={[0.022, 12, 10]} />{skinMat}</mesh>
          {/* eyes */}
          {[-1, 1].map((sd) => (
            <group key={sd} position={[sd * 0.042, 0.025, 0.098]}>
              <mesh scale={[1, p.blink ? 0.15 : 1, 0.6]}><sphereGeometry args={[0.019, 14, 12]} /><meshStandardMaterial color="#f4f1ea" roughness={0.2} /></mesh>
              {!p.blink && <mesh position={[0, 0, 0.012]}><sphereGeometry args={[0.010, 12, 10]} /><meshStandardMaterial color="#20150e" roughness={0.1} /></mesh>}
              <mesh position={[0, 0.03, 0.006]} rotation={[0, 0, sd * -0.12]}><boxGeometry args={[0.04, 0.008, 0.01]} /><meshStandardMaterial color={L.beard !== 'none' && L.beardColor !== L.hair ? L.beardColor : L.hair} /></mesh>
            </group>
          ))}
          {/* mouth */}
          <mesh position={[0, -0.055, 0.105]} scale={[1, 0.3 + p.mouth * 1.2, 0.4]}><sphereGeometry args={[0.018, 12, 8]} /><meshStandardMaterial color="#5a2a22" /></mesh>
          {L.glasses && [-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.043, 0.025, 0.118]}><torusGeometry args={[0.026, 0.0035, 8, 24]} /><meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.3} /></mesh>
          ))}
          {L.beard === 'long' && (
            <mesh position={[0, -0.13, 0.05]} rotation={[0.25, 0, 0]} castShadow>
              <coneGeometry args={[0.09, 0.26, 16]} />
              <meshStandardMaterial color={L.beardColor} roughness={0.95} />
            </mesh>
          )}
          {L.beard !== 'none' && (
            <mesh position={[0, -0.04, 0.035]} scale={[1, 0.7, 0.9]}><sphereGeometry args={[0.1, 20, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} /><meshStandardMaterial color={L.beardColor} roughness={0.95} side={THREE.DoubleSide} /></mesh>
          )}
          {L.bandage && (
            <group>
              <mesh position={[0.01, 0.06, 0.005]} rotation={[0.35, 0, 0.55]} scale={[1, 1, 1.02]}><torusGeometry args={[0.118, 0.016, 10, 32]} /><meshStandardMaterial color="#f4f1ea" roughness={0.95} /></mesh>
              <mesh position={[0.07, -0.01, 0.075]} scale={[0.7, 1, 0.55]}><sphereGeometry args={[0.07, 16, 12]} /><meshStandardMaterial color="#f1ede4" roughness={0.95} /></mesh>
            </group>
          )}
          {/* hair / hats */}
          {L.hat === 'none' || L.hat === 'cap' ? (
            <mesh position={[0, 0.035, -0.01]} scale={[0.98, 0.9, 1.02]}><sphereGeometry args={[0.122, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color={L.hair} roughness={0.85} /></mesh>
          ) : null}
          {L.hat === 'turban' && (
            <group position={[0, 0.115, -0.01]}>
              <mesh scale={[1, 0.7, 1]}><sphereGeometry args={[0.15, 24, 16]} /><meshStandardMaterial color={L.hatColor} roughness={0.9} /></mesh>
              <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.125, 0.04, 10, 28]} /><meshStandardMaterial color={L.hatColor} roughness={0.9} /></mesh>
            </group>
          )}
          {L.hat === 'doppi' && (
            <mesh position={[0, 0.085, 0]}><cylinderGeometry args={[0.105, 0.125, 0.08, 4, 1]} /><meshStandardMaterial color="#141414" roughness={0.7} map={doppiTex()} /></mesh>
          )}
          {L.hat === 'helmet-snow' && (
            <mesh position={[0, 0.04, 0]}><sphereGeometry args={[0.15, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><meshStandardMaterial color="#e8ecef" roughness={0.9} /></mesh>
          )}
        </group>
      </group>
    </group>
  );
};

const stripeTex = (a: string, b: string) => canvasTex('stripe' + a + b, 128, 128, (c, w, h) => {
  for (let x = 0; x < w; x += 16) { c.fillStyle = (x / 16) % 2 ? a : new THREE.Color(a).lerp(new THREE.Color(b), 0.55).getStyle(); c.fillRect(x, 0, 16, h); }
  c.fillStyle = b; for (let x = 6; x < w; x += 32) c.fillRect(x, 0, 3, h);
}, [4, 1]);

const doppiTex = () => canvasTex('doppi', 256, 64, (c, w, h) => {
  c.fillStyle = '#121212'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#f2f0ea'; c.lineWidth = 4;
  for (let x = 16; x < w; x += 64) { c.beginPath(); c.moveTo(x, h * 0.8); c.bezierCurveTo(x + 10, h * 0.1, x + 30, h * 0.1, x + 32, h * 0.6); c.stroke(); }
}, [1, 1]);

// ---------- props & particles ----------
/** Floating dust motes in a box; deterministic per seed, drifting with frame. */
export const Dust: React.FC<{f: number; count?: number; box?: V3; center?: V3; color?: string; size?: number; fall?: number; seed?: string; opacity?: number}> = ({f, count = 400, box = [6, 4, 6], center = [0, 2, 0], color = '#ffe2b0', size = 0.02, fall = 0.002, seed = 'd', opacity = 0.7}) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const base = useMemo(() => Array.from({length: count}, (_, i) => [random(seed + 'x' + i) - 0.5, random(seed + 'y' + i), random(seed + 'z' + i) - 0.5]), [count, seed]);
  const pos = new Float32Array(count * 3);
  base.forEach((b, i) => {
    const y = ((b[1] - f * fall + 10) % 1);
    pos[i * 3] = center[0] + b[0] * box[0] + Math.sin(f * 0.02 + i) * 0.05;
    pos[i * 3 + 1] = center[1] - box[1] / 2 + y * box[1];
    pos[i * 3 + 2] = center[2] + b[2] * box[2] + Math.cos(f * 0.017 + i) * 0.05;
  });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return <points geometry={geo}><pointsMaterial color={color} size={size} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
};

/** Soft billboard puff (smoke, dust cloud) built from transparent spheres. */
export const Puff: React.FC<{position: V3; r: number; opacity: number; color?: string}> = ({position, r, opacity, color = '#8a7a6a'}) => (
  <mesh position={position}><sphereGeometry args={[r, 16, 12]} /><meshStandardMaterial color={color} transparent opacity={opacity} depthWrite={false} roughness={1} /></mesh>
);

/** Light shaft: an additive cone of light (god ray). */
export const Shaft: React.FC<{position: V3; rotation?: V3; length?: number; radius?: number; opacity?: number; color?: string}> = ({position, rotation = [0, 0, 0], length = 6, radius = 0.8, opacity = 0.12, color = '#ffd9a0'}) => (
  <mesh position={position} rotation={rotation}>
    <cylinderGeometry args={[radius * 0.3, radius, length, 24, 1, true]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
  </mesh>
);

/** Oil lamp with flickering point light. */
export const OilLamp: React.FC<{position: V3; f: number; intensity?: number; seed?: string; light?: boolean}> = ({position, f, intensity = 6, seed = 'l', light = true}) => {
  const fl = 0.85 + Math.sin(f * 0.9 + random(seed) * 10) * 0.07 + Math.sin(f * 2.3) * 0.05;
  return (
    <group position={position}>
      <mesh castShadow><cylinderGeometry args={[0.05, 0.07, 0.06, 16]} /><meshStandardMaterial color="#8a5a2a" metalness={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 0.06, 0]} scale={[1, 1.8 * fl, 1]}><sphereGeometry args={[0.018, 10, 8]} /><meshBasicMaterial color="#ffcf6a" /></mesh>
      {light && <pointLight position={[0, 0.12, 0]} color="#ff9f45" intensity={intensity * fl} distance={7} decay={2} />}
    </group>
  );
};

/** Gur-e-Amir style mausoleum: octagonal base, tall drum with calligraphy band, ribbed turquoise dome. */
export const Mausoleum: React.FC<{position?: V3; scale?: number; night?: boolean}> = ({position = [0, 0, 0], scale = 1, night = false}) => {
  const dome = useMemo(() => {
    const g = new THREE.SphereGeometry(5, 128, 48, 0, Math.PI * 2, 0, Math.PI * 0.62);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(z, x);
      const rib = 1 + 0.07 * Math.pow(Math.abs(Math.cos(a * 32 / 2)), 0.6);
      const bulge = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, y / 5)) * Math.PI);
      p.setXYZ(i, x * rib * bulge, y * 1.15, z * rib * bulge);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const tiles = tileTex('drum', [10, 1]);
  const cal = calligraphyTex('drum', 'بسم الله الرحمن الرحيم', '#1d3f78', '#f2e3b3');
  const wall = brickTex('maus', '#c9a77a', '#e3d2ae', [6, 3]);
  const glow = night ? 0.25 : 0;
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 4, 0]} castShadow receiveShadow><cylinderGeometry args={[7, 7, 8, 8]} /><meshStandardMaterial map={wall} roughness={0.9} emissive={night ? '#3a2a10' : '#000'} emissiveIntensity={glow} /></mesh>
      <mesh position={[0, 8.6, 0]} castShadow><cylinderGeometry args={[5.4, 5.6, 1.2, 64]} /><meshStandardMaterial map={tiles} roughness={0.6} /></mesh>
      <mesh position={[0, 11, 0]} castShadow><cylinderGeometry args={[5, 5.2, 3.6, 64]} /><meshStandardMaterial map={tiles} roughness={0.6} /></mesh>
      <mesh position={[0, 13.4, 0]}><cylinderGeometry args={[5.05, 5.05, 1.2, 64, 1, true]} /><meshStandardMaterial map={cal} roughness={0.5} /></mesh>
      <mesh position={[0, 14, 0]} geometry={dome} castShadow><meshPhysicalMaterial color="#1c9cc6" roughness={0.28} clearcoat={0.8} clearcoatRoughness={0.25} emissive={night ? '#0a3a44' : '#000'} emissiveIntensity={night ? 0.6 : 0} /></mesh>
      <mesh position={[0, 20.4, 0]}><cylinderGeometry args={[0.06, 0.14, 1.6, 8]} /><meshStandardMaterial color="#d8b25a" metalness={0.9} roughness={0.3} /></mesh>
      <mesh position={[0, 21.3, 0]}><sphereGeometry args={[0.22, 16, 12]} /><meshStandardMaterial color="#d8b25a" metalness={0.9} roughness={0.3} /></mesh>
      {/* entrance portal (pishtaq) */}
      <group position={[0, 0, 7.3]}>
        <mesh position={[0, 5.5, 0]} castShadow><boxGeometry args={[7, 11, 1.4]} /><meshStandardMaterial map={tileTex('portal', [4, 3.2])} roughness={0.7} /></mesh>
        <mesh position={[0, 3.6, 0.72]}><planeGeometry args={[3.4, 7.2]} /><meshStandardMaterial color={night ? '#ffb45a' : '#2a2018'} emissive={night ? '#ff9a3a' : '#000'} emissiveIntensity={night ? 0.9 : 0} /></mesh>
        <mesh position={[0, 7.2, 0.71]}><circleGeometry args={[1.7, 32, 0, Math.PI]} /><meshStandardMaterial color={night ? '#ffb45a' : '#2a2018'} emissive={night ? '#ff9a3a' : '#000'} emissiveIntensity={night ? 0.9 : 0} /></mesh>
      </group>
      {/* two short minarets on the portal */}
      {[-3.9, 3.9].map((x) => (
        <group key={x} position={[x, 0, 7.5]}>
          <mesh position={[0, 7, 0]} castShadow><cylinderGeometry args={[0.55, 0.65, 14, 24]} /><meshStandardMaterial map={tileTex('min', [3, 6])} roughness={0.7} /></mesh>
          <mesh position={[0, 14.4, 0]}><cylinderGeometry args={[0.8, 0.6, 0.8, 24]} /><meshStandardMaterial color="#d8c39a" /></mesh>
        </group>
      ))}
    </group>
  );
};

/** Ground plane with a canvas texture. */
export const Ground: React.FC<{color: string; dots?: string[]; size?: number; rep?: number; seed?: string; y?: number}> = ({color, dots = ['#00000044'], size = 200, rep = 30, seed = 'g', y = 0}) => {
  const t = canvasTex('ground' + seed + color, 512, 512, (c, w, h) => speckle(c, w, h, color, dots, 14000, seed), [rep, rep]);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow><planeGeometry args={[size, size]} /><meshStandardMaterial map={t} roughness={0.95} /></mesh>;
};
