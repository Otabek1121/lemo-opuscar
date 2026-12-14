// 21-roswell: Roswell 1947 — UFO series ep.2, 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, canvasTex, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Dunes, Night, Sky, Stars, Warm} from '../kleopatra/shots';
import {Character as Modern} from './cast';
import {Day} from './jaloliddin';
import {Moon} from './ninja';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {Alien, appear, BalloonTrain, Debris, Saucer, Sheet} from './nlo';
import {clamp01, sec, smooth} from './jp';
import tl from '../../../../../stories/21-roswell/timeline_uz.json';
import {Timeline} from '../../types';

const SAND = '#c8a06a';
const paperTex = () => canvasTex('roswell1947', 768, 1024, (c, w, h) => {
  c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1410'; c.textAlign = 'center';
  c.font = 'bold 50px "DejaVu Serif"'; c.fillText('ROSWELL DAILY RECORD', w / 2, 76); c.fillRect(30, 96, w - 60, 6);
  c.font = '24px "DejaVu Serif"'; c.fillText('TUESDAY, JULY 8, 1947', w / 2, 130);
  c.font = 'bold 84px "DejaVu Sans"'; c.fillText('RAAF CAPTURES', w / 2, 240); c.fillStyle = '#a01818'; c.fillText('FLYING SAUCER', w / 2, 340);
  c.fillStyle = '#1a1410'; c.font = 'bold 40px "DejaVu Sans"'; c.fillText('ON RANCH IN ROSWELL REGION', w / 2, 410);
  c.fillStyle = '#8a7a60'; c.fillRect(60, 450, 300, 250);
  for (let i = 0; i < 18; i++) { c.fillStyle = '#5a5040'; c.fillRect(390, 460 + i * 14, 320 - (i % 3) * 30, 5); c.fillRect(60, 730 + i * 14, w - 120 - (i % 4) * 40, 5); }
});
const symTex = () => canvasTex('roswellsym', 512, 128, (c, w, h) => {
  c.fillStyle = '#d8c090'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a2a8a'; c.lineWidth = 6;
  for (let i = 0; i < 7; i++) { const x = 30 + i * 68; c.beginPath(); if (i % 3 === 0) { c.arc(x + 20, h / 2, 18, 0, Math.PI * 1.5); } else if (i % 3 === 1) { c.moveTo(x, h / 2 + 20); c.lineTo(x + 20, h / 2 - 22); c.lineTo(x + 40, h / 2 + 20); c.moveTo(x + 8, h / 2 + 4); c.lineTo(x + 32, h / 2 + 4); } else { c.rect(x + 4, h / 2 - 18, 30, 36); c.moveTo(x + 4, h / 2); c.lineTo(x + 34, h / 2); } c.stroke(); }
});
const Desert: React.FC<{c?: string}> = ({c = SAND}) => (<><Dunes color={c} />
  {[-12, -4, 6, 14].map((x, i) => <mesh key={x} position={[x, 1.6, -30 - i * 4]} scale={[1, 0.6, 0.5]}><coneGeometry args={[6, 6, 6]} /><T c="#a8805a" /></mesh>)}
</>);
const Fence: React.FC = () => (<>
  {Array.from({length: 10}, (_, i) => <mesh key={i} position={[-8 + i * 1.8, 0.5, -4]}><cylinderGeometry args={[0.05, 0.06, 1, 6]} /><T c="#6a4a2a" /></mesh>)}
  {[0.35, 0.75].map((y) => <mesh key={y} position={[0, y, -4]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.01, 0.01, 17, 4]} /><T c="#444" /></mesh>)}
