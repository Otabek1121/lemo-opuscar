// "Kleopatra. 3-qism: Ilon": 12 shots, same toon look and pieces as parts 1 and 2.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Atmos, CameraRig, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Character} from './cast';
import {Big, Brazier, Column, Fire, Galley, Night, Palace, Pyramid, Sea, Sky, Stars, Warm} from './shots';
import {Forum} from './shots2';

type ShotProps = {f: number; d: number};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sec = (f: number) => f / 30;
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const GOLD = '#e0b04a', PURPLE = '#6a1a8a', STONE = '#b89a70';

/** The golden barge: gilded hull, purple sail, a canopy on deck. */
const Barge: React.FC<{position: V3; f: number; rot?: number; s?: number}> = ({position, f, rot = 0, s = 1}) => (
  <group position={position} rotation={[0, rot, 0]} scale={s}>
    <mesh position={[0, 0.4, 0]} scale={[1, 0.5, 0.26]}><sphereGeometry args={[4, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><T c={GOLD} /></mesh>
    <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[7.6, 1.8]} /><T c="#8a5a30" /></mesh>
    <mesh position={[3.9, 1.2, 0]} rotation={[0, 0, -0.5]}><coneGeometry args={[0.25, 1.8, 8]} /><T c={GOLD} /></mesh>
    <mesh position={[0, 2.8, 0]}><cylinderGeometry args={[0.06, 0.08, 4.8, 8]} /><T c="#4a2e18" /></mesh>
    <mesh position={[0, 3.2, 0.05]}><planeGeometry args={[3.2, 2.8]} /><T c={PURPLE} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 4.5, 0.06]}><planeGeometry args={[3.2, 0.25]} /><T c={GOLD} side={THREE.DoubleSide} /></mesh>
    <mesh position={[-2.2, 1.6, 0]}><boxGeometry args={[1.8, 0.08, 1.4]} /><T c={PURPLE} /></mesh>
    {[[-3, -0.6], [-3, 0.6], [-1.4, -0.6], [-1.4, 0.6]].map(([x, z], i) => <mesh key={i} position={[x, 1.0, z]}><cylinderGeometry args={[0.04, 0.04, 1.2, 6]} /><T c={GOLD} /></mesh>)}
    {Array.from({length: 9}, (_, i) => [-1, 1].map((sd) => (
      <mesh key={i + ':' + sd} position={[-3 + i * 0.75, 0.2, sd * 1.15]} rotation={[sd * (0.5 + 0.25 * Math.sin(f * 0.15 + i * 0.1)), Math.sin(f * 0.15) * 0.35, 0]}>
        <boxGeometry args={[0.05, 0.05, 1.8]} /><T c={GOLD} />
      </mesh>
    )))}
  </group>
);

/** Galley with a sail of a chosen colour (Cleopatra's purple fleet vs Octavian's). */
const Ship: React.FC<{position: V3; f: number; rot?: number; sail?: string; s?: number}> = ({position, f, rot = 0, sail = '#d8cfb4', s = 1}) => (
  <group>
    <Galley position={position} f={f} rot={rot} s={s} />
    <group position={position} rotation={[0, rot, 0]} scale={s}>
      <mesh position={[0, 3.0, 0.08]}><planeGeometry args={[2.62, 2.42]} /><T c={sail} side={THREE.DoubleSide} /></mesh>
    </group>
  </group>
);

/** The mausoleum: dark stone, gold reliefs, braziers, a barred door at the back. */
const Tomb: React.FC<{f: number; door?: number}> = ({f, door = 0}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><T c="#4a3a2a" /></mesh>
    <mesh position={[0, 3, -4]}><boxGeometry args={[14, 6, 0.3]} /><T c="#3a2c20" /></mesh>
    {[-3.2, -1.1, 1.1, 3.2].map((x) => <Column key={x} position={[x, 0, -3.4]} h={5} />)}
    <mesh position={[0, 1.6, -3.84]}><planeGeometry args={[1.6, 3.2]} /><meshBasicMaterial color="#ffb060" toneMapped={false} transparent opacity={door} /></mesh>
    <mesh position={[0, 0.25, -1.6]}><boxGeometry args={[2.4, 0.5, 1.1]} /><T c={GOLD} /></mesh>
    <Brazier position={[-2.4, 0, -1.2]} f={f} power={0.8} />
    <Brazier position={[2.4, 0, -1.0]} f={f + 9} power={0.8} />
  </>
);

