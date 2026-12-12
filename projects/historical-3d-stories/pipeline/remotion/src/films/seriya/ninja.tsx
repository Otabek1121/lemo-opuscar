// 10-ninja: "ninjas never wore black" — 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Fire, Night, Sky, Stars} from '../kleopatra/shots';
import {Character} from './cast';
import {Badge, Hook, Place, ShotProps, Stamp, Story} from './Film';
import {Candle, CastleGate, Lantern, Pine, sec, smooth, WOODD} from './jp';
import tl from '../../../../../stories/10-ninja/timeline_uz.json';
import {Timeline} from '../../types';

export const Moon: React.FC<{position?: V3; r?: number}> = ({position = [6, 14, -40], r = 3.2}) => (
  <mesh position={position} userData={{noInk: true}}><circleGeometry args={[r, 40]} /><meshBasicMaterial color="#fff2c8" toneMapped={false} fog={false} /></mesh>
);
/** Thatched Japanese farmhouse. */
export const JHouse: React.FC<{position: V3; rot?: number; s?: number}> = ({position, rot = 0, s = 1}) => (
  <group position={position} rotation={[0, rot, 0]} scale={s}>
    <mesh position={[0, 0.9, 0]}><boxGeometry args={[3.6, 1.8, 2.6]} /><T c="#6a4a2e" /></mesh>
    <mesh position={[0, 0.9, 1.31]}><planeGeometry args={[2.6, 1.2]} /><T c="#e8dcbc" /></mesh>
    <mesh position={[0, 2.5, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.35, 1, 1]}><coneGeometry args={[2.7, 1.9, 4]} /><T c="#9a7a48" /></mesh>
  </group>
);
const Mount: React.FC<{position: V3; s?: number; c?: string}> = ({position, s = 1, c = '#3a6a44'}) => (
  <mesh position={position} scale={[s * 1.4, s, s * 1.4]}><coneGeometry args={[6, 7, 7]} /><T c={c} /></mesh>
);
export const Grass: React.FC<{c?: string}> = ({c = '#4a7a3e'}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c={c} /></mesh>
);
/** Kabuki stage: wooden floor, painted pine backdrop, striped side curtain, footlights. */
const Stage: React.FC<{f: number}> = ({f}) => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[14, 8]} /><T c="#b07a44" /></mesh>
  <mesh position={[0, 3, -3]}><planeGeometry args={[14, 6]} /><T c="#e8d8a8" /></mesh>
  <Pine position={[0, 0, -2.9]} s={1.4} />
  <Pine position={[-3.5, 0, -2.9]} s={1} /><Pine position={[3.6, 0, -2.9]} s={1.1} />
  {['#141414', '#c8642a', '#2a5a3a'].map((c, i) => <mesh key={i} position={[-6.4 + i * 0.5, 3, -1]}><boxGeometry args={[0.5, 6, 0.1]} /><T c={c} /></mesh>)}
  {['#141414', '#c8642a', '#2a5a3a'].map((c, i) => <mesh key={'r' + i} position={[5.4 + i * 0.5, 3, -1]}><boxGeometry args={[0.5, 6, 0.1]} /><T c={c} /></mesh>)}
  <mesh position={[0, 6, 0]}><boxGeometry args={[14, 0.6, 0.4]} /><T c={WOODD} /></mesh>
  {[-4, -2, 0, 2, 4].map((x) => <Lantern key={x} position={[x, 5.2, 0.2]} s={0.6} f={f} />)}
  <hemisphereLight args={['#ffe0b0', '#2a1408', 0.6]} />
  <spotLight position={[0, 7, 6]} angle={0.6} penumbra={0.5} intensity={90} color="#ffd8a0" />
