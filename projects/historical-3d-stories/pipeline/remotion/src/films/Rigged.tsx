// Rigged glTF characters (skinned meshes with animation clips) posed deterministically per frame.
// Load once per file, clone per instance, then set each clip's time ourselves: no clock, so renders are repeatable.
import React, {useLayoutEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {GLTF, GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone as cloneSkinned} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {V3} from './kit';

const cache = new Map<string, Promise<GLTF>>();
const loaded = new Map<string, GLTF>();
const load = (src: string) => {
  if (!cache.has(src)) cache.set(src, new GLTFLoader().loadAsync(staticFile(src)).then((g) => { loaded.set(src, g); return g; }));
  return cache.get(src)!;
};

/** Load a .glb (path relative to the project root) and hold the render until it is ready. */
export const useGLTF = (src: string) => {
  const [g, setG] = useState<GLTF | undefined>(loaded.get(src));
  const [handle] = useState(() => (loaded.has(src) ? null : delayRender('glb ' + src)));
  useLayoutEffect(() => {
    if (g) return;
    load(src).then((r) => { setG(r); if (handle !== null) continueRender(handle); });
  }, [src, g, handle]);
  return g;
};

export type ClipMix = {name: string; t: number; w?: number; loop?: boolean};

export const Rigged: React.FC<{
  src: string; clips: ClipMix[]; position?: V3; rotation?: V3 | number; scale?: number;
  tint?: Record<string, string>; shadow?: boolean; onBones?: (root: THREE.Object3D) => void;
}> = ({src, clips, position = [0, 0, 0], rotation = 0, scale = 1, tint, shadow = true, onBones}) => {
  const g = useGLTF(src);
  const inst = useMemo(() => {
    if (!g) return null;
    const root = cloneSkinned(g.scene);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false;
        const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((mt) => mt.clone());
        mats.forEach((mt) => { const c = tint?.[mt.name] ?? tint?.[m.name]; if (c && (mt as THREE.MeshStandardMaterial).color) (mt as THREE.MeshStandardMaterial).color.set(c); });
        m.material = Array.isArray(m.material) ? mats : mats[0];
      }
    });
    const mixer = new THREE.AnimationMixer(root);
    return {root, mixer, anims: g.animations};
  }, [g, shadow, JSON.stringify(tint)]);
  useLayoutEffect(() => {
    if (!inst) return;
    inst.mixer.stopAllAction();
    for (const c of clips) {
      const clip = inst.anims.find((a) => a.name === c.name) ?? inst.anims.find((a) => a.name.toLowerCase().includes(c.name.toLowerCase()));
      if (!clip) continue;
      const a = inst.mixer.clipAction(clip);
      a.play();
      a.setEffectiveWeight(c.w ?? 1);
      a.time = c.loop === false ? Math.min(c.t, clip.duration - 0.001) : ((c.t % clip.duration) + clip.duration) % clip.duration;
    }
    inst.mixer.update(0);
    onBones?.(inst.root);
  });
  if (!inst) return null;
  const rot: V3 = typeof rotation === 'number' ? [0, rotation, 0] : rotation;
  return <primitive object={inst.root} position={position} rotation={rot} scale={scale} />;
};

/** All clip names of a model, for picking. */
export const clipNames = (g?: GLTF) => (g ? g.animations.map((a) => a.name) : []);