/** A basket of figs; the snake rises out of it as `rise` goes 0 → 1. */
const FigBasket: React.FC<{position: V3; rise?: number; f: number}> = ({position, rise = 0, f}) => {
  const geo = useMemo(() => {
    const pts = Array.from({length: 12}, (_, i) => {
      const u = i / 11;
      return new THREE.Vector3(Math.sin(u * 7 + f * 0.12) * 0.07 * (1 - u * 0.4), u * 0.55 * rise, Math.cos(u * 5) * 0.05);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.028, 8, false);
  }, [rise, f]);
  const head = new THREE.Vector3(Math.sin(7 + f * 0.12) * 0.042, 0.55 * rise, Math.cos(5) * 0.05);
  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.28, 0.2, 0.24, 18, 1, true]} /><T c="#9a6a32" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.2, 0.2, 0.04, 18]} /><T c="#7a5226" /></mesh>
      {Array.from({length: 11}, (_, i) => {
        const a = i * 2.4, r = 0.06 + (i % 3) * 0.06;
        return <mesh key={i} position={[Math.cos(a) * r, 0.24 + (i % 2) * 0.03, Math.sin(a) * r]}><sphereGeometry args={[0.055, 10, 8]} /><T c="#5a2050" /></mesh>;
      })}
      {rise > 0.02 ? (
        <group position={[0, 0.25, 0]}>
          <mesh geometry={geo}><T c="#3a6a2a" /></mesh>
          <mesh position={head} scale={[1, 0.7, 1.4]}><sphereGeometry args={[0.045, 10, 8]} /><T c="#2e5a22" /></mesh>
        </group>
      ) : null}
    </group>
  );
};

/** 1. Hook: Antony and Cleopatra face to face in the warm palace; "3-QISM". */
const S1: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  return (
    <>
      <Atmos bg="#2a1608" fog={0.035} />
      <Warm k={0.9} />
      <Toonify w={0.014}>
        <Palace f={f} throne={false} />
        <Character who="kleopatra" act="talk" t={sec(f)} position={[-0.45, 0.5, -3.6]} rotation={0.9} />
        <Character who="antony" act="idle" t={sec(f)} position={[0.5, 0.5, -3.5]} rotation={-1.2} />
      </Toonify>
      <Big s="3-QISM" position={[0, 2.75, -2.2]} scale={0.4} o={clamp01(1 - Math.abs(t - 0.2) * 5)} col="#ffd36a" />
      <CameraRig t={smooth(t)} from={[0.2, 1.9, 1.4]} to={[0.05, 1.85, -0.6]} look={[0, 1.9, -3.6]} fov={42} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** 2. The golden barge with purple sails glides up the river at sunset; she stands under the canopy. */
const S2: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const x = lerp(-4, 2, t);
  return (
    <>
      <Atmos bg="#e09050" fog={0.012} />
      <Sky top="#4a3070" mid="#e07a4a" low="#ffd08a" />
      <hemisphereLight args={['#ffd0a0', '#4a2a20', 0.8]} />
      <directionalLight position={[8, 6, 4]} intensity={1.4} color="#ffc080" />
      <Sea color="#3a5a70" f={f} />
      <mesh position={[0, 0.3, -30]}><boxGeometry args={[200, 1.2, 10]} /><T c="#c8a060" /></mesh>
      {[-14, -9, 12, 18].map((xx, i) => <mesh key={i} position={[xx, 2.2, -27]}><cylinderGeometry args={[0.15, 0.2, 4, 6]} /><T c="#5a4020" /></mesh>)}
      <Toonify w={0.02}>
        <Barge position={[x, 0, 0]} f={f} />
        <Character who="kleopatra" act="idle" t={sec(f)} position={[x - 2.2, 0.45, 0]} rotation={Math.PI / 2} />
        {[-0.8, 0.8].map((z, i) => <Character key={z} who="servant" act="idle" t={sec(f) + i} position={[x - 3.1, 0.45, z]} rotation={Math.PI / 2} />)}
      </Toonify>
      <CameraRig t={smooth(t)} from={[x - 6, 2.6, 8]} to={[x - 4.5, 2.0, 6.5]} look={[x - 1, 1.8, 0]} fov={48} f={f} />
      <Post bloom={1.0} threshold={0.7} />
    </>
  );
};

