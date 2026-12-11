// Cleopatra series cast in the toon look: Quaternius base bodies (CC0) + UAL animations, clothes made in code
// as skinned parts in bind space (same idea as films/ulugbek/cast.tsx). The female body is built in male coordinates
// and then squeezed (FEM) to her proportions.
import React from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Garment, Rigged} from '../Rigged';
import {gradient} from '../Toon';
import {V3} from '../kit';

const Q = 'assets/models/quaternius/';
const UAL = Q + 'UAL1_Standard.glb';
const BODY = {f: Q + 'ubc/body/Superhero_Female_FullBody.gltf', m: Q + 'ubc/body/Superhero_Male_FullBody.gltf'};
const MAT = {f: 'MI_Superhero_Female', m: 'MI_Superhero_Male'};
const hair = (n: string) => Q + 'ubc/hair/' + n + '.gltf';

export type Who = 'kleopatra' | 'ptolemy' | 'ptolemyGold' | 'caesar' | 'guard' | 'servant' | 'adviser' | 'senator' | 'antony' | 'octavian' | 'legion';
export type Act = 'swim' | 'idle' | 'walk' | 'formal' | 'talk' | 'look' | 'point' | 'crouch' | 'rise' | 'push' | 'sword' | 'swing' | 'torch' | 'jog' | 'hit' | 'interact';
const CLIPS: Record<Act, {name: string; once?: boolean}> = {
  idle: {name: 'Idle_Loop'}, walk: {name: 'Walk_Loop'}, formal: {name: 'Walk_Formal_Loop'}, talk: {name: 'Idle_Talking_Loop'}, look: {name: 'Spell_Simple_Idle_Loop'},
  point: {name: 'Spell_Simple_Shoot', once: true}, crouch: {name: 'Crouch_Idle_Loop'}, rise: {name: 'Sitting_Exit', once: true}, push: {name: 'Push_Loop'},
  sword: {name: 'Sword_Idle'}, swing: {name: 'Sword_Attack', once: true}, torch: {name: 'Idle_Torch_Loop'}, jog: {name: 'Jog_Fwd_Loop'}, hit: {name: 'Hit_Chest', once: true},
  interact: {name: 'Interact', once: true}, swim: {name: 'Swim_Fwd_Loop'},
};

const rgb = (h: string): [number, number, number] => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const toon = (vertexColors = false, color = '#ffffff') => new THREE.MeshToonMaterial({color, gradientMap: gradient(3), vertexColors, side: THREE.DoubleSide});
const GOLD = '#e0b04a', LAPIS = '#1f4fa0', LINEN = '#f1ead8';

