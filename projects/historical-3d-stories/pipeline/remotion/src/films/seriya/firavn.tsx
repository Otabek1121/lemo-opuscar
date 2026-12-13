// 19-firavn: "strangest secrets of the pharaohs" — Egypt series ep.4, 12 shots, toon 3D
import React from 'react';
import {random} from 'remotion';
import {Atmos, CameraRig, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Dunes, Palace, Sky, Warm} from '../kleopatra/shots';
import {Character} from '../kleopatra/cast';
import {Badge, Hook as Title, People, Place, ShotProps, Stamp, Story} from './Film';
import {clamp01, Giza, GOLD} from './egypt';
import {sec, smooth} from './jp';
import tl from '../../../../../stories/19-firavn/timeline_uz.json';
import {Timeline} from '../../types';

const Flies: React.FC<{center: V3; f: number; n?: number; r?: number}> = ({center, f, n = 26, r = 0.6}) => (<>
  {Array.from({length: n}, (_, i) => { const a = f * (0.08 + random('fa' + i) * 0.1) + i, b = f * 0.05 + i * 2.1, rr = r * (0.5 + random('fr' + i) * 0.7);
    return <mesh key={i} position={[center[0] + Math.cos(a) * rr, center[1] + Math.sin(b) * rr * 0.6, center[2] + Math.sin(a) * rr]}><sphereGeometry args={[0.025, 6, 6]} /><meshBasicMaterial color="#0c0a08" /></mesh>; })}
</>);
const Honey: React.FC<{position: V3; f: number}> = ({position, f}) => (<>
  {Array.from({length: 6}, (_, i) => <mesh key={i} position={[position[0] + (i - 2.5) * 0.08, position[1] + 0.9 - ((f * 0.01 + i * 0.17) % 0.8), position[2] + 0.16]}><sphereGeometry args={[0.035, 8, 8]} /><T c="#e8a020" e="#c87010" ei={0.6} /></mesh>)}
</>);
const SunDisc: React.FC<{position: V3}> = ({position}) => (
  <mesh position={position}><circleGeometry args={[1.6, 40]} /><T c={GOLD} e="#ffb030" ei={1} /></mesh>
);
const Canes: React.FC<{position: V3}> = ({position}) => (
  <group position={position}>{Array.from({length: 22}, (_, i) => <mesh key={i} position={[-1.3 + i * 0.12, 0.75, 0]} rotation={[0, 0, (i % 3 - 1) * 0.04]}><cylinderGeometry args={[0.02, 0.02, 1.5, 6]} /><T c={i % 4 ? '#7a4a22' : GOLD} /></mesh>)}
    <mesh position={[0, 1.4, -0.05]}><boxGeometry args={[2.8, 0.06, 0.1]} /><T c="#5a3a1a" /></mesh></group>
);
const Plane: React.FC<{position: V3}> = ({position}) => (
  <group position={position} rotation={[0, 0, -0.08]}>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.35, 3.2, 6, 12]} /><T c="#f0f0f4" /></mesh>
    <mesh position={[0.1, 0, 0]}><boxGeometry args={[0.8, 0.06, 4.4]} /><T c="#d8dce4" /></mesh>
    <mesh position={[-1.7, 0.5, 0]}><boxGeometry args={[0.5, 0.9, 0.06]} /><T c="#2a5aa8" /></mesh>
  </group>
);
const Hall: React.FC<{f: number}> = ({f}) => (<><Atmos bg="#1a0e06" fog={0.03} /><Warm k={0.7} /><Palace f={f} /></>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Hall f={f} />
  <pointLight position={[0, 2, -2]} color="#ffb030" intensity={8} distance={6} />
  <Toonify w={0.014}>
    <Character who="ptolemyGold" act="idle" t={sec(f)} position={[0, 0.5, -5.2]} />
    <Character who="servant" act="idle" t={sec(f) + 1} position={[-1.2, 0, -3.6]} rotation={0.4} />
    <Character who="servant" act="idle" t={sec(f) + 2} position={[1.2, 0, -3.6]} rotation={-0.4} />
  </Toonify>
  <Honey position={[-1.2, 0.4, -3.6]} f={f} /><Honey position={[1.2, 0.4, -3.6]} f={f + 30} />
  <Flies center={[-1.2, 1.4, -3.5]} f={f} /><Flies center={[1.2, 1.4, -3.5]} f={f + 40} />
  <CameraRig t={prog(f, d)} from={[0, 1.6, 2]} to={[0, 1.6, 0.4]} look={[0, 1.5, -4.4]} fov={44} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Hall f={f} />
  <Toonify w={0.014}><Character who="ptolemyGold" act="talk" t={sec(f)} position={[0, 0.5, -5.2]} /></Toonify>
  <CameraRig t={prog(f, d)} from={[-2.4, 1.2, 1]} to={[-1.2, 1.4, -1.5]} look={[0, 1.6, -5.2]} fov={42} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e0a060" fog={0.008} /><Sky top="#3a3a7a" mid="#e07a40" low="#ffd08a" />
  <hemisphereLight args={['#ffd8a0', '#5a3010', 0.8]} /><directionalLight position={[0, 6, 8]} intensity={1.8} color="#ffb070" />
  <SunDisc position={[0, 5.5, -9]} />
  <Toonify w={0.014}><Dunes color="#d8a868" />
    <mesh position={[0, 0.5, -4]}><boxGeometry args={[3, 1, 2]} /><T c="#d9c79a" /></mesh>
    <Character who="ptolemyGold" act="formal" t={sec(f) * 0.5} position={[0, 1, -4]} />
    {Array.from({length: 8}, (_, i) => <Character key={i} who="servant" act="crouch" t={sec(f) + i} position={[-2.6 + (i % 4) * 1.7, 0, -1 + Math.floor(i / 4) * 1.3]} rotation={Math.PI} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.2, 6]} to={[0, 1.6, 4.4]} look={[0, 2.2, -4]} fov={48} f={f} />
  <Post bloom={1.0} threshold={0.65} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Hall f={f} />
  <Toonify w={0.014}><Character who="ptolemyGold" act="look" t={sec(f)} position={[0, 0.5, -5.1]} scale={0.6} />
    <Character who="adviser" act="talk" t={sec(f)} position={[1.4, 0, -3.4]} rotation={-0.7} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.3, 1.3, 0]} to={[0.2, 1.3, -1.6]} look={[0, 1.4, -5.2]} fov={42} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Hall f={f} />
  <Toonify w={0.014}>
    <Character who="ptolemyGold" act="idle" t={sec(f)} position={[-0.45, 0, -2.4]} rotation={0.3} />
    <Character who="kleopatra" act="idle" t={sec(f) + 1} position={[0.45, 0, -2.4]} rotation={-0.3} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.5, 2.2]} to={[0, 1.5, 1.2]} look={[0, 1.3, -2.4]} fov={42} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140a04" fog={0.04} /><Warm k={0.6} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#8a7050" /></mesh>
  <mesh position={[0, 3, -1.2]}><planeGeometry args={[14, 6]} /><T c="#b89868" /></mesh>
  <Toonify w={0.012}><Canes position={[0, 0, -1]} />
    <Character who="ptolemy" act="idle" t={sec(f)} position={[1.1, 0, 0.4]} rotation={-0.4} scale={0.85} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[-0.6, 1.4, 4.0]} to={[0, 1.3, 3.0]} look={[0.2, 0.9, -0.6]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Hall f={f} />
  <Toonify w={0.014}><Character who="kleopatra" act="formal" t={sec(f)} position={[0, 0, -2]} rotation={0} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 1.6, 2.4]} to={[0.2, 1.55, 1.2]} look={[0, 1.45, -2]} fov={40} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => (<>
  <Hall f={f} />
  <Toonify w={0.014}>
    <Character who="ptolemyGold" act="idle" t={sec(f)} position={[0, 0.5, -5.2]} />
    {Array.from({length: 10}, (_, i) => <Character key={i} who={i % 2 ? 'servant' : 'adviser'} act="idle" t={sec(f) + i} position={[-2.2 + (i % 5) * 1.1, 0, -2.6 + Math.floor(i / 5) * 1.2]} scale={0.55} rotation={Math.PI} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.6, 3.6]} to={[0, 2.2, 2.2]} look={[0, 1.2, -3.6]} fov={46} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#9ac0e0" fog={0.004} /><Sky top="#2a6ab8" mid="#8ab8e0" low="#f0dcb0" />
  <hemisphereLight args={['#ffffff', '#6a4a20', 0.9]} /><directionalLight position={[8, 14, 6]} intensity={1.8} color="#fff0d0" />
  <Toonify w={0.014}><Dunes /><Giza /><Plane position={[-14 + t * 26, 12 + t * 3, -16]} /></Toonify>
  <CameraRig t={smooth(t)} from={[0, 2, 10]} to={[0, 2.5, 8]} look={[0, 9, -20]} fov={52} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Hall f={f} />
  <pointLight position={[0, 1.8, -1]} color="#ffa020" intensity={10} distance={5} />
  <Toonify w={0.014}>
    <Character who="servant" act="idle" t={sec(f)} position={[-0.5, 0, -2.2]} rotation={0.2} />
    <Character who="servant" act="look" t={sec(f) + 1} position={[0.6, 0, -2.4]} rotation={-0.3} />
  </Toonify>
  <Honey position={[-0.5, 0.5, -2.2]} f={f} /><Honey position={[0.6, 0.5, -2.4]} f={f + 20} />
  <CameraRig t={prog(f, d)} from={[0, 1.5, 1.8]} to={[0, 1.5, 0.8]} look={[0, 1.2, -2.3]} fov={42} f={f} />
  <Post bloom={1.1} threshold={0.55} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Hall f={f} />
  <Toonify w={0.014}>
    <Character who="ptolemyGold" act="idle" t={sec(f) * 0.6} position={[0, 0.5, -5.2]} />
    <Character who="servant" act="hit" t={(sec(f) * 0.9) % 1.6} position={[-1.2, 0, -3.6]} rotation={0.4} />
    <Character who="servant" act="hit" t={(sec(f) * 0.9 + 0.7) % 1.6} position={[1.2, 0, -3.6]} rotation={-0.4} />
  </Toonify>
  <Flies center={[-1.2, 1.3, -3.5]} f={f} n={60} r={0.5 + 0.3 * t} /><Flies center={[1.2, 1.3, -3.5]} f={f + 40} n={60} r={0.5 + 0.3 * t} />
  <CameraRig t={smooth(t)} from={[0, 1.7, 1.6]} to={[0, 1.6, 0]} look={[0, 1.4, -4.4]} fov={46} f={f} shake={0.004} />
  <Post bloom={1.0} threshold={0.6} />
</>); };
const S12: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#e09060" fog={0.004} /><Sky top="#2a3a7a" mid="#e07a40" low="#ffd08a" />
  <hemisphereLight args={['#ffd8a0', '#5a3010', 0.8]} /><directionalLight position={[-6, 6, 8]} intensity={2} color="#ffb070" />
  <Toonify w={0.014}><Dunes color="#d8a868" /><Giza />
    <Character who="ptolemyGold" act="point" t={Math.min(sec(f), 1.2)} position={[0, 0, 0]} rotation={0} /></Toonify>
  <CameraRig t={smooth(t)} from={[0.4, 1.4, 3.6]} to={[0.3, 1.5, 2.6]} look={[0, 1.5, 0]} fov={46} f={f} />
  <Post bloom={0.7} threshold={0.75} />
