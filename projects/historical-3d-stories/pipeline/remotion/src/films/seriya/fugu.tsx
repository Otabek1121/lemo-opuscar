// 08-fugu: "the poison fish the Japanese pay to eat" — 12 shots, toon 3D
import React from 'react';
import * as THREE from 'three';
import {Atmos, CameraRig, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Night, Sky, Stars} from '../kleopatra/shots';
import {Character} from './cast';
import {Badge, Hook, People, Place, ShotProps, Stamp, Story} from './Film';
import {Candle, CastleGate, Chopsticks, clamp01, Fugu, Knife, Lantern, Pine, Plate, Restaurant, sec, smooth, Underwater, WOODD} from './jp';
import tl from '../../../../../stories/08-fugu/timeline_uz.json';
import {Timeline} from '../../types';

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1608" fog={0.05} />
  <Toonify w={0.012}><Restaurant f={f} /><Plate position={[0, 1.17, -0.9]} s={1.1} /><Chopsticks position={[0.75, 1.19, -0.8]} rot={0.3} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 3.3, 1.9]} to={[0, 2.9, 1.2]} look={[0, 1.1, -0.9]} fov={40} f={f} />
  <Post bloom={0.8} threshold={0.8} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1608" fog={0.04} />
  <Toonify w={0.014}><Restaurant f={f} />
    <Character who="chef" act="talk" t={sec(f)} position={[0, 0, -2.2]} rotation={0} />
    <Character who="kimonoM" act="talk" t={sec(f) + 1} position={[-0.9, 0, 0.1]} rotation={Math.PI} />
    <Character who="kimonoF" act="idle" t={sec(f) + 2} position={[0.8, 0, 0.1]} rotation={Math.PI} />
    <Plate position={[-0.4, 1.17, -0.9]} s={0.7} /><Plate position={[0.5, 1.17, -0.9]} s={0.7} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.8, 2.3, 3.4]} to={[0.8, 2.1, 2.6]} look={[0, 1.5, -1.2]} fov={40} f={f} />
  <Post bloom={0.8} threshold={0.8} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#1b5d82" fog={0.08} />
  <Toonify w={0.012}><Underwater f={f} /><Fugu position={[lerp(-1.4, 0.2, smooth(t * 1.3)), 0.3, 0]} s={1.1} puff={smooth((t - 0.5) * 3)} f={f} rot={-0.3} /></Toonify>
  <CameraRig t={t} from={[0.4, 0.5, 7.5]} to={[0.2, 0.4, 6.2]} look={[0, 0.3, 0]} fov={40} f={f} />
  <Post bloom={0.6} threshold={0.85} />
</>); };
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0c1a10" fog={0.06} />
  <hemisphereLight args={['#9aff8a', '#061006', 0.5]} /><pointLight position={[0, 1, 2]} color="#7dff6a" intensity={18} distance={8} />
  <Toonify w={0.014}><Fugu position={[0, 0.2, 0]} s={1.3} puff={1} f={f} rot={-0.5} glow={0.25 + 0.15 * Math.sin(f * 0.2)} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 0.4, 7.5]} to={[0, 0.3, 6.2]} look={[0, 0.1, 0]} fov={40} f={f} />
  <Post bloom={1.3} threshold={0.5} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140c08" fog={0.05} />
  <hemisphereLight args={['#ffd0a0', '#100806', 0.4]} /><spotLight position={[0, 6, 3]} angle={0.4} penumbra={0.6} intensity={60} color="#ffcf9a" />
  <Toonify w={0.014}><Fugu position={[0, 1.2, 0]} s={0.9} puff={0.6} f={f} rot={-0.4} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 0.9, 8]} to={[0, 0.9, 7.4]} look={[0, 0.6, 0]} fov={40} f={f} />
  <Post bloom={0.7} threshold={0.8} />
</>);
const Bottle: React.FC = () => (<group position={[0, 0, 0]} rotation={[0, 0, 0.2]}>
  <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.32, 0.32, 1.2, 24]} /><meshToonMaterial color="#cfe6ec" transparent opacity={0.75} /></mesh>
  <mesh position={[0, 0.55, 0.01]}><cylinderGeometry args={[0.325, 0.325, 0.45, 24]} /><T c="#f2eee0" /></mesh>
  <mesh position={[0, 1.35, 0]}><cylinderGeometry args={[0.18, 0.18, 0.3, 16]} /><T c="#2a2a2a" /></mesh>
</group>);
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#d8d2c4" fog={0.03} />
  <hemisphereLight args={['#ffffff', '#5a5040', 0.9]} /><directionalLight position={[3, 6, 4]} intensity={1.2} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#c8c0ae" /></mesh>
  <Toonify w={0.014}><Bottle /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.0, 5.2]} to={[0, 0.9, 4.4]} look={[0, 0.7, 0]} fov={40} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1608" fog={0.04} />
  <Toonify w={0.014}><Restaurant f={f} noren="免許" />
    <Character who="chef" act="interact" t={sec(f) * 0.6} position={[0, 0, -2.0]} rotation={0} held="dagger" />
    <Fugu position={[0.1, 1.32, -1.0]} s={0.32} f={0} rot={Math.PI / 2} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.6, 2.3, 2.8]} to={[1.0, 2.1, 2.0]} look={[0, 1.4, -1.6]} fov={40} f={f} />
  <Post bloom={0.8} threshold={0.8} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false), k = smooth(t * 2); const red = clamp01((t - 0.5) * 6); return (<>
  <Atmos bg={red > 0.5 ? '#3a0808' : '#2a1608'} fog={0.05} />
  <hemisphereLight args={['#ffe0b0', '#200808', 0.6]} /><directionalLight position={[2, 6, 3]} intensity={1.2} color={red > 0.5 ? '#ff6a5a' : '#ffd8a0'} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[10, 10]} /><T c="#c89a62" /></mesh>
  <mesh position={[0, 0.04, 0]}><boxGeometry args={[2.4, 0.08, 1.4]} /><T c="#e8d8b0" /></mesh>
  <Toonify w={0.012}><Fugu position={[0, 0.5, 0]} s={0.75} f={f} rot={0.2} /><Knife position={[lerp(1.6, 0.35, k), lerp(1.4, 0.62, k), 0.25]} rotation={[0, 0.3, lerp(-0.6, -0.15, k)]} s={1.1} /></Toonify>
  <CameraRig t={t} from={[0, 1.6, 4.2]} to={[0, 1.4, 3.5]} look={[0, 0.5, 0]} fov={40} f={f} shake={red * 0.03} />
  <Post bloom={0.8} threshold={0.75} />