type Head = 'bob' | 'nemes' | 'short' | 'none';
type Spec = {sex: 'f' | 'm'; skin: string; key: string; top: string | null; trim: string; skirt: string; skirtLen: number; skirtFlare: number; head: Head; hairColor: string; collar: boolean; cloak: string | null; garments: Garment[]};
const sandals: Garment = {key: 'sandal', color: '#6a4424', on: (x, y) => y <= 0.1, offset: 0.012};
const SPECS: Record<Who, Spec> = {
  kleopatra: {sex: 'f', skin: '#c99068', key: 'kle', top: LINEN, trim: GOLD, skirt: LINEN, skirtLen: 0.08, skirtFlare: 0.1, head: 'bob', hairColor: '#0c0a0c', collar: true, cloak: null, garments: [sandals]},
  ptolemy: {sex: 'm', skin: '#c28a60', key: 'pto', top: null, trim: GOLD, skirt: LINEN, skirtLen: 0.5, skirtFlare: 0.1, head: 'nemes', hairColor: '#111', collar: true, cloak: null, garments: [sandals]},
  caesar: {sex: 'm', skin: '#d0a07a', key: 'cae', top: '#9aa2ac', trim: '#c9a24a', skirt: '#9b1c1c', skirtLen: 0.55, skirtFlare: 0.12, head: 'short', hairColor: '#9a968e', collar: false, cloak: '#a01818', garments: [{key: 'boot', color: '#4a2e18', on: (x, y) => y <= 0.3, offset: 0.015}]},
  guard: {sex: 'm', skin: '#a8724a', key: 'grd', top: null, trim: '#c9a24a', skirt: '#e8dfc8', skirtLen: 0.55, skirtFlare: 0.08, head: 'nemes', hairColor: '#111', collar: false, cloak: null, garments: [sandals]},
  ptolemyGold: {sex: 'm', skin: '#c28a60', key: 'ptg', top: GOLD, trim: '#a07020', skirt: GOLD, skirtLen: 0.5, skirtFlare: 0.1, head: 'nemes', hairColor: '#111', collar: true, cloak: null, garments: [sandals]},
  adviser: {sex: 'm', skin: '#b07c56', key: 'adv', top: '#3a2440', trim: GOLD, skirt: '#3a2440', skirtLen: 0.08, skirtFlare: 0.14, head: 'none', hairColor: '#0c0a08', collar: true, cloak: null, garments: [sandals]},
  senator: {sex: 'm', skin: '#d2a682', key: 'sen', top: '#efeadc', trim: '#8a1a1a', skirt: '#efeadc', skirtLen: 0.1, skirtFlare: 0.14, head: 'short', hairColor: '#5a4a3a', collar: false, cloak: '#efeadc', garments: [sandals]},
  antony: {sex: 'm', skin: '#c89468', key: 'ant', top: '#5a3a22', trim: '#e0b04a', skirt: '#7a1010', skirtLen: 0.55, skirtFlare: 0.12, head: 'short', hairColor: '#2a1a10', collar: false, cloak: '#7a1010', garments: [{key: 'boot', color: '#3a2412', on: (x, y) => y <= 0.3, offset: 0.015}]},
  octavian: {sex: 'm', skin: '#dcb090', key: 'oct', top: '#f2eee2', trim: '#5a1a6a', skirt: '#f2eee2', skirtLen: 0.1, skirtFlare: 0.14, head: 'short', hairColor: '#a07a4a', collar: false, cloak: '#5a1a6a', garments: [sandals]},
  legion: {sex: 'm', skin: '#c08a60', key: 'leg', top: '#8a8f98', trim: '#c9a24a', skirt: '#9b1c1c', skirtLen: 0.55, skirtFlare: 0.1, head: 'short', hairColor: '#2a1a10', collar: false, cloak: '#9b1c1c', garments: [{key: 'boot', color: '#3a2412', on: (x, y) => y <= 0.3, offset: 0.015}]},
  servant: {sex: 'm', skin: '#b07850', key: 'srv', top: '#d8cdb0', trim: '#8a6a3a', skirt: '#d8cdb0', skirtLen: 0.4, skirtFlare: 0.1, head: 'none', hairColor: '#111', collar: false, cloak: null, garments: [sandals]},
};

/** Male-coordinate geometry → female proportions. */
const fit = (g: THREE.BufferGeometry, s: Spec) => { if (s.sex === 'f') g.scale(0.91, 0.97, 0.95); return g; };

const part = (body: THREE.SkinnedMesh, geo: THREE.BufferGeometry, mat: THREE.Material, w: (x: number, y: number, z: number) => [string, number][]) => {
  const bones = body.skeleton.bones; const idx = (n: string) => Math.max(0, bones.findIndex((b) => b.name === n));
  const p = geo.attributes.position; const si = new Uint16Array(p.count * 4); const sw = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const ws = w(p.getX(i), p.getY(i), p.getZ(i)).slice(0, 4); const sum = ws.reduce((a, b) => a + b[1], 0) || 1;
    ws.forEach(([n, v], k) => { si[i * 4 + k] = idx(n); sw[i * 4 + k] = v / sum; });
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  const m = new THREE.SkinnedMesh(geo, mat); m.bind(body.skeleton, body.bindMatrix); m.frustumCulled = false; m.castShadow = true;
  return m;
};
const colorize = (geo: THREE.BufferGeometry, f: (x: number, y: number, z: number) => string) => {
  const p = geo.attributes.position; const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) col.set(rgb(f(p.getX(i), p.getY(i), p.getZ(i))), i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
};
// weights in fitted (actual bind) coordinates: compare against the actual y of the body
const Y = (s: Spec, y: number) => (s.sex === 'f' ? y * 0.97 : y);

const skirt = (body: THREE.SkinnedMesh, s: Spec) => {
  const pts: THREE.Vector2[] = []; const top = 1.04, len = top - s.skirtLen;
  for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(0.215 + s.skirtFlare * Math.pow(t, 0.8) + (s.sex === 'f' ? 0.02 : 0), top - t * len)); }
  const geo = new THREE.LatheGeometry(pts, 40); geo.scale(1, 1, 0.9);
  colorize(geo, (x, y, z) => (y < s.skirtLen + 0.06 || (s.sex === 'f' && z > 0 && Math.abs(x) < 0.02) ? s.trim : s.skirt));
  fit(geo, s);
  return part(body, geo, toon(true), (x, y) => {
    const t = Math.min(1, Math.max(0, (Y(s, 1.0) - y) / 0.9)); const l = Math.min(1, Math.max(0, 0.5 + x / 0.3));
    return [['pelvis', 1 - t * 0.85], ['thigh_l', t * 0.85 * l], ['thigh_r', t * 0.85 * (1 - l)]];
  });
};

