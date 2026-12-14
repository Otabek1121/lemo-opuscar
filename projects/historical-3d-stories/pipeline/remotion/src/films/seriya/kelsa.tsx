// 24-kelsa: "if they come" — utopia vs dystopia, Fermi paradox, dark forest — UFO series ep.5, 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Galley, Night, Sea, Sky, Stars} from '../kleopatra/shots';
import {Character as Modern} from './cast';
import {Day} from './jaloliddin';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {Alien, appear, DarkForest, Dish, Earth, Eyes, Galaxy, NightCity, RuinCity, Saucer, UFO_CYAN, UtopiaCity, Waves} from './nlo';
import {clamp01, sec, smooth} from './jp';
import tl from '../../../../../stories/24-kelsa/timeline_uz.json';
import {Timeline} from '../../types';

const Space: React.FC = () => (<><Atmos bg="#02030a" fog={0} /><Stars n={1400} /><hemisphereLight args={['#c8d8ff', '#000', 0.9]} /><directionalLight position={[-6, 3, 5]} intensity={1.6} /></>);
const Fleet: React.FC<{f: number; n?: number; y?: number; dark?: boolean; glow?: string; spread?: number}> = ({f, n = 14, y = 10, dark, glow, spread = 1}) => (<>
  {Array.from({length: n}, (_, i) => <Saucer key={i} position={[(((i * 37) % 13) - 6) * 3.2 * spread, y + (i % 4) * 2.4, -8 - ((i * 17) % 9) * 4]} s={0.9 + (i % 3) * 0.5} f={f + i * 7} dark={dark} glow={glow} />)}
</>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a2a4a" fog={0.008} /><Sky top="#1a1440" mid="#6a3a6a" low="#e08a6a" /><Night k={1.6} /><hemisphereLight args={['#ffc0a0', '#201020', 0.5]} />
  <Toonify w={0.02}><NightCity n={45} /></Toonify>
  <Fleet f={f} n={16} y={9} dark glow="#ff6a3a" />
  <CameraRig t={prog(f, d)} from={[0, 2, 14]} to={[0, 2.6, 11]} look={[0, 9, -14]} fov={58} f={f} shake={0.008} />
  <Post bloom={1.2} threshold={0.5} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0a0a1e" fog={0.01} /><Sky top="#04061a" low="#2a2050" /><Stars n={600} /><Night k={1.4} />
  <Toonify w={0.014}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#1e2a24" /></mesh></Toonify>
  <Saucer position={[0, 3.4 + Math.sin(f * 0.05) * 0.2, -3]} s={1.6} f={f} beam={1} />
  <CameraRig t={prog(f, d)} from={[0, 0.8, 7]} to={[0, 1.0, 5.6]} look={[0, 2.6, -3]} fov={50} f={f} />
  <Post bloom={1.3} threshold={0.5} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Space /><Galaxy position={[0, 0, 0]} s={1.2} f={f * 2} />
  <CameraRig t={prog(f, d)} from={[0, 9, 7]} to={[0, 6, 5]} look={[0, 0, 0]} fov={52} f={f} />
  <Post bloom={1.3} threshold={0.45} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Space /><Earth position={[0, 0, 0]} r={1.6} f={f} />
  <CameraRig t={prog(f, d)} from={[0, 0.6, 5]} to={[0, 1.2, 9]} look={[0, 0, 0]} fov={46} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const Uto: React.FC<{f: number}> = ({f}) => (<><Atmos bg="#c8e8f8" fog={0.01} /><Sky top="#5aa0e0" mid="#a8d8f0" low="#fff4e0" /><Day k={1.1} /></>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Uto f={f} />
  <Toonify w={0.02}><UtopiaCity f={f} /></Toonify>
  <Fleet f={f} n={6} y={12} glow={UFO_CYAN} spread={0.8} />
  <CameraRig t={prog(f, d)} from={[0, 4, 14]} to={[2, 5, 10]} look={[0, 4, -10]} fov={52} f={f} />
  <Post bloom={0.9} threshold={0.7} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Uto f={f} />
  <Toonify w={0.014}><UtopiaCity f={f} />
    <Alien position={[0.8, 0, 2]} rot={-0.5} f={f} wave={1} />
    <Modern who="modernF" act="talk" t={sec(f)} position={[-0.4, 0, 2.2]} rotation={0.6} />
    <Modern who="modern" act="look" t={sec(f) + 1} position={[-1.4, 0, 1.6]} rotation={0.8} />
  </Toonify>
  <Saucer position={[0.2, 6, -2]} s={1.2} f={f} beam={0.5} glow={UFO_CYAN} />
  <CameraRig t={prog(f, d)} from={[0.4, 1.8, 7]} to={[0.2, 1.7, 5.6]} look={[0, 1.6, 1]} fov={48} f={f} />
  <Post bloom={0.9} threshold={0.7} />
</>);
const Red: React.FC = () => (<><Atmos bg="#3a0e0a" fog={0.012} /><Sky top="#1a0606" mid="#6a1a10" low="#c84a1a" /><hemisphereLight args={['#ff8060', '#100404', 0.8]} /><directionalLight position={[-6, 6, -8]} intensity={1.4} color="#ff7040" /></>);
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Red />
  <Toonify w={0.02}><RuinCity f={f} /></Toonify>
  <Saucer position={[0, 16, -26]} s={7} f={f} dark glow="#ff3a1a" beam={0.8} />
  <CameraRig t={prog(f, d)} from={[0, 3, 14]} to={[0, 3.6, 11]} look={[0, 10, -20]} fov={58} f={f} shake={0.01} />
  <Post bloom={1.2} threshold={0.5} />
</>);
const Woods: React.FC = () => (<><Atmos bg="#0c1418" fog={0.04} /><Sky top="#04060c" low="#1e2a34" /><Stars n={300} /><Night k={1.6} /><hemisphereLight args={['#6a8aa0', '#050505', 0.5]} /></>);
const S8: React.FC<ShotProps> = ({f, d}) => (<>
  <Woods />
  <Toonify w={0.012}><DarkForest /></Toonify>
  {[[-3, 1.4, -6], [2.5, 1.6, -9], [-0.8, 1.2, -13], [4.5, 1.8, -15], [-5, 1.5, -12]].map((p, i) => <Eyes key={i} position={p as [number, number, number]} o={appear(f, 6 + i * 8, 8)} s={4} />)}
  <CameraRig t={prog(f, d)} from={[0, 1.6, 5]} to={[0, 1.6, 3]} look={[0, 1.6, -10]} fov={50} f={f} />
  <Post bloom={1.3} threshold={0.45} />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => { const hit = clamp01((f - d * 0.55) / 4), boom = clamp01((f - d * 0.6) / 12); return (<>
  <Woods />
  <Toonify w={0.012}><DarkForest /></Toonify>
  {boom < 1 ? <mesh position={[0, 1.2, -6]}><sphereGeometry args={[0.18, 12, 10]} /><meshBasicMaterial color="#fff0a0" toneMapped={false} /></mesh> : null}
  {boom < 1 ? <pointLight position={[0, 1.2, -5.8]} intensity={6} distance={6} color="#fff0a0" /> : null}
  {hit > 0 && boom < 1 ? <mesh position={[0, 7, -6]}><cylinderGeometry args={[0.08, 0.08, 12, 8]} /><meshBasicMaterial color="#ff2a1a" transparent opacity={1 - boom} toneMapped={false} /></mesh> : null}
  {boom > 0 ? <mesh position={[0, 1.2, -6]}><sphereGeometry args={[0.2 + boom * 2.4, 16, 12]} /><meshBasicMaterial color="#ff6a2a" transparent opacity={1 - boom} toneMapped={false} depthWrite={false} /></mesh> : null}
  <Eyes position={[3, 1.6, -9]} s={2.4} /><Eyes position={[-3.2, 1.4, -10]} s={2.4} />
  <CameraRig t={prog(f, d)} from={[0, 1.4, 2]} to={[0, 1.4, 1.2]} look={[0, 1.2, -6]} fov={50} f={f} shake={boom > 0 && boom < 1 ? 0.03 : 0} />
  <Post bloom={1.4} threshold={0.45} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Space /><Earth position={[0, -2.2, -1]} r={2.4} f={f} />
  <Toonify w={0.012}><Dish position={[0, 0.15, -0.6]} s={0.25} tilt={0.3} /></Toonify>
  <Waves position={[0, 1.6, -0.8]} f={f * 2} rot={[-1.3, 0, 0]} s={0.8} col="#ff4a3a" />
  <CameraRig t={prog(f, d)} from={[0, 1.2, 4]} to={[0, 1.3, 3.2]} look={[0, 0.6, -1]} fov={46} f={f} />
  <Post bloom={1.1} threshold={0.55} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#e09060" fog={0.01} /><Sky top="#3a3a7a" mid="#e07a5a" low="#ffc88a" />
  <hemisphereLight args={['#ffc890', '#2a1a20', 0.9]} /><directionalLight position={[-8, 4, -10]} intensity={1.5} color="#ffa860" />
  <Sea color="#3a4a7a" f={f} />
  <Toonify w={0.016}>
    <mesh position={[0, 0.2, 6]}><boxGeometry args={[40, 0.6, 8]} /><T c="#d8b47a" /></mesh>
    {[-3, 2, 6].map((x, i) => <mesh key={x} position={[x, 2.6, 7.5]}><cylinderGeometry args={[0.12, 0.18, 4.4, 6]} /><T c="#6a4a2a" /></mesh>)}
    {[-3, 2, 6].map((x) => <mesh key={'l' + x} position={[x, 4.8, 7.5]}><coneGeometry args={[1.4, 0.8, 7]} /><T c="#3a7a3a" /></mesh>)}
    {[-1, 0.2, 1.4].map((x, i) => <Modern key={x} who="villager" act="look" t={sec(f) + i} position={[x, 0.5, 3.6]} rotation={Math.PI} />)}
    <Galley position={[lerp(-3, -1, t), 0, -7]} f={f} rot={-Math.PI / 2 + 0.2} s={1} />
    <Galley position={[lerp(4, 5.5, t), 0, -12]} f={f + 9} rot={-Math.PI / 2 + 0.3} s={0.9} />
  </Toonify>
  <CameraRig t={smooth(t)} from={[-0.5, 3.6, 10.5]} to={[-0.4, 3.4, 9.6]} look={[0, 1.2, -9]} fov={48} f={f} />
  <Post bloom={0.8} threshold={0.75} />
</>); };
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#5a4a6a" fog={0.01} /><Sky top="#2a2a5a" mid="#7a5a8a" low="#e0a080" /><Day k={0.9} />
  <Toonify w={0.02}>
    <group position={[-12, 0, 0]}><UtopiaCity f={f} /></group>
    <group position={[14, 0, -4]}><RuinCity f={f} /></group>
  </Toonify>
  <Saucer position={[0, 6 + Math.sin(f * 0.05) * 0.3, -8]} s={2} f={f} beam={0.7} />
  <CameraRig t={prog(f, d)} from={[0, 4, 16]} to={[0, 4.4, 13]} look={[0, 4, -8]} fov={60} f={f} />
  <Post bloom={1.0} threshold={0.65} />
</>);

