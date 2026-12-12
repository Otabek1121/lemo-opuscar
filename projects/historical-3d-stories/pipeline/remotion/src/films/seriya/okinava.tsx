// 09-okinava: why Okinawans live to 100 — 12 shots
import React from 'react';
import {random} from 'remotion';
import {Atmos, CameraRig, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Sea, Sky} from '../kleopatra/shots';
import {Character} from './cast';
import {Badge, Hook, Place, ShotProps, Stamp, Story} from './Film';
import {clamp01, Restaurant, sec, smooth} from './jp';
import tl from '../../../../../stories/09-okinava/timeline_uz.json';
import {Timeline} from '../../types';

const House: React.FC<{position: V3; rot?: number; s?: number}> = ({position, rot = 0, s = 1}) => (
  <group position={position} rotation={[0, rot, 0]} scale={s}>
    <mesh position={[0, 1, 0]} castShadow receiveShadow><boxGeometry args={[4, 2, 3]} /><T c="#efe6d2" /></mesh>
    <mesh position={[0, 2.6, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.45, 1, 1.1]} castShadow><coneGeometry args={[2.4, 1.3, 4]} /><T c="#c8502e" /></mesh>
    <mesh position={[0, 0.9, 1.51]}><planeGeometry args={[1, 1.8]} /><T c="#6a4a2e" /></mesh>
    {[-1.3, 1.3].map((x) => <mesh key={x} position={[x, 1.2, 1.51]}><planeGeometry args={[0.8, 0.7]} /><T c="#3a5a7a" /></mesh>)}
  </group>
);
const Palm: React.FC<{position: V3; s?: number}> = ({position, s = 1}) => (
  <group position={position} scale={s}>
    <mesh position={[0, 2, 0]} rotation={[0, 0, 0.08]}><cylinderGeometry args={[0.1, 0.16, 4, 8]} /><T c="#7a5a3a" /></mesh>
    {Array.from({length: 7}, (_, i) => <mesh key={i} position={[0.15, 4, 0]} rotation={[0, (i / 7) * Math.PI * 2, 1.0]}><boxGeometry args={[0.25, 1.9, 0.04]} /><T c="#3f7a3a" /></mesh>)}
  </group>
);
const Village: React.FC<{f: number; sun?: string}> = ({f, sun = '#fff0d0'}) => (<>
  <Sky top="#4a8ac8" mid="#9cc8e8" low="#e8f2f0" />
  <hemisphereLight args={['#cfe8ff', '#5a6a3a', 0.8]} />
  <directionalLight position={[-6, 10, 6]} intensity={1.6} color={sun} castShadow shadow-mapSize={[1024, 1024]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><T c="#8aa85a" /></mesh>
  <group position={[0, -0.3, -40]}><Sea color="#2a8ab0" f={f} /></group>
  <House position={[-5, 0, -9]} rot={0.3} /><House position={[5.5, 0, -11]} rot={-0.2} /><House position={[0.5, 0, -16]} s={1.2} />
  <Palm position={[-8, 0, -6]} /><Palm position={[8, 0, -5]} s={1.1} /><Palm position={[3, 0, -20]} s={1.3} />
  {Array.from({length: 4}, (_, r) => Array.from({length: 9}, (_, c) => <mesh key={r + ':' + c} position={[-3 + c * 0.75, 0.2, -1.5 - r * 0.9]} scale={[1, 0.7, 1]}><sphereGeometry args={[0.28, 10, 8]} /><T c={r % 2 ? '#4a8a3a' : '#6a9a3a'} /></mesh>))}
</>);
const Bowl: React.FC<{position: V3; fill: number; s?: number}> = ({position, fill, s = 1}) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.6, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshToonMaterial color="#e8e2d2" side={2} /></mesh>
    <mesh position={[0, 0.3 - 0.55 + 0.55 * fill, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[Math.sqrt(Math.max(0.001, 0.36 - (0.55 - 0.55 * fill) ** 2)), 32]} /><T c="#f6f2ea" /></mesh>
  </group>
);
const Food: React.FC<{f: number}> = ({f}) => (<group>
  <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[1.2, 1.05, 0.06, 40]} /><T c="#f0ece2" /></mesh>
  {[0, 1, 2].map((i) => <mesh key={'p' + i} position={[-0.5 + i * 0.22, 0.18, -0.3]} rotation={[0, i, 0.4]} scale={[1, 0.6, 0.6]}><sphereGeometry args={[0.18, 14, 10]} /><T c="#6a2a8a" /></mesh>)}
  {[0, 1, 2, 3].map((i) => <mesh key={'t' + i} position={[0.35 + (i % 2) * 0.24, 0.15, 0.1 + Math.floor(i / 2) * 0.24]}><boxGeometry args={[0.2, 0.18, 0.2]} /><T c="#f4efe0" /></mesh>)}
  {Array.from({length: 9}, (_, i) => <mesh key={'g' + i} position={[-0.6 + random('gx' + i) * 0.5, 0.12, 0.25 + random('gz' + i) * 0.4]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.12, 10, 8]} /><T c={i % 2 ? '#3f8a3a' : '#7ab04a'} /></mesh>)}
