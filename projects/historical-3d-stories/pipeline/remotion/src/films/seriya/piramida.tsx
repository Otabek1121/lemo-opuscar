// 17-piramida: "who really built the pyramids" — Egypt series ep.2, 12 shots, toon 3D
import React, {useMemo} from 'react';
import {Atmos, CameraRig, canvasTex, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Big, Dunes, Night, Palace, Sea, Sky, Stars, Warm} from '../kleopatra/shots';
import {Character} from '../kleopatra/cast';
import {Character as Modern} from './cast';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {Ammit, clamp01, Giza, GOLD, Sarcophagus, Tomb} from './egypt';
import {sec, smooth} from './jp';
import tl from '../../../../../stories/17-piramida/timeline_uz.json';
import {Timeline} from '../../types';

const DAY = () => (<>
  <Atmos bg="#e8c890" fog={0.006} />
  <Sky top="#4a86c8" mid="#a8c8e0" low="#f4dcb0" />
  <hemisphereLight args={['#ffffff', '#6a4a20', 0.9]} /><directionalLight position={[8, 14, 6]} intensity={1.8} color="#fff0d0" castShadow />
</>);
/** Pyramid under construction: stepped core, `k` 0..1 how many steps exist. */
const Building: React.FC<{position?: V3; k?: number; s?: number}> = ({position = [0, 0, 0], k = 0.6, s = 1}) => {
  const n = 10; const m = Math.max(1, Math.round(n * k));
  return <group position={position} scale={s}>{Array.from({length: m}, (_, i) => <mesh key={i} position={[0, i * 1.2 + 0.6, 0]}><boxGeometry args={[(n - i) * 2.4, 1.2, (n - i) * 2.4]} /><T c={i % 2 ? '#d8b078' : '#cfa66c'} /></mesh>)}</group>;
};
const Block: React.FC<{position: V3; rot?: number}> = ({position, rot = 0}) => (
  <mesh position={[position[0], position[1] + 0.5, position[2]]} rotation={[0, rot, 0]} castShadow><boxGeometry args={[1.4, 1.0, 1.0]} /><T c="#e0c08a" /></mesh>
);
const Sledge: React.FC<{position: V3}> = ({position}) => (
  <group position={position}>
    {[-0.4, 0.4].map((z) => <mesh key={z} position={[0, 0.08, z]}><boxGeometry args={[2.0, 0.16, 0.14]} /><T c="#6a4424" /></mesh>)}
    <Block position={[0, 0.16, 0]} />
  </group>
);
const Saucer: React.FC<{position: V3; f: number}> = ({position, f}) => (
  <group position={position} rotation={[0.15, f * 0.05, 0]}>
    <mesh scale={[1, 0.22, 1]}><sphereGeometry args={[3, 32, 16]} /><T c="#9aa8b8" /></mesh>
    <mesh position={[0, 0.5, 0]}><sphereGeometry args={[1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c="#9af0ff" e="#4ad0ff" ei={0.6} /></mesh>
    {Array.from({length: 10}, (_, i) => <mesh key={i} position={[Math.cos(i * 0.628) * 2.6, -0.1, Math.sin(i * 0.628) * 2.6]}><sphereGeometry args={[0.16, 8, 8]} /><meshBasicMaterial color={i % 2 ? '#ffe060' : '#60ff90'} toneMapped={false} /></mesh>)}
  </group>
);
const papyrusTex = () => canvasTex('papyrus', 1024, 512, (c, w, h) => {
  c.fillStyle = '#e8d29a'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(140,100,40,0.18)'; c.beginPath(); c.moveTo(0, i * 9); c.lineTo(w, i * 9 + 3); c.stroke(); }
  c.fillStyle = '#2a1a0c'; c.strokeStyle = '#2a1a0c'; c.lineWidth = 5;
  for (let r = 0; r < 7; r++) for (let k = 0; k < 17; k++) { const x = 40 + k * 56, y = 40 + r * 64, g = (r * 7 + k * 3) % 6; c.beginPath();
    if (g === 0) { c.arc(x + 14, y + 18, 12, 0, 7); c.stroke(); } else if (g === 1) { c.fillRect(x + 4, y + 2, 6, 36); c.fillRect(x + 4, y + 30, 22, 6); }
    else if (g === 2) { c.moveTo(x, y + 36); c.lineTo(x + 14, y + 4); c.lineTo(x + 28, y + 36); c.stroke(); } else if (g === 3) { c.moveTo(x, y + 20); c.quadraticCurveTo(x + 14, y, x + 28, y + 20); c.quadraticCurveTo(x + 14, y + 40, x, y + 20); c.stroke(); }
    else if (g === 4) { c.moveTo(x, y + 10); for (let q = 0; q < 4; q++) c.lineTo(x + 7 * q + 3, q % 2 ? y + 10 : y + 22); c.stroke(); } else { c.fillRect(x, y + 14, 28, 8); } }
});
const gangTex = () => canvasTex('gang', 1024, 512, (c, w, h) => {
  c.fillStyle = '#cfae76'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(90,60,30,${Math.random() * 0.15})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  c.strokeStyle = '#a8301c'; c.lineWidth = 14; c.lineCap = 'round';
  c.strokeRect(220, 120, 580, 220); // cartouche
  c.beginPath(); c.arc(330, 230, 50, 0, 7); c.stroke(); c.beginPath(); c.moveTo(430, 160); c.lineTo(430, 300); c.moveTo(470, 300); c.lineTo(540, 160); c.lineTo(610, 300); c.stroke();
  c.beginPath(); c.moveTo(660, 180); c.quadraticCurveTo(720, 140, 760, 220); c.quadraticCurveTo(700, 300, 660, 260); c.stroke();
});
const Wall: React.FC<{tex: 'p' | 'g'; position: V3; w?: number; h?: number; rot?: V3}> = ({tex, position, w = 4, h = 2, rot = [0, 0, 0]}) => {
  const t = useMemo(() => (tex === 'p' ? papyrusTex() : gangTex()), [tex]);
  return <mesh position={position} rotation={rot}><planeGeometry args={[w, h]} /><meshToonMaterial map={t} /></mesh>;
};
const Boat: React.FC<{position: V3; f: number}> = ({position, f}) => (
  <group position={[position[0], position[1] + Math.sin(f * 0.1) * 0.04, position[2]]} rotation={[0, 0, Math.sin(f * 0.08) * 0.02]}>
    <mesh scale={[1, 0.3, 0.32]}><sphereGeometry args={[2.6, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><T c="#8a5a2a" /></mesh>
    <Block position={[0, 0.0, 0]} />
    <mesh position={[1.4, 1.5, 0]}><cylinderGeometry args={[0.05, 0.05, 3, 6]} /><T c="#5a3a1a" /></mesh>
    <mesh position={[1.4, 2.0, 0.02]}><planeGeometry args={[1.4, 1.8]} /><T c="#f0e6cc" side={2} /></mesh>
  </group>
);
const Food: React.FC<{position: V3}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.3, 0]}><boxGeometry args={[1.6, 0.6, 0.8]} /><T c="#8a6a44" /></mesh>
    {[-0.5, -0.15, 0.2].map((x) => <mesh key={x} position={[x, 0.68, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.16, 12, 10]} /><T c="#c8883a" /></mesh>)}
    <mesh position={[0.55, 0.85, 0]}><cylinderGeometry args={[0.14, 0.18, 0.5, 12]} /><T c="#a85a32" /></mesh>
  </group>
);
const Graves: React.FC = () => (<>{Array.from({length: 9}, (_, i) => <mesh key={i} position={[-4 + (i % 3) * 2.2, 0, -2 - Math.floor(i / 3) * 2.4]} scale={[1, 0.7, 1]}><sphereGeometry args={[0.7, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c="#9a7a54" /></mesh>)}</>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <DAY />
  <Toonify w={0.014}><Dunes /><Building position={[0, 0, -26]} k={0.55} />
    {[0, 1, 2].map((i) => <Character key={i} who="servant" act="push" t={sec(f) + i * 0.4} position={[-1.2 + i * 1.1, 0, -2 - i * 0.6]} rotation={Math.PI} />)}
    <Sledge position={[0, 0, -3.6]} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.5, 2.6, 6]} to={[1.2, 2.3, 4.6]} look={[0, 1.4, -6]} fov={48} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#0a1028" fog={0.006} /><Sky top="#04081a" low="#2a3060" /><Stars n={800} /><Night k={1.3} />
  <Toonify w={0.014}><Dunes color="#8a7a6a" /><Giza /><Saucer position={[lerp(-14, 2, smooth(t)), 22, -26]} f={f} /></Toonify>
  <pointLight position={[0, 20, -26]} color="#60ffb0" intensity={30} distance={40} />
  <CameraRig t={smooth(t)} from={[0, 2, 10]} to={[0, 2.6, 8]} look={[0, 10, -30]} fov={52} f={f} />
  <Post bloom={1.2} threshold={0.55} />
</>); };
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a0e06" fog={0.03} /><Warm k={0.7} />
  <Toonify w={0.014}><Palace f={f} />
    <Character who="ptolemyGold" act="point" t={sec(f) * 0.8} position={[0, 0.5, -5.2]} rotation={0} />
    <Character who="adviser" act="idle" t={sec(f)} position={[-1.4, 0, -3]} rotation={0.6} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.6, 3]} to={[0, 1.7, 0.6]} look={[0, 1.8, -5.2]} fov={42} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <DAY />
  <Toonify w={0.014}><Dunes /><Building position={[0, 0, -30]} k={0.7} />
    {Array.from({length: 12}, (_, i) => <Block key={i} position={[-5 + (i % 6) * 2, 0, -3 - Math.floor(i / 6) * 1.8]} rot={i * 0.3} />)}
    <Character who="servant" act="look" t={sec(f)} position={[0.6, 0, -0.6]} rotation={Math.PI - 0.3} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.8, 1.0, 3.4]} to={[1.2, 1.4, 2.6]} look={[-1, 1.0, -4]} fov={46} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8b070" fog={0.01} /><Sky top="#5a7ab8" mid="#f0b070" low="#ffd8a0" />
  <hemisphereLight args={['#ffe0b0', '#5a3010', 0.9]} /><directionalLight position={[-8, 6, 4]} intensity={1.6} color="#ffc080" />
  <Toonify w={0.014}><Dunes /><Building position={[0, 0, -32]} k={0.8} />
    <Food position={[0, 0, 0]} />
    <Character who="servant" act="talk" t={sec(f)} position={[-1.3, 0, 0.3]} rotation={1.2} />
    <Character who="servant" act="idle" t={sec(f) + 1} position={[1.3, 0, 0.3]} rotation={-1.2} />
    <Character who="servant" act="interact" t={sec(f) % 2} position={[0, 0, -1.0]} rotation={0} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 1.8, 3.8]} to={[0.2, 1.5, 3.0]} look={[0, 0.9, 0]} fov={44} f={f} />
  <Post bloom={0.5} threshold={0.85} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <DAY />
  <Toonify w={0.014}><Dunes /><Giza /><Graves />
    <Modern who="modern" act="crouch" t={sec(f)} position={[0.2, 0, 0.6]} rotation={-0.3} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[2.2, 2.6, 5]} to={[1.6, 2.0, 3.8]} look={[-0.5, 0.6, -3]} fov={46} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#e0b880" fog={0.008} /><Sky top="#3a7ac0" mid="#a8c8e0" low="#f0d8a8" />
  <hemisphereLight args={['#ffffff', '#4a3a20', 0.9]} /><directionalLight position={[6, 12, 8]} intensity={1.6} color="#fff0d0" />
  <Sea f={f} />
  <Toonify w={0.014}><group position={[0, -0.5, -60]}><Giza /></group>
    <Boat position={[lerp(-3, 2, t), 0.05, -1]} f={f} /><Boat position={[lerp(-9, -4, t), 0.05, -7]} f={f + 20} />
    <Character who="servant" act="idle" t={sec(f)} position={[lerp(-3, 2, t) - 1.3, 0.1, -1]} rotation={Math.PI / 2} />
  </Toonify>
  <CameraRig t={t} from={[3, 2.2, 7]} to={[2.4, 1.8, 6]} look={[0, 0.8, -2]} fov={44} f={f} />
  <Post bloom={0.4} threshold={0.9} />
