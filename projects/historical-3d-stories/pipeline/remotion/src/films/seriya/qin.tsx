// 25-qin: Qin Shi Huang's sealed tomb, mercury rivers, terracotta army — mystery series, 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Night, Sky, Stars, Warm} from '../kleopatra/shots';
import {Character as P} from './cast';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {sec, smooth} from './jp';
import {Army, CLAY, Elixir, Hall, Mercury, Mound, Warrior, ease01} from './mystery';
import tl from '../../../../../stories/25-qin/timeline_uz.json';
import {Timeline} from '../../types';

const Dusk: React.FC = () => (<><Atmos bg="#3a1e1a" fog={0.012} /><Sky top="#1a0e18" mid="#6a2a20" low="#e0703a" /><Warm k={0.9} /></>);
const Ground: React.FC<{c?: string}> = ({c = '#7a6a3a'}) => <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><T c={c} /></mesh>;
const Pit: React.FC = () => (<>
  <Atmos bg="#3a2a1e" fog={0.02} /><hemisphereLight args={['#ffe0b0', '#3a2410', 0.9]} /><directionalLight position={[4, 10, 6]} intensity={1.6} color="#ffe0b8" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 80]} /><T c="#8a6a48" /></mesh>
  {[-1, 1].map((k) => <mesh key={k} position={[k * 4.6, 0.6, -6]}><boxGeometry args={[0.8, 1.2, 30]} /><T c="#7a5a3a" /></mesh>)}
</>);
const Chamber: React.FC<{f: number}> = ({f}) => (<>
  <Atmos bg="#05070c" fog={0.04} /><hemisphereLight args={['#8aa0c0', '#000', 0.6]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><T c="#2a2620" /></mesh>
  <Mercury f={f} position={[-2, 0.03, -6]} rot={0.15} /><Mercury f={f + 40} position={[2.4, 0.03, -6]} rot={-0.2} /><Mercury f={f + 80} w={2.6} len={10} position={[0, 0.035, -4]} rot={Math.PI / 2} />
  <pointLight position={[0, 4, 0]} color="#bcd0ff" intensity={14} distance={20} />
  {[[-5, -2], [5, -3], [-5, -10], [5, -11]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh position={[0, 1, 0]}><cylinderGeometry args={[0.1, 0.12, 2, 8]} /><T c="#4a3a2a" /></mesh><mesh position={[0, 2.1, 0]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color="#ffb050" toneMapped={false} /></mesh><pointLight position={[0, 2.1, 0]} color="#ff9a40" intensity={3} distance={6} /></group>)}
</>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Dusk /><Ground c="#5a5a2a" />
  <Toonify w={0.02}><Mound position={[0, 0, -10]} s={1.4} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2, 14]} to={[0, 3, 9]} look={[0, 3, -10]} fov={50} f={f} />
  <Post bloom={0.8} threshold={0.6} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Chamber f={f} />
  <CameraRig t={prog(f, d)} from={[0, 3.4, 6]} to={[0, 1.6, 3]} look={[0, 0, -6]} fov={52} f={f} />
  <Post bloom={1.4} threshold={0.45} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Dusk /><Ground c="#8a7a5a" />
  <Toonify w={0.02}><Hall position={[0, 0, -4]} /><P who="kimonoM" act="formal" t={sec(f)} position={[0, 0.4, -1.8]} rotation={0} /></Toonify>
  <CameraRig t={prog(f, d)} from={[3, 1.8, 6]} to={[1.2, 1.7, 3.4]} look={[0, 1.6, -2]} fov={44} f={f} />
  <Post bloom={0.6} threshold={0.7} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a140e" fog={0.03} /><hemisphereLight args={['#ffd0a0', '#200c06', 0.7]} /><pointLight position={[1, 2.6, 1.5]} color="#ffb060" intensity={10} distance={8} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#4a2a1a" /></mesh>
  <mesh position={[0, 0.8, 0]}><boxGeometry args={[2, 0.1, 1.2]} /><T c="#6a1a14" /></mesh>
  <Elixir position={[0.3, 0.98, 0.2]} f={f} />
  <Toonify w={0.012}><P who="kimonoM" act="look" t={sec(f)} position={[-0.5, 0, -0.9]} rotation={0.3} /></Toonify>
  <CameraRig t={prog(f, d)} from={[1.4, 1.9, 2.8]} to={[1.0, 1.6, 2.0]} look={[0, 1.0, -0.2]} fov={44} f={f} />
  <Post bloom={1.0} threshold={0.55} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#c8a070" fog={0.012} /><Sky top="#6a90c0" low="#e8c890" /><Warm k={1.1} /><Ground />
  <Toonify w={0.02}><Mound position={[0, 0, -14]} s={1.6} />
    {Array.from({length: 7}, (_, i) => <P key={i} who={i % 2 ? 'villager' : 'farmer'} act={i % 3 ? 'walk' : 'push'} t={sec(f) + i * 0.6} position={[-4 + i * 1.3 + Math.sin(i) * 0.3, 0, -3 - (i % 3) * 1.4 - sec(f) * 0.3 * (i % 2 ? 1 : -1)]} rotation={Math.PI} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.4, 6]} to={[0, 4, 8]} look={[0, 2, -10]} fov={52} f={f} />
  <Post bloom={0.5} threshold={0.75} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => { const up = ease01(f, d * 0.35, d * 0.8); return (<>
  <Atmos bg="#c8b080" fog={0.015} /><Sky top="#7aa0c8" low="#f0d8a0" /><Warm k={1.1} /><Ground c="#9a8050" />
  <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.3, 24]} /><meshBasicMaterial color="#2a1a0e" /></mesh>
  <Toonify w={0.016}>
    <Warrior position={[0.1, lerp(-1.6, -0.6, up), 0]} rot={0.4} />
    <P who="farmer" act="crouch" t={sec(f)} position={[-1.6, 0, 0.6]} rotation={1.2} />
    <P who="villager" act={up > 0.5 ? 'point' : 'look'} t={sec(f)} position={[1.7, 0, 0.4]} rotation={-1.3} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.8, 4.6]} to={[0, 2.0, 3.2]} look={[0, 0.6, 0]} fov={44} f={f} />
  <Post bloom={0.5} threshold={0.75} />
