// "Kleopatra. 2-qism: Martning 15-kuni": 12 shots, same toon look and pieces as part 1.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {Atmos, CameraRig, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Character} from './cast';
import {Big, Brazier, Column, Fire, Galley, Lighthouse, Night, Palace, Sea, Sky, Stars, Warm} from './shots';

type ShotProps = {f: number; d: number};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sec = (f: number) => f / 30;
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const MARBLE = '#ece6d8';

/** 1. Hook: in the dark hall the adviser turns a dagger in the brazier light; Caesar unaware in the back. "2-QISM". */
const S1: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  return (
    <>
      <Atmos bg="#120804" fog={0.05} />
      <hemisphereLight args={['#4a3a5a', '#000', 0.3]} />
      <Toonify w={0.015}>
        <Palace f={f} dark={0.6} />
        <Character who="adviser" act="sword" t={sec(f)} position={[0.5, 0, -0.6]} rotation={-0.4} held="dagger" />
        <Character who="caesar" act="talk" t={sec(f)} position={[-1.2, 0.5, -5.0]} rotation={0.3} />
      </Toonify>
      <Big s="2-QISM" position={[0.35, 2.05, -1.1]} scale={0.42} o={clamp01(1 - Math.abs(t - 0.18) * 5)} col="#ffd36a" />
      <CameraRig t={smooth(t)} from={[1.4, 1.5, 1.6]} to={[1.0, 1.55, 0.9]} look={[0.3, 1.4, -1.2]} lookTo={[-0.5, 1.4, -3]} fov={42} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** 2. The barber, crouched behind a column, overhears the adviser and a guard. */
const S2: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#120804" fog={0.05} />
      <hemisphereLight args={['#4a3a5a', '#000', 0.3]} />
      <Toonify w={0.015}>
        <Palace f={f} dark={0.6} throne={false} />
        <Character who="servant" act="crouch" t={sec(f)} position={[-2.6, 0, 2.6]} rotation={2.4} />
        <Character who="adviser" act="talk" t={sec(f)} position={[-0.2, 0, 0.2]} rotation={0.9} />
        <Character who="guard" act="idle" t={sec(f)} position={[0.6, 0, 0.6]} rotation={-1.6} held="spear" />
      </Toonify>
      <CameraRig t={smooth(t)} from={[-3.8, 1.0, 4.2]} to={[-3.4, 1.0, 3.6]} look={[-2.4, 0.8, 2.3]} lookTo={[0.1, 1.3, 0.3]} fov={44} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** 3. Caesar draws and strikes; red flash, then war drums. */
const S3: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const flash = clamp01(1 - Math.abs(t - 0.42) * 8);
  return (
    <>
      <Atmos bg={flash > 0.3 ? '#5a0808' : '#120804'} fog={0.05} />
      <Warm k={0.5} />
      <Toonify w={0.015}>
        <Palace f={f} dark={0.4} throne={false} />
        <Character who="caesar" act={t < 0.3 ? 'sword' : 'swing'} t={t < 0.3 ? sec(f) : (t - 0.3) * 2.4} position={[0, 0, 0]} rotation={0.4} held="sword" />
        <Character who="adviser" act={t < 0.42 ? 'idle' : 'hit'} t={t < 0.42 ? sec(f) : (t - 0.42) * 2} position={[0.45, 0, 1.1]} rotation={Math.PI + 0.4} />
      </Toonify>
      <CameraRig t={smooth(t)} from={[-1.8, 1.4, 2.6]} to={[-1.4, 1.5, 2.2]} look={[0.2, 1.3, 0.4]} fov={44} shake={t > 0.4 ? 0.015 : 0} f={f} />
      <Post bloom={1.0} threshold={0.75} />
    </>
  );
};

/** 4. Alexandria burns: galleys on fire in the harbour, red sky. */
const S4: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#3a0e06" fog={0.012} />
      <Sky top="#120408" mid="#6a1a0a" low="#e0501a" />
      <hemisphereLight args={['#ff7a3a', '#200804', 0.5]} />
      <Sea color="#3a1a14" f={f} />
      <Lighthouse position={[-36, 0, -70]} f={f} />
      <Toonify w={0.03}>
        {[[-6, -14, 0.3], [4, -20, -0.2], [12, -12, 0.5], [-14, -26, 0.1], [0, -34, 0.4]].map(([x, z, r], i) => (
          <group key={i}>
            <Galley position={[x, -0.3 - t * 0.6 * (i % 2), z]} f={f + i * 5} rot={r} />
            {[-2, 0, 2].map((k) => <Fire key={k} position={[x + k * Math.cos(r), 0.6, z - k * Math.sin(r)]} f={f + i * 9 + k * 4} power={1.4} s={7 + (k === 0 ? 4 : 0)} />)}
          </group>
        ))}
      </Toonify>
      <CameraRig t={smooth(t)} from={[3, 2.2, 1]} to={[0.5, 2.8, -3]} look={[0, 2.5, -18]} fov={50} shake={0.01} f={f} />
      <Post bloom={1.3} threshold={0.55} />
    </>
  );
};