</>);
const Hangar: React.FC<{open?: number; shell?: boolean}> = ({open = 1, shell = true}) => (<>
  {shell ? null : <><mesh position={[0, 3, -9]}><boxGeometry args={[16, 6, 0.3]} /><T c="#3a3a40" /></mesh>{[-7, 7].map((x) => <mesh key={x} position={[x, 3, -4]}><boxGeometry args={[0.3, 6, 10]} /><T c="#34343a" /></mesh>)}</>}
  {shell ? <mesh position={[0, 0, -6]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}><cylinderGeometry args={[5, 5, 14, 24, 1, true, 0, Math.PI]} /><T c="#8a8a80" side={2} /></mesh> : null}
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><T c="#6a6460" /></mesh>
  {[-1, 1].map((k) => <mesh key={k} position={[k * (1.6 + 2.6 * open), 2.5, 1]}><boxGeometry args={[3.2, 5, 0.15]} /><T c="#7a7a72" /></mesh>)}
</>);
const Table: React.FC = () => (<group position={[0, 0, 0]}>
  <mesh position={[0, 0.85, 0]}><boxGeometry args={[2.2, 0.08, 0.9]} /><T c="#d8dcdc" /></mesh>
  {[-0.95, 0.95].flatMap((x) => [-0.35, 0.35].map((z) => <mesh key={x + ':' + z} position={[x, 0.42, z]}><cylinderGeometry args={[0.04, 0.04, 0.84, 6]} /><T c="#8a8e90" /></mesh>))}
</group>);
const Lamp: React.FC = () => (<><mesh position={[0, 2.6, 0]}><cylinderGeometry args={[0.2, 0.5, 0.35, 16, 1, true]} /><T c="#555" side={2} /></mesh><pointLight position={[0, 2.3, 0]} intensity={6} distance={5} color="#ffffff" /></>);

const S1: React.FC<ShotProps> = ({f, d}) => { const t = smooth(clamp01(f / (d * 0.35))); const tex = React.useMemo(() => paperTex(), []); return (<>
  <Atmos bg="#2a1a10" fog={0} /><Warm k={0.8} />
  <group rotation={[0, 0, (1 - t) * 6]} scale={0.25 + 0.75 * t}><Sheet tex={tex} position={[0, 0.95, 0]} w={1.5} h={2} /></group>
  <CameraRig t={prog(f, d)} from={[0, 1.3, 4.6]} to={[0, 1.3, 4.0]} look={[0, 1.3, 0]} fov={50} f={f} />
  <Post bloom={0.3} threshold={0.95} />
</>); };
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0a0c1e" fog={0.02} /><Sky top="#04061a" low="#2a2050" /><Stars n={600} /><Night k={1.4} /><Moon position={[-6, 12, -40]} r={2.2} />
  <Toonify w={0.014}><Desert c="#6a5a5a" />
    <group position={[0, 0.5, -4]} rotation={[0.35, 0.4, 0.25]}><Saucer f={f} s={1.4} dark glow="#ff6a3a" /></group>
    <mesh position={[0, 0.05, -2.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 2.4, 1]}><circleGeometry args={[1.4, 20]} /><T c="#3a2a24" /></mesh>
  </Toonify>
  {[0, 1, 2].map((i) => <mesh key={i} position={[0.4 + i * 0.3, 1.2 + ((f * 0.02 + i * 0.3) % 1) * 3, -4]}><sphereGeometry args={[0.5 + ((f * 0.02 + i * 0.3) % 1) * 0.8, 10, 8]} /><meshBasicMaterial color="#3a3a40" transparent opacity={0.5 * (1 - ((f * 0.02 + i * 0.3) % 1))} depthWrite={false} /></mesh>)}
  <CameraRig t={prog(f, d)} from={[5, 3, 7]} to={[4, 2.6, 5.6]} look={[0, 0.8, -4]} fov={46} f={f} />
  <Post bloom={1.1} threshold={0.55} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8c898" fog={0.012} /><Sky top="#4a86c8" mid="#a8c8e0" low="#f4dcb0" /><Day />
  <Toonify w={0.014}><Desert /><Fence /><Debris seed={2} spread={2.6} />
    <Modern who="farmer" act="crouch" t={sec(f)} position={[0.4, 0, 0.6]} rotation={-0.6} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[3.4, 2.2, 5]} to={[2.4, 1.7, 3.8]} look={[0, 0.4, 0]} fov={44} f={f} />
  <Post bloom={0.5} threshold={0.85} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => { const tex = React.useMemo(() => symTex(), []); return (<>
  <Atmos bg="#e8c898" fog={0.02} /><Sky top="#4a86c8" mid="#a8c8e0" low="#f4dcb0" /><Day k={1.1} />
  <Toonify w={0.008}><Desert /><Debris seed={5} spread={1.2} /></Toonify>
  <mesh position={[0.1, 0.05, 0.4]} rotation={[-Math.PI / 2, 0, 0.3]}><planeGeometry args={[0.9, 0.22]} /><meshToonMaterial map={tex} /></mesh>
  <CameraRig t={prog(f, d)} from={[1.0, 2.0, 2.8]} to={[0.6, 1.6, 2.2]} look={[0.1, 0.05, 0.2]} fov={42} f={f} />
  <Post bloom={0.8} threshold={0.7} />
</>); };
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#d8c0a0" fog={0.01} /><Sky top="#4a86c8" mid="#a8c8e0" low="#f4dcb0" /><Day />
  <Toonify w={0.016}><Hangar />
    {[-2.2, -0.8, 0.8, 2.2].map((x, i) => <Modern key={x} who="soldier" act={i % 2 ? 'push' : 'walk'} t={sec(f) + i * 0.4} position={[x, 0, 1.6 + (i % 2) * 0.4]} rotation={0.1} />)}
    <mesh position={[0, 0.45, 1.2]}><boxGeometry args={[1.4, 0.9, 0.9]} /><T c="#6a5a3a" /></mesh>
  </Toonify>
  <CameraRig t={prog(f, d)} from={[2, 2.2, 9]} to={[1, 1.9, 7]} look={[0, 1.4, 0]} fov={44} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#3a2a1e" fog={0.02} /><Warm k={0.9} />
  <Toonify w={0.014}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#5a4030" /></mesh>
    <mesh position={[0, 2, -2.5]}><boxGeometry args={[10, 4, 0.2]} /><T c="#6a5a4a" /></mesh>
    <Debris seed={9} spread={1.4} />
    <Modern who="soldier" act="talk" t={sec(f)} position={[-1.2, 0, -0.4]} rotation={0.5} />
  </Toonify>
  <group position={[0.6, lerp(0.2, 1.4, smooth(t)), -0.8]}><BalloonTrain n={1} f={f} s={0.9} /></group>
  <CameraRig t={smooth(t)} from={[0.2, 1.8, 6]} to={[0.1, 1.8, 5]} look={[-0.2, 1.3, -0.5]} fov={44} f={f} />
  <Post bloom={0.5} threshold={0.85} />
