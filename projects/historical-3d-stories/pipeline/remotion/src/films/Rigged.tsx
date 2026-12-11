// Rigged glTF characters (skinned meshes with animation clips) posed deterministically per frame.
// Load once per file, clone per instance, then set each clip's time ourselves: no clock, so renders are repeatable.
import React, {useLayoutEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {GLTF, GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone as cloneSkinned} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {V3} from './kit';
import {addInk, toToon} from './Toon';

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

/** Paint clothes onto a skinned body: per bind-pose vertex, a colour [r,g,b] (0..1) and how much of it covers the skin (a). */
export type Outfit = {mesh: string; key: string; paint: (x: number, y: number, z: number) => [number, number, number, number] | null};

const applyOutfit = (m: THREE.SkinnedMesh, o: Outfit, hide: Garment[] = []) => {
  const geo = m.geometry.clone(); const pos = geo.attributes.position; const col = new Float32Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) {
    const c = o.paint(pos.getX(i), pos.getY(i), pos.getZ(i));
    if (c) col.set(c, i * 4);
    { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      // under clothes and away from the hems: not drawn (near a hem the skin stays, so no gap shows)
      if (hide.some((g) => g.on(x, y, z) && g.on(x, y + 0.04, z) && g.on(x, y - 0.04, z) && g.on(x * 1.12 + Math.sign(x) * 0.02, y, z))) col[i * 4 + 3] = 2; }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  m.geometry = geo;
  const mat = m.material as THREE.MeshStandardMaterial;
  mat.vertexColors = true;
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#if defined( USE_COLOR_ALPHA )\n if (vColor.a > 1.99) discard;\n diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb, min(vColor.a, 1.0));\n#endif');
  };
  mat.customProgramCacheKey = () => 'outfit-' + o.key;
  mat.needsUpdate = true;
};

/** A garment: a skinned shell made from the body's own triangles where `on` is true, pushed out along the normals
 * and, with `loose`, toward the convex outline of the body at that height (fills the waist, spine and chest folds like cloth). */
export type Garment = {key: string; color: string; on: (x: number, y: number, z: number) => boolean; offset?: number; loose?: number; roughness?: number; smooth?: number; pattern?: (x: number, y: number, z: number) => number};

