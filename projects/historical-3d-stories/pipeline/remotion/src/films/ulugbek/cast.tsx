// Ulugh Beg's cast in the toon look: Quaternius base body (CC0) + UAL animations, a robe made in code
// (garment shell for torso and sleeves + a skinned skirt that follows pelvis and thighs), turban or helmet on the head bone.
import React from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Garment, Rigged} from '../Rigged';
import {gradient} from '../Toon';
import {V3} from '../kit';

const Q = 'assets/models/quaternius/';
const UAL = Q + 'UAL1_Standard.glb';
const BODY = Q + 'ubc/body/Superhero_Male_FullBody.gltf';
const hair = (n: string) => Q + 'ubc/hair/' + n + '.gltf';

export type Who = 'ulugbek' | 'son' | 'killer';
export type Act = 'idle' | 'walk' | 'look' | 'talk' | 'kneel' | 'sit' | 'sword' | 'swing' | 'torch' | 'pick' | 'formal';
const CLIPS: Record<Act, {name: string; once?: boolean}> = {
  idle: {name: 'Idle_Loop'}, walk: {name: 'Walk_Loop'}, formal: {name: 'Walk_Formal_Loop'}, look: {name: 'Spell_Simple_Idle_Loop'}, talk: {name: 'Idle_Talking_Loop'},
  kneel: {name: 'Fixing_Kneeling'}, sit: {name: 'Sitting_Idle_Loop'}, sword: {name: 'Sword_Idle'}, swing: {name: 'Sword_Attack', once: true},
  torch: {name: 'Idle_Torch_Loop'}, pick: {name: 'PickUp_Table', once: true},
};

const rgb = (h: string): [number, number, number] => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const band = (lo: number, hi: number, w: number) => (x: number, y: number) => y > lo && y < hi && Math.abs(x) < w;

type Head = 'turban' | 'helmet' | 'hood';
type Spec = {skin: string; key: string; robe: string; trim: string; skirt: string; head: Head; headColor: string; beard: string; garments: Garment[]};
const SPECS: Record<Who, Spec> = {
  ulugbek: {skin: '#c99a72', key: 'ub', robe: '#1d3768', trim: '#d9a640', skirt: '#1d3768', head: 'turban', headColor: '#f1ece0', beard: '#b9b4aa',
    garments: [{key: 'legs', color: '#2a2220', on: (x, y) => y > 0.1 && y <= 0.95 && Math.abs(x) < 0.3, offset: 0.006}, {key: 'robe', color: '#1d3768', on: (x, y) => y > 1.2 && y < 1.56 && Math.abs(x) < 0.72 && Math.abs(x) > 0.15, smooth: 16, loose: 0.95, offset: 0.032}, {key: 'boots', color: '#3a2416', on: (x, y) => y <= 0.13, offset: 0.02}]},
  son: {skin: '#c08c64', key: 'son', robe: '#5d6168', trim: '#b8913a', skirt: '#8e1b1b', head: 'helmet', headColor: '#80858c', beard: '#1c140e',
    garments: [{key: 'legs', color: '#2a2220', on: (x, y) => y > 0.1 && y <= 0.95 && Math.abs(x) < 0.3, offset: 0.006}, {key: 'armour', color: '#5d6168', on: (x, y) => y > 1.2 && y < 1.56 && Math.abs(x) < 0.72 && Math.abs(x) > 0.15, smooth: 16, loose: 0.95, offset: 0.034}, {key: 'boots', color: '#22160e', on: (x, y) => y <= 0.2, offset: 0.02}]},
  killer: {skin: '#a87850', key: 'kil', robe: '#1a1a1c', trim: '#2a2a2c', skirt: '#1a1a1c', head: 'hood', headColor: '#141416', beard: '#0e0a08',
    garments: [{key: 'legs', color: '#2a2220', on: (x, y) => y > 0.1 && y <= 0.95 && Math.abs(x) < 0.3, offset: 0.006}, {key: 'cloak', color: '#1a1a1c', on: (x, y) => y > 1.2 && y < 1.56 && Math.abs(x) < 0.72 && Math.abs(x) > 0.15, smooth: 16, loose: 0.95, offset: 0.034}, {key: 'boots', color: '#111', on: (x, y) => y <= 0.2, offset: 0.02}]},
};

