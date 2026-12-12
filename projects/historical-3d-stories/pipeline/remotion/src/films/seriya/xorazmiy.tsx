// 14-xorazmiy: "the word you say every day: algorithm" — 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Big, Sky} from '../kleopatra/shots';
import {Character} from './cast';
import {Badge, Hook, Place, ShotProps, Stamp, Story} from './Film';
import {Candle, clamp01, sec, smooth} from './jp';
import {Day, Steppe} from './jaloliddin';
import tl from '../../../../../stories/14-xorazmiy/timeline_uz.json';
import {Timeline} from '../../types';

const TURQ = '#2a8aa0', SAND = '#d8b888';
const Dome: React.FC<{position: V3; s?: number; c?: string}> = ({position, s = 1, c = TURQ}) => (
  <group position={position} scale={s}>
    <mesh position={[0, 1.2, 0]}><boxGeometry args={[2.6, 2.4, 2.6]} /><T c={SAND} /></mesh>
    <mesh position={[0, 2.6, 0]}><cylinderGeometry args={[1.1, 1.1, 0.5, 16]} /><T c={SAND} /></mesh>
    <mesh position={[0, 2.85, 0]}><sphereGeometry args={[1.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c={c} /></mesh>
    <mesh position={[0, 1.0, 1.31]}><planeGeometry args={[0.9, 1.6]} /><T c="#5a3a20" /></mesh>
  </group>
);
const Minaret: React.FC<{position: V3; h?: number}> = ({position, h = 7}) => (
  <group position={position}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.35, 0.5, h, 14]} /><T c="#c89a5a" /></mesh>
    {[0.3, 0.55, 0.8].map((k) => <mesh key={k} position={[0, h * k, 0]}><cylinderGeometry args={[0.46 - k * 0.1, 0.46 - k * 0.1, 0.25, 14]} /><T c={TURQ} /></mesh>)}
    <mesh position={[0, h + 0.3, 0]}><cylinderGeometry args={[0.5, 0.35, 0.6, 14]} /><T c="#c89a5a" /></mesh>
  </group>
);
export const Town: React.FC = () => (<>
  <Dome position={[-4, 0, -6]} /><Dome position={[3.5, 0, -8]} s={1.3} /><Dome position={[0, 0, -14]} s={1.6} c="#1f6a8a" />
  <Minaret position={[-1.6, 0, -10]} /><Minaret position={[6, 0, -12]} h={6} />
  {[-7, 7].map((x) => <mesh key={x} position={[x, 1, -4]}><boxGeometry args={[3, 2, 3]} /><T c={SAND} /></mesh>)}
</>);
/** Hall of the House of Wisdom: arches, shelves of books, carpet. */
export const Hall: React.FC = () => (<>
  <hemisphereLight args={['#ffe8c0', '#2a1a0a', 0.7]} /><spotLight position={[0, 7, 4]} angle={0.6} penumbra={0.6} intensity={80} color="#ffe0b0" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#c8a878" /></mesh>
  <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3, 8]} /><T c="#8a1a2a" /></mesh>
  <mesh position={[0, 3, -3]}><planeGeometry args={[14, 6]} /><T c="#e8d4a8" /></mesh>
  {[-3.4, 3.4].map((x) => <group key={x} position={[x, 0, -2.6]}>
    <mesh position={[0, 1.6, 0]}><boxGeometry args={[2.4, 3.2, 0.5]} /><T c="#5a3a20" /></mesh>
    {[0.5, 1.2, 1.9, 2.6].map((y) => Array.from({length: 9}, (_, i) => <mesh key={y + '-' + i} position={[-1.0 + i * 0.25, y, 0.2]}><boxGeometry args={[0.18, 0.5, 0.3]} /><T c={['#8a2a1a', '#2a4a6a', '#6a5a2a', '#3a6a3a'][(i + Math.round(y * 3)) % 4]} /></mesh>))}
  </group>)}
  {[-1.2, 1.2].map((x) => <mesh key={x} position={[x, 2.4, -2.9]}><torusGeometry args={[0.9, 0.12, 8, 24, Math.PI]} /><T c={TURQ} /></mesh>)}
