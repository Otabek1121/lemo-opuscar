// 11-katana: "the lost Honjo Masamune" — 12 shots, toon 3D
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Atmos, CameraRig, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Fire, Night} from '../kleopatra/shots';
import {Character} from './cast';
import {Badge, Hook, Place, ShotProps, Stamp, Story} from './Film';
import {clamp01, sec, smooth, WOODD} from './jp';
import tl from '../../../../../stories/11-katana/timeline_uz.json';
import {Timeline} from '../../types';

/** Curved katana: blade (extruded profile), habaki, round tsuba, wrapped handle. */
export const Katana: React.FC<{position?: V3; rotation?: V3; s?: number; hot?: number; clay?: number; curve?: number; handle?: boolean}> = ({position = [0, 0, 0], rotation = [0, 0, 0], s = 1, hot = 0, clay = 0, curve = 1, handle = true}) => {
  const geo = useMemo(() => {
    const L = 2.2, W = 0.09, n = 24, sh = new THREE.Shape();
    const bend = (x: number) => -0.12 * curve * (x / L) * (x / L);
    sh.moveTo(0, bend(0) - W / 2);
    for (let i = 1; i <= n; i++) { const x = (i / n) * L; sh.lineTo(x, bend(x) - W / 2 + (i === n ? W * 0.5 : 0)); }
    sh.lineTo(L + 0.08, bend(L) + W * 0.35);
    for (let i = n; i >= 0; i--) { const x = (i / n) * L; sh.lineTo(x, bend(x) + W / 2); }
    return new THREE.ExtrudeGeometry(sh, {depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1});
  }, [curve]);
  const steel = hot > 0 ? new THREE.Color('#d8dde4').lerp(new THREE.Color('#ff7a1a'), hot).getStyle() : '#d8dde4';
  return (
    <group position={position} rotation={rotation} scale={s}>
      <mesh geometry={geo}>{hot > 0.3 ? <meshBasicMaterial color={steel} toneMapped={false} /> : <meshToonMaterial color={steel} />}</mesh>
      {clay > 0 ? <mesh position={[1.1, 0.03, 0.006]} scale={[1, clay, 1]}><boxGeometry args={[2.2, 0.06, 0.04]} /><T c="#8a6a4a" /></mesh> : null}
      {handle ? <>
        <mesh position={[-0.03, 0, 0.006]}><boxGeometry args={[0.07, 0.11, 0.05]} /><T c="#c9a24a" /></mesh>
        <mesh position={[-0.08, 0, 0.006]} rotation={[0, Math.PI / 2, 0]}><cylinderGeometry args={[0.16, 0.16, 0.025, 24]} /><T c="#2a2a2a" /></mesh>
        <mesh position={[-0.42, 0, 0.006]}><boxGeometry args={[0.62, 0.1, 0.07]} /><T c="#1a1a28" /></mesh>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-0.18 - i * 0.12, 0, 0.044]} rotation={[0, 0, 0.6]}><boxGeometry args={[0.03, 0.12, 0.005]} /><T c="#f0e8d8" /></mesh>)}
      </> : null}
    </group>
  );
};
/** Forge: dark workshop with glowing hearth and anvil. */
const Forge: React.FC<{f: number}> = ({f}) => (<>
  <hemisphereLight args={['#ffb070', '#0a0402', 0.3]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#3a2a1e" /></mesh>
  <mesh position={[0, 2.5, -3]}><planeGeometry args={[14, 5]} /><T c="#4a3424" /></mesh>
  <mesh position={[-2.2, 0.5, -1.8]}><boxGeometry args={[1.6, 1, 1.2]} /><T c="#6a5a4a" /></mesh>
  <Fire position={[-2.2, 1.0, -1.8]} f={f} s={2.2} power={2.5} />
  <mesh position={[0.4, 0.3, 0]}><cylinderGeometry args={[0.25, 0.35, 0.6, 10]} /><T c={WOODD} /></mesh>
  <mesh position={[0.4, 0.68, 0]}><boxGeometry args={[0.8, 0.16, 0.32]} /><T c="#3a3a40" /></mesh>
</>);
const Hammer: React.FC<{position: V3; a: number}> = ({position, a}) => (
  <group position={position} rotation={[0, 0, a]}>
    <mesh position={[0.3, 0, 0]}><boxGeometry args={[0.6, 0.04, 0.04]} /><T c="#6a4a2a" /></mesh>
    <mesh position={[0.62, 0, 0]}><boxGeometry args={[0.1, 0.2, 0.1]} /><T c="#3a3a40" /></mesh>
  </group>
);
const Sparks: React.FC<{f: number; at: V3; on: number}> = ({f, at, on}) => (<group position={at}>
  {on > 0 ? Array.from({length: 14}, (_, i) => { const a = i * 2.4 + f * 0.1, r = on * (0.3 + (i % 4) * 0.15); return <mesh key={i} position={[Math.cos(a) * r, Math.abs(Math.sin(a)) * r * 1.2, Math.sin(a * 1.3) * r * 0.5]} userData={{noInk: true}}><sphereGeometry args={[0.025, 6, 4]} /><meshBasicMaterial color="#ffd060" toneMapped={false} transparent opacity={1 - on} /></mesh>; }) : null}
</group>);
/** Display stand with a sword (or empty). */
const Stand: React.FC<{sword?: boolean}> = ({sword = true}) => (<group>
  <mesh position={[0, 0.45, 0]}><boxGeometry args={[1.4, 0.9, 1]} /><T c="#2a1a12" /></mesh>
  <mesh position={[0, 1.0, 0]}><boxGeometry args={[0.5, 0.2, 0.4]} /><T c="#1a1010" /></mesh>
  <mesh position={[0, 2.1, -0.45]}><boxGeometry args={[0.1, 2.2, 0.06]} /><T c="#3a2418" /></mesh>
  {sword ? <Katana position={[0, 1.15, 0]} rotation={[0, 0, Math.PI / 2]} s={0.95} /> : null}
</group>);
const Museum: React.FC = () => (<>
  <hemisphereLight args={['#ffe8c8', '#1a1008', 0.5]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#5a3a24" /></mesh>
  <mesh position={[0, 3, -1.5]}><planeGeometry args={[14, 6]} /><T c="#e8dcc0" /></mesh>
  <spotLight position={[0, 6, 3]} angle={0.35} penumbra={0.5} intensity={90} color="#fff0d0" />
</>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#120a06" fog={0.03} /><Museum />
  <Toonify w={0.012}><Stand /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.3, 2.0, 5.2]} to={[0.15, 2.0, 4.0]} look={[0, 2.0, 0]} fov={42} f={f} />
  <Post bloom={0.7} threshold={0.8} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140a04" fog={0.04} /><Forge f={f} />
  <Toonify w={0.014}><Character who="smith" act="idle" t={sec(f)} position={[0.4, 0, -0.9]} rotation={0} held="sword" /></Toonify>
  <CameraRig t={prog(f, d)} from={[1.0, 1.7, 3.4]} to={[0.6, 1.6, 2.6]} look={[0.3, 1.3, -0.9]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.65} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#140a04" fog={0.04} /><Forge f={f} />
  <Toonify w={0.012}>
    {Array.from({length: 40}, (_, i) => <mesh key={i} position={[-0.3 + (i % 8) * 0.12, 0.05 + Math.floor(i / 8) * 0.02, 0.8 + (i % 5) * 0.08]}><sphereGeometry args={[0.07, 6, 4]} /><T c="#1a1a1e" /></mesh>)}
    <mesh position={[0.4, 0.82, 0]}><boxGeometry args={[0.6, 0.1, 0.2]} /><meshBasicMaterial color={t > 0.4 ? '#ff8a2a' : '#5a5a62'} toneMapped={false} /></mesh>
  </Toonify>
  <CameraRig t={t} from={[0.6, 2.3, 4.4]} to={[0.5, 1.9, 3.4]} look={[0.2, 0.7, 0.2]} fov={42} f={f} />
  <Post bloom={1.1} threshold={0.6} />
</>); };
const S4: React.FC<ShotProps> = ({f, d}) => { const ph = (sec(f) * 1.6) % 1, a = ph < 0.5 ? lerp(1.6, 0.1, ph * 2) : lerp(0.1, 1.6, (ph - 0.5) * 2); return (<>
  <Atmos bg="#140a04" fog={0.04} /><Forge f={f} />
  <Toonify w={0.014}>
    <Character who="smith" act="interact" t={(sec(f) * 1.6) % 1.2} position={[0.4, 0, -0.75]} rotation={0} />
    <mesh position={[0.4, 0.82, 0]}><boxGeometry args={[0.7, 0.08, 0.16]} /><meshBasicMaterial color="#ff8a2a" toneMapped={false} /></mesh>
    <Hammer position={[0.0, 1.0, 0.05]} a={-a} />
    <Sparks f={f} at={[0.4, 0.86, 0]} on={ph < 0.5 ? 0 : (ph - 0.5) * 2} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.8, 1.9, 4.2]} to={[1.4, 1.7, 3.4]} look={[0.3, 1.0, -0.3]} fov={42} f={f} />
  <Post bloom={1.2} threshold={0.55} />