</>); };
const S8: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#1a0e06" fog={0.02} /><Warm k={0.8} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#5a3a20" /></mesh>
  <Wall tex="p" position={[0, 0.02, 0]} w={3.2 * (0.2 + 0.8 * smooth(t * 2))} h={1.6} rot={[-Math.PI / 2, 0, 0]} />
  <pointLight position={[0.8, 1.4, 0.6]} color="#ffb060" intensity={6} distance={5} />
  <CameraRig t={smooth(t)} from={[0, 2.6, 1.6]} to={[0, 2.0, 1.1]} look={[0, 0, 0]} fov={46} f={f} />
  <Post bloom={0.7} threshold={0.8} />
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); const x = lerp(-1.5, 1.5, t); return (<>
  <DAY />
  <Toonify w={0.014}><Dunes /><Building position={[0, 0, -28]} k={0.75} />
    <Sledge position={[x, 0, 0]} />
    {[0, 1, 2].map((i) => <Character key={i} who="servant" act="walk" t={sec(f) + i * 0.3} position={[x + 1.6 + i * 0.8, 0, i % 2 ? 0.5 : -0.5]} rotation={Math.PI / 2} />)}
    <Character who="servant" act="interact" t={sec(f) % 1.8} position={[x + 1.3, 0, 1.2]} rotation={Math.PI} />
  </Toonify>
  <mesh position={[x + 1.15, 0.5, 0.95]}><cylinderGeometry args={[0.04, 0.12, 0.9, 8]} /><T c="#5ab8ff" e="#2a88ff" ei={0.5} transparent opacity={0.8} /></mesh>
  <CameraRig t={t} from={[-1.5, 2.2, 7]} to={[1.6, 2.2, 6.4]} look={[x + 0.8, 0.8, 0]} fov={46} f={f} />
  <Post bloom={0.5} threshold={0.85} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#e09060" fog={0.004} /><Sky top="#2a3a7a" mid="#e07a40" low="#ffd08a" />
  <hemisphereLight args={['#ffd8a0', '#5a3010', 0.8]} /><directionalLight position={[-10, 6, -20]} intensity={2} color="#ffb070" />
  <Toonify w={0.014}><Dunes color="#d8a868" />
    <mesh position={[0, 11, -24]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[17, 22, 4]} /><T c="#f4ead4" /></mesh>
    <mesh position={[0, 21.2, -24]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.6, 1.8, 4]} /><T c={GOLD} e="#ffb030" ei={0.6} /></mesh>
  </Toonify>
  <CameraRig t={smooth(t)} from={[0, 1.5, 12]} to={[0, 6, 8]} look={[0, 8, -24]} lookTo={[0, 14, -24]} fov={55} f={f} />
  <Post bloom={0.9} threshold={0.7} />
