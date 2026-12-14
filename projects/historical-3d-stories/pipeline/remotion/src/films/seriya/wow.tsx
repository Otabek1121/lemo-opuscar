// 23-wow: the Wow! signal, 1977 — UFO series ep.4, 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, canvasTex, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Big, Night, Sky, Stars} from '../kleopatra/shots';
import {Character as Modern} from './cast';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {Alien, appear, Dish, Earth, Galaxy, Sheet, UFO_GREEN, Waves} from './nlo';
import {clamp01, sec, smooth} from './jp';
import tl from '../../../../../stories/23-wow/timeline_uz.json';
import {Timeline} from '../../types';

const Space: React.FC = () => (<><Atmos bg="#02030a" fog={0} /><Stars n={1400} /><hemisphereLight args={['#c8d8ff', '#000', 0.9]} /><directionalLight position={[-6, 3, 5]} intensity={1.6} /></>);
const Field: React.FC = () => (<><Atmos bg="#0a0c20" fog={0.015} /><Sky top="#04061a" low="#2a2a5a" /><Stars n={900} /><Night k={1.5} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#2a3a2a" /></mesh></>);
const printTex = (wow: boolean) => canvasTex('wowprint' + (wow ? 1 : 0), 768, 1024, (c, w, h) => {
  c.fillStyle = '#f2efe2'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#e8f0e0' : '#f2efe2'; c.fillRect(0, i * 120, w, 60); }
  c.fillStyle = '#2a2a3a'; c.font = 'bold 40px "DejaVu Sans Mono"';
  const cols = ['1 1 1 1 1 1', '1 1 2 1 1 1', '1 1 1 1 3 1', '2 1 1 1 1 1', '1 1 1 1 1 2', '1 1 1 1 1 1'];
  let y = 70; for (let r = 0; r < 18; r++) { const special = r >= 6 && r <= 11; const ch = special ? '6EQUJ5'[r - 6] : ' '; c.fillText(cols[r % 6].replace(/ /g, '  ') + '   ' + ch + '  ' + cols[(r + 2) % 6].slice(0, 5), 40, y); y += 52; }
  if (wow) { c.strokeStyle = '#d0201a'; c.lineWidth = 7; c.beginPath(); c.ellipse(500, 70 + 52 * 8.6, 46, 175, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#d0201a'; c.font = 'italic bold 120px "DejaVu Serif"'; c.fillText('Wow!', 560, 70 + 52 * 5); }
});
const Printout: React.FC<{wow: boolean}> = ({wow}) => { const tex = React.useMemo(() => printTex(wow), [wow]); return <Sheet tex={tex} position={[0, 0.80, 0]} w={0.75} h={1} rot={[-Math.PI / 2 + 0.25, 0, 0]} />; };
const Desk: React.FC = () => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#4a3a30" /></mesh>
  <mesh position={[0, 0.74, 0]}><boxGeometry args={[2.2, 0.08, 1.2]} /><T c="#6a4a2a" /></mesh>
  <mesh position={[0, 1.6, -1.6]}><boxGeometry args={[6, 3.2, 0.2]} /><T c="#5a5a6a" /></mesh>
  {[-1.8, -0.6, 0.6, 1.8].map((x) => <mesh key={x} position={[x, 1.1, -1.3]}><boxGeometry args={[1, 2.2, 0.5]} /><T c="#c8c0a8" /></mesh>)}
  {[-1.8, -0.6, 0.6, 1.8].map((x, i) => <mesh key={'r' + x} position={[x - 0.2 + (i % 2) * 0.4, 1.6, -1.04]}><circleGeometry args={[0.12, 16]} /><T c="#3a3a3a" /></mesh>)}
</>);
const Atom: React.FC<{f: number}> = ({f}) => (<group>
  <mesh><sphereGeometry args={[0.45, 24, 18]} /><T c="#ff6a4a" e="#ff3a1a" ei={0.5} /></mesh>
  {[0, 1, 2].map((i) => <group key={i} rotation={[i * 1.0, i * 0.7, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.8, 0.015, 8, 64]} /><meshBasicMaterial color="#7fe8ff" toneMapped={false} /></mesh>
    <mesh position={[Math.cos(f * 0.12 + i * 2) * 1.8, 0, Math.sin(f * 0.12 + i * 2) * 1.8]}><sphereGeometry args={[0.14, 12, 10]} /><meshBasicMaterial color="#9ff0ff" toneMapped={false} /></mesh>
  </group>)}
</group>);
const Comet: React.FC<{position: [number, number, number]}> = ({position}) => (<group position={position} rotation={[0, 0, -0.5]}>
  <mesh><sphereGeometry args={[0.35, 14, 10]} /><meshBasicMaterial color="#e8f8ff" toneMapped={false} /></mesh>
  <mesh position={[2.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.7, 4.8, 20, 1, true]} /><meshBasicMaterial color="#9fd8ff" transparent opacity={0.35} side={2} depthWrite={false} toneMapped={false} /></mesh>
</group>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Space /><Galaxy position={[0, 0, -12]} s={1.3} f={f} mark={1} />
  <Waves position={[0, 0, -4]} f={f * 2} s={1.4} />
  <CameraRig t={prog(f, d)} from={[0, 2, 6]} to={[0, 1.2, 3.6]} look={[0, 0, -8]} fov={50} f={f} />
  <Post bloom={1.4} threshold={0.45} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Space /><Galaxy position={[0, 0, -12]} s={1.3} f={f} />
  <CameraRig t={prog(f, d)} from={[0, 1.2, 3.6]} to={[0, 1.4, 4.6]} look={[0, 0, -8]} fov={50} f={f} />
  <Post bloom={1.0} threshold={0.5} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Field />
  <Toonify w={0.02}><Dish position={[0, 0, -4]} s={1.4} tilt={0.6} /><Dish position={[-9, 0, -14]} s={1} tilt={0.5} rot={0.4} /></Toonify>
  <mesh position={[4, 0.6, -2]}><boxGeometry args={[2.4, 1.2, 1.6]} /><T c="#8a6a4a" /></mesh>
  <mesh position={[3.4, 0.6, -1.19]}><planeGeometry args={[0.5, 0.4]} /><meshBasicMaterial color="#ffd080" toneMapped={false} /></mesh>
  <CameraRig t={prog(f, d)} from={[6, 2.4, 10]} to={[4, 2.6, 8]} look={[0, 2.6, -4]} fov={46} f={f} />
  <Post bloom={0.9} threshold={0.6} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Field />
  <Toonify w={0.02}><Dish position={[0, 0, -4]} s={1.4} tilt={0.6} /></Toonify>
  <Waves position={[0, 9, -10]} f={f * 2.2} rot={[1.2, 0, 0]} s={2} />
  <CameraRig t={prog(f, d)} from={[3, 1.2, 6]} to={[2, 1.6, 4.6]} look={[0, 5, -8]} fov={52} f={f} />
  <Post bloom={1.2} threshold={0.5} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => { const wow = f > d * 0.5; return (<>
  <Atmos bg="#2a2018" fog={0.02} /><hemisphereLight args={['#ffe8c0', '#2a2018', 0.9]} /><directionalLight position={[2, 5, 3]} intensity={1.4} color="#fff0d0" />
  <Toonify w={0.012}><Desk /><Modern who="modern" act="look" t={sec(f)} position={[-0.6, 0, 0.9]} rotation={Math.PI - 0.5} /></Toonify>
  <Printout wow={wow} />
  <CameraRig t={prog(f, d)} from={[0.5, 2.0, 1.6]} to={[0.15, 1.6, 0.9]} look={[0, 0.8, 0]} fov={40} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>); };
const H = [6, 14, 26, 30, 19, 5];
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0a1018" fog={0} /><hemisphereLight args={['#ffffff', '#101010', 0.9]} /><directionalLight position={[3, 6, 5]} intensity={1.3} />
  <Toonify w={0.014}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><T c="#141c24" /></mesh>
    {H.map((h, i) => { const k = smooth(clamp01((f - i * 6) / 20)); const hh = Math.max(0.01, h * 0.12 * k); return <mesh key={i} position={[-2.5 + i, hh / 2, 0]}><boxGeometry args={[0.7, hh, 0.7]} /><T c={h === 30 ? '#ff4a3a' : '#3ad07a'} e={h === 30 ? '#ff2a1a' : '#1a8a4a'} ei={0.4} /></mesh>; })}
  </Toonify>
  {H.map((h, i) => <Big key={i} s={'6EQUJ5'[i]} position={[-2.5 + i, -0.5 + 0.0, 0.6]} scale={0.55} col="#ffffff" o={appear(f, i * 6 + 10, 8)} />)}
  <CameraRig t={prog(f, d)} from={[0, 2.4, 10]} to={[0, 2.2, 8.8]} look={[0, 1.4, 0]} fov={44} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Space />
  <Atom f={f} />
  <CameraRig t={prog(f, d)} from={[0, 1.4, 7]} to={[0, 1, 5.4]} look={[0, 0, 0]} fov={46} f={f} />
  <Post bloom={1.4} threshold={0.45} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => (<>
  <Field />
  <Toonify w={0.02}>{[[-6, -6], [-2, -10], [3, -8], [7, -12], [0, -4]].map(([x, z], i) => <Dish key={i} position={[x, 0, z]} s={1.1} tilt={0.55 + (i % 2) * 0.1} rot={-x * 0.03} />)}</Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2, 9]} to={[0, 3.4, 7]} look={[0, 4, -8]} fov={52} f={f} />
  <Post bloom={0.9} threshold={0.6} />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Space /><Comet position={[lerp(-6, 4, t), lerp(3, -1, t), -6]} />
  <mesh position={[2, -1, -14]}><sphereGeometry args={[4, 24, 16]} /><meshBasicMaterial color="#5a7aff" transparent opacity={0.18} depthWrite={false} toneMapped={false} /></mesh>
  <CameraRig t={t} from={[0, 0, 6]} to={[0.5, 0, 5]} look={[0, 0, -6]} fov={50} f={f} />
  <Post bloom={1.4} threshold={0.45} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a103a" fog={0.02} /><Sky top="#0a0420" mid="#3a1a5a" low="#8a3a7a" /><Stars n={600} /><hemisphereLight args={['#d0a0ff', '#201030', 0.9]} />
  <Toonify w={0.014}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#4a2a5a" /></mesh>
    <Dish position={[1.6, 0, -2]} s={0.8} tilt={0.8} />
    <Alien position={[-0.6, 0, 0]} rot={0.4} f={f} wave={appear(f, 20, 10)} />
  </Toonify>
  <mesh position={[-14, 16, -50]}><sphereGeometry args={[6, 24, 16]} /><T c="#e0a060" /></mesh>
  <Waves position={[1.6, 4.4, -3]} f={f * 2} rot={[-0.6, 0, 0]} s={1.4} col={UFO_GREEN} />
  <CameraRig t={prog(f, d)} from={[1, 1.6, 4.4]} to={[0.6, 1.5, 3.4]} look={[0, 1.6, -2]} fov={48} f={f} />
  <Post bloom={1.1} threshold={0.55} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Space /><Earth position={[0, -1, -2]} r={2.4} f={f} />
  <Waves position={[0.4, 1.8, -1]} f={f * 2} rot={[-1.2, 0, 0]} s={1.2} col="#ffcf4a" />
  <CameraRig t={prog(f, d)} from={[0, 1.6, 7]} to={[0, 2.4, 8.5]} look={[0, 0.4, -2]} fov={46} f={f} />
  <Post bloom={1.1} threshold={0.55} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Space /><Earth position={[0, 0, 0]} r={1.2} f={f} /><Galaxy position={[0, 0, -40]} s={4} f={f} />
  <CameraRig t={smooth(t)} from={[0, 0.4, 4]} to={[0, 2, 14]} look={[0, 0, 0]} fov={46} f={f} />
  <Post bloom={1.1} threshold={0.55} />
</>); };

