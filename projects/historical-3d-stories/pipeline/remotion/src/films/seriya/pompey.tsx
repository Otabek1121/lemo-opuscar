// 26-pompey: Pompeii and Vesuvius, AD 79 — mystery series, 12 shots, toon 3D
import React from 'react';
import {random} from 'remotion';
import {Atmos, CameraRig, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Night, Sky, Warm} from '../kleopatra/shots';
import {Character as P} from './cast';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {sec, smooth} from './jp';
import {ASH, Ashfall, Cast, Dog, ease01, Oven, Town, Volcano} from './mystery';
import tl from '../../../../../stories/26-pompey/timeline_uz.json';
import {Timeline} from '../../types';

const Day: React.FC = () => (<><Atmos bg="#c8d8e8" fog={0.008} /><Sky top="#4a80c8" low="#e8e0c8" /><Warm k={1.2} /></>);
const Dark: React.FC = () => (<><Atmos bg="#2a2220" fog={0.03} /><Sky top="#141010" low="#5a3020" /><Night k={1.4} /><hemisphereLight args={['#ff9a6a', '#100806', 0.5]} /></>);
const Ground: React.FC<{c?: string}> = ({c = '#b8a070'}) => <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><T c={c} /></mesh>;
const Bakery: React.FC<{burnt?: number}> = ({burnt = 0}) => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c={burnt ? '#7a7068' : '#a8906a'} /></mesh>
  <mesh position={[0, 2, -1.2]}><boxGeometry args={[8, 4, 0.2]} /><T c={burnt ? '#8a8078' : '#d8b080'} /></mesh>
  <mesh position={[-2.6, 2, -1.08]}><boxGeometry args={[1.6, 0.6, 0.05]} /><T c={burnt ? '#6a6058' : '#a8301a'} /></mesh>
</>);
const Wall: React.FC<{f: number; x: number}> = ({f, x}) => (<>
  {Array.from({length: 16}, (_, i) => <mesh key={i} position={[x + (random('pw' + i) - 0.5) * 3, 1 + random('ph' + i) * 6, (i - 8) * 2.2]}><sphereGeometry args={[2.4 + random('pr' + i) * 1.6 + Math.sin(f * 0.1 + i) * 0.2, 14, 10]} /><meshStandardMaterial color={i % 4 ? '#5a5250' : '#8a5a40'} roughness={1} /></mesh>)}
</>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#4a2a1a" fog={0.02} /><hemisphereLight args={['#ffe0b0', '#2a1408', 0.7]} /><directionalLight position={[3, 6, 4]} intensity={1.2} color="#ffd8a0" />
  <Toonify w={0.014}><Bakery /><Oven position={[0, 0, 0]} /><Dog position={[-1.9, 0, 0.9]} rot={-0.6} f={f} /></Toonify>
  <CameraRig t={prog(f, d)} from={[1.4, 2.3, 6.6]} to={[0.9, 2.0, 5.2]} look={[-0.6, 1.0, 0]} fov={48} f={f} />
  <Post bloom={1.0} threshold={0.55} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Dark /><Ground c="#6a5a48" />
  <Toonify w={0.02}><Town /><Volcano position={[0, 0, -40]} s={1.6} f={f} erupt={1} /></Toonify>
  <Ashfall f={f} />
  <CameraRig t={prog(f, d)} from={[0, 9, 14]} to={[0, 11, 18]} look={[0, 12, -40]} fov={56} f={f} shake={0.03} />
  <Post bloom={1.2} threshold={0.5} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Day /><Ground />
  <Toonify w={0.02}><Town />
    {Array.from({length: 5}, (_, i) => <P key={i} who={i % 2 ? 'villager' : 'scholar'} act={i % 2 ? 'walk' : 'talk'} t={sec(f) + i} position={[-3 + i * 1.5, 0, 3 - (i % 2) * 1.2 + (i % 2 ? sec(f) * 0.4 : 0)]} rotation={i % 2 ? 0 : Math.PI * 0.8} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[3, 1.8, 9]} to={[1, 2, 7]} look={[0, 1.6, 0]} fov={50} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Day /><Ground c="#a89060" />
  <Toonify w={0.02}><Town /><Volcano position={[0, 0, -40]} s={1.6} f={f} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 7, 14]} to={[0, 8, 11]} look={[0, 10, -40]} fov={52} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => { const e = ease01(f, 6, d * 0.9); return (<>
  <Atmos bg={e > 0.5 ? '#6a5048' : '#b8c0c8'} fog={0.006} /><Sky top={e > 0.5 ? '#3a2a28' : '#4a80c8'} low="#e0a070" /><Warm k={1} />
  <Ground c="#8a7a58" />
  <Toonify w={0.02}><Volcano position={[0, 0, -30]} s={1.6} f={f} erupt={e} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 3, 16]} to={[0, 5, 24]} look={[0, 18, -30]} fov={58} f={f} shake={0.05 * e} />
  <Post bloom={1.2} threshold={0.5} />
</>); };
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Dark /><Ground c="#5a5048" />
  <Toonify w={0.018}><Town ash={0.3} />
    {Array.from({length: 4}, (_, i) => <P key={i} who={i % 2 ? 'villager' : 'scholar'} act="jog" t={sec(f) + i * 0.3} position={[-2.5 + i * 1.6, 0, 4 - sec(f) * 2.2 - i * 0.5]} rotation={Math.PI} />)}
  </Toonify>
  <Ashfall f={f} n={420} />
  <pointLight position={[0, 6, -8]} color="#ff7a3a" intensity={20} distance={30} />
  <CameraRig t={prog(f, d)} from={[0, 1.8, 8]} to={[0, 1.6, 5]} look={[0, 1.4, -4]} fov={52} f={f} shake={0.02} />
  <Post bloom={1.0} threshold={0.55} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Dark /><Ground c="#5a5048" />
  <Toonify w={0.02}><Town ash={0.5} /></Toonify>
  <Wall f={f} x={lerp(-34, -4, smooth(t))} />
  <pointLight position={[lerp(-30, 0, t), 3, 0]} color="#ff6a2a" intensity={30} distance={30} />
  <CameraRig t={t} from={[6, 3, 12]} to={[6, 3.6, 14]} look={[-6, 2, -4]} fov={56} f={f} shake={0.04} />
  <Post bloom={1.0} threshold={0.55} />
