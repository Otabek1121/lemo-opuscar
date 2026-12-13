// 16-mumiya: "how a mummy was made" — Egypt series ep.1, 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Dunes, Night, Sky, Stars, Warm, Big} from '../kleopatra/shots';
import {Character} from '../kleopatra/cast';
import {Character as Modern} from './cast';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {Ammit, Balance, Body, clamp01, Giza, Heart, Hook, Jar, Natron, Sarcophagus, Table, Tomb} from './egypt';
import {sec, smooth} from './jp';
import tl from '../../../../../stories/16-mumiya/timeline_uz.json';
import {Timeline} from '../../types';

const Room: React.FC<{f: number; k?: number}> = ({f, k = 0.55}) => (<><Atmos bg="#140a04" fog={0.05} /><Warm k={k} /><Tomb f={f} /></>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Room f={f} k={0.45} />
  <Toonify w={0.014}>
    <Table /><Body />
    <Character who="adviser" act="look" t={sec(f)} position={[1.2, 0, -0.9]} rotation={-0.6} />
    <Hook position={[1.0, 1.15 + Math.sin(f * 0.08) * 0.03, -0.2]} rotation={[0, 0.5, -0.5]} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[2.6, 2.0, 3.6]} to={[2.0, 1.7, 2.7]} look={[0.5, 1.0, -0.3]} fov={42} f={f} />
  <Post bloom={1.1} threshold={0.6} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Room f={f} k={0.4} />
  <Toonify w={0.012}>
    <Table /><Body />
    <Hook position={[lerp(1.45, 1.05, smooth(t * 1.4)), 0.99, 0]} rotation={[0, 0, 0.1]} />
  </Toonify>
  <CameraRig t={smooth(t)} from={[1.3, 1.5, 1.6]} to={[1.1, 1.3, 1.2]} look={[0.75, 0.95, 0]} fov={40} f={f} shake={0.004} />
  <Post bloom={1.0} threshold={0.6} />
</>); };
const S3: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#e0a060" fog={0.008} />
  <Sky top="#3a3a7a" mid="#e07a40" low="#ffd08a" />
  <hemisphereLight args={['#ffd8a0', '#5a3010', 0.8]} /><directionalLight position={[-10, 6, -20]} intensity={1.8} color="#ffb070" />
  <Toonify w={0.014}><Dunes color="#d8a868" /><Giza />
    {[0, 1, 2, 3].map((i) => <Character key={i} who={i === 1 ? 'adviser' : 'servant'} act="formal" t={sec(f) + i * 0.3} position={[-0.8 + (i % 2) * 1.2, 0, lerp(2, -3, t) - i * 1.1]} rotation={Math.PI} />)}
  </Toonify>
  <CameraRig t={t} from={[0, 2.2, 7]} to={[0, 3.2, 6]} look={[0, 3, -20]} fov={45} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>); };
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Room f={f} />
  <Toonify w={0.014}>
    <Table /><Body />
    <Character who="adviser" act="talk" t={sec(f)} position={[0.2, 0, -0.9]} rotation={0} />
    <Character who="servant" act="idle" t={sec(f) + 1} position={[-1.3, 0, -0.8]} rotation={0.4} />
    <Character who="servant" act="look" t={sec(f) + 2} position={[1.5, 0, -0.6]} rotation={-0.5} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[-0.6, 2.4, 3.6]} to={[0, 2.0, 3.0]} look={[0, 0.9, -0.3]} fov={44} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); const pull = clamp01((t - 0.55) * 3); return (<>
  <Room f={f} k={0.35} />
  <pointLight position={[1, 1.6, 0.6]} color="#ff4020" intensity={1 + 2 * pull} distance={3} />
  <Toonify w={0.012}>
    <Table /><Body />
    <Hook position={[lerp(1.3, 0.98, smooth(t * 2)) + pull * 0.5, 1.0 + pull * 0.25, 0]} rotation={[0, 0, 0.1 + pull * 0.5]} />
    <Character who="adviser" act="interact" t={sec(f)} position={[1.5, 0, -0.7]} rotation={-1.1} />
  </Toonify>
  <CameraRig t={smooth(t)} from={[0.2, 1.7, 2.4]} to={[0.5, 1.5, 1.9]} look={[0.9, 1.0, -0.2]} fov={40} f={f} shake={0.006} />
  <Post bloom={1.1} threshold={0.55} />
</>); };
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Room f={f} k={0.3} />
  <Toonify w={0.012}><Table /><Body heart={1} f={f} /></Toonify>
  <CameraRig t={prog(f, d)} from={[-0.4, 2.2, 2.4]} to={[-0.2, 1.8, 1.8]} look={[0.2, 0.95, 0]} fov={40} f={f} />
  <Post bloom={1.6} threshold={0.5} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Room f={f} />
  <Toonify w={0.012}>
    <mesh position={[0, 0.4, -0.3]}><boxGeometry args={[2.4, 0.8, 0.7]} /><T c="#6a4a2a" /></mesh>
    {[0, 1, 2, 3].map((k) => { const s = smooth(clamp01((t - 0.12 - k * 0.15) * 5)); return <Jar key={k} position={[-0.9 + k * 0.6, 0.8, -0.3]} kind={k} s={0.001 + s} />; })}
  </Toonify>
  <CameraRig t={smooth(t)} from={[0, 1.8, 4.8]} to={[0, 1.6, 4.1]} look={[0, 1.0, -0.3]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>); };