/** 3. Night in the palace: Antony and Cleopatra, the twins at their feet. */
const S3: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#1a0e06" fog={0.04} />
      <Warm k={0.6} />
      <Toonify w={0.014}>
        <Palace f={f} throne={false} />
        <Character who="kleopatra" act="idle" t={sec(f)} position={[-0.4, 0.5, -3.8]} rotation={0.25} />
        <Character who="antony" act="idle" t={sec(f) + 1} position={[0.45, 0.5, -3.9]} rotation={-0.25} />
        <Character who="kleopatra" act="idle" t={sec(f) + 2} position={[-0.3, 0.5, -2.9]} scale={0.5} />
        <Character who="servant" act="idle" t={sec(f) + 3} position={[0.3, 0.5, -2.9]} scale={0.5} />
        <Brazier position={[-2, 0.5, -3]} f={f} power={0.7} />
      </Toonify>
      <CameraRig t={smooth(t)} from={[0, 1.6, 1.4]} to={[0, 1.7, 0.2]} look={[0, 1.2, -3.5]} fov={44} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** 4. Rome: Octavian on the temple steps points east; legionaries raise their spears. */
const S4: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  return (
    <>
      <Atmos bg="#5a5a6a" fog={0.025} />
      <Sky top="#2a2a40" mid="#6a5a70" low="#c0a090" />
      <Warm k={0.75} />
      <Toonify w={0.014}>
        <Forum />
        <Character who="octavian" act={t > 0.35 ? 'point' : 'talk'} t={t > 0.35 ? (t - 0.35) * d / 30 : sec(f)} position={[0, 1.2, -7.4]} />
        {[[-0.9, -4.6], [0.9, -4.6], [-1.5, -3.6], [1.5, -3.6], [-0.9, -2.6], [0.9, -2.6]].map(([x, z], i) => (
          <Character key={i} who="legion" act="idle" t={sec(f) + i} position={[x, 0, z]} rotation={Math.PI} held="spear" />
        ))}
      </Toonify>
      <CameraRig t={smooth(t)} from={[0.3, 1.8, 2.4]} to={[0.1, 2.1, -0.6]} look={[0, 2.2, -7.4]} fov={44} f={f} />
      <Post bloom={0.7} threshold={0.9} />
    </>
  );
};

/** 5. Actium: two fleets collide, fires on the water. */
const S5: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const ships: [number, number, number, string][] = [[-6, -8, 0.2, PURPLE], [-2, -12, 0.1, PURPLE], [-9, -16, 0.3, PURPLE], [5, -9, Math.PI - 0.2, '#d8cfb4'], [9, -14, Math.PI - 0.1, '#d8cfb4'], [2, -18, Math.PI, '#d8cfb4'], [13, -20, Math.PI - 0.3, '#d8cfb4']];
  return (
    <>
      <Atmos bg="#6a4a3a" fog={0.014} />
      <Sky top="#2a2a3a" mid="#7a5a4a" low="#e0a070" />
      <hemisphereLight args={['#ffc090', '#20140c', 0.7]} />
      <directionalLight position={[-6, 8, 6]} intensity={1.2} color="#ffd0a0" />
      <Sea color="#2a3a4a" f={f} />
      <Toonify w={0.025}>
        {ships.map(([x, z, r, c], i) => <Ship key={i} position={[x + (r > 1 ? -1 : 1) * t * 1.5, 0, z]} f={f + i * 7} rot={r} sail={c} />)}
        {[[0, -10], [4, -15], [-4, -14]].map(([x, z], i) => <Fire key={i} position={[x, 0.4, z]} f={f + i * 5} s={5} power={1.2} />)}
      </Toonify>
      <CameraRig t={smooth(t)} from={[0, 3.2, 6]} to={[1.5, 2.6, 3]} look={[0, 1.6, -14]} fov={50} shake={0.012} f={f} />
      <Post bloom={1.1} threshold={0.6} />
    </>
  );
};