</>); };
const S5: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false), n = Math.round(lerp(2, 16, smooth(t * 1.3))); return (<>
  <Atmos bg="#1a120c" fog={0.02} />
  <hemisphereLight args={['#ffe0c0', '#1a0c06', 0.8]} /><directionalLight position={[2, 5, 4]} intensity={1.3} />
  <Toonify w={0.008}>
    {Array.from({length: n}, (_, i) => <mesh key={i} position={[0, 1 + (i - n / 2) * (0.9 / n), 0]}><boxGeometry args={[2.4, 0.9 / n * 0.8, 0.6]} /><T c={i % 2 ? '#9aa2ac' : '#c8ced6'} /></mesh>)}
  </Toonify>
  <CameraRig t={t} from={[0.6, 1.4, 4.2]} to={[0.3, 1.2, 3.2]} look={[0, 1, 0]} fov={42} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>); };
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1c12" fog={0.03} />
  <hemisphereLight args={['#ffe0c0', '#1a0c06', 0.8]} /><directionalLight position={[2, 6, 4]} intensity={1.3} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#6a4a32" /></mesh>
  <mesh position={[0, 0.4, 0]}><boxGeometry args={[3, 0.8, 1]} /><T c={WOODD} /></mesh>
  <Toonify w={0.012}><group position={[0, 0.85, 1.1]} rotation={[0, Math.PI / 2, 0]}><Katana rotation={[-Math.PI / 2, 0, 0]} clay={smooth(prog(f, d, false) * 1.5)} handle={false} /></group></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 3.4, 2.4]} to={[0, 3.0, 1.9]} look={[0, 0.8, -0.2]} fov={42} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false), dip = smooth(t * 2.5); return (<>
  <Atmos bg="#140a04" fog={0.04} /><Forge f={f} />
  <mesh position={[1.2, 0.5, 0.6]}><cylinderGeometry args={[0.55, 0.5, 1, 20]} /><T c={WOODD} /></mesh>
  <mesh position={[1.2, 1.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.5, 20]} /><T c="#2a4a5a" /></mesh>
  <Toonify w={0.012}>
    <Katana position={[1.2, lerp(3.7, 2.5, dip), 0.6]} rotation={[0, 0, -Math.PI / 2]} hot={1 - clamp01((t - 0.35) * 3)} />
    {t > 0.35 ? Array.from({length: 10}, (_, i) => <mesh key={i} position={[0.9 + (i % 5) * 0.15, 1.05 + ((f * 0.03 + i * 0.37) % 1) * 1.0, 0.6 + (i % 2) * 0.2]} userData={{noInk: true}}><sphereGeometry args={[0.06 + (i % 3) * 0.03, 8, 6]} /><meshBasicMaterial color="#f0f0f0" transparent opacity={0.45 * (1 - ((f * 0.03 + i * 0.37) % 1))} /></mesh>) : null}
  </Toonify>
  <CameraRig t={t} from={[1.6, 2.0, 4.6]} to={[1.4, 1.9, 3.8]} look={[1.2, 1.7, 0.6]} fov={42} f={f} />
  <Post bloom={1.2} threshold={0.55} />
</>); };
const S8: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#0c0c12" fog={0.02} />
  <hemisphereLight args={['#c8d8ff', '#0a0a10', 0.6]} /><spotLight position={[0, 5, 3]} angle={0.5} penumbra={0.5} intensity={70} />
  <Toonify w={0.012}><Katana position={[0, 0.0, 0]} rotation={[0, 0, Math.PI / 2]} curve={lerp(0, 1.6, smooth(t * 1.6))} /></Toonify>
  <CameraRig t={t} from={[0.2, 1.3, 4.6]} to={[0.1, 1.3, 4.0]} look={[0, 1.25, 0]} fov={42} f={f} />
  <Post bloom={0.8} threshold={0.75} />
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140a04" fog={0.04} /><Forge f={f} />
  <Toonify w={0.014}><Character who="elderM" act="look" t={sec(f)} position={[0.4, 0, -0.8]} rotation={-0.1} held="sword" /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 1.4, 3.2]} to={[0.3, 1.5, 2.3]} look={[0.3, 1.4, -0.8]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.65} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#8a8a80" fog={0.03} />
  <hemisphereLight args={['#e8e8e0', '#3a3a30', 1]} /><directionalLight position={[3, 8, 4]} intensity={1.0} color="#f0f0e0" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><T c="#7a7a6a" /></mesh>
  <Toonify w={0.014}>
    {Array.from({length: 9}, (_, i) => <Katana key={i} position={[-1.2 + (i % 3) * 0.08, 0.06 + i * 0.05, -0.3 + (i % 4) * 0.12]} rotation={[-Math.PI / 2, 0, 0.1 * (i % 3 - 1)]} />)}
    <Character who="kimonoM" act="walk" t={sec(f)} position={[lerp(-2.6, -0.8, prog(f, d, false)), 0, 1.4]} rotation={Math.PI / 2} held="sword" />
    <Character who="modern" act="idle" t={sec(f)} position={[1.6, 0, -0.6]} rotation={-0.8} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.6, 3.2, 8]} to={[0.4, 2.8, 6.6]} look={[0, 0.9, 0]} fov={45} f={f} />
  <Post bloom={0.3} threshold={0.9} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#1a2030" fog={0.06} />
  <Night k={1.8} /><pointLight position={[0, 3, 2]} color="#c8d8ff" intensity={20} distance={10} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><T c="#3a3a40" /></mesh>
  <Toonify w={0.014}><Character who="modern" act="walk" t={sec(f)} position={[0, 0, lerp(0, -9, t)]} rotation={Math.PI} held="sword" /></Toonify>
  <CameraRig t={t} from={[0.6, 1.6, 3]} to={[0.4, 1.8, 2]} look={[0, 1.2, -4]} fov={45} f={f} />
  <Post bloom={0.8} threshold={0.75} />