</group>);
const Burger: React.FC<{position: V3; s?: number}> = ({position, s = 1}) => (<group position={position} scale={s}>
  {([[0, '#d8902e', 0.18, 0.5], [0.17, '#5a2e1a', 0.1, 0.52], [0.25, '#f2c230', 0.04, 0.54], [0.3, '#4a9a3a', 0.04, 0.53], [0.38, '#d8902e', 0.16, 0.5]] as [number, string, number, number][]).map(([y, c, h, r], i) => <mesh key={i} position={[0, y, 0]}><cylinderGeometry args={[r, r, h, 24]} /><T c={c} /></mesh>)}
  <mesh position={[0, 0.48, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c="#d8902e" /></mesh>
</group>);
const Soda: React.FC<{position: V3}> = ({position}) => (<group position={position}><mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.25, 0.2, 0.9, 20]} /><T c="#d8302a" /></mesh><mesh position={[0.06, 1.05, 0]} rotation={[0, 0, 0.15]}><cylinderGeometry args={[0.02, 0.02, 0.5, 6]} /><T c="#f2f2f2" /></mesh></group>);
const Fries: React.FC<{position: V3}> = ({position}) => (<group position={position}><mesh position={[0, 0.3, 0]}><boxGeometry args={[0.45, 0.6, 0.25]} /><T c="#d8302a" /></mesh>{Array.from({length: 10}, (_, i) => <mesh key={i} position={[-0.17 + i * 0.038, 0.68, (i % 3 - 1) * 0.05]} rotation={[0, 0, (i % 3 - 1) * 0.1]}><boxGeometry args={[0.03, 0.35, 0.03]} /><T c="#f2c840" /></mesh>)}</group>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#cfe4ee" fog={0.012} />
  <Toonify w={0.016}><Village f={f} /><Character who="elderF" act="interact" t={(sec(f) * 0.7) % 2.5} position={[0.4, 0, 0.2]} rotation={-0.5} /></Toonify>
  <CameraRig t={prog(f, d)} from={[1.6, 1.6, 4.4]} to={[1.0, 1.5, 3.4]} look={[0.3, 1.0, 0]} fov={42} f={f} />
  <Post bloom={0.5} threshold={0.9} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#cfe4ee" fog={0.012} />
  <Toonify w={0.016}><Village f={f} />
    <Character who="elderF" act="talk" t={sec(f)} position={[-0.6, 0, 0.6]} rotation={0.4} /><Character who="elderM" act="idle" t={sec(f) + 1} position={[0.7, 0, 0.4]} rotation={-0.4} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.7, 5]} to={[0, 1.6, 4.2]} look={[0, 1.2, 0]} fov={42} f={f} />
  <Post bloom={0.5} threshold={0.9} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d); return (<>
  <Atmos bg="#9cc8e8" fog={0.004} />
  <Sky top="#3a7ac0" mid="#8cc0e8" low="#e8f2f0" />
  <hemisphereLight args={['#cfe8ff', '#3a5a3a', 0.9]} /><directionalLight position={[-10, 20, 10]} intensity={1.5} />
  <Sea color="#2a8ab0" f={f} />
  <Toonify w={0.03}><mesh position={[0, -2, 0]} scale={[16, 3, 7]}><sphereGeometry args={[1, 32, 16]} /><T c="#6aa04a" /></mesh>
    <mesh position={[-4, 0.9, 1]} scale={[3, 1, 2]}><sphereGeometry args={[1, 16, 10]} /><T c="#4a8a3a" /></mesh>
    <House position={[3, 0.6, 2]} s={0.8} /><House position={[6, 0.4, -1]} s={0.7} /><Palm position={[0, 0.8, 3]} /></Toonify>
  <CameraRig t={t} from={[0, 40, 50]} to={[0, 22, 30]} look={[0, 0, 0]} fov={45} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>); };