const S8: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Room f={f} k={0.6} />
  <Toonify w={0.014}>
    <Table /><Body dry={clamp01(t * 1.5)} />
    <Natron h={smooth(clamp01((t - 0.05) * 2.5))} />
    <Character who="servant" act="push" t={sec(f)} position={[-0.6, 0, -0.75]} rotation={0.2} />
  </Toonify>
  <CameraRig t={smooth(t)} from={[1.8, 2.6, 3.6]} to={[1.3, 2.2, 3.0]} look={[0, 1.0, -0.4]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Room f={f} k={0.55} />
  <Toonify w={0.014}>
    <Table /><Body dry={1} wrap={t * 1.05} />
    <Character who="servant" act="interact" t={sec(f) % 1.6} position={[-0.3, 0, -0.75]} rotation={0} />
    <Character who="adviser" act="talk" t={sec(f)} position={[1.4, 0, -0.8]} rotation={-0.6} />
  </Toonify>
  <CameraRig t={t} from={[-1.6, 2.1, 3.2]} to={[1.4, 2.1, 3.2]} look={[-0.6, 0.9, 0]} lookTo={[0.7, 0.9, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); const heavy = clamp01((t - 0.5) * 3); return (<>
  <Atmos bg="#08040e" fog={0.04} />
  <hemisphereLight args={['#6a4aa0', '#000', 0.35]} /><spotLight position={[0, 6, 3]} angle={0.5} penumbra={0.6} intensity={60} color="#ffd8a0" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#2a1e18" /></mesh>
  <Toonify w={0.014}>
    <Balance position={[0, 0, 0]} tilt={0.06 * Math.sin(f * 0.15) * (1 - heavy) + 0.3 * smooth(heavy)} />
    <Ammit position={[-2.7, 0, -1.8]} rot={0.6} open={smooth(heavy)} s={1.5} />
  </Toonify>
  <pointLight position={[-2.4, 2.4, -0.6]} color="#ff3030" intensity={8 * heavy} distance={5} />
  <CameraRig t={smooth(t)} from={[0.6, 1.9, 6.4]} to={[0.4, 1.8, 5.2]} look={[-0.9, 1.5, -0.8]} fov={44} f={f} shake={0.004 * heavy} />
  <Post bloom={1.2} threshold={0.55} />
</>); };
const S11: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#0a0604" fog={0.06} />
  <Warm k={0.35} />
  <Toonify w={0.014}><Tomb f={f} fire={0.8} />
    <Sarcophagus position={[0, 0, 0]} open={0.9} />
    <Body position={[0, 0.72, 0]} wrap={1} dry={1} mask />
    <Modern who="modern" act="torch" t={sec(f)} position={[-1.6, 0, 0.9]} rotation={2.0} held="torch" />
  </Toonify>
  <CameraRig t={smooth(t)} from={[2.2, 2.4, 3.8]} to={[1.6, 2.0, 3.0]} look={[-0.2, 0.9, 0]} fov={42} f={f} />
  <Post bloom={1.1} threshold={0.6} />
</>); };
const S12: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#0a1028" fog={0.006} />
  <Sky top="#04081a" low="#2a3060" /><Stars n={900} />
  <Night k={1.4} />
  <Toonify w={0.014}><Dunes color="#8a7a6a" /><Giza /></Toonify>
  <Big s="2-QISM · PIRAMIDA" position={[0, 6.5, -10]} scale={1.6} o={clamp01((t - 0.15) * 4)} col="#ffd36a" />
  <CameraRig t={smooth(t)} from={[0, 2, 10]} to={[0, 3, 6]} look={[0, 5, -30]} fov={50} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>); };

export const MUMIYA: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['MIYANI'], ['BURUNDAN', '#ffcf4a'], ['SUG\'URISHGAN']]} f={f} d={d} instant size={118} top={190} />,
    2: (f, d) => <Stamp text="HAQIQAT" f={f} d={d} at={0.6 * 30} y={360} size={120} />,
    3: (f, d) => <Place text="QADIMGI MISR · 3000 YIL AVVAL" f={f} d={d} />,
    4: (f, d) => <Badge big="70 KUN" small="mumiyalash" f={f} d={d} at={8} y={250} />,
    5: (f, d) => <Badge big="MIYA" small="tashlab yuborilgan" f={f} d={d} at={1.4 * 30} y={250} col="#ff7a5a" />,
    6: (f, d) => <Badge big="YURAK" small="aql shu yerda" f={f} d={d} at={10} y={250} col="#ff5a6a" />,
    7: (f, d) => <Badge big="4 KO'ZA" small="jigar · o'pka · oshqozon · ichak" f={f} d={d} at={2.6 * 30} y={250} />,
    8: (f, d) => <Badge big="40 KUN" small="natron tuzi" f={f} d={d} at={10} y={250} col="#f4f0e6" />,
    9: (f, d) => <Badge big="TUMOR" small="har qatlamda" f={f} d={d} at={2.4 * 30} y={250} />,
    10: (f, d) => <><Stamp text="AFSONA" f={f} d={d} at={8} y={250} size={100} col="#ffcf4a" rot={-6} /></>,
    11: (f, d) => <Badge big="3000 YIL" small="buzilmagan" f={f} d={d} at={10} y={250} />,
  },
};
// silence unused import warnings in strict builds
void Heart;
