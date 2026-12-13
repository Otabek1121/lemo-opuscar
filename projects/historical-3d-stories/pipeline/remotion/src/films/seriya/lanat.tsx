// 18-lanat: "the pharaoh's curse" (Tutankhamun) — Egypt series ep.3, 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, canvasTex, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Big, Dunes, Night, Palace, Sky, Stars, Warm} from '../kleopatra/shots';
import {Character} from '../kleopatra/cast';
import {Character as Modern} from './cast';
import {Moon} from './ninja';
import {Badge, Hook as Title, People, Place, ShotProps, Stamp, Story} from './Film';
import {Ammit, Body, clamp01, GOLD, LAPIS, Sarcophagus, Tomb} from './egypt';
import {sec, smooth} from './jp';
import tl from '../../../../../stories/18-lanat/timeline_uz.json';
import {Timeline} from '../../types';

const Mosquito: React.FC<{position: V3; f: number; s?: number}> = ({position, f, s = 1}) => (
  <group position={[position[0] + Math.sin(f * 0.31) * 0.08, position[1] + Math.sin(f * 0.47) * 0.06, position[2]]} scale={s}>
    <mesh rotation={[0, 0, 0.3]} scale={[1, 0.3, 0.3]}><sphereGeometry args={[0.05, 10, 8]} /><T c="#1a1410" /></mesh>
    <mesh position={[0.06, 0.01, 0]} rotation={[0, 0, Math.PI / 2 + 0.3]}><cylinderGeometry args={[0.003, 0.003, 0.08, 4]} /><T c="#1a1410" /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[0, 0.03, k * 0.03]} rotation={[Math.PI / 2 + k * Math.sin(f * 2.5) * 0.6, 0, 0]}><planeGeometry args={[0.05, 0.08]} /><meshBasicMaterial color="#d8e8ff" transparent opacity={0.5} side={2} /></mesh>)}
  </group>
);
const Cliff: React.FC = () => (<>
  <mesh position={[0, 4, -6]}><boxGeometry args={[30, 8, 3]} /><T c="#c89a62" /></mesh>
  <mesh position={[-8, 6, -5]} rotation={[0, 0, 0.2]}><boxGeometry args={[8, 6, 3]} /><T c="#b8885a" /></mesh>
  <mesh position={[0, 1.2, -4.45]}><planeGeometry args={[1.6, 2.4]} /><meshBasicMaterial color="#0a0604" /></mesh>
  {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.1 + i * 0.2, -3.6 - i * 0.25]}><boxGeometry args={[2.0, 0.2, 0.5]} /><T c="#a8885a" /></mesh>)}
</>);
const Treasure: React.FC<{f: number}> = ({f}) => (<>
  {[[-1.6, -1.2], [1.6, -1.0], [-0.8, -2.0], [0.9, -2.2]].map(([x, z], i) => <mesh key={i} position={[x, 0.35 + (i % 2) * 0.15, z]} rotation={[0, i, 0]}><boxGeometry args={[0.9, 0.7 + (i % 2) * 0.3, 0.6]} /><T c={GOLD} e="#a06010" ei={0.35 + 0.1 * Math.sin(f * 0.1 + i)} /></mesh>)}
  <group position={[0.4, 0, -1.6]}><mesh position={[0, 0.5, 0]}><boxGeometry args={[0.9, 0.1, 0.8]} /><T c={GOLD} /></mesh><mesh position={[0, 1.0, -0.36]}><boxGeometry args={[0.9, 1.0, 0.08]} /><T c={GOLD} e="#a06010" ei={0.3} /></mesh>
    {[-0.4, 0.4].flatMap((x) => [-0.35, 0.35].map((z) => <mesh key={x + ':' + z} position={[x, 0.25, z]}><cylinderGeometry args={[0.04, 0.04, 0.5, 6]} /><T c={GOLD} /></mesh>))}</group>
  <group position={[-0.5, 1.15, -0.4]} rotation={[0, 0.3, 0]}>
    <mesh><sphereGeometry args={[0.32, 20, 16]} /><T c={GOLD} e="#a06010" ei={0.5} /></mesh>
    <mesh position={[0, -0.12, -0.05]}><cylinderGeometry args={[0.36, 0.48, 0.55, 20, 1, true]} /><T c={LAPIS} side={2} /></mesh>
    {[-0.11, 0.11].map((x) => <mesh key={x} position={[x, 0.05, 0.3]}><sphereGeometry args={[0.04, 8, 8]} /><meshBasicMaterial color="#111" /></mesh>)}
  </group>
  <mesh position={[-0.5, 0.4, -0.4]}><boxGeometry args={[0.5, 0.8, 0.5]} /><T c="#5a3a20" /></mesh>
</>);
const City: React.FC<{lights: number}> = ({lights}) => (<>
  {Array.from({length: 40}, (_, i) => { const x = -14 + (i % 10) * 3.1, z = -6 - Math.floor(i / 10) * 4, h = 2 + ((i * 7) % 5); return (
    <group key={i} position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]}><boxGeometry args={[2.4, h, 2.4]} /><T c="#3a2a3a" /></mesh>
      {[0.6, 1.6].map((y) => y < h - 0.4 ? <mesh key={y} position={[0, y, 1.21]}><planeGeometry args={[0.5, 0.5]} /><meshBasicMaterial color={lights > 0.5 && (i + y * 3) % 4 > 0 ? '#ffd070' : '#141018'} toneMapped={false} /></mesh> : null)}
    </group>); })}
  <mesh position={[4, 5, -14]}><cylinderGeometry args={[0.3, 0.5, 10, 8]} /><T c="#3a2a3a" /></mesh>
  <mesh position={[4, 10.6, -14]}><sphereGeometry args={[0.8, 12, 10]} /><T c="#3a2a3a" /></mesh>