const bodice = (body: THREE.SkinnedMesh, s: Spec) => {
  const prof: [number, number][] = s.sex === 'f'
    ? [[1.5, 0.13], [1.44, 0.21], [1.37, 0.235], [1.28, 0.215], [1.16, 0.19], [1.0, 0.215]]
    : [[1.56, 0.09], [1.52, 0.15], [1.46, 0.205], [1.38, 0.215], [1.26, 0.205], [1.12, 0.2], [1.0, 0.212]];
  const geo = new THREE.LatheGeometry(prof.map(([y, r]) => new THREE.Vector2(r, y)), 40); geo.scale(1, 1, s.sex === 'f' ? 0.95 : 0.8);
  colorize(geo, (x, y) => (y < 1.07 ? s.trim : s.top!));
  fit(geo, s);
  return part(body, geo, toon(true), (x, y) => {
    const t = Math.min(1, Math.max(0, (y - Y(s, 1.0)) / 0.5));
    return [['spine_03', t * t], ['spine_02', Math.max(0, 1 - Math.abs(t - 0.5) * 2) * 0.8], ['spine_01', (1 - t) * (1 - t)]];
  });
};

/** Broad Egyptian collar: a flat ring of gold and lapis bands on the shoulders. */
const collar = (body: THREE.SkinnedMesh, s: Spec) => {
  const geo = new THREE.CylinderGeometry(0.095, 0.23, 0.12, 40, 4, true); geo.scale(1, 1, 0.78); geo.translate(0, 1.5, 0.0);
  colorize(geo, (x, y) => { const k = Math.floor((1.56 - y) / 0.03); return k % 2 ? LAPIS : GOLD; });
  fit(geo, s);
  return part(body, geo, toon(true), () => [['spine_03', 0.7], ['neck_01', 0.3]]);
};

const cloak = (body: THREE.SkinnedMesh, s: Spec) => {
  const geo = new THREE.PlaneGeometry(0.62, 1.15, 6, 12); geo.translate(0, 1.0, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const t = (1.575 - y) / 1.15; p.setZ(i, -0.2 - t * 0.12 - 0.04 * Math.cos(x * 9)); p.setX(i, x * (0.75 + t * 0.6)); }
  geo.translate(0, 0, 0); geo.computeVertexNormals();
  return part(body, geo, toon(false, s.cloak!), (x, y) => { const t = Math.min(1, Math.max(0, (1.5 - y) / 0.8)); return [['spine_03', 1 - t], ['pelvis', t * 0.6], ['spine_01', t * 0.4]]; });
};

const headGear = (body: THREE.SkinnedMesh, s: Spec) => {
  const parts: THREE.BufferGeometry[] = []; let colors: (x: number, y: number, z: number) => string = () => s.hairColor;
  if (s.head === 'bob') {
    const dome = new THREE.SphereGeometry(0.128, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, 0.95, 1.08); dome.translate(0, 1.735, -0.015); parts.push(dome);
    const side = new THREE.CylinderGeometry(0.13, 0.14, 0.2, 28, 2, true, Math.PI * 0.32, Math.PI * 1.36); side.scale(1, 1, 1.08); side.translate(0, 1.64, -0.02); parts.push(side);
    const fringe = new THREE.BoxGeometry(0.2, 0.045, 0.04); fringe.translate(0, 1.79, 0.1); parts.push(fringe);
    const band = new THREE.TorusGeometry(0.132, 0.01, 6, 40); band.rotateX(Math.PI / 2); band.scale(1, 1, 1.08); band.translate(0, 1.765, -0.012); parts.push(band);
    const cobra = new THREE.ConeGeometry(0.018, 0.07, 8); cobra.translate(0, 1.81, 0.13); parts.push(cobra);
    colors = (x, y, z) => ((Math.abs(y - 1.765) < 0.014 && Math.hypot(x, (z + 0.012) / 1.08) > 0.12) || (y > 1.77 && z > 0.115 && Math.abs(x) < 0.02) ? GOLD : s.hairColor);
  } else if (s.head === 'nemes') {
    const dome = new THREE.SphereGeometry(0.13, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1.05, 0.95, 1.1); dome.translate(0, 1.73, -0.02); parts.push(dome);
    for (const sx of [-1, 1]) { const flap = new THREE.BoxGeometry(0.07, 0.26, 0.025); flap.translate(sx * 0.12, 1.6, 0.04); parts.push(flap); }
    const back = new THREE.CylinderGeometry(0.13, 0.16, 0.22, 20, 2, true, Math.PI * 0.6, Math.PI * 0.8); back.translate(0, 1.62, -0.03); parts.push(back);
    const stripeA = s.key.startsWith('pt') ? LAPIS : '#d8cfb4', stripeB = GOLD;
    colors = (x, y) => (Math.floor(y / 0.025) % 2 ? stripeA : stripeB);
  } else if (s.head === 'short') {
    const cap = new THREE.SphereGeometry(0.118, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.1); cap.scale(1, 0.85, 1.1); cap.translate(0, 1.74, -0.02); parts.push(cap);
  } else return null;
  const geo = colorize(mergeGeometries(parts.map((g) => g.toNonIndexed())), colors); fit(geo, s);
  return part(body, geo, toon(true), () => [['Head', 1]]);
};