</>); };
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Pit />
  <Toonify w={0.012}><Army rows={9} cols={7} on={ease01(f, 0, d * 0.6)} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.4, 5]} to={[0, 9, 8]} look={[0, 0.6, -6]} fov={50} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => (<>
  <Pit />
  <Toonify w={0.012}><Army rows={3} cols={9} gap={0.9} /></Toonify>
  <CameraRig t={prog(f, d)} from={[-3, 1.9, 3.0]} to={[3, 1.9, 3.0]} look={[-1, 1.5, 0]} lookTo={[2, 1.5, -0.4]} fov={40} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Chamber f={f} />
  <Toonify w={0.014}><Hall position={[0, 0, -12]} s={0.8} /><Army rows={2} cols={6} gap={1.2} c="#7a4a2a" /></Toonify>
  <CameraRig t={prog(f, d)} from={[4, 5, 7]} to={[-2, 3.6, 5]} look={[0, 0.4, -6]} fov={52} f={f} />
  <Post bloom={1.4} threshold={0.45} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#c8b890" fog={0.012} /><Sky top="#6a90c0" low="#e8d8b0" /><Warm k={1.1} /><Ground c="#8a7a48" />
  <Toonify w={0.018}><Mound position={[0, 0, -16]} s={1.6} /><P who="modern" act="look" t={sec(f)} position={[0.4, 0, 0]} rotation={-0.4} /></Toonify>
  <group position={[-0.1, 0.9, 0.45]} rotation={[0.3, 0, 0]}><mesh><boxGeometry args={[0.2, 0.32, 0.06]} /><T c="#e0c030" /></mesh><mesh position={[0, 0.05, 0.035]}><planeGeometry args={[0.14, 0.12]} /><meshBasicMaterial color={f % 20 < 10 ? '#ff3a2a' : '#4aff8a'} toneMapped={false} /></mesh></group>
  <CameraRig t={prog(f, d)} from={[2.2, 1.6, 3.8]} to={[1.6, 1.5, 3.0]} look={[0, 1.1, 0]} fov={46} f={f} />
  <Post bloom={0.7} threshold={0.6} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0e1020" fog={0.012} /><Sky top="#05060f" mid="#141a3a" low="#2a2a4a" /><Stars n={600} /><Night k={2.4} /><Ground c="#3a3a30" /><pointLight position={[0, 3, 2]} color="#ffb060" intensity={8} distance={10} />
  <Toonify w={0.02}><Mound position={[0, 0, -10]} s={1.4} /></Toonify>
  <mesh position={[0, 1.4, -1]}><boxGeometry args={[3, 2.8, 0.4]} /><T c="#3a3a40" /></mesh>
  <mesh position={[0, 1.4, -0.78]}><boxGeometry args={[0.6, 0.6, 0.1]} /><T c="#a8201a" /></mesh>
  <CameraRig t={prog(f, d)} from={[0, 1.8, 6]} to={[0, 1.6, 4]} look={[0, 2, -4]} fov={50} f={f} />
  <Post bloom={0.7} threshold={0.6} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Pit />
  <Toonify w={0.012}><Army rows={8} cols={7} /></Toonify>
  <CameraRig t={smooth(prog(f, d, false))} from={[0, 1.4, 3]} to={[0, 6, 10]} look={[0, 1.2, -6]} fov={50} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);

export const QIN: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['2000 YIL', '#ffcf4a'], ['HECH KIM'], ['OCHMAGAN']]} f={f} d={d} instant size={124} top={210} />,
    2: (f, d) => <Title rows={[['SIMOB', '#cfe0ff'], ['DARYOLARI']]} f={f} d={d} top={260} size={118} />,
    3: (f, d) => <Place text="XITOY · MIL. AVV. 210-YIL" f={f} d={d} />,
    4: (f, d) => <Stamp text="SIMOB = DORI?" f={f} d={d} at={Math.round(d * 0.4)} y={280} size={84} col="#cfe0ff" />,
    5: (f, d) => <Badge big="700 000" small="kishi · ~40 yil" f={f} d={d} at={10} y={250} />,
    6: (f, d) => <Place text="SIAN · 1974-YIL" f={f} d={d} />,
    7: (f, d) => <Badge big="8000" small="loy askar" f={f} d={d} at={Math.round(d * 0.45)} y={250} col="#ff9a5a" />,
    8: (f, d) => <Stamp text="BIR XILI YO'Q" f={f} d={d} at={Math.round(d * 0.4)} y={300} size={96} />,
    9: (f, d) => <Badge big="Hg" small="simob daryolari" f={f} d={d} at={Math.round(d * 0.35)} y={250} col="#cfe0ff" />,
    10: (f, d) => <Badge big="SIMOB ↑" small="me'yordan yuqori" f={f} d={d} at={Math.round(d * 0.45)} y={250} col="#ff6a5a" />,
    11: (f, d) => <Stamp text="YOPIQ" f={f} d={d} at={Math.round(d * 0.3)} y={300} size={150} />,
    12: (f, d) => <Title rows={[['SIZ'], ['KIRARMIDINGIZ?', '#ffcf4a']]} f={f} d={d} top={240} size={110} />,
  },
};