</>);
const Dog: React.FC<{position: V3; f: number; howl?: number}> = ({position, f, howl = 0}) => (
  <group position={position}>
    <mesh position={[0, 0.45, 0]} scale={[1, 0.6, 0.55]}><sphereGeometry args={[0.4, 14, 10]} /><T c="#c8a070" /></mesh>
    <group position={[0.38, 0.7, 0]} rotation={[0, 0, 0.3 + howl * 0.6]}>
      <mesh><sphereGeometry args={[0.18, 12, 10]} /><T c="#c8a070" /></mesh>
      <mesh position={[0.18, -0.02, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.09, 0.22, 10]} /><T c="#b8905e" /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[-0.05, 0.16, k * 0.1]}><coneGeometry args={[0.06, 0.16, 6]} /><T c="#8a6440" /></mesh>)}
    </group>
    {[-0.25, 0.25].flatMap((x) => [-0.14, 0.14].map((z) => <mesh key={x + ':' + z} position={[x, 0.15, z]}><cylinderGeometry args={[0.05, 0.05, 0.3, 6]} /><T c="#b8905e" /></mesh>))}
    <mesh position={[-0.42, 0.55, 0]} rotation={[0, 0, 0.8 + Math.sin(f * 0.3) * 0.2]}><cylinderGeometry args={[0.03, 0.05, 0.35, 6]} /><T c="#c8a070" /></mesh>
  </group>
);
const paperTex = () => canvasTex('news1922', 768, 1024, (c, w, h) => {
  c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1410';
  c.font = 'bold 56px "DejaVu Serif"'; c.textAlign = 'center'; c.fillText('THE DAILY NEWS', w / 2, 80); c.fillRect(30, 100, w - 60, 6);
  c.font = 'bold 92px "DejaVu Sans"'; c.fillStyle = '#a01818'; c.fillText("FIR'AVN", w / 2, 240); c.fillText("LA'NATI!", w / 2, 350);
  c.fillStyle = '#1a1410'; c.font = '30px "DejaVu Serif"'; c.fillText('LORD KARNARVON VAFOT ETDI · 1923', w / 2, 420);
  c.fillStyle = '#8a7a60'; c.fillRect(60, 460, 300, 260);
  for (let i = 0; i < 18; i++) { c.fillStyle = '#5a5040'; c.fillRect(390, 470 + i * 14, 320 - (i % 3) * 30, 5); c.fillRect(60, 740 + i * 14, w - 120 - (i % 4) * 40, 5); }
});
const Paper: React.FC<{f: number; d: number}> = ({f, d}) => { const t = smooth(clamp01(f / (d * 0.4))); const tex = React.useMemo(() => paperTex(), []);
  return <mesh position={[0, 1.6, 0]} rotation={[0, 0, (1 - t) * 6]} scale={0.2 + 0.8 * t}><planeGeometry args={[1.5, 2]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>; };
const inscTex = () => canvasTex('insc', 1024, 512, (c, w, h) => {
  c.fillStyle = '#c8a878'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a2a14'; c.font = 'bold 54px "DejaVu Serif"'; c.textAlign = 'center';
  c.fillText("«O'LIM TEZ QANOTLARDA", w / 2, 210); c.fillText('KELADI...»', w / 2, 290);
});
const Insc: React.FC = () => { const tex = React.useMemo(() => inscTex(), []); return <mesh position={[0, 1.7, -3.3]}><planeGeometry args={[4.4, 2.2]} /><meshToonMaterial map={tex} /></mesh>; };

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0a0604" fog={0.05} /><Warm k={0.4} />
  <Toonify w={0.014}><Tomb f={f} fire={0.8} /><Sarcophagus position={[0, 0, -1.6]} />
    <Modern who="modern" act="torch" t={sec(f)} position={[0.3, 0, 0]} rotation={-0.3} held="torch" />
  </Toonify>
  <Mosquito position={[0.75, 1.75, 1.2]} f={f} s={3.5} />
  <CameraRig t={prog(f, d)} from={[1.4, 1.7, 2.6]} to={[0.9, 1.65, 1.6]} look={[0.2, 1.55, 0]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#060308" fog={0.06} /><hemisphereLight args={['#4a2a6a', '#000', 0.3]} />
  <Toonify w={0.014}><Tomb f={f} fire={0.4} /><Sarcophagus position={[0, 0, -0.4]} open={0.3 * smooth(t)} /><Ammit position={[0, 0, -2.6]} open={smooth(t)} s={1.1} /></Toonify>
  <CameraRig t={smooth(t)} from={[0, 1.4, 5]} to={[0, 1.5, 3.8]} look={[0, 1.2, -1.5]} fov={46} f={f} shake={0.005} />
  <Post bloom={1.1} threshold={0.55} />
</>); };
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8c090" fog={0.01} /><Sky top="#4a86c8" mid="#a8c8e0" low="#f4dcb0" />
  <hemisphereLight args={['#ffffff', '#6a4a20', 0.9]} /><directionalLight position={[8, 14, 6]} intensity={1.8} color="#fff0d0" />
  <Toonify w={0.014}><Dunes /><Cliff />
    <Modern who="modern" act="point" t={sec(f) * 0.7} position={[-1, 0, -1.6]} rotation={Math.PI - 0.4} />
    <Character who="servant" act="idle" t={sec(f)} position={[1.2, 0, -1.4]} rotation={Math.PI + 0.4} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.5, 1.6, 6]} to={[0.3, 1.5, 4.6]} look={[0, 1.3, -4]} fov={46} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140a04" fog={0.04} /><Warm k={0.6} />
  <Toonify w={0.014}><Tomb f={f} /><Treasure f={f} /></Toonify>
  <pointLight position={[0, 2, 1.5]} color="#ffcc70" intensity={10} distance={6} />
  <CameraRig t={prog(f, d)} from={[1.8, 2.0, 4.6]} to={[0.2, 1.7, 3.6]} look={[0, 0.9, -1]} lookTo={[-0.4, 1.0, -0.6]} fov={44} f={f} />
  <Post bloom={1.3} threshold={0.5} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#1a0808" fog={0.04} /><Warm k={0.35} />
  <pointLight position={[0.4, 1.8, 1]} color="#ff3020" intensity={3 + 6 * smooth(t)} distance={5} />
  <Toonify w={0.014}><Tomb f={f} fire={0.5} />
    <Modern who="modern" act="hit" t={Math.max(0, sec(f) - 1.2)} position={[0, 0, 0]} rotation={0.2} />
  </Toonify>
  <CameraRig t={smooth(t)} from={[0.6, 1.6, 2.8]} to={[0.3, 1.6, 2.0]} look={[0, 1.4, 0]} fov={42} f={f} />
  <Post bloom={1.1} threshold={0.55} />