/** 6. Mid-battle the purple-sailed ships swing round and run; she stands at the stern. */
const S6: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const turn = smooth(t * 1.4);
  const rot = lerp(0, Math.PI * 0.85, turn);
  const run = Math.max(0, t - 0.4) * 10;
  return (
    <>
      <Atmos bg="#6a4a3a" fog={0.016} />
      <Sky top="#2a2a3a" mid="#7a5a4a" low="#e0a070" />
      <hemisphereLight args={['#ffc090', '#20140c', 0.7]} />
      <directionalLight position={[-6, 8, 6]} intensity={1.2} color="#ffd0a0" />
      <Sea color="#2a3a4a" f={f} />
      <Toonify w={0.02}>
        <Barge position={[-run, 0, -2]} f={f} rot={rot} s={0.9} />
        <group position={[-run, 0, -2]} rotation={[0, rot, 0]}>
          <Character who="kleopatra" act="idle" t={sec(f)} position={[-2.2, 0.4, 0]} rotation={-Math.PI / 2} />
        </group>
        {[[-5, -9], [-1, -12], [-8, -14]].map(([x, z], i) => <Ship key={i} position={[x - run * 0.9, 0, z]} f={f + i * 5} rot={rot} sail={PURPLE} />)}
        {[[6, -10], [10, -15]].map(([x, z], i) => <Ship key={'e' + i} position={[x, 0, z]} f={f + i * 5} rot={Math.PI - 0.2} />)}
      </Toonify>
      <CameraRig t={smooth(t)} from={[3, 3, 7]} to={[0, 2.6, 6]} look={[-run * 0.6, 1.5, -4]} fov={50} f={f} />
      <Post bloom={1.0} threshold={0.65} />
    </>
  );
};

/** 7. Antony leaves his men fighting and his galley chases hers. */
const S7: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const x = lerp(4, -3, t);
  return (
    <>
      <Atmos bg="#6a4a3a" fog={0.016} />
      <Sky top="#2a2a3a" mid="#7a5a4a" low="#e0a070" />
      <hemisphereLight args={['#ffc090', '#20140c', 0.7]} />
      <directionalLight position={[-6, 8, 6]} intensity={1.2} color="#ffd0a0" />
      <Sea color="#2a3a4a" f={f} />
      <Toonify w={0.018}>
        <Ship position={[x, 0, 0]} f={f} rot={Math.PI} sail="#7a1010" />
        <Character who="antony" act="point" t={clamp01(t * 2) * 1.2} position={[x - 2.4, 0.45, 0]} rotation={-Math.PI / 2} />
        <Fire position={[8, 0.4, -10]} f={f} s={5} power={1.2} />
        <Fire position={[3, 0.4, -14]} f={f + 5} s={5} power={1.2} />
      </Toonify>
      <CameraRig t={smooth(t)} from={[x - 5, 2.2, 5]} to={[x - 4, 2.0, 4]} look={[x - 2.4, 1.6, 0]} fov={46} f={f} />
      <Post bloom={1.0} threshold={0.65} />
    </>
  );
};

/** 8. Octavian's legions in Alexandria; a messenger whispers the lie and Antony staggers. */
const S8: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  return (
    <>
      <Atmos bg="#140c08" fog={0.04} />
      <hemisphereLight args={['#4a3a5a', '#000', 0.35]} />
      <Toonify w={0.015}>
        <Palace f={f} dark={0.7} throne={false} />
        <Character who="antony" act={t > 0.55 ? 'hit' : 'idle'} t={t > 0.55 ? (t - 0.55) * d / 30 : sec(f)} position={[0.3, 0.5, -3.4]} rotation={-0.6} />
        <Character who="servant" act="talk" t={sec(f)} position={[-0.4, 0.5, -3.0]} rotation={0.9} />
        <Brazier position={[1.6, 0.5, -3.6]} f={f} power={0.7} />
        {[-2.4, -1.6, -0.8].map((x, i) => <Character key={i} who="legion" act="formal" t={sec(f) + i} position={[x + t * 2, 0.5, -7.5]} rotation={Math.PI / 2} held="spear" />)}
      </Toonify>
      <CameraRig t={smooth(t)} from={[0.9, 1.8, 0.4]} to={[0.6, 1.8, -0.9]} look={[0, 1.6, -3.3]} fov={42} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** 9. In the tomb he sinks to the floor; she kneels and holds him. Cut to dark before anything is shown. */
const S9: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const fade = clamp01((t - 0.8) * 5);
  return (
    <>
      <Atmos bg="#0a0604" fog={0.05} />
      <Warm k={0.35 * (1 - fade)} />
      <Toonify w={0.015}>
        <Tomb f={f} />
        <Character who="antony" act="crouch" t={sec(f) * 0.3} position={[0.35, 0, -0.4]} rotation={-0.7} />
        <Character who="kleopatra" act="crouch" t={sec(f) * 0.3} position={[-0.3, 0, -0.2]} rotation={0.8} />
      </Toonify>
      <CameraRig t={smooth(t)} from={[0.6, 1.9, 3.6]} to={[0.4, 1.6, 2.8]} look={[0, 0.7, -0.3]} fov={42} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** 10. Roman guards fill the tomb door; she is a prisoner. */
const S10: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#0a0604" fog={0.04} />
      <Warm k={0.4} />
      <Toonify w={0.015}>
        <Tomb f={f} door={1} />
        <Character who="kleopatra" act="idle" t={sec(f)} position={[0, 0, 1.2]} rotation={Math.PI} />
        {[-0.9, 0, 0.9].map((x, i) => <Character key={i} who="legion" act="idle" t={sec(f) + i} position={[x, 0, -3.1 + Math.abs(x) * 0.2]} held="spear" />)}
      </Toonify>
      <CameraRig t={smooth(t)} from={[0.8, 1.6, 4.2]} to={[0.4, 1.6, 3.2]} look={[0, 1.4, -1]} fov={44} f={f} />
      <Post bloom={1.1} threshold={0.6} />
    </>
  );
};