</>); };
const Stage: React.FC = () => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#7a5434" /></mesh>
  {Array.from({length: 18}, (_, i) => <mesh key={i} position={[-8 + i * 0.95, 3, -4]}><boxGeometry args={[0.95, 6, 0.1]} /><T c={['#1a1a1a', '#2a6a3a', '#c8782a'][i % 3]} /></mesh>)}
  <hemisphereLight args={['#ffe0b0', '#2a1408', 0.6]} /><spotLight position={[0, 7, 4]} angle={0.5} penumbra={0.5} intensity={90} color="#ffe2b0" castShadow />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a0e08" fog={0.03} />
  <Toonify w={0.014}><Stage />
    <Character who="kabuki" act="talk" t={sec(f)} position={[0, 0, -1.5]} rotation={0.2} />
    <mesh position={[0.2, 0.5, -0.4]}><boxGeometry args={[1.4, 1, 0.8]} /><T c={WOODD} /></mesh>
    <Plate position={[0.2, 1.02, -0.4]} s={0.6} slices={0.3} liver />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.6, 1.8, 4.2]} to={[0.3, 1.7, 3.2]} look={[0, 1.4, -1.2]} fov={40} f={f} />
  <Post bloom={0.8} threshold={0.8} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#08060a" fog={0.06} />
  <hemisphereLight args={['#2a3050', '#040304', 0.25]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#3a2a1a" /></mesh>
  <mesh position={[0, 2, -2]}><boxGeometry args={[8, 4, 0.2]} /><T c="#2a2018" /></mesh>
  <Toonify w={0.012}><Candle position={[0, 0, 0]} f={f} on={1 - smooth((t - 0.55) * 3)} /></Toonify>
  <CameraRig t={t} from={[0, 0.6, 2.2]} to={[0, 0.5, 1.4]} look={[0, 0.3, 0]} fov={40} f={f} />
  <Post bloom={1.2} threshold={0.6} />
</>); };
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8a070" fog={0.015} />
  <Sky top="#3a3a70" mid="#e88a5a" low="#ffd08a" />
  <hemisphereLight args={['#ffd0a0', '#3a2a20', 0.8]} /><directionalLight position={[-6, 5, 6]} intensity={1.3} color="#ffc890" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#7a8a5a" /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 6]}><planeGeometry args={[200, 6]} /><T c="#3a6a8a" /></mesh>
  <Toonify w={0.02}><group position={[0, 0, -6]}><CastleGate /></group><Pine position={[-6, 0, -3]} s={1.4} /><Pine position={[6.5, 0, -2]} s={1.6} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.5, 24]} to={[0, 2.8, 19]} look={[0, 3, -6]} fov={45} f={f} />
  <Post bloom={0.6} threshold={0.85} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1b5d82" fog={0.08} />
  <Toonify w={0.012}><Underwater f={f} /><Fugu position={[0, 0.5, 0]} s={1.3} puff={0.5 + 0.5 * Math.sin(f * 0.12) ** 2} f={f} rot={-0.7} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 0.6, 8]} to={[0, 0.5, 6.8]} look={[0, 0.4, 0]} fov={40} f={f} />
  <Post bloom={0.6} threshold={0.85} />
</>);

export const FUGU: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Hook rows={[['BIR TISHLAM'], ["= O'LIM?", '#ff4a3a']]} f={f} d={d} instant />,
    2: (f, d) => <><Badge big="¥ 20 000+" small="bir porsiya" f={f} d={d} at={8} y={260} /><Stamp text="NEGA?" f={f} d={d} at={d - 26} y={760} rot={-6} col="#ffcf4a" /></>,
    3: (f, d) => <Hook rows={[['FUGU', '#ffcf4a']]} f={f} d={d} top={230} size={170} />,
    4: (f, d) => <Badge big="×1000" small="sianiddan kuchli" f={f} d={d} at={6} y={260} col="#7dff6a" />,
    5: (f, d) => <><Badge big="30" small="odam" f={f} d={d} at={4} y={230} /><People n={30} f={f} at={10} y={1000} /></>,
    6: (f, d) => <Stamp text="DAVOSI YO'Q" f={f} d={d} at={8} y={720} size={110} />,
    7: (f, d) => <Badge big="2–3 YIL" small="o'qish + imtihon" f={f} d={d} at={6} y={250} />,
    8: (f, d) => <Stamp text="XATO!" f={f} d={d} at={Math.round(d * 0.5)} y={360} size={150} />,
    9: (f, d) => <Place text="KIOTO · 1975" f={f} d={d} />,
    11: (f, d) => <Stamp text="TAQIQ" f={f} d={d} at={10} y={300} size={150} />,
    12: (f, d) => <Hook rows={[["YEGAN BO'LARMIDINGIZ?", '#fff6e0'], ["HA / YO'Q", '#ffcf4a']]} f={f} d={d} top={220} size={96} />,
  },
};