</>); };
const S6: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#0a0a1e" fog={0.02} /><Sky top="#04061a" low="#2a2050" /><Stars n={500} /><Night k={1.2} />
  <Toonify w={0.012}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[100, 100]} /><T c="#2a2028" /></mesh><City lights={t < 0.55 ? 1 : 0} /></Toonify>
  <CameraRig t={smooth(t)} from={[0, 5, 10]} to={[0, 4, 8]} look={[0, 2.5, -10]} fov={50} f={f} />
  <Post bloom={1.2} threshold={0.55} />
</>); };
const S7: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#0a1028" fog={0.03} /><Sky top="#04081a" low="#2a3060" /><Stars n={600} /><Night k={1.6} /><Moon position={[-4, 10, -30]} r={2.4} />
  <Toonify w={0.014}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[100, 100]} /><T c="#2a3a2a" /></mesh>
    <mesh position={[3, 3, -9]}><boxGeometry args={[10, 6, 4]} /><T c="#5a5a6a" /></mesh>
    <mesh position={[3, 6.8, -9]} rotation={[0, Math.PI / 4, 0]} scale={[1.6, 1, 0.6]}><coneGeometry args={[5, 2.2, 4]} /><T c="#3a3a4a" /></mesh>
    <Dog position={[0, 0, 0]} f={f} howl={smooth(clamp01(t * 2))} />
  </Toonify>
  <CameraRig t={smooth(t)} from={[1.6, 0.8, 2.6]} to={[1.2, 0.7, 2.0]} look={[0.2, 0.7, 0]} fov={44} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>); };