/** 11. A servant sets down a basket of figs; among the figs, a snake lifts its head. */
const S11: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const rise = smooth((t - 0.55) / 0.35);
  const close = smooth((t - 0.4) / 0.3);
  return (
    <>
      <Atmos bg="#0a0604" fog={0.04} />
      <Warm k={0.45} />
      <Toonify w={0.014}>
        <Tomb f={f} />
        <Character who="servant" act={t < 0.35 ? 'walk' : 'idle'} t={sec(f)} position={[lerp(-2, -0.7, smooth(t / 0.35)), 0, -0.9]} rotation={Math.PI / 2} />
        <FigBasket position={[0, 0.5, -1.5]} rise={rise} f={f} />
        <Character who="kleopatra" act="idle" t={sec(f)} position={[1.2, 0, -1.2]} rotation={-1.3} />
      </Toonify>
      <CameraRig t={close} from={[0.4, 1.7, 2.6]} to={[0.1, 1.05, -0.5]} look={[0, 0.9, -1.5]} lookTo={[0, 0.95, -1.5]} fov={42} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** 12. Ending: she stands in gold light that slowly fades; dusk over the pyramids; "mil. avv. 30-yil". */
const S12: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  if (t > 0.5) {
    const u = (t - 0.5) / 0.5;
    return (
      <>
        <Atmos bg="#1a0e14" fog={0.008} />
        <Sky top="#0a0614" mid="#4a1a2a" low="#c05a2a" />
        <Stars on={u} />
        <hemisphereLight args={['#ff9a6a', '#100608', 0.5 * (1 - u * 0.6)]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[400, 400]} /><T c="#5a3a2a" /></mesh>
        <Toonify w={0.03}>
          <Pyramid position={[-8, 0, -40]} s={14} />
          <Pyramid position={[10, 0, -55]} s={11} />
        </Toonify>
        <Big s="KLEOPATRA" position={[0, 6.2, -20]} scale={2.4} o={clamp01(u * 3)} col="#ffd36a" />
        <Big s="mil. avv. 69 — 30" position={[0, 4.6, -20]} scale={1.4} o={clamp01(u * 3 - 1)} col="#f0e0c0" />
        <CameraRig t={smooth(u)} from={[0, 2, 8]} to={[0, 3.2, 4]} look={[0, 5, -30]} fov={46} f={f} />
        <Post bloom={1.0} threshold={0.6} />
      </>
    );
  }
  const k = 1 - smooth((t - 0.3) / 0.2);
  return (
    <>
      <Atmos bg="#0a0604" fog={0.04} />
      <Warm k={0.6 * k} />
      <Toonify w={0.014}>
        <Tomb f={f} />
        <Character who="kleopatra" act="idle" t={sec(f) * 0.5} position={[0, 0, -0.6]} />
      </Toonify>
      <CameraRig t={smooth(t * 2)} from={[0, 1.7, 2.6]} to={[0, 1.65, 1.4]} look={[0, 1.55, -0.6]} fov={40} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

export const SHOTS3 = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12];
