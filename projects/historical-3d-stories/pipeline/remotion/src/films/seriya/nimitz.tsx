// 20-nimitz: the 2004 "Tic Tac" encounter — UFO series ep.1, 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, canvasTex, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Sky, Stars, Night} from '../kleopatra/shots';
import {Character as Modern} from './cast';
import {Day} from './jaloliddin';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {appear, Carrier, Jet, Ocean, Podium, Radar, Saucer, Sheet, TicTac} from './nlo';
import {clamp01, sec, smooth} from './jp';
import tl from '../../../../../stories/20-nimitz/timeline_uz.json';
import {Timeline} from '../../types';

/** The Pentagon: five-sided ring building. */
const Pentagon: React.FC = () => (<>
  <mesh position={[0, 1, 0]} rotation={[0, Math.PI / 10, 0]}><cylinderGeometry args={[8, 8, 2, 5, 1]} /><T c="#d8d4c8" /></mesh>
  <mesh position={[0, 2.02, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 10 + Math.PI / 2]}><ringGeometry args={[3.2, 7.6, 5, 1]} /><T c="#6a6a6a" /></mesh>
  <mesh position={[0, 1.05, 0]} rotation={[0, Math.PI / 10, 0]}><cylinderGeometry args={[3, 3, 2.1, 5, 1]} /><T c="#4a6a3a" /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[120, 120]} /><T c="#2a3a2a" /></mesh>
</>);
const flirTex = () => canvasTex('flir', 512, 512, (c, w, h) => {
  c.clearRect(0, 0, w, h); c.strokeStyle = '#e8f0e8'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(w / 2 - 70, h / 2); c.lineTo(w / 2 - 25, h / 2); c.moveTo(w / 2 + 25, h / 2); c.lineTo(w / 2 + 70, h / 2);
  c.moveTo(w / 2, h / 2 - 70); c.lineTo(w / 2, h / 2 - 25); c.moveTo(w / 2, h / 2 + 25); c.lineTo(w / 2, h / 2 + 70); c.stroke();
  c.font = 'bold 24px "DejaVu Sans Mono"'; c.fillStyle = '#e8f0e8'; c.fillText('TRACK  AUTO', 20, h - 24); c.fillText('-02°', w - 90, h - 24);
});
const FlirHud: React.FC = () => { const tex = React.useMemo(() => flirTex(), []); return <Sheet tex={tex} position={[0, 0, -2]} w={2.2} h={2.2} />; };
const pressTex = () => canvasTex('dod2020', 1024, 512, (c, w, h) => {
  c.fillStyle = '#1a2a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8d8a0'; c.font = 'bold 64px "DejaVu Sans"'; c.textAlign = 'center';
  c.fillText('PENTAGON · 2020', w / 2, 120); c.fillStyle = '#ffffff'; c.font = 'bold 54px "DejaVu Sans"'; c.fillText('"VIDEOLAR HAQIQIY"', w / 2, 260);
  c.fillStyle = '#9ab0d0'; c.font = '36px "DejaVu Sans"'; c.fillText('FLIR1 · GIMBAL · GOFAST', w / 2, 360);
});
const Foam: React.FC<{f: number; s?: number}> = ({f, s = 1}) => (<group scale={s}>
  {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.06 + i * 0.01, 0]} rotation={[-Math.PI / 2, 0, f * 0.02 * (i + 1)]}><ringGeometry args={[0.6 + i * 0.7 + Math.sin(f * 0.1 + i) * 0.1, 1.0 + i * 0.7, 32]} /><meshBasicMaterial color="#e8f4fa" transparent opacity={0.6 - i * 0.15} /></mesh>)}
  <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.7, 24]} /><meshBasicMaterial color="#b8dce8" /></mesh>