const S8: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1a10" fog={0} /><Warm k={0.8} />
  <Paper f={f} d={d} />
  <CameraRig t={0} from={[0, 1.6, 2.6]} to={[0, 1.6, 2.6]} look={[0, 1.6, 0]} fov={50} f={f} />
  <Post bloom={0.3} threshold={0.95} />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0a0604" fog={0.04} /><Warm k={0.4} />
  <Toonify w={0.014}><Tomb f={f} fire={0.8} /></Toonify><Insc />
  <CameraRig t={prog(f, d)} from={[0.3, 1.7, 5.4]} to={[0.1, 1.7, 4.6]} look={[0, 1.7, -3.3]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a120c" fog={0.02} /><Warm k={0.7} />
  <Toonify w={0.014}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><T c="#6a5038" /></mesh>
    {[-1.6, -0.5, 0.6, 1.7].map((x, i) => <Modern key={x} who={i % 2 ? 'modernF' : 'modern'} act="idle" t={sec(f) + i} position={[x, 0, -1 - (i % 2) * 0.6]} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.4, 6]} to={[0, 1.5, 4.8]} look={[0, 1.2, -1]} fov={44} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#140a04" fog={0.04} /><Warm k={0.55} />
  <Toonify w={0.014}><Tomb f={f} /><Sarcophagus position={[0.6, 0, -1.2]} open={0.9} /><Body position={[0.6, 0.72, -1.2]} wrap={1} dry={1} mask />
    <Modern who="modern" act="talk" t={sec(f)} position={[-1.1, 0, 0]} rotation={0.5} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[-0.2, 1.8, 4]} to={[-0.3, 1.7, 3]} look={[0, 1.0, -0.8]} fov={44} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#1a0e06" fog={0.03} /><Warm k={0.7} />
  <Toonify w={0.014}><Palace f={f} /><Character who="ptolemyGold" act="idle" t={sec(f)} position={[0, 0.5, -5.2]} /></Toonify>
  <Big s="4-QISM · FIR'AVN" position={[0, 3.2, -3]} scale={0.6} o={clamp01((t - 0.15) * 4)} col="#ffd36a" />
  <CameraRig t={smooth(t)} from={[0, 1.8, 4]} to={[0, 1.9, 1.6]} look={[0, 2, -5.2]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>); };

export const LANAT: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['BITTA'], ['CHIVIN', '#ffcf4a'], ["O'LDIRDI"]]} f={f} d={d} instant size={130} top={190} />,
    2: (f, d) => <Title rows={[['OXIRIGACHA', '#ffcf4a'], ["KO'RING"]]} f={f} d={d} top={260} size={110} />,
    3: (f, d) => <Place text="LUKSOR · 1922 · TUTANXAMON" f={f} d={d} />,
    4: (f, d) => <Badge big="3000 YIL" small="hech kim tegmagan" f={f} d={d} at={8} y={250} />,
    5: (f, d) => <Badge big="QON" small="zaharlandi · 1923" f={f} d={d} at={2 * 30} y={250} col="#ff5a4a" />,
    6: (f, d) => <Stamp text="AFSONA" f={f} d={d} at={1.6 * 30} y={260} size={110} col="#ffcf4a" rot={-6} />,
    7: (f, d) => <Stamp text="AFSONA" f={f} d={d} at={1.2 * 30} y={260} size={110} col="#ffcf4a" rot={6} />,
    9: (f, d) => <Stamp text="YOLG'ON" f={f} d={d} at={1.0 * 30} y={700} size={130} />,
    10: (f, d) => <><Badge big="70 YIL" small="o'rtacha umr" f={f} d={d} at={1.4 * 30} y={250} /></>,
    11: (f, d) => <Badge big="+16 YIL" small="Karter yashadi" f={f} d={d} at={8} y={250} col="#7ad07a" />,
  },
};
void People; void lerp;