const toon = (vertexColors = false, color = '#ffffff') => new THREE.MeshToonMaterial({color, gradientMap: gradient(3), vertexColors, side: THREE.DoubleSide});

/** A skinned part built in bind space (T-pose, feet at 0): each vertex gets bone weights from `w`. */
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

/** Long skirt of the robe: a flared lathe from the waist to the ankles, with a trim band at the hem and down the front. */
const skirt = (body: THREE.SkinnedMesh, s: Spec) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(0.22 + 0.16 * Math.pow(t, 0.8), 1.04 - t * 0.98)); }
  const geo = new THREE.LatheGeometry(pts, 40); geo.scale(1, 1, 0.9);
  const p = geo.attributes.position; const col = new Float32Array(p.count * 3); const a = rgb(s.skirt), b = rgb(s.trim);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const trim = y < 0.13 || (z > 0 && Math.abs(x) < 0.025); col.set(trim ? b : a, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return part(body, geo, toon(true), (x, y) => {
    const t = Math.min(1, Math.max(0, (1.0 - y) / 0.9)); const l = Math.min(1, Math.max(0, 0.5 + x / 0.3));
    return [['pelvis', 1 - t * 0.85], ['thigh_l', t * 0.85 * l], ['thigh_r', t * 0.85 * (1 - l)]];
  });
};

/** Coat over the chest: a smooth shell (hides the muscle shape of the base body), from the shoulders to the waist. */
const coat = (body: THREE.SkinnedMesh, s: Spec) => {
  const prof: [number, number][] = [[1.56, 0.09], [1.52, 0.15], [1.46, 0.205], [1.38, 0.215], [1.26, 0.205], [1.12, 0.2], [1.0, 0.212]];
  const geo = new THREE.LatheGeometry(prof.map(([y, r]) => new THREE.Vector2(r, y)), 40); geo.scale(1, 1, 0.78); geo.translate(0, 0, -0.005);
  const p = geo.attributes.position; const col = new Float32Array(p.count * 3); const a = rgb(s.robe), b = rgb(s.trim);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const trim = (z > 0 && Math.abs(x) < 0.02 + Math.max(0, y - 1.4) * 0.5 && Math.abs(x) > 0.0) && y > 1.05; col.set(trim ? b : a, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return part(body, geo, toon(true), (x, y) => {
    const t = Math.min(1, Math.max(0, (y - 1.0) / 0.5));
    return [['spine_03', t * t], ['spine_02', Math.max(0, 1 - Math.abs(t - 0.5) * 2) * 0.8], ['spine_01', (1 - t) * (1 - t)]];
  });
};

/** Sash at the waist (covers the seam between the shell and the skirt). */
const sash = (body: THREE.SkinnedMesh, s: Spec) => {
  const g = new THREE.CylinderGeometry(0.205, 0.215, 0.1, 32, 1, true); g.scale(1, 1, 0.82); g.translate(0, 1.02, 0);
  return part(body, g, toon(false, s.trim), () => [['pelvis', 0.5], ['spine_01', 0.5]]);
};

const headGear = (body: THREE.SkinnedMesh, s: Spec) => {
  const parts: THREE.BufferGeometry[] = [];
  if (s.head === 'turban') {
    for (let k = 0; k < 3; k++) { const t = new THREE.TorusGeometry(0.098 - k * 0.012, 0.038, 10, 32); t.rotateX(Math.PI / 2); t.rotateZ((k - 1) * 0.12); t.scale(1, 1, 1.12); t.translate(0, 1.745 + k * 0.035, -0.012); parts.push(t); }
    const d = new THREE.SphereGeometry(0.085, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); d.scale(1, 0.9, 1.1); d.translate(0, 1.8, -0.012); parts.push(d);
  } else if (s.head === 'helmet') {
    const d = new THREE.SphereGeometry(0.118, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); d.scale(1, 1.05, 1.12); d.translate(0, 1.735, -0.012); parts.push(d);
    const c = new THREE.ConeGeometry(0.05, 0.16, 16); c.translate(0, 1.9, -0.012); parts.push(c);
    const r = new THREE.TorusGeometry(0.118, 0.012, 8, 32); r.rotateX(Math.PI / 2); r.scale(1, 1, 1.12); r.translate(0, 1.735, -0.012); parts.push(r);
  } else {
    const h = new THREE.SphereGeometry(0.135, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62); h.scale(1, 1.1, 1.15); h.translate(0, 1.7, -0.025); parts.push(h);
  }
  const geo = mergeGeometries(parts.map((g) => g.toNonIndexed()));
  return part(body, geo, toon(false, s.headColor), () => [['Head', 1]]);
};

export type Held = 'sword' | 'astrolabe' | 'banner' | 'torch';
/** Props held in a hand, built in bind space (T-pose: right hand at x≈-0.79, y≈1.44; left at +0.79) and skinned to the hand bone. */
const heldPart = (body: THREE.SkinnedMesh, h: Held, color: string) => {
  const g: THREE.BufferGeometry[] = []; let c = '#c9ccd2'; let bone = 'hand_r';
  if (h === 'sword') {
    const blade = new THREE.BoxGeometry(0.045, 0.012, 0.85); blade.translate(-0.8, 1.44, 0.5); g.push(blade);
    const guard = new THREE.BoxGeometry(0.2, 0.03, 0.03); guard.translate(-0.8, 1.44, 0.07); g.push(guard);
    const grip = new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8); grip.rotateX(Math.PI / 2); grip.translate(-0.8, 1.44, -0.02); g.push(grip);
  } else if (h === 'astrolabe') {
    bone = 'hand_l'; c = '#d9a640';
    const d = new THREE.CylinderGeometry(0.13, 0.13, 0.015, 32); d.rotateX(Math.PI / 2); d.translate(0.84, 1.3, 0.04); g.push(d);
    const r = new THREE.TorusGeometry(0.03, 0.01, 6, 12); r.translate(0.84, 1.45, 0.04); g.push(r);
  } else if (h === 'banner') {
    c = color;
    const pole = new THREE.CylinderGeometry(0.02, 0.02, 2.4, 8); pole.translate(-0.8, 1.6, 0.02); g.push(pole);
    const flag = new THREE.BoxGeometry(0.01, 0.6, 0.8); flag.translate(-0.8, 2.45, 0.44); g.push(flag);
  } else {
    c = '#5a3a20';
    const st = new THREE.CylinderGeometry(0.025, 0.02, 0.6, 8); st.rotateX(Math.PI / 2); st.translate(-0.8, 1.44, 0.15); g.push(st);
  }
  const geo = mergeGeometries(g.map((x) => x.toNonIndexed()));
  const m = part(body, geo, toon(false, c), () => [[bone, 1]]);
  if (h === 'sword') (m.material as THREE.MeshToonMaterial).emissive = new THREE.Color('#222');
  return m;
};