</group>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a3e3a" fog={0} /><hemisphereLight args={['#ffffff', '#202020', 1.2]} />
  <group position={[0, -0.55, 0]}><TicTac position={[Math.sin(f * 0.05) * 0.06, Math.cos(f * 0.04) * 0.04, 0]} s={0.22} rot={[0, 0.3, Math.sin(f * 0.03) * 0.2]} glow={0.35} />
  <FlirHud /></group>
  <CameraRig t={prog(f, d)} from={[0, 0, 4]} to={[0, 0, 2.8]} look={[0, 0, 0]} fov={40} f={f} shake={0.01} />
  <Post bloom={1.2} threshold={0.5} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a2448" fog={0.01} /><Sky top="#0a1030" low="#4a5a90" /><Stars n={500} /><Night k={2.4} /><hemisphereLight args={['#c8d0ff', '#202030', 0.6]} />
  <Toonify w={0.02}><Pentagon /></Toonify>
  <mesh position={[6, 6, -2]} rotation={[0, 0, 0.6 + Math.sin(f * 0.05) * 0.3]}><coneGeometry args={[1.2, 12, 20, 1, true]} /><meshBasicMaterial color="#cfe0ff" transparent opacity={0.12} side={2} depthWrite={false} /></mesh>
  <CameraRig t={prog(f, d)} from={[14, 12, 16]} to={[10, 9, 12]} look={[0, 0, 0]} fov={44} f={f} />
  <Post bloom={0.8} threshold={0.6} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#06120c" fog={0.04} /><hemisphereLight args={['#4a8a6a', '#000', 0.6]} />
  <pointLight position={[0, 1.6, 1.5]} color="#2aff7a" intensity={4} distance={5} />
  <Toonify w={0.014}>
    <mesh position={[0, 0.9, -0.3]}><boxGeometry args={[3.2, 1.8, 0.8]} /><T c="#2a3036" /></mesh>
    <Modern who="soldier" act="look" t={sec(f)} position={[0.9, 0, 1.2]} rotation={Math.PI + 0.3} />
  </Toonify>
  <Radar position={[0, 1.4, 0.15]} s={0.5} f={f} blips={[[0.6, 0.7], [0.9, 0.8], [2.2, 0.6], [2.5, 0.75], [4.0, 0.5]]} />
  <CameraRig t={prog(f, d)} from={[-0.3, 1.6, 2.6]} to={[-0.1, 1.5, 1.6]} look={[0, 1.35, 0]} fov={40} f={f} />
  <Post bloom={1.3} threshold={0.5} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#5a8ac8" fog={0.004} /><Sky top="#1a3a7a" mid="#5a8ac8" low="#c8e0f0" /><Day />
  <group position={[0, -60, 0]}><Ocean f={f} c="#1f4a7a" /></group>
  {[0, 1, 2].map((i) => { const k = clamp01(t * 1.6 - i * 0.2); return <TicTac key={i} position={[-3 + i * 3, lerp(18, -40, k * k), -10 - i * 3]} s={1.6} rot={[0, 0.4 * i, Math.PI / 2 * 0.9]} glow={0.6} />; })}
  <CameraRig t={smooth(t)} from={[0, 4, 14]} to={[0, -6, 14]} look={[0, 6, -10]} lookTo={[0, -20, -10]} fov={50} f={f} shake={0.02} />
  <Post bloom={0.8} threshold={0.75} />
</>); };
const S5: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#8ab8e0" fog={0.006} /><Sky top="#2a5aa8" mid="#7ab0e0" low="#d8ecf8" /><Day />
  <Ocean f={f} c="#1f5a8a" />
  <Toonify w={0.03}><Carrier position={[-6, 0, -30]} rot={0.3} s={1.2} /></Toonify>
  <Toonify w={0.012}><Jet position={[lerp(-2, 3, t), 6 + Math.sin(f * 0.05) * 0.2, 0]} rot={[0.1, 0, Math.sin(f * 0.04) * 0.08]} f={f} /></Toonify>
  <CameraRig t={t} from={[-6, 7.2, 6]} to={[-2, 7, 6]} look={[0, 6, 0]} lookTo={[3, 6, 0]} fov={44} f={f} shake={0.01} />
  <Post bloom={0.6} threshold={0.8} />
