// 27-bermuda: Flight 19, 1945 — mystery series, 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Night, Sky, Stars, Warm} from '../kleopatra/shots';
import {Character as P} from './cast';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {Ocean, Radar, Sheet} from './nlo';
import {sec, smooth} from './jp';
import {Boat, Compass, ease01, Prop, Storm, triangleTex} from './mystery';
import tl from '../../../../../stories/27-bermuda/timeline_uz.json';
import {Timeline} from '../../types';

type V3 = [number, number, number];
const FORM: V3[] = [[0, 0, 0], [-2.4, 0.3, 2.6], [-2.4, -0.2, -2.6], [-4.8, 0.5, 5.2], [-4.8, -0.3, -5.2]];
const Flight: React.FC<{f: number; x?: number; y?: number; n?: number; s?: number}> = ({f, x = 0, y = 6, n = 5, s = 1}) => (<>
  {FORM.slice(0, n).map((p, i) => <Prop key={i} position={[x + p[0] * s, y + p[1] * s + Math.sin(f * 0.05 + i) * 0.1, p[2] * s]} s={s} f={f + i * 3} rot={[Math.sin(f * 0.04 + i) * 0.05, 0, 0]} />)}
</>);
const Day: React.FC = () => (<><Atmos bg="#9ac0e0" fog={0.008} /><Sky top="#3a78c0" low="#d8e8f0" /><Warm k={1.1} /></>);
const Gloom: React.FC = () => (<><Atmos bg="#3a4450" fog={0.02} /><Sky top="#1a2028" low="#5a6470" /><Night k={1.8} /><hemisphereLight args={['#a0b0c0', '#101418', 0.5]} /></>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Day /><Ocean f={f} c="#2a6a9a" />
  <Toonify w={0.012}><Flight f={f} x={sec(f) * 2} /></Toonify>
  <CameraRig t={prog(f, d)} from={[14, 10, 22]} to={[11, 9, 18]} look={[0, 6, -1]} fov={46} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => { const fade = ease01(f, d * 0.4, d * 0.9); return (<>
  <Gloom /><Ocean f={f} c="#1a3448" /><Storm f={f} y={12} />
  <Toonify w={0.012}><Boat position={[-4 + sec(f) * 1.5, 7 - fade * 0.5, -fade * 30]} f={f} s={1 - fade * 0.5} /></Toonify>
  <CameraRig t={prog(f, d)} from={[2, 7, 14]} to={[2, 7.4, 16]} look={[-1, 6, -4]} fov={46} f={f} />
  <Post bloom={0.6} threshold={0.7} />
</>); };
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Day />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><T c="#8a9a6a" /></mesh>
  <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 200]} /><T c="#5a5a5a" /></mesh>
  <Toonify w={0.014}>
    {[-4.5, 0, 4.5].map((x, i) => <Prop key={x} position={[x, 0.75, -6 - i * 2]} rot={[0, Math.PI / 2, 0]} f={0} />)}
    {[0, 1, 2].map((i) => <P key={i} who="pilot" act="walk" t={sec(f) + i * 0.4} position={[-1.2 + i * 1.2, 0, 2 - sec(f) * 0.9]} rotation={Math.PI} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[3, 2.6, 9]} to={[2, 2.4, 7.4]} look={[0, 1.2, -4]} fov={50} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a1e22" fog={0} /><hemisphereLight args={['#c0d0e0', '#101010', 0.6]} /><pointLight position={[0, 1, 3]} intensity={6} color="#ffd8a0" />
  <mesh position={[0, 0, -0.3]}><boxGeometry args={[6, 4, 0.2]} /><T c="#2a3036" /></mesh>
  <Compass position={[-0.4, 0.2, 0]} f={f} crazy={ease01(f, 6, 30)} />
  <Compass position={[1.9, -0.9, 0]} f={f + 50} crazy={ease01(f, 20, 44)} s={0.6} />
  <CameraRig t={prog(f, d)} from={[0, 0, 4.6]} to={[-0.3, 0.2, 3.4]} look={[-0.2, 0, 0]} fov={46} f={f} shake={0.02} />
  <Post bloom={0.6} threshold={0.7} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Gloom /><Ocean f={f} c="#1f3a50" />
  <Toonify w={0.012}><Flight f={f} x={sec(f) * 2} y={8} s={0.8} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 18, 6]} to={[0, 22, 8]} look={[0, 0, -6]} fov={52} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => { const gone = ease01(f, d * 0.45, d * 0.75); return (<>
  <Atmos bg="#0a1410" fog={0} /><hemisphereLight args={['#c0ffd0', '#000', 0.5]} />
  <Radar f={f} s={1.6} blips={gone < 1 ? ([[0.6, 0.7], [0.66, 0.72], [0.55, 0.74], [0.62, 0.78], [0.7, 0.76]] as [number, number][]).map(([a, r]) => [a, r * (1 - gone * 0.2)] as [number, number]) : []} />
  <CameraRig t={prog(f, d)} from={[0, 0, 5.4]} to={[0, 0, 4.4]} look={[0, 0, 0]} fov={48} f={f} />
  <Post bloom={1.2} threshold={0.45} />
</>); };
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a2a3a" fog={0.012} /><Sky top="#1a1430" mid="#4a2a4a" low="#d0603a" /><Night k={1.4} /><Ocean f={f} c="#241c30" />
  <Toonify w={0.012}><Boat position={[lerp(-6, 6, prog(f, d, false)), 8, 0]} f={f} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 7, 20]} to={[2, 8, 17]} look={[0, 8, 0]} fov={46} f={f} />
  <Post bloom={0.8} threshold={0.6} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => { const fire = ease01(f, d * 0.25, d * 0.4) * (1 - ease01(f, d * 0.6, d * 0.95)); return (<>
  <Atmos bg="#0a0e18" fog={0.01} /><Sky top="#04060c" low="#1a2030" /><Stars n={500} /><Night k={1.6} /><Ocean f={f} c="#101a28" />
  <Toonify w={0.014}><group position={[0, 0, 2]}>
    <mesh position={[0, 0.5, 0]}><boxGeometry args={[7, 1.2, 1.6]} /><T c="#3a3a40" /></mesh>
    <mesh position={[1, 1.6, 0]}><boxGeometry args={[2, 1.2, 1.2]} /><T c="#d0d0c8" /></mesh>
    <mesh position={[-1, 2.4, 0]}><cylinderGeometry args={[0.3, 0.3, 1.6, 10]} /><T c="#2a2a2a" /></mesh>
    <P who="soldier" act="point" t={sec(f)} position={[2.5, 1.1, 0.3]} rotation={Math.PI * 0.9} scale={0.6} />
  </group></Toonify>
  {fire > 0 ? <group position={[-8, 12, -30]}><mesh><sphereGeometry args={[1.6 * fire + 0.2, 16, 12]} /><meshBasicMaterial color="#ffb040" toneMapped={false} /></mesh><pointLight intensity={60 * fire} distance={80} color="#ff8a30" /></group> : null}
  <CameraRig t={prog(f, d)} from={[6, 2.4, 9]} to={[5, 2.6, 8]} look={[-4, 6, -20]} fov={52} f={f} />
  <Post bloom={1.3} threshold={0.45} />
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => { const tex = React.useMemo(() => triangleTex(), []); return (<>
  <Atmos bg="#0a1a2a" fog={0} /><hemisphereLight args={['#ffffff', '#000', 1]} />
  <Sheet tex={tex} position={[0, 0, 0]} w={4} h={4} />
  <CameraRig t={prog(f, d)} from={[0, -0.3, 9.6]} to={[0.2, -0.2, 8.0]} look={[0.1, -0.2, 0]} fov={46} f={f} />
  <Post bloom={0.5} threshold={0.7} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Gloom /><Ocean f={f} c="#1a3040" /><Storm f={f} y={14} n={20} />
  <Toonify w={0.012}>{[[-6, 5, -10], [4, 7, -16], [-2, 4, -24], [8, 6, -30]].map((p, i) => <Prop key={i} position={[p[0] + sec(f) * 1.5, p[1], p[2]]} f={f} s={0.9} rot={[0, 0.3 * i, 0]} />)}</Toonify>
  <CameraRig t={prog(f, d)} from={[0, 4, 8]} to={[0, 5, 6]} look={[0, 5, -16]} fov={52} f={f} />
  <Post bloom={0.5} threshold={0.7} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => { const flash = (f % 40 < 3) ? 1 : 0; return (<>
  <Atmos bg={flash ? '#c8d0e0' : '#262c36'} fog={0.02} /><Sky top="#10141c" low="#3a4250" /><Night k={1.6 + flash * 3} /><Ocean f={f * 2} c="#142430" /><Storm f={f} y={10} n={40} col="#2a3038" />
  <CameraRig t={prog(f, d)} from={[0, 2.4, 8]} to={[0, 2, 5]} look={[0, 4, -16]} fov={54} f={f} shake={0.03} />
  <Post bloom={0.8} threshold={0.6} />
</>); };
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#5a3a3a" fog={0.014} /><Sky top="#2a1a3a" mid="#7a3a4a" low="#f0904a" /><Warm k={0.8} /><Ocean f={f} c="#3a2a3a" />
  <Toonify w={0.012}><Flight f={f} x={sec(f) * 1.5} /></Toonify>
  <CameraRig t={smooth(prog(f, d, false))} from={[-8, 6, 6]} to={[-16, 8, 14]} look={[0, 6, 0]} fov={46} f={f} />
  <Post bloom={0.8} threshold={0.6} />
</>);

export const BERMUDA: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['5 SAMOLYOT', '#7fe8ff'], ['14 UCHUVCHI'], ['QAYTMADI', '#ff5a4a']]} f={f} d={d} instant size={118} top={210} />,
    2: (f, d) => <Title rows={[['QIDIRUVCHI', '#ffcf4a'], ["HAM G'OYIB"]]} f={f} d={d} top={250} size={112} />,
    3: (f, d) => <Place text="FLORIDA · 5-DEKABR · 1945" f={f} d={d} />,
    4: (f, d) => <Stamp text="KOMPAS ISHLAMAYDI" f={f} d={d} at={Math.round(d * 0.45)} y={300} size={72} />,
    5: (f, d) => <Title rows={[['QAYERDAMIZ?', '#7fe8ff']]} f={f} d={d} top={260} size={118} />,
    6: (f, d) => <Stamp text="SUKUNAT" f={f} d={d} at={Math.round(d * 0.75)} y={300} size={130} />,
    7: (f, d) => <Badge big="13" small="kishilik Mariner" f={f} d={d} at={10} y={250} />,
    8: (f, d) => <Badge big="OLOV" small="osmonda" f={f} d={d} at={Math.round(d * 0.35)} y={250} col="#ff8a30" />,
    9: (f, d) => <Title rows={[['BERMUD'], ['UCHBURCHAGI', '#ff5a4a']]} f={f} d={d} top={230} size={112} />,
    10: (f, d) => <Badge big="100+" small="kema va samolyot" f={f} d={d} at={10} y={250} col="#7fe8ff" />,
    11: (f, d) => <Badge big="QOLDIQ: 0" small="hech narsa topilmadi" f={f} d={d} at={Math.round(d * 0.4)} y={250} col="#ff5a4a" />,
    12: (f, d) => <Title rows={[['SIZ'], ['UCHARMIDINGIZ?', '#7fe8ff']]} f={f} d={d} top={240} size={92} />,
  },
};