export const Character: React.FC<{who: Who; act?: Act; t?: number; clip?: string; position?: V3; rotation?: number; scale?: number; held?: Held}> = ({who, act = 'idle', t = 0, clip, position, rotation, scale = 1, held}) => {
  const s = SPECS[who];
  const c = clip ? {name: clip, once: false} : CLIPS[act];
  const clips = [{name: c.name, t, loop: !c.once}];
  const paint = (x: number, y: number): [number, number, number, number] => [...rgb(s.skin), 0.88];
  const dress = (root: THREE.Object3D) => {
    let body: THREE.SkinnedMesh | undefined;
    root.traverse((o) => { const m = o as THREE.SkinnedMesh; if (m.isSkinnedMesh && (m.material as THREE.Material).name === 'MI_Superhero_Male') body = m; });
    if (!body) return;
    body.parent!.add(skirt(body, s), coat(body, s), sash(body, s), headGear(body, s));
    if (held) body.parent!.add(heldPart(body, held, s.skirt));
  };
  return (
    <group>
      <Rigged src={BODY} animSrc={UAL} clips={clips} position={position} rotation={rotation} scale={scale} toon
        outfit={{mesh: 'MI_Superhero_Male', key: s.key, paint}} garments={s.garments} dress={dress} dressKey={who + (held ?? '')} />
      {s.head !== 'hood' ? <Rigged src={hair('Hair_Beard')} animSrc={UAL} clips={clips} position={position} rotation={rotation} scale={scale} toon tint={{MI_Hair_1: s.beard, MI_Hair_2: s.beard}} /> : null}
    </group>
  );
};