const garmentMesh = (body: THREE.SkinnedMesh, gm: Garment) => {
  const src = body.geometry; const pos = src.attributes.position; const nor = src.attributes.normal; const idx = src.index!;
  const inside = new Uint8Array(pos.count);
  for (let i = 0; i < pos.count; i++) inside[i] = gm.on(pos.getX(i), pos.getY(i), pos.getZ(i)) ? 1 : 0;
  const tri: number[] = [];
  for (let i = 0; i < idx.count; i += 3) { const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2); if (inside[a] && inside[b] && inside[c]) tri.push(a, b, c); }
  const geo = src.clone(); geo.setIndex(tri);
  const p = geo.attributes.position as THREE.BufferAttribute;
  // outline per 2 cm height band and 24 angle sectors, only for the torso (|x| < 0.26)
  const BANDS = 120, SECT = 24; const env = new Float32Array(BANDS * SECT);
  const band = (y: number) => Math.max(0, Math.min(BANDS - 1, Math.floor(y / 0.02)));
  const sect = (x: number, z: number) => (Math.floor(((Math.atan2(z, x) + Math.PI) / (2 * Math.PI)) * SECT) % SECT);
  for (let i = 0; i < pos.count; i++) { if (!inside[i]) continue; const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); if (Math.abs(x) > (y > 1.12 ? 0.16 : 0.26)) continue; const k = band(y) * SECT + sect(x, z); env[k] = Math.max(env[k], Math.hypot(x, z)); }
  const off = gm.offset ?? 0.012, loose = gm.loose ?? 0;
  // one normal per position, so UV-seam duplicates move together and the shell does not tear
  const key = (i: number) => `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
  const acc = new Map<string, THREE.Vector3>();
  for (let i = 0; i < pos.count; i++) { const k = key(i); const v = acc.get(k) ?? new THREE.Vector3(); v.x += nor.getX(i); v.y += nor.getY(i); v.z += nor.getZ(i); acc.set(k, v); }
  acc.forEach((v) => v.normalize());
  const col = new Float32Array(pos.count * 3); const base = new THREE.Color(gm.color);
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (loose && Math.abs(x) <= (y > 1.12 ? 0.16 : 0.26) && y < 1.34) {
      const b = band(y), sc = sect(x, z); let e = 0;
      for (let db = -5; db <= 5; db++) for (let ds = -1; ds <= 1; ds++) { const bb = Math.max(0, Math.min(BANDS - 1, b + db)); e = Math.max(e, env[bb * SECT + ((sc + ds + SECT) % SECT)]); }
      const r = Math.hypot(x, z); if (r > 1e-4 && e > r) { const k = 1 + ((e / r) - 1) * loose; x *= k; z *= k; }
    }
    const n = acc.get(key(i))!; p.setXYZ(i, x + n.x * off, y + n.y * off * 0.3, z + n.z * off);
    const v = gm.pattern ? gm.pattern(pos.getX(i), pos.getY(i), pos.getZ(i)) : 1; col[i * 3] = base.r * v; col[i * 3 + 1] = base.g * v; col[i * 3 + 2] = base.b * v;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  // Laplacian smoothing over welded positions: cloth hides the muscle detail of the body underneath
  { const ids = new Map<string, number>(); const vid = new Int32Array(pos.count);
    for (let i = 0; i < pos.count; i++) { const k = key(i); if (!ids.has(k)) ids.set(k, ids.size); vid[i] = ids.get(k)!; }
    const n = ids.size; const nb: Set<number>[] = Array.from({length: n}, () => new Set());
    for (let i = 0; i < tri.length; i += 3) { const a = vid[tri[i]], b = vid[tri[i + 1]], c = vid[tri[i + 2]]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
    const P = new Float32Array(n * 3); for (let i = 0; i < pos.count; i++) P.set([p.getX(i), p.getY(i), p.getZ(i)], vid[i] * 3);
    const border = new Uint8Array(n); for (let i = 0; i < pos.count; i++) if (!inside[i]) border[vid[i]] = 1;
    for (let it = 0; it < (gm.smooth ?? 6); it++) {
      const Q = P.slice();
      for (let v = 0; v < n; v++) { if (!nb[v].size) continue; let x = 0, y = 0, z = 0; nb[v].forEach((u) => { x += P[u * 3]; y += P[u * 3 + 1]; z += P[u * 3 + 2]; }); const c = nb[v].size; Q[v * 3] = P[v * 3] * 0.4 + (x / c) * 0.6; Q[v * 3 + 1] = P[v * 3 + 1] * 0.7 + (y / c) * 0.3; Q[v * 3 + 2] = P[v * 3 + 2] * 0.4 + (z / c) * 0.6; }
      P.set(Q);
    }
    for (let i = 0; i < pos.count; i++) {
      const nn = acc.get(key(i))!; let x = P[vid[i] * 3], y = P[vid[i] * 3 + 1], z = P[vid[i] * 3 + 2];
      const d = (x - pos.getX(i)) * nn.x + (y - pos.getY(i)) * nn.y + (z - pos.getZ(i)) * nn.z;
      if (d < off) { x += nn.x * (off - d); y += nn.y * (off - d); z += nn.z * (off - d); }
      p.setXYZ(i, x, y, z);
    }
  }
  geo.computeVertexNormals();
  { const gn = geo.attributes.normal; const sm = new Map<string, THREE.Vector3>();
    for (let i = 0; i < gn.count; i++) { const k = key(i); const v = sm.get(k) ?? new THREE.Vector3(); v.x += gn.getX(i); v.y += gn.getY(i); v.z += gn.getZ(i); sm.set(k, v); }
    for (let i = 0; i < gn.count; i++) { const v = sm.get(key(i))!.clone().normalize(); gn.setXYZ(i, v.x, v.y, v.z); } }
  const mat = new THREE.MeshStandardMaterial({vertexColors: true, roughness: gm.roughness ?? 0.85, side: THREE.DoubleSide});
  const m = new THREE.SkinnedMesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  m.bind(body.skeleton, body.bindMatrix);
  return m;
};

export type ClipMix = {name: string; t: number; w?: number; loop?: boolean};

export const Rigged: React.FC<{
  src: string; animSrc?: string; clips: ClipMix[]; position?: V3; rotation?: V3 | number; scale?: number;
  tint?: Record<string, string>; outfit?: Outfit; garments?: Garment[]; shadow?: boolean; onBones?: (root: THREE.Object3D) => void;
  toon?: boolean; dress?: (root: THREE.Object3D) => void; dressKey?: string;
}> = ({src, animSrc, clips, position = [0, 0, 0], rotation = 0, scale = 1, tint, outfit, garments, shadow = true, onBones, toon, dress, dressKey}) => {
  const g = useGLTF(src);
  const ga = useGLTF(animSrc ?? src);
  const inst = useMemo(() => {
    if (!g || !ga) return null;
    const root = cloneSkinned(g.scene);
    const bodies: THREE.SkinnedMesh[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false;
        const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((mt) => mt.clone());
        mats.forEach((mt) => { const c = tint?.[mt.name] ?? tint?.[m.name]; if (c && (mt as THREE.MeshStandardMaterial).color) (mt as THREE.MeshStandardMaterial).color.set(c); });
        m.material = Array.isArray(m.material) ? mats : mats[0];
        if (outfit && (m.name === outfit.mesh || mats[0].name === outfit.mesh) && (m as THREE.SkinnedMesh).isSkinnedMesh) {
          applyOutfit(m as THREE.SkinnedMesh, outfit, garments);
          bodies.push(m as THREE.SkinnedMesh);
        }
      }
    });
    for (const b of bodies) for (const gm of garments ?? []) b.parent!.add(garmentMesh(b, gm));
    if (toon) root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map((x) => toToon(x)) : toToon(m.material); });
    dress?.(root);
    if (toon) { const ms: THREE.Mesh[] = []; root.traverse((o) => { if ((o as THREE.Mesh).isMesh) ms.push(o as THREE.Mesh); }); ms.forEach((m) => addInk(m, m.name.toLowerCase().includes('eye') ? 0 : 0.008)); }
    const mixer = new THREE.AnimationMixer(root);
    return {root, mixer, anims: ga.animations.length ? ga.animations : g.animations};
  }, [g, ga, shadow, JSON.stringify(tint), outfit?.key, garments?.map((x) => x.key).join(), toon, dressKey]);
  useLayoutEffect(() => {
    if (!inst) return;
    inst.mixer.stopAllAction();
    for (const c of clips) {
      const clip = inst.anims.find((a) => a.name === c.name) ?? inst.anims.find((a) => a.name.toLowerCase().startsWith(c.name.toLowerCase())) ?? inst.anims.find((a) => a.name.toLowerCase().includes(c.name.toLowerCase()));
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