</>); };
const S8: React.FC<ShotProps> = ({f, d}) => { const h = lerp(0, 2.6, ease01(f, 0, d * 0.7)); return (<>
  <Atmos bg="#8a8480" fog={0.015} /><Sky top="#5a5a60" low="#a8a098" /><Warm k={0.8} />
  <Ground c={ASH} />
  <Toonify w={0.02}><Town ash={1} /></Toonify>
  <mesh position={[0, h, -6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 80]} /><T c="#7a7470" /></mesh>
  <CameraRig t={prog(f, d)} from={[0, 6, 12]} to={[0, 8, 14]} look={[0, 1, -6]} fov={50} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#d8c8a8" fog={0.01} /><Sky top="#6a90c0" low="#e8d8b8" /><Warm k={1.1} /><Ground c="#9a9088" />
  {[[-1, -1], [1.2, 0.4], [0.2, 1.6]].map(([x, z], i) => <mesh key={i} position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.5, 16]} /><meshBasicMaterial color="#2a2420" /></mesh>)}
  <Toonify w={0.016}>
    <P who="modern" act="crouch" t={sec(f)} position={[-1.8, 0, -0.4]} rotation={1.3} />
    <P who="farmer" act="point" t={sec(f)} position={[2.2, 0, -0.6]} rotation={-1.2} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 4.2, 7.5]} to={[0, 3.6, 6.2]} look={[0, 0.8, 0]} fov={48} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a3430" fog={0.02} /><hemisphereLight args={['#fff0e0', '#201810', 0.7]} /><directionalLight position={[2, 6, 4]} intensity={1.5} color="#fff0d8" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><T c="#7a7068" /></mesh>
  <Toonify w={0.012}>
    <Cast position={[-0.7, 0, 0]} rot={0.5} s={ease01(f, 4, 20)} />
    <Cast position={[0.8, 0, -0.6]} rot={-0.8} s={ease01(f, 18, 34)} lie />
    <Cast position={[0.2, 0, 1.0]} rot={2.4} s={0.8 * ease01(f, 30, 46)} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.8, 4.8]} to={[0.6, 2.2, 3.8]} look={[0, 0.4, 0]} fov={44} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a3430" fog={0.02} /><hemisphereLight args={['#fff0e0', '#201810', 0.8]} /><directionalLight position={[3, 6, 4]} intensity={1.3} />
  <Toonify w={0.014}><Bakery burnt={1} /><Oven glow={0} burnt={0.85} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.5, 2.2, 4.4]} to={[0.3, 1.9, 3.4]} look={[0, 1.3, 0.5]} fov={44} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a2030" fog={0.006} /><Sky top="#1a1030" mid="#5a2a4a" low="#e0703a" /><Warm k={0.7} /><Ground c="#6a6050" />
  <Toonify w={0.02}><Town ash={0.6} n={18} /><Volcano position={[0, 0, -40]} s={1.6} f={f} /></Toonify>
  <CameraRig t={smooth(prog(f, d, false))} from={[0, 2, 6]} to={[0, 8, 16]} look={[0, 6, -30]} fov={54} f={f} />
  <Post bloom={0.7} threshold={0.6} />
</>);

export const POMPEY: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['NON PECHDA', '#ffcf4a'], ['IT ZANJIRDA']]} f={f} d={d} instant size={118} top={210} />,
    2: (f, d) => <Title rows={[['BIR KUNDA', '#ff7a3a'], ["YO'Q BO'LDI"]]} f={f} d={d} top={240} size={118} />,
    3: (f, d) => <Place text="POMPEY · ITALIYA · 79-YIL" f={f} d={d} />,
    4: (f, d) => <Badge big="VEZUVIY" small="oddiy tog' deb bilishgan" f={f} d={d} at={10} y={250} col="#7fe08a" />,
    5: (f, d) => <Badge big="30 KM" small="tutun ustuni" f={f} d={d} at={Math.round(d * 0.5)} y={250} col="#ff7a3a" />,
    6: (f, d) => <Stamp text="KUN → TUN" f={f} d={d} at={8} y={300} size={110} />,
    7: (f, d) => <Badge big="100s °C" small="issiq bulut" f={f} d={d} at={Math.round(d * 0.3)} y={250} col="#ff5a3a" />,
    8: (f, d) => <Badge big="6 METR" small="kul ostida · ~1700 yil" f={f} d={d} at={10} y={250} />,
    9: (f, d) => <Place text="QAZISHMALAR · 1863-YIL" f={f} d={d} />,
    10: (f, d) => <Stamp text="SO'NGGI LAHZA" f={f} d={d} at={Math.round(d * 0.5)} y={300} size={90} />,
    11: (f, d) => <Badge big="2000 YIL" small="pechdagi non" f={f} d={d} at={Math.round(d * 0.4)} y={250} col="#ffb050" />,
    12: (f, d) => <Title rows={[['SIZ'], ['QOCHARMIDINGIZ?', '#ff7a3a']]} f={f} d={d} top={240} size={90} />,
  },
};
