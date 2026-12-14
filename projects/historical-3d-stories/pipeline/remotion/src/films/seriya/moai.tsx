// 29-moai: the walking moai of Easter Island — mystery series, 12 shots, toon 3D
import React from 'react';
import {random} from 'remotion';
import {Atmos, CameraRig, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Night, Sky, Stars, Warm} from '../kleopatra/shots';
import {Character as P} from './cast';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {Ocean} from './nlo';
import {sec, smooth} from './jp';
import {ease01, Island, Moai, Rope} from './mystery';
import tl from '../../../../../stories/29-moai/timeline_uz.json';
import {Timeline} from '../../types';

const Sunset: React.FC = () => (<><Atmos bg="#e09a6a" fog={0.006} /><Sky top="#3a3a7a" mid="#c06a6a" low="#ffb060" /><Warm k={1} /></>);
const Day: React.FC = () => (<><Atmos bg="#a8d0e8" fog={0.006} /><Sky top="#3a80c8" low="#e0f0f0" /><Warm k={1.2} /></>);
const Row: React.FC<{f: number; n?: number; walk?: number; z?: number}> = ({f, n = 7, walk = 0, z = -4}) => (<>
  {Array.from({length: n}, (_, i) => <Moai key={i} position={[(i - (n - 1) / 2) * 2.2, 0.25, z]} s={0.9 + random('ms' + i) * 0.25} hat={i % 3 === 1} walk={walk * Math.sin(f * 0.12 + i * 0.8)} />)}
  <mesh position={[0, 0.15, z]}><boxGeometry args={[n * 2.2 + 1, 0.5, 2]} /><T c="#5a564e" /></mesh>
</>);
/** Moai walked by rocking: returns walk (-1..1) and forward offset. */
const rock = (f: number) => ({w: Math.sin(f * 0.16), z: f * 0.012});

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Sunset /><Ocean f={f} c="#3a5a7a" /><Island />
  <Toonify w={0.02}><Row f={f} walk={ease01(f, 10, 40)} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.6, 9]} to={[0, 1.8, 6]} look={[0, 3, -4]} fov={50} f={f} />
  <Post bloom={0.6} threshold={0.7} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => { const r = rock(f); return (<>
  <Sunset /><Ocean f={f} c="#3a5a7a" /><Island />
  <Toonify w={0.018}><Moai position={[0, 0.25, r.z]} walk={r.w} /></Toonify>
  <CameraRig t={prog(f, d)} from={[2.4, 2.0, 8]} to={[1.6, 1.8, 6.5]} look={[0, 2.8, 0]} fov={52} f={f} />
  <Post bloom={0.6} threshold={0.7} />
</>); };
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Day /><Ocean f={f} c="#2a7aa8" /><Island r={26} />
  <Toonify w={0.03}>{Array.from({length: 9}, (_, i) => { const a = (i / 9) * Math.PI * 2; return <Moai key={i} position={[Math.cos(a) * 18, 0.25, Math.sin(a) * 18]} rot={-a + Math.PI / 2} />; })}</Toonify>
  <CameraRig t={prog(f, d)} from={[0, 60, 80]} to={[0, 48, 64]} look={[0, 0, 0]} fov={46} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Day /><Ocean f={f} c="#2a7aa8" /><Island r={40} />
  <Toonify w={0.02}>{Array.from({length: 24}, (_, i) => <Moai key={i} position={[(random('mx' + i) - 0.5) * 40, 0.25, -random('mz' + i) * 30]} rot={(random('mr' + i) - 0.5) * 1.2} s={0.7 + random('mq' + i) * 0.5} />)}</Toonify>
  <CameraRig t={prog(f, d)} from={[-6, 4, 10]} to={[6, 5, 10]} look={[0, 2, -10]} fov={56} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Day /><Ocean f={f} c="#2a7aa8" /><Island />
  <Toonify w={0.02}><Moai position={[0, 0.25, -2]} s={2.1} /><P who="villager" act="look" t={sec(f)} position={[1.6, 0.25, 0.2]} rotation={-0.5} /></Toonify>
  <CameraRig t={prog(f, d)} from={[3, 1.4, 11]} to={[2.4, 1.2, 9]} look={[0, 4.4, -2]} fov={56} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Day /><Ocean f={f} c="#2a7aa8" /><Island />
  <Toonify w={0.02}><Moai position={[0, 0.25, -3]} s={1.3} />
    {[-2, -0.7, 0.7, 2].map((x, i) => <P key={x} who={i % 2 ? 'villager' : 'farmer'} act={i === 1 ? 'talk' : 'look'} t={sec(f) + i} position={[x, 0.25, 0]} rotation={Math.PI + (i - 1.5) * 0.2} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2, 8]} to={[0, 2.2, 6.6]} look={[0, 2, -3]} fov={52} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Sunset /><Ocean f={f} c="#3a5a7a" /><Island />
  <Toonify w={0.02}>
    <group position={[0, 0.9, -2]} rotation={[-Math.PI / 2, 0, 0.3]}><Moai position={[0, -2, 0]} s={1.2} /></group>
    {[-1.6, 1.6].map((x, i) => <P key={x} who="villager" act="look" t={sec(f) + i} position={[x, 0.25, 0.4]} rotation={Math.PI + (i ? -0.5 : 0.5)} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[3, 3, 5]} to={[1, 3.6, 4]} look={[0, 0.6, -2]} fov={50} f={f} />
  <Post bloom={0.6} threshold={0.7} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => { const r = rock(f); return (<>
  <Atmos bg="#0a1028" fog={0.01} /><Sky top="#04061a" low="#1a2a5a" /><Stars n={900} /><Night k={1.6} /><Ocean f={f} c="#0e1a34" /><Island />
  <Toonify w={0.02}><Moai position={[0, 0.25, -2 + r.z * 2]} walk={r.w} /></Toonify>
  <mesh position={[0, 2.4, -2 + r.z * 2]}><sphereGeometry args={[2.4, 20, 14]} /><meshBasicMaterial color="#7fe8ff" transparent opacity={0.12} depthWrite={false} toneMapped={false} /></mesh>
  <pointLight position={[0, 3, 0]} color="#7fe8ff" intensity={10} distance={10} />
  <CameraRig t={prog(f, d)} from={[3, 1.6, 6]} to={[2, 1.4, 4.6]} look={[0, 2.6, -2]} fov={52} f={f} />
  <Post bloom={1.3} threshold={0.45} />
</>); };
const Team: React.FC<{f: number; walk?: boolean}> = ({f, walk}) => { const r = walk ? rock(f) : {w: 0, z: 0}; const top: [number, number, number] = [r.w * 0.5, 3.6, -2 + r.z]; return (<>
  <Moai position={[0, 0.25, -2 + r.z]} walk={r.w} s={0.9} />
  <Rope a={top} b={[-3.2, 1.2, -1.4 + r.z]} /><Rope a={top} b={[3.2, 1.2, -1.4 + r.z]} /><Rope a={[0, 2.4, -2.5 + r.z]} b={[0, 1.2, -5.5 + r.z]} />
  {[[-3.4, -1.2, 1.2], [-4.2, -1.0, 1.3], [3.4, -1.2, -1.2], [4.2, -1.0, -1.3], [-0.3, -5.8, 0], [0.4, -6.4, 0]].map(([x, z, ry], i) => <P key={i} who={i % 2 ? 'modern' : 'modernF'} act={walk ? 'push' : 'idle'} t={sec(f) + i * 0.3} position={[x, 0.25, z + r.z]} rotation={(ry as number) + Math.PI / 2} />)}
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Day /><Ocean f={f} c="#2a7aa8" /><Island />
  <Toonify w={0.018}><Team f={f} /></Toonify>
  <CameraRig t={prog(f, d)} from={[5, 3, 6]} to={[4, 3.4, 5]} look={[0, 2, -2.5]} fov={52} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Day /><Ocean f={f} c="#2a7aa8" /><Island />
  <Toonify w={0.018}><Team f={f} walk /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.4, 7]} to={[0, 2.6, 6]} look={[0, 2.2, -2]} fov={52} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Sunset /><Ocean f={f} c="#3a5a7a" /><Island />
  <Toonify w={0.02}><Row f={f} walk={1} n={5} /></Toonify>
  <CameraRig t={prog(f, d)} from={[-5, 1.4, 6]} to={[-3, 1.6, 5]} look={[0, 3, -4]} fov={52} f={f} />
  <Post bloom={0.6} threshold={0.7} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Sunset /><Ocean f={f} c="#3a5a7a" /><Island />
  <Toonify w={0.02}><Row f={f} n={7} /></Toonify>
  <CameraRig t={smooth(prog(f, d, false))} from={[0, 1.4, 5]} to={[0, 5, 14]} look={[0, 3, -4]} fov={50} f={f} />
  <Post bloom={0.6} threshold={0.7} />
</>);
void lerp;

