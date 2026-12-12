// 15-ibnsino: "what the 18-year-old asked for" — 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Big, Fire, Sky} from '../kleopatra/shots';
import {Character} from './cast';
import {Badge, Hook, Place, ShotProps, Stamp, Story} from './Film';
import {Candle, clamp01, sec, smooth} from './jp';
import {Day, Steppe} from './jaloliddin';
import {Book, Hall, Town} from './xorazmiy';
import tl from '../../../../../stories/15-ibnsino/timeline_uz.json';
import {Timeline} from '../../types';

const pop = (f: number, at: number) => smooth(clamp01((sec(f) - at) * 3));
const Gold: React.FC<{position: V3; n?: number}> = ({position, n = 40}) => (
  <group position={position}>
    {Array.from({length: n}, (_, i) => { const a = i * 2.4, r = 0.15 + (i % 7) * 0.09, y = 0.03 + Math.floor(i / 7) * 0.045; return <mesh key={i} position={[Math.cos(a) * r * (1 - y), y, Math.sin(a) * r * (1 - y)]} rotation={[0.2 * (i % 3), a, 0.15 * (i % 2)]}><cylinderGeometry args={[0.09, 0.09, 0.025, 14]} /><meshToonMaterial color="#f0c040" emissive="#5a3a00" /></mesh>; })}
  </group>
);
/** Palace chamber: carpet, low bed, braziers, patterned wall. */
const Chamber: React.FC<{f: number}> = ({f}) => (<>
  <hemisphereLight args={['#ffd8a8', '#1a0c06', 0.5]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#7a4a2a" /></mesh>
  <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[4, 3]} /><T c="#8a1a2a" /></mesh>
  <mesh position={[0, 3, -2.5]}><planeGeometry args={[14, 6]} /><T c="#d8c098" /></mesh>
  {[-1.4, 0, 1.4].map((x) => <mesh key={x} position={[x, 2.6, -2.45]}><torusGeometry args={[0.5, 0.08, 8, 20, Math.PI]} /><T c="#2a8aa0" /></mesh>)}
  <mesh position={[0.6, 0.25, -0.8]}><boxGeometry args={[2.2, 0.5, 1.2]} /><T c="#e8dcc0" /></mesh>
  <Fire position={[-2.2, 0.8, -1]} f={f} s={1.3} /><Fire position={[2.6, 0.8, -1]} f={f + 5} s={1.3} />
  {[-2.2, 2.6].map((x) => <mesh key={x} position={[x, 0.4, -1]}><cylinderGeometry args={[0.25, 0.15, 0.8, 10]} /><T c="#8a6a2a" /></mesh>)}
</>);
const Cup: React.FC<{position: V3}> = ({position}) => (
  <mesh position={position}><cylinderGeometry args={[0.08, 0.05, 0.12, 12]} /><T c="#c9a24a" /></mesh>
);
const Library: React.FC = () => (<>
  <hemisphereLight args={['#ffcf9a', '#0a0604', 0.4]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#4a3020" /></mesh>
  <mesh position={[0, 3, -2.2]}><planeGeometry args={[14, 6]} /><T c="#3a2a1a" /></mesh>
  {[-2.4, 0, 2.4].map((x) => <group key={x} position={[x, 0, -2]}>
    <mesh position={[0, 1.8, 0]}><boxGeometry args={[2.2, 3.6, 0.5]} /><T c="#4a2a14" /></mesh>
    {[0.5, 1.2, 1.9, 2.6, 3.3].map((y) => Array.from({length: 8}, (_, i) => <mesh key={y + '-' + i} position={[-0.9 + i * 0.26, y, 0.2]}><boxGeometry args={[0.2, 0.5, 0.3]} /><T c={['#8a2a1a', '#2a4a6a', '#6a5a2a', '#3a6a3a'][(i + Math.round(y * 3)) % 4]} /></mesh>))}
  </group>)}
</>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a160a" fog={0.03} />
  <Toonify w={0.014}><Chamber f={f} />
    <Character who="sultan" act="crouch" t={sec(f)} position={[0.6, 0.45, -0.8]} rotation={0.3} />
    <Character who="student" act="talk" t={sec(f)} position={[-0.9, 0, 0.2]} rotation={0.6} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.8, 5.2]} to={[0, 1.6, 4.2]} look={[0, 1.0, -0.4]} fov={45} f={f} />
  <Post bloom={1.0} threshold={0.65} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a0e06" fog={0.02} />
  <hemisphereLight args={['#ffd8a8', '#1a0c06', 0.5]} /><spotLight position={[0, 4, 2]} angle={0.5} penumbra={0.5} intensity={60} color="#ffe0a0" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#5a3a20" /></mesh>
  <Toonify w={0.01}><Gold position={[0, 0, 0]} n={70} /></Toonify>
  <Big s="?" position={[0, 1.4, 0]} scale={0.5} o={pop(f, 0.3)} col="#ffcf4a" />
  <CameraRig t={prog(f, d)} from={[0, 1.4, 3.0]} to={[0, 1.2, 2.4]} look={[0, 0.6, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8d0a0" fog={0.012} /><Sky top="#5a8ac8" mid="#d8c8a0" low="#f4e4c0" /><Day />
  <Toonify w={0.014}><Steppe c="#c8b080" /><Town />
    <Character who="student" act="walk" t={sec(f)} position={[0.3, 0, lerp(2, -0.5, prog(f, d, false))]} rotation={Math.PI} held="scroll" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[-1.2, 2.0, 7]} to={[-0.8, 1.9, 5.6]} look={[0, 1.8, -6]} fov={45} f={f} />
  <Post bloom={0.4} threshold={0.85} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140c06" fog={0.04} />
  <hemisphereLight args={['#ffcf9a', '#0a0604', 0.35]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#4a3020" /></mesh>
  <Toonify w={0.014}><Character who="student" act="crouch" t={sec(f)} position={[0, 0, 0]} rotation={0.2} /><Book position={[0.1, 0.05, 0.75]} s={0.5} /><Candle position={[0.8, 0, 0.6]} f={f} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.8, 1.5, 5.0]} to={[0.6, 1.4, 4.0]} look={[0.2, 0.8, 0.2]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8d0a0" fog={0.015} /><Sky top="#5a8ac8" mid="#d8c8a0" low="#f4e4c0" /><Day />
  <Toonify w={0.014}><Steppe c="#c8b080" />
    <Character who="villager" act="crouch" t={sec(f)} position={[0.6, 0, 0]} rotation={-0.6} />
    <Character who="student" act="interact" t={(sec(f) * 0.7) % 1.4} position={[-0.6, 0, 0.3]} rotation={0.9} />
    <Character who="elderF" act="idle" t={sec(f)} position={[1.6, 0, -1.2]} rotation={-0.5} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.6, 5.2]} to={[0, 1.5, 4.2]} look={[0.2, 1.0, 0]} fov={45} f={f} />
  <Post bloom={0.4} threshold={0.85} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a160a" fog={0.03} />
  <Toonify w={0.014}><Chamber f={f} />
    <Character who="sultan" act="crouch" t={sec(f)} position={[0.6, 0.45, -0.8]} rotation={0.2} />
    <Character who="scholar" act="talk" t={sec(f)} position={[-1.2, 0, 0.4]} rotation={0.7} />
    <Character who="elderM" act="idle" t={sec(f) + 1} position={[2.0, 0, 0.5]} rotation={-0.7} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 2.2, 6]} to={[0.3, 2.0, 5]} look={[0.3, 1.0, -0.4]} fov={45} f={f} />
  <Post bloom={1.0} threshold={0.65} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#3a200c" fog={0.03} />
  <directionalLight position={[2, 6, 4]} intensity={lerp(0.3, 1.4, t)} color="#ffe0b0" />
  <Toonify w={0.014}><Chamber f={f} />
    {t < 0.45 ? <Character who="sultan" act="crouch" t={sec(f)} position={[0.6, 0.45, -0.8]} rotation={0.2} /> : <Character who="sultan" act="rise" t={(t - 0.45) * d / 30} position={[0.6, 0.45, -0.8]} rotation={0.2} />}
    <Character who="student" act="interact" t={Math.min(sec(f), 1.2)} position={[-0.6, 0, 0.2]} rotation={0.8} /><Cup position={[-0.3, 1.2, 0.4]} />
  </Toonify>
  <CameraRig t={t} from={[0.2, 1.8, 5]} to={[0.2, 1.7, 4]} look={[0.2, 1.2, -0.4]} fov={45} f={f} />
  <Post bloom={1.0} threshold={0.65} />