const Home: React.FC<{f: number}> = ({f}) => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[20, 20]} /><T c="#c8b07a" /></mesh>
  <mesh position={[0, 2.5, -3]}><boxGeometry args={[12, 5, 0.2]} /><T c="#efe6d2" /></mesh>
  {[-4, -2, 0, 2, 4].map((x) => <mesh key={x} position={[x, 2.5, -2.85]}><boxGeometry args={[0.1, 5, 0.1]} /><T c="#6a4a2e" /></mesh>)}
  <mesh position={[0, 0.25, -0.5]} castShadow><boxGeometry args={[2.4, 0.5, 1.4]} /><T c="#6a4a2e" /></mesh>
  <hemisphereLight args={['#fff0d8', '#5a4a30', 0.8]} /><directionalLight position={[-3, 6, 5]} intensity={1.3} castShadow />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#efe6d2" fog={0.02} />
  <Toonify w={0.014}><Home f={f} /><Bowl position={[0, 0.5, -0.5]} fill={lerp(0.1, 0.8, smooth(t * 1.6))} s={0.9} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.2, 2.6]} to={[0, 1.9, 2.0]} look={[0, 0.6, -0.5]} fov={42} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>); };
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#efe6d2" fog={0.02} />
  <Toonify w={0.012}><Home f={f} /><group position={[0, 0.5, -0.5]} scale={0.8}><Food f={f} /></group></Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 2.3, 2.2]} to={[0.1, 1.9, 1.5]} look={[0, 0.5, -0.5]} fov={42} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => { const cyc = (sec(f) % 1.6) / 1.6; return (<>
  <Atmos bg="#efe6d2" fog={0.02} />
  <Toonify w={0.014}><Home f={f} />
    <Character who="elderM" clip={cyc < 0.5 ? 'Sitting_Enter' : 'Sitting_Exit'} t={(cyc % 0.5) * 2.2} position={[0.5, 0, 1]} rotation={-0.3} />
    <Character who="elderF" clip={cyc < 0.5 ? 'Sitting_Exit' : 'Sitting_Enter'} t={(cyc % 0.5) * 2.2} position={[-0.9, 0, 0.8]} rotation={0.3} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.6, 5]} to={[0, 1.5, 4.3]} look={[0, 0.9, 0.5]} fov={42} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>); };
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#cfe4ee" fog={0.012} />
  <Toonify w={0.016}><Village f={f} />
    {([['elderF', -1.1, 0.6, 0.7], ['elderM', 1.1, 0.5, -0.8], ['elderF', -0.4, -0.6, 0.2], ['elderM', 0.5, -0.7, -0.3], ['elderM', 0, 1.2, 3.1]] as const).map(([w, x, z, r], i) =>
      <Character key={i} who={w} act={i % 2 ? 'talk' : 'idle'} t={sec(f) + i} position={[x, 0, z]} rotation={r} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 3.2, 5.5]} to={[0, 2.6, 4.5]} look={[0, 1, 0]} fov={45} f={f} />
  <Post bloom={0.5} threshold={0.9} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#f0b070" fog={0.01} />
  <Sky top="#4a5aa0" mid="#f09a6a" low="#ffe0a0" />
  <hemisphereLight args={['#ffd8a0', '#3a2a30', 0.8]} /><directionalLight position={[0, 3, -20]} intensity={1.6} color="#ffc070" />
  <mesh position={[0, lerp(-1, 3, t), -60]} userData={{noInk: true}}><circleGeometry args={[4, 40]} /><meshBasicMaterial color="#ffd27a" toneMapped={false} fog={false} /></mesh>
  <Sea color="#e08a5a" f={f} />
  <mesh position={[0, 0.2, 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 6]} /><T c="#d8c08a" /></mesh>
  <Toonify w={0.014}><Character who="elderM" act="idle" t={sec(f)} position={[0, 0.2, 2]} rotation={Math.PI} /></Toonify>
  <CameraRig t={t} from={[0.6, 1.6, 5.5]} to={[0.4, 1.5, 4.6]} look={[0, 1.4, -10]} fov={45} f={f} />
  <Post bloom={1.0} threshold={0.7} />
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#2a0c08" fog={0.03} />
  <hemisphereLight args={['#ffb0a0', '#200808', 0.7]} /><spotLight position={[0, 6, 3]} angle={0.6} penumbra={0.5} intensity={70} color="#ffd0b0" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#5a1a14" /></mesh>
  <Toonify w={0.014}><group position={[0, lerp(2, 0, smooth(t * 2.5)), 0]}><Burger position={[0, 0, 0]} s={1.3} /><Fries position={[-1.1, 0, 0.2]} /><Soda position={[1.1, 0, 0.1]} /></group></Toonify>
  <CameraRig t={t} from={[0, 1.5, 4.4]} to={[0, 1.2, 3.6]} look={[0, 0.5, 0]} fov={42} f={f} shake={0.01} />
  <Post bloom={0.7} threshold={0.8} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1608" fog={0.04} />
  <Toonify w={0.014}><Restaurant f={f} noren="バーガー" />
    <group scale={[1.35, 1, 1.35]} position={[-0.8, 0, 0.2]}><Character who="modern" act="idle" t={sec(f)} rotation={Math.PI} /></group>
    <group scale={[1.3, 1, 1.3]} position={[0.8, 0, 0.3]}><Character who="modernF" act="talk" t={sec(f) + 1} rotation={Math.PI} /></group>
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.4, 2.0, 4.2]} to={[0.8, 1.9, 3.4]} look={[0, 1.2, -0.5]} fov={42} f={f} />
  <Post bloom={0.7} threshold={0.8} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#cfe4ee" fog={0.012} />
  <Toonify w={0.016}><Village f={f} /><Character who="elderF" act="walk" t={sec(f)} position={[lerp(-1.5, 0.5, prog(f, d, false)), 0, 0.5]} rotation={Math.PI / 2} /><Character who="elderM" act="walk" t={sec(f) + 0.4} position={[lerp(-2.4, -0.4, prog(f, d, false)), 0, 1]} rotation={Math.PI / 2} /></Toonify>
  <CameraRig t={prog(f, d)} from={[1.5, 1.7, 5]} to={[1.2, 1.6, 4.4]} look={[0, 1.1, 0]} fov={42} f={f} />
  <Post bloom={0.5} threshold={0.9} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#f0b070" fog={0.01} />
  <Sky top="#4a5aa0" mid="#f09a6a" low="#ffe0a0" />
  <hemisphereLight args={['#ffd8a0', '#3a2a30', 0.8]} /><directionalLight position={[0, 3, -20]} intensity={1.6} color="#ffc070" />
  <mesh position={[0, 2.2, -60]} userData={{noInk: true}}><circleGeometry args={[4, 40]} /><meshBasicMaterial color="#ffd27a" toneMapped={false} fog={false} /></mesh>
  <Sea color="#e08a5a" f={f} />
  <mesh position={[0, 0.2, 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 6]} /><T c="#d8c08a" /></mesh>
  <Toonify w={0.014}><Character who="elderF" act="idle" t={sec(f)} position={[-0.4, 0.2, 2]} rotation={Math.PI - 0.2} /><Character who="elderM" act="idle" t={sec(f) + 1} position={[0.4, 0.2, 2]} rotation={Math.PI + 0.2} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.8, 6]} to={[0, 1.6, 5]} look={[0, 1.4, -10]} fov={45} f={f} />
  <Post bloom={1.0} threshold={0.7} />