</>); };

export const FIRAVN: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['QULLARI'], ['ASALDA', '#ffcf4a'], ['NEGA?']]} f={f} d={d} instant size={130} top={190} />,
    2: (f, d) => <Title rows={[['ENG'], ["G'ALATI", '#ffcf4a'], ['SIRLAR']]} f={f} d={d} top={230} size={120} />,
    3: (f, d) => <Badge big="TIRIK XUDO" small="fir'avn" f={f} d={d} at={1.2 * 30} y={250} />,
    4: (f, d) => <Badge big="6 YOSH" small="Pepi II · 60+ yil taxtda" f={f} d={d} at={8} y={250} />,
    5: (f, d) => <Badge big="OPA-SINGIL" small="bilan nikoh" f={f} d={d} at={1.2 * 30} y={250} col="#ff8a5a" />,
    6: (f, d) => <Badge big="100+ HASSA" small="Tutanxamon qabrida" f={f} d={d} at={1.4 * 30} y={250} />,
    7: (f, d) => <Badge big="SOXTA SOQOL" small="Xatshepsut" f={f} d={d} at={1.0 * 30} y={250} />,
    8: (f, d) => <><Badge big="66 YIL" small="Ramzes II" f={f} d={d} at={8} y={250} /><People n={10} f={f} at={1.4 * 30} y={1060} /></>,
    9: (f, d) => <><Place text="QOHIRA → PARIJ · 1976" f={f} d={d} /><Badge big="PASPORT" small="kasbi: qirol (vafot etgan)" f={f} d={d} at={2.4 * 30} y={330} col="#7ad0ff" /></>,
    10: (f, d) => <Stamp text="RIVOYAT" f={f} d={d} at={1.2 * 30} y={260} size={110} col="#ffcf4a" rot={-6} />,
    12: (f, d) => <Title rows={[['SIZ QAYSI'], ["FIR'AVN?", '#ffcf4a']]} f={f} d={d} top={240} size={120} />,
  },
};
void clamp01;