/** Stone pier at night with fires behind. */
const Pier: React.FC<{f: number}> = ({f}) => (
  <>
    <mesh position={[0, -0.5, -2]}><boxGeometry args={[3, 1, 12]} /><T c="#8a7a64" /></mesh>
    <Fire position={[-1.2, 0, -6]} f={f} power={1.4} s={3} />
    <Fire position={[1.0, 0, -7.5]} f={f + 7} power={1.4} s={4} />
  </>
);

/** 5. Surrounded on the pier, Caesar runs and leaps into the sea. */
const S5: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const jump = clamp01((t - 0.45) / 0.35);
  const z = t < 0.45 ? lerp(-3, 3.2, t / 0.45) : 3.2 + jump * 2.4;
  const y = t < 0.45 ? 0 : Math.sin(jump * Math.PI) * 1.2 - jump * 1.6;
  const splash = clamp01((t - 0.8) * 6);
  return (
    <>
      <Atmos bg="#1a0806" fog={0.03} />
      <Sky top="#0a0408" mid="#4a1208" low="#c0401a" />
      <hemisphereLight args={['#ff7a3a', '#100404', 0.45]} />
      <Sea color="#1e1416" f={f} />
      <Toonify w={0.016}>
        <group position={[0, 0.5, 0]}><Pier f={f} /></group>
        <Character who="caesar" act={t < 0.45 ? 'jog' : 'idle'} t={sec(f)} position={[0, 0.5 + y, z]} rotation={0} />
        {[-0.8, 0.8].map((x, i) => <Character key={x} who="guard" act="jog" t={sec(f) + i} position={[x, 0.5, z - 2.2 - i * 0.6]} held="spear" />)}
      </Toonify>
      {splash > 0 ? Array.from({length: 14}, (_, i) => {
        const a = i / 14 * Math.PI * 2; const r = splash * (0.6 + random('sp' + i) * 0.6);
        return <mesh key={i} position={[Math.cos(a) * r, Math.sin(splash * Math.PI) * (0.6 + random('sh' + i)), 5.6 + Math.sin(a) * r]}><sphereGeometry args={[0.08, 8, 6]} /><meshBasicMaterial color="#e8f0ff" transparent opacity={1 - splash * 0.7} /></mesh>;
      }) : null}
      <CameraRig t={smooth(t)} from={[3.6, 1.8, 6]} to={[3.2, 1.4, 8]} look={[0, 1, 0]} lookTo={[0, 0.3, 5]} fov={46} f={f} />
      <Post bloom={1.2} threshold={0.6} />
    </>
  );
};

/** 6. Swimming away with the papers held high above the water. */
const S6: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const x = lerp(0, 2, t);
  return (
    <>
      <Atmos bg="#140810" fog={0.035} />
      <Sky top="#06040c" mid="#3a1210" low="#a0401a" />
      <hemisphereLight args={["#ff8a4a", "#100404", 0.9]} /><directionalLight position={[-3, 4, 3]} intensity={1.2} color="#ffb070" />
      <Toonify w={0.016}>
        <Character who="caesar" act="swim" t={sec(f)} position={[x, 0.22 + Math.sin(f * 0.25) * 0.03, 0]} rotation={Math.PI / 2} />
        <group position={[x + 0.28, 0.62 + Math.sin(f * 0.25) * 0.05, 0.32]}>
          <mesh position={[0, 0.34, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.42, 12]} /><meshBasicMaterial color="#fff1cf" /></mesh>
          <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.045, 0.06, 0.62, 8]} /><T c="#d0a07a" /></mesh>
        </group>
      </Toonify>
      <Sea color="#2c3d5c" f={f} />
      <Fire position={[x + 7, 0, -14]} f={f} s={3} power={0.6} />
      <Fire position={[x + 2, 0, -18]} f={f + 20} s={4} power={0.6} />
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[x - 0.3 - i * 0.35, 0.05, Math.sin(i * 2.1) * 0.25]}><sphereGeometry args={[0.09 - i * 0.012, 8, 6]} /><meshBasicMaterial color="#cfd8e8" transparent opacity={0.7 - i * 0.1} /></mesh>)}
      <CameraRig t={smooth(t)} from={[x - 2.6, 1.9, 4.8]} to={[x - 1.2, 1.5, 4.0]} look={[x + 0.5, 0.35, 0]} fov={42} f={f} />
      <Post bloom={1.0} threshold={0.7} />
    </>
  );
};