</>); };
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#9ac0e0" fog={0.008} /><Sky top="#3a6ab0" mid="#8ab8e0" low="#e0f0f8" /><Day />
  <Ocean f={f} c="#1f5a8a" /><Foam f={f} s={1.4} />
  <Toonify w={0.02}><TicTac position={[0, 1.2 + Math.sin(f * 0.07) * 0.15, 0]} s={1.6} rot={[0, f * 0.004, Math.sin(f * 0.05) * 0.06]} glow={0.25} /></Toonify>
  <CameraRig t={prog(f, d)} from={[8, 4, 13]} to={[6, 3.2, 10]} look={[0, 1.4, 0]} fov={42} f={f} />
  <Post bloom={0.7} threshold={0.8} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); const a = 2.4 - t * 1.6; return (<>
  <Atmos bg="#9ac0e0" fog={0.008} /><Sky top="#3a6ab0" mid="#8ab8e0" low="#e0f0f8" /><Day />
  <Ocean f={f} c="#1f5a8a" />
  <Toonify w={0.02}>
    <Jet position={[Math.cos(a) * 9, 5, Math.sin(a) * 9]} rot={[0.5, -a - Math.PI / 2, 0]} f={f} s={0.8} />
    <TicTac position={[0, 2.5, 0]} s={1.3} rot={[0, -a + Math.PI / 2 * smooth(t), 0.2]} glow={0.3} />
  </Toonify>
  <CameraRig t={smooth(t)} from={[0, 12, 28]} to={[3, 11, 24]} look={[0, 3, 0]} fov={46} f={f} />
  <Post bloom={0.7} threshold={0.8} />
</>); };
const S8: React.FC<ShotProps> = ({f, d}) => { const k = clamp01((f - d * 0.45) / 4); return (<>
  <Atmos bg="#9ac0e0" fog={0.008} /><Sky top="#3a6ab0" mid="#8ab8e0" low="#e0f0f8" /><Day />
  <Ocean f={f} c="#1f5a8a" />
  {k < 1 ? <Toonify w={0.02}><TicTac position={[k * 30, 2.5, -k * 10]} s={1.3 * (1 - k * 0.7)} rot={[0, 0.2, 0]} glow={0.3 + k * 2} /></Toonify> : null}
  {k > 0 && k < 1 ? <mesh position={[k * 15, 2.5, -k * 5]} rotation={[0, 0.3, 0]}><boxGeometry args={[k * 30, 0.15, 0.15]} /><meshBasicMaterial color="#ffffff" transparent opacity={1 - k} toneMapped={false} /></mesh> : null}
  <CameraRig t={0} from={[0, 3.5, 9]} to={[0, 3.5, 9]} look={[0, 2.5, 0]} fov={44} f={f} shake={k > 0 ? 0.03 * (1 - k) : 0} />
  <Post bloom={1.0} threshold={0.7} />
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); const pop = appear(f, d * 0.55, 6); return (<>
  <Atmos bg="#6a9ad0" fog={0.002} /><Sky top="#1a3a7a" mid="#5a8ac8" low="#a8d0f0" /><Day />
  <Ocean f={f} c="#1a4a7a" />
  <mesh position={[8, 0.2, -14]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[3.2, 3.8, 48]} /><meshBasicMaterial color="#ff4a3a" toneMapped={false} /></mesh>
  <mesh position={[-8, 0.2, 10]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.4, 1.8, 48]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
  <mesh position={[0, 0.25, -2]} rotation={[-Math.PI / 2, 0, Math.atan2(24, 16)]}><planeGeometry args={[28.8, 0.15]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.6} toneMapped={false} /></mesh>
  {pop > 0 ? <Toonify w={0.05}><TicTac position={[8, 2, -14]} s={3 * pop} glow={0.6} /></Toonify> : null}
  <CameraRig t={smooth(t)} from={[0, 44, 34]} to={[2, 40, 28]} look={[0, 0, -2]} lookTo={[3, 0, -6]} fov={46} f={f} />
  <Post bloom={0.8} threshold={0.75} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => { const tex = React.useMemo(() => pressTex(), []); return (<>
  <Atmos bg="#1a2030" fog={0.02} /><hemisphereLight args={['#ffffff', '#2a2a3a', 0.9]} /><directionalLight position={[3, 5, 5]} intensity={1.2} />
  <Sheet tex={tex} position={[0, 2.6, -2.4]} w={4.4} h={2.2} />
  <Toonify w={0.014}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><T c="#3a3040" /></mesh>
    <mesh position={[0, 2, -2.6]}><boxGeometry args={[8, 4, 0.2]} /><T c="#22304a" /></mesh>
    <Podium position={[0, 0, -0.6]} />
    <Modern who="suit" act="talk" t={sec(f)} position={[0, 0, -1.1]} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.2, 1.8, 5]} to={[0.6, 1.8, 3.8]} look={[0, 1.8, -1.5]} fov={44} f={f} />
  <Post bloom={0.5} threshold={0.85} />
</>); };
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#050818" fog={0} /><Sky top="#02040e" low="#1a1a40" /><Stars n={900} /><Night k={1.2} />
  <group position={[0, -2, 0]}><Ocean f={f} c="#0a1a2a" /></group>
  <Saucer position={[0, 4 + Math.sin(f * 0.06) * 0.2, -10]} s={1.6} f={f} beam={0.6} tilt={0.15} dark />
  <TicTac position={[-4, 6, -14]} s={0.8} glow={1} />
  <CameraRig t={prog(f, d)} from={[0, 0, 6]} to={[0, 0.6, 4]} look={[0, 4, -10]} fov={50} f={f} />
  <Post bloom={1.3} threshold={0.5} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e09060" fog={0.006} /><Sky top="#3a3a7a" mid="#e07a5a" low="#ffc88a" />
  <hemisphereLight args={['#ffc890', '#2a1a20', 0.9]} /><directionalLight position={[-8, 4, -10]} intensity={1.5} color="#ffa860" />
  <Ocean f={f} c="#3a3a6a" />
  <Toonify w={0.03}><Carrier position={[0, 0, -6]} rot={0.2} s={0.9} /></Toonify>
  <Toonify w={0.012}><Modern who="pilot" act="look" t={sec(f)} position={[0.6, 1.5, -5]} rotation={Math.PI} /></Toonify>
  <TicTac position={[-3, 7 + Math.sin(f * 0.05) * 0.3, -18]} s={1.2} glow={0.8} />
  <CameraRig t={prog(f, d)} from={[2.5, 2.6, 2]} to={[1.8, 2.4, 0.5]} look={[-1, 5, -18]} fov={46} f={f} />
  <Post bloom={0.9} threshold={0.7} />