</>);

export const OKINAVA: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Hook rows={[['100 YOSHDA'], ["BOG'DA?", '#ffcf4a']]} f={f} d={d} instant size={140} />,
    2: (f, d) => <Badge big="4 SIR" small="4-chisi eng muhimi" f={f} d={d} at={4} y={250} />,
    3: (f, d) => <Place text="OKINAVA · YAPONIYA" f={f} d={d} />,
    4: (f, d) => <Badge big="80%" small="hara hachi bu" f={f} d={d} at={6} y={250} />,
    5: (f, d) => <Badge big="2" small="sabzavot · batat · tofu" f={f} d={d} at={2} y={250} col="#9ad06a" />,
    6: (f, d) => <Badge big="3" small="turib-o'tirish" f={f} d={d} at={2} y={250} />,
    7: (f, d) => <Badge big="4" small="moai: do'stlar" f={f} d={d} at={2} y={230} col="#ff8a5a" />,
    8: (f, d) => <Hook rows={[['IKIGAI', '#ffcf4a']]} f={f} d={d} top={260} size={150} />,
    9: (f, d) => <Stamp text="FAST-FUD" f={f} d={d} at={8} y={280} size={130} />,
    11: (f, d) => <Hook rows={[["SIR — ODATDA", '#fff6e0']]} f={f} d={d} top={260} size={110} />,
    12: (f, d) => <Hook rows={[['SIZ-CHI?', '#ffcf4a']]} f={f} d={d} top={250} size={150} />,
  },
};
