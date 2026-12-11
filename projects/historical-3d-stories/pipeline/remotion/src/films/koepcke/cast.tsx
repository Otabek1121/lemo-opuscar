// Who plays whom. A rigged glTF model (Quaternius, CC0) when the file is in MODELS, otherwise the code figurine.
import React from 'react';
import {Figure, FigureLook, Pose, V3} from '../kit';
import {Rigged} from '../Rigged';

export type Who = 'juliane' | 'juliane_hurt' | 'mother' | 'logger' | 'logger2' | 'scientist';

export const LOOKS: Record<Who, FigureLook> = {
  juliane: {shirt: '#f4f1ea', trousers: '#f4f1ea', hair: '#8a6a44', skin: '#efc9a6', height: 1.66, long: false},
  juliane_hurt: {shirt: '#d8cfbf', trousers: '#d8cfbf', hair: '#6a5034', skin: '#d9b08c', height: 1.66, bandage: false},
  mother: {shirt: '#c9d6e0', trousers: '#4a5060', hair: '#b89a62', skin: '#efc9a6', height: 1.68},
  logger: {shirt: '#e8e0cc', trousers: '#3a3a30', hair: '#141210', skin: '#b5835a', height: 1.7},
  logger2: {shirt: '#7a8a5a', trousers: '#2a2a28', hair: '#141210', skin: '#a8764e', height: 1.68},
  scientist: {shirt: '#9a8a5a', trousers: '#4a4636', hair: '#9a8a7a', skin: '#e8c4a0', height: 1.66, glasses: true},
};

/** Rigged models, filled in once the Quaternius files are in assets/models/. Key: who → file and clip names. */
export const MODELS: Partial<Record<Who, {src: string; scale?: number; tint?: Record<string, string>}>> = {};

/** Clip names we ask for; each maps to the nearest clip of the model (matched by substring). */
export type Act = 'idle' | 'walk' | 'run' | 'sit' | 'fall' | 'lie' | 'kneel' | 'wave' | 'look';

export const Actor: React.FC<{who: Who; act?: Act; t?: number; pose?: Pose; position?: V3; rotation?: number; scale?: number}> = ({who, act = 'idle', t = 0, pose, position, rotation, scale = 1}) => {
  const m = MODELS[who];
  if (m) return <Rigged src={m.src} clips={[{name: act, t}]} position={position} rotation={rotation} scale={(m.scale ?? 1) * scale} tint={m.tint} />;
  return <Figure look={LOOKS[who]} pose={pose} position={position} rotation={rotation} scale={scale} />;
};