export const MOAI: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['BU TOSHLAR'], ['YURGAN!', '#ffcf4a']]} f={f} d={d} instant size={124} top={220} />,
    2: (f, d) => <Badge big="80 TONNA" small="ishonmaysizmi?" f={f} d={d} at={8} y={250} />,
    3: (f, d) => <Place text="PASXA OROLI · TINCH OKEANI" f={f} d={d} />,
    4: (f, d) => <Badge big="900+" small="tosh haykal" f={f} d={d} at={10} y={250} col="#7fe8ff" />,
    5: (f, d) => <Badge big="10 M · 80 T" small="eng kattasi" f={f} d={d} at={10} y={250} />,
    6: (f, d) => <Stamp text="G'ILDIRAK YO'Q" f={f} d={d} at={Math.round(d * 0.2)} y={300} size={90} />,
    7: (f, d) => <Title rows={[['QANDAY?', '#ffcf4a']]} f={f} d={d} top={260} size={140} />,
    8: (f, d) => <Stamp text="AFSONA" f={f} d={d} at={Math.round(d * 0.4)} y={300} size={130} col="#7fe8ff" />,
    9: (f, d) => <Place text="2012-YIL · TAJRIBA" f={f} d={d} />,
    10: (f, d) => <Badge big="18 KISHI" small="arqon bilan tebratdi" f={f} d={d} at={10} y={250} col="#7fe08a" />,
    11: (f, d) => <Stamp text="HAQIQAT!" f={f} d={d} at={Math.round(d * 0.4)} y={300} size={130} col="#2aa84a" />,
    12: (f, d) => <Title rows={[['AJOYIB-A?', '#ffcf4a']]} f={f} d={d} top={260} size={130} />,
  },
};