</>); };
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#0a0604" fog={0.05} /><Warm k={0.3} />
  <Toonify w={0.014}><Tomb f={f} fire={0.7} />
    <Modern who="modern" act="torch" t={sec(f)} position={[1.4, 0, 0.4]} rotation={-2.2} held="torch" />
  </Toonify>
  <Wall tex="g" position={[0, 1.7, -3.3]} w={4.4} h={2.2} />
  <CameraRig t={prog(f, d)} from={[0.4, 1.6, 3.4]} to={[0.2, 1.7, 2.2]} look={[0, 1.6, -3.3]} fov={44} f={f} />
  <Post bloom={1.0} threshold={0.6} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#060308" fog={0.06} />
  <hemisphereLight args={['#4a2a6a', '#000', 0.3]} />
  <Toonify w={0.014}><Tomb f={f} fire={0.5} /><Sarcophagus position={[0, 0, -0.4]} open={0.25 * smooth(t)} />
    <Ammit position={[0, 0, -2.6]} open={smooth(t)} s={1.1} />
  </Toonify>
  <Big s="3-QISM · LA'NAT" position={[0, 2.3, 0]} scale={0.36} o={clamp01((t - 0.2) * 4)} col="#ff5a4a" />
  <CameraRig t={smooth(t)} from={[0, 1.6, 4.6]} to={[0, 1.6, 3.6]} look={[0, 1.4, -1]} fov={46} f={f} shake={0.004} />
  <Post bloom={1.1} threshold={0.55} />