export type Held = 'spear' | 'dagger' | 'scroll' | 'torch' | 'sword';
const heldPart = (body: THREE.SkinnedMesh, h: Held, s: Spec) => {
  const g: THREE.BufferGeometry[] = []; let c = '#c9ccd2';
  if (h === 'spear') { c = '#7a5a34'; const pole = new THREE.CylinderGeometry(0.015, 0.015, 2.2, 8); pole.rotateZ(Math.PI / 2); pole.translate(-0.45, 1.44, 0.06); g.push(pole); const tip = new THREE.ConeGeometry(0.04, 0.18, 8); tip.rotateZ(-Math.PI / 2); tip.translate(0.74, 1.44, 0.06); g.push(tip); }
  else if (h === 'dagger' || h === 'sword') { const L = h === 'dagger' ? 0.28 : 0.7; const blade = new THREE.BoxGeometry(0.04, 0.01, L); blade.translate(-0.8, 1.44, 0.08 + L / 2); g.push(blade); const grip = new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8); grip.rotateX(Math.PI / 2); grip.translate(-0.8, 1.44, 0.0); g.push(grip); }
  else if (h === 'scroll') { c = '#e8d9a8'; const r = new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12); r.translate(-0.8, 1.44, 0.05); g.push(r); }
  else { c = '#5a3a20'; const st = new THREE.CylinderGeometry(0.025, 0.02, 0.6, 8); st.rotateX(Math.PI / 2); st.translate(-0.8, 1.44, 0.15); g.push(st); }
  const geo = fit(mergeGeometries(g.map((x) => x.toNonIndexed())), s);
  const m = part(body, geo, toon(false, c), () => [['hand_r', 1]]);
  if (h !== 'scroll') (m.material as THREE.MeshToonMaterial).emissive = new THREE.Color('#202020');
  return m;
};

export const Character: React.FC<{who: Who; act?: Act; t?: number; clip?: string; position?: V3; rotation?: number; scale?: number; held?: Held}> = ({who, act = 'idle', t = 0, clip, position, rotation, scale = 1, held}) => {
  const s = SPECS[who];
  const c = clip ? {name: clip, once: false} : CLIPS[act];
  const clips = [{name: c.name, t, loop: !c.once}];
  const paint = (): [number, number, number, number] => [...rgb(s.skin), 0.88];
  const dress = (root: THREE.Object3D) => {
    let body: THREE.SkinnedMesh | undefined;
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh; const name = (m.material as THREE.Material | undefined)?.name;
      if (m.isSkinnedMesh && name === MAT[s.sex]) body = m;
      if (m.isMesh && name && name.startsWith('MI_Hair')) m.visible = false; // built-in hair hidden under the wig / headdress
    });
    if (!body) return;
    const add = [skirt(body, s), headGear(body, s)];
    if (s.top) add.push(bodice(body, s));
    if (s.collar) add.push(collar(body, s));
    if (s.cloak) add.push(cloak(body, s));
    if (held) add.push(heldPart(body, held, s));
    body.parent!.add(...add.filter(Boolean) as THREE.Object3D[]);
  };
  return (
    <group>
      <Rigged src={BODY[s.sex]} animSrc={UAL} clips={clips} position={position} rotation={rotation} scale={scale} toon
        outfit={{mesh: MAT[s.sex], key: s.key, paint}} garments={s.garments} dress={dress} dressKey={who + (held ?? '')} />
      {s.head === 'none' ? <Rigged src={hair('Hair_Buzzed')} animSrc={UAL} clips={clips} position={position} rotation={rotation} scale={scale} toon tint={{MI_Hair_1: s.hairColor, MI_Hair_2: s.hairColor}} /> : null}
    </group>
  );
};