/** 7. Underwater: the boy king in golden armour sinks into the dark Nile. */
const S7: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const y = lerp(1.5, -2.5, t);
  const bubbles = useMemo(() => Array.from({length: 30}, (_, i) => [random('bx' + i) - 0.5, random('by' + i) * 6, random('bz' + i) - 0.5, 0.02 + random('bs' + i) * 0.05]), []);
  return (
    <>
      <Atmos bg="#04161a" fog={0.12} />
      <hemisphereLight args={['#4a9a9a', '#000', 0.5]} />
      <directionalLight position={[0, 10, 2]} intensity={1.4} color="#9ae0d0" />
      {[-1, 0, 1].map((k) => <mesh key={k} position={[k * 1.2, 3, -1]} rotation={[0, 0, k * 0.2]} userData={{noInk: true}}><planeGeometry args={[0.4, 10]} /><meshBasicMaterial color="#9af0e0" transparent opacity={0.08} depthWrite={false} /></mesh>)}
      <Toonify w={0.016}>
        <group position={[0, y, 0]} rotation={[0.3 + t * 0.4, 0.4, 0.2]}>
          <Character who="ptolemyGold" act="idle" t={sec(f) * 0.3} position={[0, -0.9, 0]} scale={0.82} />
        </group>
      </Toonify>
      {bubbles.map(([x, by, z, s], i) => <mesh key={i} position={[x * 1.5, y + 0.5 + ((by + sec(f) * 1.2) % 6), z]}><sphereGeometry args={[s, 8, 6]} /><meshBasicMaterial color="#cff" transparent opacity={0.5} /></mesh>)}
      <CameraRig t={smooth(t)} from={[0, 1.6, 3.4]} to={[0, -1.6, 3.0]} look={[0, 1.2, 0]} lookTo={[0, -2.2, 0]} fov={46} f={f} />
      <Post bloom={1.1} threshold={0.6} />
    </>
  );
};

/** 8. Sole queen: on the throne with the baby, Caesar beside her, morning light. */
const S8: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#3a2410" fog={0.025} />
      <Warm k={1.1} />
      <Toonify w={0.014}>
        <Palace f={f} />
        <Character who="kleopatra" act="idle" t={sec(f)} position={[0, 0.5, -4.6]} />
        <group position={[0.05, 1.55, -4.25]}>
          <mesh scale={[1, 0.7, 0.75]}><sphereGeometry args={[0.16, 16, 12]} /><T c="#f4eee0" /></mesh>
          <mesh position={[0.1, 0.06, 0.06]}><sphereGeometry args={[0.06, 12, 10]} /><T c="#c99068" /></mesh>
        </group>
        <Character who="caesar" act="idle" t={sec(f)} position={[1.1, 0.5, -4.7]} rotation={-0.3} />
      </Toonify>
      <CameraRig t={smooth(t)} from={[0.3, 1.8, -0.5]} to={[0.3, 1.9, -2.0]} look={[0.3, 1.7, -4.7]} fov={42} f={f} />
      <Post bloom={0.8} threshold={0.85} />
    </>
  );
};

/** Rome: a forum of white columns and a temple front. */
export const Forum: React.FC<{night?: boolean}> = ({night}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><T c={night ? '#5a5650' : '#c8c0b0'} /></mesh>
    <group position={[0, 0, -9]}>
      <mesh position={[0, 0.6, 0]}><boxGeometry args={[12, 1.2, 4]} /><T c={MARBLE} /></mesh>
      {Array.from({length: 6}, (_, i) => <mesh key={i} position={[-5 + i * 2, 4.2, 1.6]}><cylinderGeometry args={[0.38, 0.42, 6, 16]} /><T c={MARBLE} /></mesh>)}
      <mesh position={[0, 7.6, 0.6]}><boxGeometry args={[12.4, 0.9, 3]} /><T c={MARBLE} /></mesh>
      <mesh position={[0, 8.9, 0.6]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 1]}><boxGeometry args={[4.4, 4.4, 2.9]} /><T c={MARBLE} /></mesh>
      <mesh position={[0, 7.2, -2]}><boxGeometry args={[14, 16, 1]} /><T c={night ? '#2a2622' : '#b8a890'} /></mesh>
    </group>
    {[-4.5, 4.5].map((x) => <mesh key={x} position={[x, 2.5, -2]}><cylinderGeometry args={[0.35, 0.4, 5, 14]} /><T c={MARBLE} /></mesh>)}
  </>
);