</>); };
const S8: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a0e06" fog={0.02} />
  <hemisphereLight args={['#ffd8a8', '#1a0c06', 0.5]} /><spotLight position={[0, 5, 3]} angle={0.6} penumbra={0.5} intensity={70} color="#ffe0a0" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#5a3a20" /></mesh>
  <Toonify w={0.012}><Gold position={[-1.2, 0, 0.4]} n={50} />
    <mesh position={[0.8, 1.4, -1]}><boxGeometry args={[1.6, 2.8, 0.3]} /><T c="#5a3a20" /></mesh>
    <mesh position={[0.8, 1.2, -0.84]}><planeGeometry args={[1.0, 2.0]} /><meshBasicMaterial color={smooth(prog(f, d, false) * 2) > 0.5 ? '#ffe8b0' : '#2a1a0a'} toneMapped={false} /></mesh>
    <Character who="student" act="point" t={Math.min(sec(f), 1.1)} position={[0, 0, 0.8]} rotation={Math.PI * 0.85} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.8, 5]} to={[0, 1.7, 4.2]} look={[0, 1.1, -0.2]} fov={45} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140c06" fog={0.03} />
  <Toonify w={0.014}><Library /><Character who="sino" act="crouch" t={sec(f)} position={[0, 0, 0.4]} rotation={0.1} /><Book position={[0.1, 0.05, 1.15]} s={0.5} /><Candle position={[0.9, 0, 1.0]} f={f} /><Candle position={[-0.8, 0, 1.0]} f={f + 4} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 1.7, 5.4]} to={[0.3, 1.5, 4.4]} look={[0, 1.0, 0.2]} fov={45} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1a10" fog={0.02} />
  <hemisphereLight args={['#ffe0b0', '#1a0c06', 0.7]} /><spotLight position={[0, 5, 2]} angle={0.5} penumbra={0.6} intensity={60} color="#ffe0b0" />
  <mesh position={[0, 0.4, 0]}><boxGeometry args={[3, 0.8, 2]} /><T c="#5a3a20" /></mesh>
  <Toonify w={0.01}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 0.86 + i * 0.13 * pop(f, i * 0.25), -0.3]} rotation={[0, i * 0.08, 0]}><boxGeometry args={[1.1, 0.12, 0.8]} /><T c={['#6a1a1a', '#1a3a5a', '#5a4a1a', '#2a5a3a', '#6a2a4a'][i]} /></mesh>)}</Toonify>
  <Big s="TIB QONUNLARI" position={[0, 2.3, 0]} scale={0.36} o={pop(f, 0.3)} col="#ffcf4a" />
  <CameraRig t={prog(f, d)} from={[0, 2.0, 4.0]} to={[0, 1.9, 3.4]} look={[0, 1.5, 0]} fov={42} f={f} />
  <Post bloom={0.8} threshold={0.7} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a2410" fog={0.02} />
  <Toonify w={0.014}><Hall />
    {[-1.9, 1.9].map((x, i) => <Character key={x} who={i === 1 ? 'modern' : 'kimonoM'} act="idle" t={sec(f) + i} position={[x, 0, 1.0]} rotation={Math.PI} />)}
    <Character who="scholar" act="talk" t={sec(f)} position={[0, 0, -1]} rotation={0} held="scroll" />
  </Toonify>
  <Big s="500+ YIL" position={[0, 3.2, -1]} scale={0.4} o={pop(f, 0.5)} col="#ffcf4a" />
  <CameraRig t={prog(f, d)} from={[0, 2.4, 7.6]} to={[0, 2.2, 6.6]} look={[0, 1.8, -1]} fov={45} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140c06" fog={0.03} />
  <Toonify w={0.014}><Library /><Character who="sino" act="idle" t={sec(f)} position={[0, 0, 0]} rotation={0} held="scroll" /><Candle position={[0.9, 0, 0.6]} f={f} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.3, 1.4, 4.4]} to={[0.2, 1.5, 3.4]} look={[0, 1.4, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);

export const IBNSINO: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Hook rows={[['18 YOSH'], ['MUKOFOT?', '#ffcf4a']]} f={f} d={d} instant size={135} />,
    2: (f, d) => <Stamp text="YO'Q" f={f} d={d} at={0.9} y={330} size={150} />,
    3: (f, d) => <Place text="AFSHONA · BUXORO · 980" f={f} d={d} />,
    4: (f, d) => <Badge big="10 YOSH" small="Qur'on yod" f={f} d={d} at={0.2} y={250} />,
    5: (f, d) => <Badge big="16 YOSH" small="birinchi bemorlar" f={f} d={d} at={0.2} y={250} col="#9ad06a" />,
    6: (f, d) => <Badge big="AMIR" small="saroy tabiblari ojiz" f={f} d={d} at={0.4} y={250} col="#ff8a5a" />,
    8: (f, d) => <Stamp text="KUTUBXONA!" f={f} d={d} at={1.2} y={330} size={110} col="#ffcf4a" />,
    11: (f, d) => <Place text="YEVROPA UNIVERSITETLARI" f={f} d={d} />,
    12: (f, d) => <Hook rows={[['PULMI'], ['BILIMMI?', '#ffcf4a']]} f={f} d={d} top={230} size={130} />,
  },
};