</>); };
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#120a06" fog={0.03} /><Museum />
  <Toonify w={0.012}><Stand sword={false} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.3, 2.0, 5.2]} to={[0.15, 2.0, 4.2]} look={[0, 1.9, 0]} fov={42} f={f} />
  <Post bloom={0.7} threshold={0.8} />
</>);

export const KATANA: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <><Hook rows={[['MILLIY XAZINA'], ['YO\'QOLDI', '#ff6a5a']]} f={f} d={d} instant size={115} /></>,
    2: (f, d) => <Badge big="MASAMUNE" small="kim olib ketdi?" f={f} d={d} at={0.3} y={250} />,
    3: (f, d) => <Badge big="TAMAXAGANE" small="qora qumdan po'lat" f={f} d={d} at={1.5} y={250} />,
    4: (f, d) => <Badge big="×15" small="buklash" f={f} d={d} at={2.5} y={250} col="#ff8a5a" />,
    5: (f, d) => <Badge big="32 768" small="qatlam" f={f} d={d} at={0.4} y={250} />,
    7: (f, d) => <Stamp text="SHIII!" f={f} d={d} at={1.2} y={330} size={120} col="#9ad0ff" />,
    9: (f, d) => <Place text="MASAMUNE · ~700 YIL OLDIN" f={f} d={d} />,
    10: (f, d) => <Badge big="1945" small="qurollarni topshirish" f={f} d={d} at={0.3} y={250} col="#ff8a5a" />,
    11: (f, d) => <Stamp text="IZSIZ" f={f} d={d} at={2.5} y={330} size={140} />,
    12: (f, d) => <Hook rows={[['QAYERDA?', '#ffcf4a']]} f={f} d={d} top={250} size={150} />,
  },
};