</>); };
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0a0c1e" fog={0.03} /><Sky top="#04061a" low="#2a2050" /><Stars n={600} /><Night k={1.3} />
  <Toonify w={0.014}><Desert c="#5a4a4a" />
    <group position={[2, 0.4, -4]} rotation={[0.3, 0.4, 0.2]}><Saucer f={f} s={1.2} dark glow="#3affa0" /></group>
    <Alien position={[0, 0.12, 0]} lying rot={0.4} />
    <Alien position={[1.1, 0.12, 0.6]} lying rot={-0.8} s={0.9} />
  </Toonify>
  <pointLight position={[-1.5, 1.6, 1.6]} intensity={12} distance={6} color="#fff6d8" />
  <CameraRig t={prog(f, d)} from={[-1.4, 3.4, 3.4]} to={[-1.0, 2.8, 2.6]} look={[0.4, 0.1, 0.1]} fov={44} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const Autopsy: React.FC<ShotProps & {fake?: boolean}> = ({f, d, fake}) => (<>
  <Atmos bg="#5a5a58" fog={0.03} /><hemisphereLight args={['#e8e8e8', '#303030', 0.9]} />
  <Toonify w={0.014}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#8a8a86" /></mesh>
    <mesh position={[0, 2, -2.2]}><boxGeometry args={[10, 4, 0.2]} /><T c="#c8c8c0" /></mesh>
    <Table />
    <Alien position={[0.75, 0.9, 0]} lying rot={Math.PI / 2} skin={fake ? '#d8b8a0' : '#c8c8c0'} />
    <Modern who="modernF" act="look" t={sec(f)} position={[0.3, 0, -0.9]} />
    <Modern who="modern" act="interact" t={sec(f) * 0.6} position={[-0.6, 0, -0.9]} />
  </Toonify>
  <Lamp />
  <CameraRig t={prog(f, d)} from={[1.4, 3.0, 2.6]} to={[1.0, 2.7, 2.0]} look={[0, 0.9, 0]} fov={44} f={f} shake={0.012} />
  <Post bloom={0.6} threshold={0.8} />
</>);
const S8: React.FC<ShotProps> = (p) => <Autopsy {...p} />;
const S9: React.FC<ShotProps> = (p) => <Autopsy {...p} fake />;
const S10: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#9ac0e0" fog={0.004} /><Sky top="#2a5aa8" mid="#7ab0e0" low="#e8f0f0" /><Day />
  <Toonify w={0.012}><Desert /><BalloonTrain position={[0, lerp(0.5, 3, t), 0]} n={14} f={f} /></Toonify>
  <CameraRig t={smooth(t)} from={[3.5, 1.6, 7]} to={[3, 9, 9]} look={[0, 2, 0]} lookTo={[0, 13, 0]} fov={46} f={f} />
  <Post bloom={0.5} threshold={0.85} />