/** 9. Rome glares: she walks through the forum, senators turn their heads. */
const S9: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  const z = lerp(-3, 0.5, t);
  return (
    <>
      <Atmos bg="#b8c4d0" fog={0.02} />
      <Sky top="#6a8ac0" low="#e8e0d0" />
      <Warm k={1.1} />
      <Toonify w={0.014}>
        <Forum />
        <Character who="kleopatra" act="formal" t={sec(f)} position={[0, 0, z]} />
        {[[-1.8, -1], [-2.4, 0.6], [1.8, -0.4], [2.3, 1.2], [-1.4, 2], [1.4, 2.6]].map(([x, zz], i) => (
          <Character key={i} who="senator" act="idle" t={sec(f) + i} position={[x, 0, zz]} rotation={Math.atan2(-x, z - zz) * smooth(t * 3 - i * 0.2)} />
        ))}
      </Toonify>
      <CameraRig t={smooth(t)} from={[0, 1.7, 5.8]} to={[0, 1.6, 4.4]} look={[0, 1.4, z]} lookTo={[0, 1.5, z]} fov={46} f={f} />
      <Post bloom={0.7} threshold={0.9} />
    </>
  );
};

/** 10. The date burns in over the dark Senate. */
const S10: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d);
  return (
    <>
      <Atmos bg="#0a0608" fog={0.04} />
      <Sky top="#04030a" mid="#200a10" low="#5a1a14" />
      <Stars on={0.5} />
      <Night k={0.7} />
      <Toonify w={0.02}><Forum night /></Toonify>
      <Big s="15-MART" position={[0, 3.4, -2]} scale={1.1} o={clamp01(t * 3)} col="#ff5a3a" />
      <Big s="mil. avv. 44-yil" position={[0, 2.5, -2]} scale={0.6} o={clamp01(t * 3 - 1)} col="#f0e0c0" />
      <CameraRig t={smooth(t)} from={[0, 1.5, 9]} to={[0, 2.0, 6]} look={[0, 3, -6]} fov={46} f={f} />
      <Post bloom={1.2} threshold={0.6} />
    </>
  );
};

/** 11. The Senate: senators close in on Caesar with daggers; cut to black before the blow lands. */
const S11: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  if (t > 0.72) return <Atmos bg="#000000" fog={0} />;
  const k = smooth(t / 0.6);
  return (
    <>
      <Atmos bg="#1a1210" fog={0.04} />
      <Warm k={0.55} />
      <Toonify w={0.015}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><T c="#8a7a6a" /></mesh>
        {[-4, -2, 2, 4].map((x) => <Column key={x} position={[x, 0, -4]} />)}
        <Brazier position={[-2.6, 0, -2]} f={f} power={0.8} />
        <Character who="caesar" act="idle" t={sec(f)} position={[0, 0, 0]} />
        {Array.from({length: 7}, (_, i) => {
          const a = i / 7 * Math.PI * 2 + 0.3; const r = lerp(2.6, 0.75, k);
          return <Character key={i} who="senator" act={t > 0.5 ? 'swing' : 'sword'} t={t > 0.5 ? (t - 0.5) * 3 + i * 0.05 : sec(f)} position={[Math.sin(a) * r, 0, Math.cos(a) * r]} rotation={a + Math.PI} held="dagger" />;
        })}
      </Toonify>
      <CameraRig t={smooth(t)} from={[0, 4.5, 4.5]} to={[0, 3.0, 3.0]} look={[0, 1.2, 0]} fov={46} shake={t > 0.5 ? 0.02 : 0} f={f} />
      <Post bloom={0.9} threshold={0.8} />
    </>
  );
};

/** 12. Cliffhanger: alone at night in Rome; a man's silhouette appears in a lit doorway. */
const S12: React.FC<ShotProps> = ({f, d}) => {
  const t = prog(f, d, false);
  const man = smooth((t - 0.45) / 0.25);
  return (
    <>
      <Atmos bg="#06080e" fog={0.05} />
      <Sky top="#02030a" low="#141a2a" />
      <Stars on={0.6} />
      <Night k={0.7} />
      <Toonify w={0.016}>
        <Forum night />
        <Character who="kleopatra" act="idle" t={sec(f)} position={[0, 0, 1]} rotation={Math.PI} />
        <mesh position={[0, 2.2, -6.9]}><planeGeometry args={[2.2, 4.4]} /><meshBasicMaterial color="#ffb060" toneMapped={false} transparent opacity={man} /></mesh>
        {man > 0.05 ? <Character who="caesar" act="idle" t={sec(f)} position={[0, 0, -6.6]} /> : null}
      </Toonify>
      <Big s="DAVOMI — 3-QISM" position={[0, 3.3, -1]} scale={0.6} o={clamp01((t - 0.7) * 5)} col="#ffd36a" />
      <CameraRig t={smooth(t)} from={[0.6, 1.6, 4.2]} to={[0.3, 1.7, 3.2]} look={[0, 1.6, 0]} lookTo={[0, 1.8, -5]} fov={44} f={f} />
      <Post bloom={1.2} threshold={0.6} />
    </>
  );
};

export const SHOTS2 = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12];