</>);
const Phone: React.FC<{position: V3; rot?: V3; s?: number; glow?: number}> = ({position, rot = [0, 0, 0], s = 1, glow = 1}) => (
  <group position={position} rotation={rot} scale={s}>
    <mesh><boxGeometry args={[0.5, 1, 0.05]} /><T c="#1a1a20" /></mesh>
    <mesh position={[0, 0, 0.03]} userData={{noInk: true}}><planeGeometry args={[0.44, 0.9]} /><meshBasicMaterial color={glow > 0.5 ? '#5ac8ff' : '#203040'} toneMapped={false} /></mesh>
  </group>
);
export const Dark: React.FC = () => (<><hemisphereLight args={['#8a9ad0', '#0a0a12', 0.5]} /><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#1a1a24" /></mesh></>);
const pop = (f: number, at: number) => smooth(clamp01((sec(f) - at) * 3));

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140c06" fog={0.04} />
  <hemisphereLight args={['#ffcf9a', '#0a0604', 0.35]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#4a3020" /></mesh>
  <Toonify w={0.014}><Character who="scholar" act="crouch" t={sec(f)} position={[0, 0, 0]} rotation={0.3} held="scroll" /><Candle position={[0.7, 0, 0.6]} f={f} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.8, 1.5, 5.2]} to={[0.6, 1.4, 4.2]} look={[0.2, 0.9, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#10141e" fog={0.03} /><Dark />
  <pointLight position={[0.3, 1.6, 0.9]} color="#5ac8ff" intensity={8} distance={4} />
  <Toonify w={0.014}><Character who="modern" act="look" t={sec(f)} position={[0, 0, 0]} rotation={0} /><Phone position={[0.25, 1.35, 0.5]} rot={[-0.4, 0, 0]} s={0.35} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 1.6, 3.4]} to={[0.3, 1.6, 2.4]} look={[0.1, 1.4, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8d0a0" fog={0.012} /><Sky top="#5a8ac8" mid="#d8c8a0" low="#f4e4c0" /><Day />
  <Toonify w={0.014}><Steppe c="#d8c090" /><Town />
    <Character who="student" act="walk" t={sec(f)} position={[0.4, 0, lerp(2, -1, prog(f, d, false))]} rotation={Math.PI} held="scroll" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.4, 2.2, 7]} to={[1.0, 2.0, 5.6]} look={[0, 2, -6]} fov={45} f={f} />
  <Post bloom={0.4} threshold={0.85} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a2410" fog={0.02} />
  <Toonify w={0.014}><Hall />
    <Character who="scholar" act="talk" t={sec(f)} position={[0, 0, -0.6]} rotation={0} held="scroll" />
    <Character who="sino" act="idle" t={sec(f) + 1} position={[-1.4, 0, 0.4]} rotation={0.8} />
    <Character who="student" act="talk" t={sec(f) + 2} position={[1.4, 0, 0.4]} rotation={-0.8} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.9, 6.4]} to={[0, 1.8, 5.2]} look={[0, 1.5, -1]} fov={45} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a1420" fog={0.02} /><Dark />
  <Big s="MMXXV" position={[0, 1.8, 0]} scale={0.42} o={pop(f, 0.3)} col="#e8d8c0" />
  <Big s="CDXLVIII" position={[0, 1.1, 0]} scale={0.42} o={pop(f, 1.0)} col="#c8b8a0" />
  <CameraRig t={prog(f, d)} from={[0, 1.5, 4.4]} to={[0, 1.5, 3.9]} look={[0, 1.5, 0]} fov={42} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a1420" fog={0.02} /><Dark />
  <Toonify w={0.014}><Character who="villager" act="hit" t={Math.max(0, sec(f) - 0.8)} position={[0, 0, 0]} rotation={0} /></Toonify>
  <Big s="XLVII × XIX = ?" position={[0, 2.6, 0]} scale={0.42} col="#ffcf4a" />
  <CameraRig t={prog(f, d)} from={[0, 1.6, 4.4]} to={[0, 1.6, 3.8]} look={[0, 1.6, 0]} fov={42} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140c06" fog={0.03} />
  <hemisphereLight args={['#ffcf9a', '#0a0604', 0.4]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#4a3020" /></mesh>
  <Toonify w={0.014}><Character who="scholar" act="crouch" t={sec(f)} position={[0, 0, 0]} rotation={0.2} held="scroll" /><Candle position={[0.7, 0, 0.6]} f={f} /></Toonify>
  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((n, i) => <Big key={n} s={n} position={[Math.cos(i * 0.63 + sec(f) * 0.6) * 1.0, 1.9 + Math.sin(i * 0.63 + sec(f) * 0.6) * 0.45, 0.2]} scale={0.16 + (n === '0' ? 0.1 : 0)} o={pop(f, i * 0.12)} col={n === '0' ? '#ffcf4a' : '#ffe8c0'} />)}
  <CameraRig t={prog(f, d)} from={[0.2, 1.5, 5.0]} to={[0.1, 1.5, 4.4]} look={[0, 1.5, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
export const Book: React.FC<{position: V3; open?: number; s?: number}> = ({position, open = 1, s: sc = 1}) => (
  <group position={position} scale={sc}>
    {[-1, 1].map((sgn) => <group key={sgn} rotation={[0, 0, sgn * (1 - open) * 1.4]}><mesh position={[sgn * 0.42, 0.03, 0]} rotation={[0, 0, -sgn * 0.08]}><boxGeometry args={[0.82, 0.04, 1.1]} /><T c="#f0e4c4" /></mesh></group>)}
    <mesh position={[0, -0.02, 0]}><boxGeometry args={[1.76, 0.04, 1.16]} /><T c="#6a2a1a" /></mesh>
  </group>
);
const S8: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1a10" fog={0.02} />
  <hemisphereLight args={['#ffe0b0', '#1a0c06', 0.7]} /><spotLight position={[0, 5, 2]} angle={0.5} penumbra={0.6} intensity={60} color="#ffe0b0" />
  <mesh position={[0, 0.4, 0]}><boxGeometry args={[3, 0.8, 2]} /><T c="#5a3a20" /></mesh>
  <Toonify w={0.01}><Book position={[0, 0.84, 0]} open={smooth(prog(f, d, false) * 2)} /></Toonify>
  <Big s="ALGORITMI" position={[0, 1.75, 0]} scale={0.3} o={pop(f, 1.2)} col="#ffcf4a" />
  <CameraRig t={prog(f, d)} from={[0, 2.6, 3.2]} to={[0, 2.3, 2.6]} look={[0, 1.2, 0]} fov={42} f={f} />
  <Post bloom={0.8} threshold={0.7} />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0c1020" fog={0.02} /><Dark />
  <Big s="ALGORITMI" position={[0, 1.9, 0]} scale={0.4} o={1 - pop(f, 0.6) * 0.6} col="#c8b8a0" />
  <Big s="ALGORITM" position={[0, 1.2, 0]} scale={0.42} o={pop(f, 1.0)} col="#5ac8ff" />
  <CameraRig t={prog(f, d)} from={[0, 1.5, 4.4]} to={[0, 1.5, 3.9]} look={[0, 1.5, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1a10" fog={0.02} />
  <hemisphereLight args={['#ffe0b0', '#1a0c06', 0.7]} /><spotLight position={[0, 5, 2]} angle={0.5} penumbra={0.6} intensity={60} color="#ffe0b0" />
  <mesh position={[0, 0.4, 0]}><boxGeometry args={[3, 0.8, 2]} /><T c="#5a3a20" /></mesh>
  <Toonify w={0.01}><Book position={[0, 0.84, 0]} /></Toonify>
  <Big s="AL-JABR" position={[0, 2.0, 0]} scale={0.4} o={pop(f, 0.2)} col="#e8d8c0" />
  <Big s="ALGEBRA" position={[0, 1.4, 0]} scale={0.42} o={pop(f, 1.2)} col="#ffcf4a" />
  <CameraRig t={prog(f, d)} from={[0, 2.2, 3.8]} to={[0, 2.0, 3.2]} look={[0, 1.4, 0]} fov={42} f={f} />
  <Post bloom={0.8} threshold={0.7} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0c1020" fog={0.02} /><Dark />
  <pointLight position={[0, 1.6, 1.5]} color="#5ac8ff" intensity={12} distance={6} />
  <Toonify w={0.012}><Phone position={[0, 1.6, 0]} rot={[0, Math.sin(sec(f)) * 0.3, 0]} s={1.6} /></Toonify>
  {['AI', '{ }', '0 1', '>>'].map((s, i) => <Big key={s} s={s} position={[Math.cos(i * 1.6 + sec(f)) * 1.3, 1.6 + Math.sin(i * 1.6 + sec(f)) * 0.9, 0.3]} scale={0.16} col="#9ad8ff" />)}
  <CameraRig t={prog(f, d)} from={[0, 1.6, 5.2]} to={[0, 1.6, 4.4]} look={[0, 1.6, 0]} fov={42} f={f} />
  <Post bloom={1.1} threshold={0.6} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a2410" fog={0.02} />
  <Toonify w={0.014}><Hall /><Character who="scholar" act="idle" t={sec(f)} position={[-0.6, 0, 0]} rotation={0.3} held="scroll" /><Character who="modern" act="talk" t={sec(f)} position={[0.7, 0, 0.2]} rotation={-0.4} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.7, 5.4]} to={[0, 1.6, 4.4]} look={[0, 1.4, 0]} fov={45} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);

export const XORAZMIY: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Hook rows={[['HAR KUNI'], ['AYTASIZ', '#ffcf4a']]} f={f} d={d} instant size={130} />,
    2: (f, d) => <Hook rows={[["QAYSI SO'Z?", '#5ac8ff']]} f={f} d={d} top={250} size={120} />,
    3: (f, d) => <Place text="XORAZM · ~780-YIL" f={f} d={d} />,
    4: (f, d) => <Badge big="BAG'DOD" small="Bayt ul-Hikma" f={f} d={d} at={0.3} y={250} />,
    6: (f, d) => <Stamp text="QIYIN!" f={f} d={d} at={1.4} y={560} size={130} />,
    7: (f, d) => <Badge big="0" small="nol" f={f} d={d} at={1.6} y={250} />,
    9: (f, d) => <Stamp text="ALGORITM" f={f} d={d} at={1.4} y={330} size={110} col="#5ac8ff" />,
    12: (f, d) => <Hook rows={[["DO'STINGIZGA", '#fff6e0'], ['YUBORING', '#ffcf4a']]} f={f} d={d} top={230} size={115} />,
  },
};