</>);
const Audience: React.FC<{f: number}> = ({f}) => (<>
  {[-2.4, -0.8, 0.8, 2.4].map((x, i) => <Character key={x} who={i % 2 ? 'kimonoF' : 'villager'} act="idle" t={sec(f) + i} position={[x, -0.4, 4.2]} rotation={Math.PI} />)}
</>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0c1226" fog={0.02} />
  <Night k={1.2} /><Stars n={600} /><Moon />
  <Toonify w={0.014}>
    <group position={[0, -2.4, -2]}><CastleGate /></group>
    <Character who="ninja" act="crouch" t={sec(f)} position={[0.4, 0.0, -1.2]} rotation={0.3} held="sword" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.6, 1.4, 4.2]} to={[0.5, 1.0, 3.0]} look={[0.3, 0.6, -1.2]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.7} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a0c06" fog={0.02} />
  <Toonify w={0.014}><Stage f={f} />
    <Character who="ninja" act="sword" t={sec(f)} position={[0, 0, 0]} rotation={0} held="sword" />
    <Audience f={f} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.4, 9.5]} to={[0, 2.0, 7.6]} look={[0, 1.6, 0]} fov={42} f={f} />
  <Post bloom={0.9} threshold={0.75} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#c8dce0" fog={0.012} />
  <Sky top="#6a9ac8" mid="#b8d4e0" low="#eef2e8" />
  <hemisphereLight args={['#ffffff', '#3a4a30', 0.9]} /><directionalLight position={[5, 10, 6]} intensity={1.4} color="#fff0d8" />
  <Toonify w={0.012}><Grass />
    <Mount position={[-14, 3, -40]} s={1.4} c="#4a7a5a" /><Mount position={[10, 2.5, -45]} s={1.6} c="#3a6a54" /><Mount position={[-2, 2, -60]} s={2} c="#5a7a7a" />
    <JHouse position={[-3, 0, -6]} rot={0.3} /><JHouse position={[2.8, 0, -8]} rot={-0.4} /><JHouse position={[0, 0, -13]} rot={0.1} />
    <Pine position={[-6, 0, -3]} s={1.2} /><Pine position={[5.5, 0, -4]} /><Pine position={[4, 0, -14]} s={1.3} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 5, 8]} to={[0, 3.6, 4]} look={[0, 1.5, -12]} fov={45} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#d8c8a8" fog={0.03} />
  <hemisphereLight args={['#fff0d0', '#3a2a1a', 0.9]} /><directionalLight position={[3, 8, 5]} intensity={1.4} color="#ffe0b0" />
  <Toonify w={0.014}><Grass c="#a08a5a" />
    <JHouse position={[-3.5, 0, -4]} rot={0.4} />
    <Character who="villager" act="look" t={sec(f)} position={[0, 0, 0]} rotation={0.2} />
    <Character who="ninja" act="idle" t={sec(f)} position={[1.6, 0, -1.5]} rotation={-0.3} scale={smooth(1 - prog(f, d, false) * 2) * 0.999 + 0.001} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.2, 1.7, 4.4]} to={[0.6, 1.6, 3.2]} look={[0.3, 1.2, -0.5]} fov={42} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#e0c898" fog={0.02} />
  <Sky top="#7aa0c8" mid="#e8c898" low="#f4e0b8" />
  <hemisphereLight args={['#fff0d0', '#3a2a1a', 0.9]} /><directionalLight position={[3, 8, 5]} intensity={1.4} color="#ffe0b0" />
  <Toonify w={0.014}><Grass c="#a89a6a" />
    <group position={[0, 0, -7]}><CastleGate /></group>
    <Character who="kimonoM" act="walk" t={sec(f)} position={[-0.8, 0, lerp(1, -4.6, t)]} rotation={Math.PI} />
    <Character who="villager" act="walk" t={sec(f) + 0.4} position={[0.8, 0, lerp(2.2, -3.4, t)]} rotation={Math.PI} held="scroll" />
    <Character who="samurai" act="sword" t={sec(f)} position={[2.4, 0, -5.6]} rotation={-0.4} held="spear" />
  </Toonify>
  <CameraRig t={t} from={[0, 2.2, 6]} to={[0, 2.0, 4.5]} look={[0, 1.8, -5]} fov={45} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>); };
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140c06" fog={0.05} />
  <hemisphereLight args={['#ffcf9a', '#0a0604', 0.35]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#6a4a2a" /></mesh>
  <mesh position={[0, 1.5, -1.6]}><boxGeometry args={[6, 3, 0.2]} /><T c="#e8dcbc" /></mesh>
  <Toonify w={0.014}>
    <Character who="villager" act="crouch" t={sec(f)} position={[0, 0, 0]} rotation={0.2} held="scroll" />
    <Candle position={[0.7, 0, 0.5]} f={f} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.6, 1.3, 3.6]} to={[0.3, 1.1, 2.6]} look={[0.2, 0.8, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a0c04" fog={0.025} />
  <Sky top="#1a0606" mid="#7a2a10" low="#e0601a" />
  <hemisphereLight args={['#ff9a5a', '#1a0604', 0.6]} />
  <Toonify w={0.014}><Grass c="#3a2a1a" />
    <JHouse position={[-3, 0, -6]} rot={0.3} /><JHouse position={[3, 0, -8]} rot={-0.4} /><JHouse position={[0, 0, -14]} />
    <Fire position={[-3, 3.2, -6]} f={f} s={3} power={2} /><Fire position={[3, 3.2, -8]} f={f + 7} s={3} power={2} /><Fire position={[0, 3.2, -14]} f={f + 13} s={3.5} power={2} />
    <Character who="samurai" act="torch" t={sec(f)} position={[1.2, 0, -1]} rotation={Math.PI - 0.3} held="torch" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[-1, 2.6, 9]} to={[-0.6, 2.2, 7]} look={[0, 1.8, -8]} fov={45} f={f} shake={0.02} />
  <Post bloom={1.2} threshold={0.6} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#1a2a40" fog={0.04} />
  <Night k={2.2} /><pointLight position={[1, 3, 2]} color="#9ab8ff" intensity={25} distance={12} /><Moon position={[-8, 16, -50]} />
  <Toonify w={0.014}><Grass c="#2e4a34" />
    {[-4, -2.5, 3, 4.6, -5.5, 5.8].map((x, i) => <Pine key={i} position={[x, 0, -2 - i * 2.4]} s={1.3} />)}
    <Character who="ninja" act="jog" t={sec(f)} position={[0.2, 0, lerp(-6, 0, t)]} rotation={0} />
    <Character who="samurai" act="jog" t={sec(f) + 0.3} position={[-0.6, 0, lerp(-7.6, -1.6, t)]} rotation={0} />
  </Toonify>
  <CameraRig t={t} from={[1.4, 1.8, 4]} to={[1.0, 1.6, 4.6]} look={[0, 1.2, -3]} fov={45} f={f} />
  <Post bloom={0.9} threshold={0.7} />
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1a0c" fog={0.03} />
  <hemisphereLight args={['#ffe0b0', '#2a1408', 0.7]} /><spotLight position={[0, 7, 4]} angle={0.5} penumbra={0.6} intensity={80} color="#ffd8a0" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#c8a868" /></mesh>
  <mesh position={[0, 2.5, -2.5]}><planeGeometry args={[10, 5]} /><T c="#d8b050" /></mesh>
  <Toonify w={0.014}>
    <Pine position={[-2.5, 0, -2.4]} s={1.1} /><Pine position={[2.5, 0, -2.4]} s={1.1} />
    <Character who="samurai" act="idle" t={sec(f)} position={[0, 0, -0.8]} rotation={0} held="sword" />
    <Character who="kimonoM" act="crouch" t={sec(f)} position={[-1.6, 0, 1]} rotation={-0.6} />
    <Character who="kimonoM" act="crouch" t={sec(f) + 1} position={[1.6, 0, 1]} rotation={0.6} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.2, 6]} to={[0, 1.4, 4.6]} look={[0, 1.4, -0.8]} fov={42} f={f} />
  <Post bloom={0.8} threshold={0.75} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a0c06" fog={0.02} />
  <Toonify w={0.014}><Stage f={f} />
    <Character who="kabuki" act="talk" t={sec(f)} position={[0.6, 0, 0.4]} rotation={-0.2} />
    <Character who="ninja" act="crouch" t={sec(f)} position={[-1.0, 0, -0.6]} rotation={0.4} held="scroll" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.8, 1.8, 6]} to={[0.2, 1.6, 4.4]} look={[0, 1.2, 0]} fov={42} f={f} />
  <Post bloom={0.9} threshold={0.75} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#1a0c06" fog={0.02} />
  <Toonify w={0.014}><Stage f={f} />
    <Character who="kabuki" act="hit" t={Math.max(0, sec(f) - 1.5)} position={[1.0, 0, 0]} rotation={-0.5} />
    <Character who="ninja" act={t > 0.35 ? 'swing' : 'sword'} t={Math.max(0, sec(f) - 1.1)} position={[-0.4, 0, 0.2]} rotation={0.7} held="sword" />
    <Audience f={f} />
  </Toonify>
  <CameraRig t={t} from={[0, 2.2, 9]} to={[0, 1.9, 7.4]} look={[0, 1.4, 0]} fov={42} f={f} />
  <Post bloom={0.9} threshold={0.75} />