</>);

export const NIMITZ: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['PENTAGON'], ['13 YIL', '#ffcf4a'], ['YASHIRDI']]} f={f} d={d} instant size={130} top={200} />,
    2: (f, d) => <Title rows={[['OXIRIGACHA', '#ffcf4a'], ["KO'RING"]]} f={f} d={d} top={260} size={110} />,
    3: (f, d) => <Place text="TINCH OKEAN · 2004" f={f} d={d} />,
    4: (f, d) => <Badge big="24 KM" small="soniyalarda pastga" f={f} d={d} at={8} y={250} />,
    5: (f, d) => <Place text="UCHUVCHI DEVID FRAVOR" f={f} d={d} />,
    6: (f, d) => <Badge big="12 METR" small="qanotsiz · dvigatelsiz" f={f} d={d} at={1.2 * 30} y={250} col="#7fe8ff" />,
    8: (f, d) => <Stamp text="G'OYIB!" f={f} d={d} at={Math.round(d * 0.5)} y={300} size={130} />,
    9: (f, d) => <Badge big="100 KM" small="bir necha soniyada" f={f} d={d} at={Math.round(d * 0.55)} y={250} col="#ff6a5a" />,
    10: (f, d) => <Stamp text="HAQIQIY" f={f} d={d} at={1.4 * 30} y={1150} size={120} col="#3ad07a" rot={-8} />,
    11: (f, d) => <Title rows={[['UNDA'], ['KIMNIKI?', '#7fe8ff']]} f={f} d={d} top={260} size={130} />,
  },
};
void Saucer;