</>); };
const S11: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#1a1a22" fog={0.02} /><hemisphereLight args={['#8090b0', '#101010', 0.6]} />
  <Toonify w={0.016}><Hangar shell={false} open={1 - smooth(clamp01((t - 0.55) * 2.5))} /></Toonify>
  <Saucer position={[0, 1.2, -5]} s={1.4} f={f} glow="#3affa0" />
  <pointLight position={[0, 2, -3]} intensity={10} color="#3affa0" distance={8} />
  <CameraRig t={smooth(t)} from={[0, 2, 10]} to={[0, 2, 8]} look={[0, 1.4, -3]} fov={44} f={f} />
  <Post bloom={1.2} threshold={0.55} />
</>); };
const S12: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#e09060" fog={0.008} /><Sky top="#3a3a7a" mid="#e07a5a" low="#ffc88a" />
  <hemisphereLight args={['#ffc890', '#2a1a20', 0.9]} /><directionalLight position={[-8, 4, -10]} intensity={1.5} color="#ffa860" />
  <Toonify w={0.014}><Desert c="#c8885a" /><Fence />
    <Modern who="farmer" act="look" t={sec(f)} position={[0.4, 0, 1]} rotation={Math.PI} />
  </Toonify>
  <Saucer position={[lerp(-3, 6, t), 5 + t * 3, -16]} s={1.2} f={f} tilt={0.2} glow="#3affa0" />
  <CameraRig t={smooth(t)} from={[1.4, 1.6, 3.4]} to={[1.2, 1.7, 2.8]} look={[0, 3.6, -16]} fov={50} f={f} />
  <Post bloom={0.9} threshold={0.7} />
</>); };

export const ROSWELL: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['UCHAR LIKOPCHA'], ["QO'LGA OLINDI!", '#ffcf4a']]} f={f} d={d} instant size={100} top={150} />,
    2: (f, d) => <Title rows={[['NEGA?', '#ff5a4a'], ['OXIRIGACHA'], ["KO'RING"]]} f={f} d={d} top={240} size={110} />,
    3: (f, d) => <Place text="NYU-MEKSIKO · ROZVELL · 1947" f={f} d={d} />,
    5: (f, d) => <Badge big="UCHAR DISK!" small="rasmiy e'lon · 8-iyul" f={f} d={d} at={1.0 * 30} y={250} />,
    6: (f, d) => <Stamp text="SHAR?" f={f} d={d} at={1.6 * 30} y={300} size={130} col="#ffcf4a" />,
    7: (f, d) => <Stamp text="AFSONA" f={f} d={d} at={1.4 * 30} y={280} size={110} col="#ffcf4a" rot={-6} />,
    8: (f, d) => <Badge big="1995" small="«jasadni yorish» videosi" f={f} d={d} at={8} y={250} />,
    9: (f, d) => <Stamp text="SOXTA" f={f} d={d} at={1.4 * 30} y={300} size={140} />,
    10: (f, d) => <Badge big="MOGUL" small="maxfiy loyiha · 1994" f={f} d={d} at={2.2 * 30} y={250} col="#7fe8ff" />,
    11: (f, d) => <Title rows={[['47 YIL'], ["YOLG'ON", '#ff5a4a']]} f={f} d={d} top={240} size={140} />,
  },
};
void appear;