</>); };

export const PIRAMIDA: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['PIRAMIDANI'], ['QULLAR', '#ffcf4a'], ['QURMAGAN']]} f={f} d={d} instant size={118} top={190} />,
    2: (f, d) => <Stamp text="YO'Q" f={f} d={d} at={0.4 * 30} y={360} size={150} />,
    3: (f, d) => <Place text="GIZA · 4500 YIL AVVAL" f={f} d={d} />,
    4: (f, d) => <Badge big="2 000 000+" small="tosh blok · 2 tonnadan" f={f} d={d} at={8} y={250} />,
    5: (f, d) => <Badge big="NON + PIVO" small="ishchi maoshi" f={f} d={d} at={1.6 * 30} y={250} col="#ffb050" />,
    6: (f, d) => <Badge big="1990" small="ishchilar qabri topildi" f={f} d={d} at={8} y={250} />,
    7: (f, d) => <Badge big="NIL" small="qayiqda tosh" f={f} d={d} at={8} y={250} col="#7ad0ff" />,
    8: (f, d) => <Badge big="MERER" small="eng qadimgi papirus" f={f} d={d} at={8} y={250} />,
    9: (f, d) => <Badge big="SUV" small="sirpanish osonlashdi" f={f} d={d} at={1.4 * 30} y={250} col="#7ad0ff" />,
    10: (f, d) => <Badge big="146 M" small="3800 yil eng baland" f={f} d={d} at={1.2 * 30} y={250} />,
    11: (f, d) => <Badge big="«XUFU DO'STLARI»" small="ishchilar yozuvi" f={f} d={d} at={1.4 * 30} y={250} col="#ff8a5a" />,
  },
};
