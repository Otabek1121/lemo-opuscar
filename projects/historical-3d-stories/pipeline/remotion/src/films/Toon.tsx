// Stylized "graphic novel" look: banded toon shading, ink outlines (inverted hull) and bloom.
// Author meshes with <T c=".."/> (a toon material) and wrap a scene in <Toonify> to get outlines on everything opaque.
import React, {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {Bloom, EffectComposer, Vignette} from '@react-three/postprocessing';

const grads = new Map<number, THREE.DataTexture>();
/** Gradient map with n hard light bands (cel shading). */
export const gradient = (n = 3) => {
  if (grads.has(n)) return grads.get(n)!;
  const d = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const v = Math.round(40 + (215 * i) / Math.max(1, n - 1)); d.set([v, v, v, 255], i * 4); }
  const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  grads.set(n, t); return t;
};

/** Toon material. `e` = emissive colour (glows, picked up by bloom). */
export const T: React.FC<{c: string; e?: string; ei?: number; map?: THREE.Texture | null; side?: THREE.Side; transparent?: boolean; opacity?: number; bands?: number}> = ({c, e, ei = 1, map, side, transparent, opacity, bands = 3}) => (
  <meshToonMaterial color={c} gradientMap={gradient(bands)} emissive={e ?? '#000000'} emissiveIntensity={e ? ei : 0} map={map ?? null} side={side ?? THREE.FrontSide} transparent={transparent} opacity={opacity ?? 1} />
);

/** Convert a standard material (e.g. from a glTF) to toon, keeping colour, map and any onBeforeCompile patch. */
export const toToon = (m: THREE.Material, bands = 3) => {
  const s = m as THREE.MeshStandardMaterial;
  const t = new THREE.MeshToonMaterial({color: s.color?.clone() ?? new THREE.Color('#fff'), map: s.map ?? null, gradientMap: gradient(bands), vertexColors: s.vertexColors, side: s.side, transparent: s.transparent, alphaTest: s.alphaTest});
  t.name = s.name;
  if (s.onBeforeCompile) t.onBeforeCompile = s.onBeforeCompile;
  if (s.customProgramCacheKey) t.customProgramCacheKey = s.customProgramCacheKey;
  return t;
};

const inkMat = (w: number, color: string, discardAlpha: boolean) => {
  const m = new THREE.MeshBasicMaterial({color, side: THREE.BackSide});
  m.onBeforeCompile = (sh) => {
    sh.uniforms.inkW = {value: w};
    sh.vertexShader = 'uniform float inkW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * inkW;');
    if (discardAlpha) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef USE_COLOR_ALPHA\n if (vColor.a > 1.99) discard;\n#endif');
  };
  m.customProgramCacheKey = () => 'ink' + w.toFixed(4) + color + (discardAlpha ? 'd' : '');
  m.vertexColors = discardAlpha;
  return m;
};

const ws = new THREE.Vector3();
/** Give one mesh an ink outline (sibling for skinned meshes, child otherwise). */
export const addInk = (m: THREE.Mesh, w = 0.012, color = '#120c08') => {
  if (w <= 0 || m.userData.inkMesh || m.userData.ink || m.userData.noInk) return;
  const mat0 = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
  if (!mat0 || mat0.transparent) return;
  m.updateWorldMatrix(true, false); m.getWorldScale(ws); const s = Math.max(1e-4, Math.max(ws.x, ws.y, ws.z));
  const sk = m as THREE.SkinnedMesh;
  const hasAlpha = !!(m.geometry.attributes.color && m.geometry.attributes.color.itemSize === 4);
  const mat = inkMat(sk.isSkinnedMesh ? w : w / s, color, hasAlpha);
  let ink: THREE.Mesh;
  if (sk.isSkinnedMesh) {
    const k = new THREE.SkinnedMesh(m.geometry, mat); k.bind(sk.skeleton, sk.bindMatrix);
    k.position.copy(m.position); k.quaternion.copy(m.quaternion); k.scale.copy(m.scale); k.frustumCulled = false;
    m.parent!.add(k); ink = k;
  } else { ink = new THREE.Mesh(m.geometry, mat); m.add(ink); }
  ink.userData.ink = true; ink.castShadow = false; ink.receiveShadow = false; ink.raycast = () => {};
  m.userData.inkMesh = ink;
};
/** Adds an ink outline to every opaque mesh inside (skip one with userData.noInk). `w` is the line width in world units. */
export const Toonify: React.FC<{w?: number; color?: string; children: React.ReactNode}> = ({w = 0.012, color = '#120c08', children}) => {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const root = g.current; if (!root) return;
    const todo: THREE.Mesh[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || m.userData.ink || m.userData.noInk) return;
      const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
      if (!mat || mat.transparent || (m as unknown as THREE.Points).isPoints) return;
      todo.push(m);
    });
    for (const m of todo) {
      const has = m.userData.inkMesh as THREE.Mesh | undefined;
      if (has) { if (has.geometry !== m.geometry) has.geometry = m.geometry; continue; }
      m.getWorldScale(ws); const s = Math.max(1e-4, Math.max(ws.x, ws.y, ws.z));
      const sk = m as THREE.SkinnedMesh;
      const hasAlpha = !!(m.geometry.attributes.color && m.geometry.attributes.color.itemSize === 4);
      const mat = inkMat(w / s, color, hasAlpha);
      let ink: THREE.Mesh;
      if (sk.isSkinnedMesh) {
        const k = new THREE.SkinnedMesh(m.geometry, mat); k.bind(sk.skeleton, sk.bindMatrix);
        k.position.copy(m.position); k.quaternion.copy(m.quaternion); k.scale.copy(m.scale); k.frustumCulled = false;
        m.parent!.add(k); ink = k;
      } else { ink = new THREE.Mesh(m.geometry, mat); m.add(ink); }
      ink.userData.ink = true; ink.castShadow = false; ink.receiveShadow = false; ink.raycast = () => {};
      m.userData.inkMesh = ink;
    }
  });
  return <group ref={g}>{children}</group>;
};

/** Post effects: bloom on bright and emissive parts, soft vignette. */
export const Post: React.FC<{bloom?: number; threshold?: number}> = ({bloom = 0.9, threshold = 0.6}) => (
  <EffectComposer multisampling={0}>
    <Bloom intensity={bloom} luminanceThreshold={threshold} luminanceSmoothing={0.25} mipmapBlur />
    <Vignette eskil={false} offset={0.25} darkness={0.55} />
  </EffectComposer>
);