</>); };
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0c1226" fog={0.02} />
  <Night k={1.8} /><Stars n={600} /><Moon position={[3, 15, -40]} r={2.6} /><pointLight position={[1.5, 2.5, 2.5]} color="#9ab8ff" intensity={20} distance={8} />
  <Toonify w={0.014}><Grass c="#1e2a2a" />
    <Character who="ninja" act="sword" t={sec(f)} position={[0, 0, 0]} rotation={0} held="sword" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 1.3, 4.2]} to={[0.2, 1.3, 3.2]} look={[0, 1.15, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.7} />
</>);

export const NINJA: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <><Hook rows={[['QORA KIYIM?']]} f={f} d={d} instant size={130} /><Stamp text="YOLG'ON" f={f} d={d} at={1.2} y={420} size={130} /></>,
    2: (f, d) => <Hook rows={[['TEATR', '#ffcf4a'], ['IXTIROSI']]} f={f} d={d} top={230} size={120} />,
    3: (f, d) => <Place text="IGA · KOGA · XV ASR" f={f} d={d} />,
    4: (f, d) => <Badge big="JOSUS" small="qotil emas" f={f} d={d} at={1.4} y={250} />,
    5: (f, d) => <Badge big="NIQOB" small="rohib · savdogar · dehqon" f={f} d={d} at={0.4} y={250} col="#9ad06a" />,
    6: (f, d) => <Stamp text="TIRIK QAYT" f={f} d={d} at={1.2} y={300} size={110} col="#ffcf4a" />,
    7: (f, d) => <Badge big="1581" small="Iga yonmoqda" f={f} d={d} at={0.2} y={250} col="#ff8a5a" />,
    8: (f, d) => <Badge big="1582" small="Xattori Xanzo" f={f} d={d} at={0.6} y={250} />,
    9: (f, d) => <Hook rows={[['SYOGUN', '#ffcf4a'], ['TOKUGAVA']]} f={f} d={d} top={230} size={120} />,
    10: (f, d) => <Badge big="KUROKO" small="«ko'rinmas» xodimlar" f={f} d={d} at={1.6} y={250} />,
    12: (f, d) => <Hook rows={[['SIZ-CHI?', '#ffcf4a']]} f={f} d={d} top={250} size={150} />,
  },
};