export const KELSA: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['BAXTMI'], ['YOKI', '#ffcf4a'], ['HALOKAT?', '#ff5a4a']]} f={f} d={d} instant size={130} top={190} />,
    2: (f, d) => <Title rows={[['OXIRIGACHA', '#ffcf4a'], ["KO'RING"]]} f={f} d={d} top={260} size={110} />,
    3: (f, d) => <Badge big="200 MLRD" small="yulduz · somon yo'li" f={f} d={d} at={8} y={250} col="#7fe8ff" />,
    4: (f, d) => <Badge big="SUKUNAT" small="fermi paradoksi" f={f} d={d} at={1.4 * 30} y={250} />,
    5: (f, d) => <Title rows={[['UTOPIYA', '#3ad07a']]} f={f} d={d} top={260} size={140} />,
    6: (f, d) => <Badge big="YULDUZLARGA" small="kasalliksiz · ochliksiz" f={f} d={d} at={1.6 * 30} y={250} col="#3ad07a" />,
    7: (f, d) => <Title rows={[['ANTIUTOPIYA', '#ff5a4a']]} f={f} d={d} top={260} size={120} />,
    8: (f, d) => <Place text="«QORONG'I O'RMON» NAZARIYASI" f={f} d={d} />,
    9: (f, d) => <Stamp text="JIM BO'L!" f={f} d={d} at={Math.round(d * 0.62)} y={300} size={130} />,
    10: (f, d) => <Stamp text="CHAQIRMANG!" f={f} d={d} at={1.2 * 30} y={300} size={110} />,
    11: (f, d) => <Place text="KOLUMB · 1492" f={f} d={d} />,
    12: (f, d) => <Title rows={[['UTOPIYA', '#3ad07a'], ['YOKI'], ['ANTIUTOPIYA?', '#ff5a4a']]} f={f} d={d} top={200} size={110} />,
  },
};
void Waves;
