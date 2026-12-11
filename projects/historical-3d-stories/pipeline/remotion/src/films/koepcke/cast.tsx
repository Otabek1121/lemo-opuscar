// Who plays whom: Quaternius Universal Base Characters (CC0) driven by the Universal Animation Library,
// clothes painted onto the skinned body per vertex (bind pose: T-pose, feet at y=0, arms along x at y≈1.42).
import React from 'react';
import {Figure, FigureLook, Pose, V3} from '../kit';
import {Garment, Rigged} from '../Rigged';

export type Who = 'juliane' | 'juliane_hurt' | 'mother' | 'logger' | 'logger2' | 'scientist';
export type Act = 'idle' | 'walk' | 'run' | 'sit' | 'fall' | 'lie' | 'kneel' | 'wave' | 'look';

const Q = 'assets/models/quaternius/';
const UAL = Q + 'UAL1_Standard.glb';
const BODY = {f: Q + 'ubc/body/Superhero_Female_FullBody.gltf', m: Q + 'ubc/body/Superhero_Male_FullBody.gltf'};
const MAT = {f: 'MI_Superhero_Female', m: 'MI_Superhero_Male'};
const hair = (n: string) => Q + 'ubc/hair/' + n + '.gltf';

const rgb = (h: string): [number, number, number] => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const C = (h: string, a = 1): [number, number, number, number] => [...rgb(h), a];
/** Lighten the kit's dark base skin toward the character's tone (keeps the shading and face detail). */
const skinPaint = (skin: string, feet?: string) => (x: number, y: number): [number, number, number, number] => (feet && y < 0.07 ? C(feet) : C(skin, 0.86));
/** Simple stain pattern for dirt on clothes. */
const dirt = (x: number, y: number, z: number) => (Math.sin(x * 41 + y * 23) * Math.sin(y * 37 - z * 29) * Math.sin(z * 53 + x * 17) > 0.12 ? 1 : 0);

type Spec = {sex: 'f' | 'm'; hair: string; hairTint: string; skin: string; key: string; garments: Garment[]; feet?: string};

const ax = Math.abs;
const band = (lo: number, hi: number, w: number) => (x: number, y: number) => y > lo && y < hi && ax(x) < w;
const dirty = (x: number, y: number, z: number) => (dirt(x, y, z) ? 0.82 : 1);

const SPECS: Record<Who, Spec> = {
  // 1971 white mini dress with short sleeves, white sandals
  juliane: {sex: 'f', hair: 'Hair_Long', hairTint: '#c09a64', skin: '#eec2a2', key: 'jul', feet: '#f0ece4',
    garments: [{key: 'dress', color: '#f2f4f6', on: band(0.7, 1.47, 0.3), loose: 0.95, offset: 0.014}]},
  juliane_hurt: {sex: 'f', hair: 'Hair_Long', hairTint: '#9a7848', skin: '#d9a882', key: 'julh',
    garments: [{key: 'dressh', color: '#dededa', on: (x, y, z) => band(0.7, 1.47, 0.3)(x, y) && !(x < -0.2 && y > 1.38), loose: 0.95, offset: 0.014, pattern: dirty}]},
  // blouse with elbow sleeves and slacks
  mother: {sex: 'f', hair: 'Hair_Buns', hairTint: '#c8aa70', skin: '#f2cfb4', key: 'mom', feet: '#5a3a2a',
    garments: [{key: 'blouse', color: '#bcd2e2', on: band(0.93, 1.48, 0.45), loose: 0.9, offset: 0.016}, {key: 'slacks', color: '#3a4a6a', on: band(0.08, 0.96, 0.3), loose: 0.3, offset: 0.01}]},
  // sleeveless shirt, work trousers, rubber boots
  logger: {sex: 'm', hair: 'Hair_Buzzed', hairTint: '#3a2a20', skin: '#c08e64', key: 'log',
    garments: [{key: 'vest', color: '#e8e0c8', on: band(0.98, 1.52, 0.24), loose: 0.9, offset: 0.016, pattern: dirty}, {key: 'tr', color: '#4a4a3a', on: band(0.28, 1.0, 0.3), loose: 0.4, offset: 0.012}, {key: 'boots', color: '#1e1e1e', on: (x, y) => y <= 0.32, offset: 0.02, roughness: 0.4}]},
  logger2: {sex: 'm', hair: 'Hair_SimpleParted', hairTint: '#2a1e16', skin: '#b0825a', key: 'log2',
    garments: [{key: 'shirt', color: '#6a7a4a', on: band(0.98, 1.52, 0.5), loose: 0.9, offset: 0.016}, {key: 'tr', color: '#2e2e2a', on: band(0.28, 1.0, 0.3), loose: 0.4, offset: 0.012}, {key: 'boots', color: '#1e1e1e', on: (x, y) => y <= 0.32, offset: 0.02, roughness: 0.4}]},
  // field biologist: khaki long-sleeve shirt, trousers, boots
  scientist: {sex: 'f', hair: 'Hair_Buns', hairTint: '#b0a294', skin: '#f2cfb4', key: 'sci',
    garments: [{key: 'shirt', color: '#a8945e', on: band(0.93, 1.48, 0.68), loose: 0.9, offset: 0.016}, {key: 'tr', color: '#5a5240', on: band(0.2, 0.96, 0.3), loose: 0.4, offset: 0.012}, {key: 'boots', color: '#3a2a1e', on: (x, y) => y <= 0.22, offset: 0.02}]},
};