export const WOW: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['72 SONIYA', '#7fe8ff'], ['KOINOTDAN'], ['SIGNAL']]} f={f} d={d} instant size={120} top={200} />,
    2: (f, d) => <Title rows={[['OXIRIGACHA', '#ffcf4a'], ["KO'RING"]]} f={f} d={d} top={260} size={110} />,
    3: (f, d) => <Place text="OGAYO · 15-AVGUST · 1977" f={f} d={d} />,
    4: (f, d) => <Badge big="O'QOTAR" small="yulduz turkumi tomondan" f={f} d={d} at={1.0 * 30} y={250} col="#7fe8ff" />,
    5: (f, d) => <Stamp text="WOW!" f={f} d={d} at={Math.round(d * 0.5)} y={280} size={150} />,
    6: (f, d) => <Badge big="×30" small="shovqindan kuchli" f={f} d={d} at={8} y={230} col="#ff6a5a" />,
    7: (f, d) => <Badge big="1420 MGs" small="vodorod chastotasi" f={f} d={d} at={1.0 * 30} y={250} col="#7fe8ff" />,
    8: (f, d) => <Stamp text="TAKRORLANMADI" f={f} d={d} at={2.2 * 30} y={300} size={90} />,
    9: (f, d) => <Badge big="KOMETA?" small="yoki vodorod buluti" f={f} d={d} at={1.0 * 30} y={250} />,
    10: (f, d) => <Badge big="XABAR?" small="kimdir yubordimi" f={f} d={d} at={1.2 * 30} y={250} col="#6dffb0" />,
    11: (f, d) => <Badge big="50 000 YIL" small="javob kutish" f={f} d={d} at={2.2 * 30} y={250} col="#ffcf4a" />,
    12: (f, d) => <Title rows={[['BIZ'], ["YOLG'IZMIZMI?", '#7fe8ff']]} f={f} d={d} top={240} size={120} />,
  },
};