/** Our act names → Universal Animation Library clips. `once` clips play through and hold the last frame. */
const CLIPS: Record<Act, {name: string; once?: boolean}> = {
  idle: {name: 'Idle_Loop'}, walk: {name: 'Walk_Loop'}, run: {name: 'Jog_Fwd_Loop'}, sit: {name: 'Sitting_Idle_Loop'},
  fall: {name: 'Jump_Loop'}, lie: {name: 'Death01', once: true}, kneel: {name: 'Fixing_Kneeling'}, wave: {name: 'Interact'}, look: {name: 'Idle_Talking_Loop'},
};

/** Fallback look for the code figurine (used if USE_RIGGED is off). */
export const LOOKS: Record<Who, FigureLook> = {
  juliane: {shirt: '#f4f1ea', trousers: '#f4f1ea', hair: '#8a6a44', skin: '#efc9a6', height: 1.66},
  juliane_hurt: {shirt: '#d8cfbf', trousers: '#d8cfbf', hair: '#6a5034', skin: '#d9b08c', height: 1.66},
  mother: {shirt: '#c9d6e0', trousers: '#4a5060', hair: '#b89a62', skin: '#efc9a6', height: 1.68},
  logger: {shirt: '#e8e0cc', trousers: '#3a3a30', hair: '#141210', skin: '#b5835a', height: 1.7},
  logger2: {shirt: '#7a8a5a', trousers: '#2a2a28', hair: '#141210', skin: '#a8764e', height: 1.68},
  scientist: {shirt: '#9a8a5a', trousers: '#4a4636', hair: '#9a8a7a', skin: '#e8c4a0', height: 1.66, glasses: true},
};
export const USE_RIGGED = true;

export const Actor: React.FC<{who: Who; act?: Act; t?: number; clip?: string; pose?: Pose; position?: V3; rotation?: number; scale?: number}> = ({who, act = 'idle', t = 0, clip, pose, position, rotation, scale = 1}) => {
  if (!USE_RIGGED) return <Figure look={LOOKS[who]} pose={pose} position={position} rotation={rotation} scale={scale} />;
  const s = SPECS[who];
  const c = clip ? {name: clip, once: false} : CLIPS[act];
  const clips = [{name: c.name, t, loop: !c.once}];
  const sc = scale * (s.sex === 'f' ? 0.95 : 0.95);
  return (
    <group>
      <Rigged src={BODY[s.sex]} animSrc={UAL} clips={clips} position={position} rotation={rotation} scale={sc}
        outfit={{mesh: MAT[s.sex], key: s.key, paint: skinPaint(s.skin, s.feet)}} garments={s.garments} />
      <Rigged src={hair(s.hair)} animSrc={UAL} clips={clips} position={position} rotation={rotation} scale={sc} tint={{MI_Hair_2: s.hairTint, MI_Hair_1: s.hairTint}} />
    </group>
  );
};
