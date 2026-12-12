// 13-jaloliddin: "the jump into the Indus" — 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Fire, Sea, Sky} from '../kleopatra/shots';
import {Character, Who} from './cast';
import {Badge, Hook, Place, ShotProps, Stamp, Story} from './Film';
import {clamp01, sec, smooth} from './jp';
import tl from '../../../../../stories/13-jaloliddin/timeline_uz.json';
import {Timeline} from '../../types';

/** Low-poly horse, gallop cycle by phase g (radians). Faces +z. */
const Horse: React.FC<{position?: V3; rot?: V3; g?: number; c?: string; s?: number}> = ({position = [0, 0, 0], rot = [0, 0, 0], g = 0, c = '#6a3e22', s = 1}) => {
  const leg = (x: number, z: number, ph: number) => (
    <group position={[x, 1.0, z]} rotation={[Math.sin(g + ph) * 0.6, 0, 0]}>
      <mesh position={[0, -0.45, 0]}><cylinderGeometry args={[0.07, 0.05, 0.9, 6]} /><T c={c} /></mesh>
      <mesh position={[0, -0.92, 0.02]}><boxGeometry args={[0.12, 0.08, 0.14]} /><T c="#1a1210" /></mesh>
    </group>
  );
  return (
    <group position={position} rotation={rot} scale={s}>
      <mesh position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.9]}><capsuleGeometry args={[0.32, 1.0, 6, 12]} /><T c={c} /></mesh>
      <mesh position={[0, 1.65, 0.75]} rotation={[0.7, 0, 0]}><cylinderGeometry args={[0.14, 0.22, 0.8, 8]} /><T c={c} /></mesh>
      <mesh position={[0, 1.95, 1.1]} rotation={[1.4, 0, 0]}><boxGeometry args={[0.2, 0.55, 0.24]} /><T c={c} /></mesh>
      <mesh position={[0, 1.85, 0.6]} rotation={[0.7, 0, 0]}><boxGeometry args={[0.06, 0.7, 0.12]} /><T c="#1a1210" /></mesh>
      {[-0.07, 0.07].map((x) => <mesh key={x} position={[x, 2.15, 0.95]}><coneGeometry args={[0.04, 0.14, 4]} /><T c={c} /></mesh>)}
      <mesh position={[0, 1.2, -0.85]} rotation={[-0.6 + Math.sin(g) * 0.2, 0, 0]}><cylinderGeometry args={[0.03, 0.1, 0.7, 6]} /><T c="#1a1210" /></mesh>
      <mesh position={[0, 1.58, -0.05]}><boxGeometry args={[0.5, 0.08, 0.6]} /><T c="#8a1a1a" /></mesh>
      {leg(-0.18, 0.5, 0)}{leg(0.18, 0.5, 0.8)}{leg(-0.18, -0.5, Math.PI)}{leg(0.18, -0.5, Math.PI + 0.8)}
    </group>
  );
};
/** Rider on horse (crouch pose sits well on the saddle). */
const Rider: React.FC<{who?: Who; position?: V3; ry?: number; g?: number; t?: number; held?: 'sword' | 'spear'; pitch?: number}> = ({who = 'jaloliddin', position = [0, 0, 0], ry = 0, g = 0, t = 0, held = 'sword', pitch = 0}) => (
  <group position={position} rotation={[0, ry, 0]}><group rotation={[pitch, 0, 0]}>
    <Horse g={g} c={who === 'jaloliddin' ? '#f0ece4' : '#6a3e22'} />
    <Character who={who} act="crouch" t={t} position={[0, 1.0, -0.05]} rotation={0} held={held} />
  </group></group>
);
export const Steppe: React.FC<{c?: string}> = ({c = '#b8a070'}) => <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><T c={c} /></mesh>;
export const Day: React.FC<{k?: number}> = ({k = 1}) => (<><hemisphereLight args={['#fff0d8', '#4a3a28', 0.9 * k]} /><directionalLight position={[6, 10, 6]} intensity={1.4 * k} color="#ffe8c8" /></>);
const Dusk: React.FC = () => (<><hemisphereLight args={['#ffc890', '#2a1a20', 0.8]} /><directionalLight position={[-8, 5, -10]} intensity={1.5} color="#ffa860" /></>);
/** Cliff above the river: plateau at y=H, river at y=0 for z < -1. */
const H = 6;
const Cliff: React.FC<{f: number}> = ({f}) => (<>
  <mesh position={[0, H / 2, 20]}><boxGeometry args={[80, H, 42]} /><T c="#8a6a48" /></mesh>
  <mesh position={[0, H + 0.01, 20]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 42]} /><T c="#a8905a" /></mesh>
  <group position={[0, 0.2, 0]}><Sea color="#3a6a78" f={f * 2} /></group>
  <mesh position={[0, 2, -40]}><boxGeometry args={[100, 4, 10]} /><T c="#7a8a5a" /></mesh>
</>);
const Army: React.FC<{f: number; z0: number; n?: number; who?: Who; ry?: number; act?: 'jog' | 'idle' | 'sword'; y?: number; dz?: number}> = ({f, z0, n = 8, who = 'mongol', ry = 0, act = 'idle', y = 0, dz = 0}) => (<>
  {Array.from({length: n}, (_, i) => <Character key={i} who={who} act={act} t={sec(f) + i * 0.37} position={[-3.5 + (i % 4) * 2.2 + (Math.floor(i / 4) % 2) * 1.1, y, z0 + Math.floor(i / 4) * 1.8 + dz]} rotation={ry} held={i % 2 ? 'spear' : 'sword'} />)}
</>);
export const City: React.FC<{f: number}> = ({f}) => (<>
  {Array.from({length: 7}, (_, i) => <group key={i} position={[-9 + i * 3, 0, -6 - (i % 3) * 2.5]}>
    <mesh position={[0, 1.1, 0]}><boxGeometry args={[2.4, 2.2, 2.4]} /><T c="#c8a878" /></mesh>
    {i % 2 ? <mesh position={[0, 2.5, 0]}><sphereGeometry args={[0.9, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c="#2a7a9a" /></mesh> : null}
  </group>)}
  {[-6, 0, 5].map((x, i) => <Fire key={x} position={[x, 2.4, -7 - i]} f={f + i * 9} s={3.2} power={2} />)}
</>);

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8b880" fog={0.012} /><Sky top="#6a7ab0" mid="#e8a878" low="#f8d8a8" /><Dusk />
  <Toonify w={0.014}><Cliff f={f} />
    <Rider position={[0, H, 1.6]} ry={Math.PI} t={sec(f)} />
    <Army f={f} z0={7} who="mongol" ry={Math.PI} y={H} act="sword" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[3, H + 2.4, 8]} to={[2.2, H + 2, 6.4]} look={[0, H + 0.8, 0.5]} fov={48} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a1a10" fog={0.04} />
  <hemisphereLight args={['#ffc890', '#1a0c06', 0.5]} /><spotLight position={[0, 6, 4]} angle={0.5} penumbra={0.6} intensity={70} color="#ffc890" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#6a4a2a" /></mesh>
  <mesh position={[0, 2.5, -3]}><cylinderGeometry args={[5, 5, 5, 20, 1, true, Math.PI * 0.6, Math.PI * 0.8]} /><meshToonMaterial color="#e8dcc0" side={2} /></mesh>
  <Toonify w={0.014}><Character who="mongol" act="look" t={sec(f)} position={[0, 0, -0.6]} rotation={0} />
    <Fire position={[-1.6, 0, 0.6]} f={f} s={1.2} /><Fire position={[1.6, 0, 0.6]} f={f + 5} s={1.2} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.5, 4.4]} to={[0, 1.6, 3.4]} look={[0, 1.5, -0.6]} fov={42} f={f} />
  <Post bloom={1.0} threshold={0.65} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#d8c098" fog={0.015} /><Sky top="#6a9ac8" mid="#d8c8a8" low="#f0e0c0" /><Day />
  <Toonify w={0.014}><Steppe /><Character who="jaloliddin" act="sword" t={sec(f)} position={[0, 0, 0]} rotation={0.2} held="sword" /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 1.2, 4.2]} to={[0.2, 1.5, 3.0]} look={[0, 1.5, 0]} fov={42} f={f} />
  <Post bloom={0.4} threshold={0.85} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#3a1a0a" fog={0.02} /><Sky top="#1a0a0a" mid="#7a2a10" low="#e0601a" />
  <hemisphereLight args={['#ff9a5a', '#1a0604', 0.6]} />
  <Toonify w={0.012}><Steppe c="#5a3a20" /><City f={f} />
    <Rider who="mongol" position={[1.5, 0, 2]} ry={Math.PI * 0.85} g={sec(f) * 10} t={sec(f)} held="spear" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[-2, 2.4, 10]} to={[-1.4, 2.2, 8.4]} look={[0, 2, -4]} fov={45} f={f} shake={0.015} />
  <Post bloom={1.1} threshold={0.6} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#d8c098" fog={0.015} /><Sky top="#6a9ac8" mid="#d8c8a8" low="#f0e0c0" /><Day />
  <Toonify w={0.014}><Steppe />
    <Character who="jaloliddin" act="talk" t={sec(f)} position={[0, 0, 0]} rotation={Math.PI} />
    <Army f={f} z0={-4.5} n={12} who="warrior" ry={0} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.4, 2.2, 3.6]} to={[1.0, 2.0, 2.6]} look={[0, 1.3, -3]} fov={45} f={f} />
  <Post bloom={0.4} threshold={0.85} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#c8a878" fog={0.02} /><Sky top="#7a9ac0" mid="#d8b888" low="#f0d8a8" /><Day />
  <Toonify w={0.014}><Steppe c="#a89060" />
    {[0, 1, 2].map((i) => <Character key={'w' + i} who={i ? 'warrior' : 'jaloliddin'} act="swing" t={((sec(f) + i * 0.4) % 1.6)} position={[-2.2 + i * 2.2, 0, 0.2]} rotation={0} held="sword" />)}
    {[0, 1, 2].map((i) => <Character key={'m' + i} who="mongol" act="hit" t={((sec(f) + i * 0.4 - 0.3 + 1.6) % 1.6)} position={[-2.2 + i * 2.2, 0, 1.6]} rotation={Math.PI} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[3, 2.2, 6.4]} to={[2.2, 2.0, 5.2]} look={[0, 1.2, 0.8]} fov={45} f={f} shake={0.02} />
  <Post bloom={0.4} threshold={0.85} />
</>);
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#c8a070" fog={0.015} /><Sky top="#5a6a9a" mid="#c8a070" low="#e8c890" /><Day k={0.9} />
  <Toonify w={0.014}><Steppe c="#a89060" />
    <Rider who="mongol" position={[0, 0, lerp(-6, 0, prog(f, d, false))]} g={sec(f) * 9} t={sec(f)} held="spear" />
    {[-2.4, 2.4, -1.2, 1.2].map((x, i) => <Rider key={x} who="mongol" position={[x, 0, lerp(-8.5, -2.5, prog(f, d, false)) - (i > 1 ? 2 : 0)]} g={sec(f) * 9 + i} t={sec(f) + i} held="spear" />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.2, 1.2, 6]} to={[1.0, 1.3, 5.6]} look={[0, 1.8, -2]} fov={45} f={f} shake={0.02} />
  <Post bloom={0.4} threshold={0.85} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e0b080" fog={0.012} /><Sky top="#6a7ab0" mid="#e8a878" low="#f8d8a8" /><Dusk />
  <Toonify w={0.014}><Cliff f={f} />
    <Character who="jaloliddin" act="sword" t={sec(f)} position={[0, H, 2.4]} rotation={0} held="sword" />
    <Character who="warrior" act="sword" t={sec(f) + 1} position={[-1.2, H, 2.8]} rotation={0.3} held="spear" />
    <Army f={f} z0={lerp(9, 6.5, prog(f, d, false))} n={12} who="mongol" ry={Math.PI} y={H} act="sword" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[-4, H + 4, -1]} to={[-3.4, H + 3.2, 0]} look={[0, H + 0.8, 4]} fov={48} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false), j = clamp01((t - 0.15) / 0.6); const z = lerp(2.6, -3.2, j), y = H + 1.5 * Math.sin(j * Math.PI * 0.6) - (H + 0.4) * j * j; const splash = clamp01((t - 0.75) * 5); return (<>
  <Atmos bg="#e0b080" fog={0.012} /><Sky top="#6a7ab0" mid="#e8a878" low="#f8d8a8" /><Dusk />
  <Toonify w={0.014}><Cliff f={f} />
    {splash < 1 ? <Rider position={[0, Math.max(y, 0), z]} ry={Math.PI} g={j < 0.05 ? sec(f) * 10 : 0.8} t={sec(f)} pitch={lerp(0, 0.7, j)} /> : null}
    {splash > 0 ? Array.from({length: 18}, (_, i) => { const a = i * 0.35; const r = splash * (0.6 + (i % 4) * 0.3); return <mesh key={i} position={[Math.cos(a * 3) * r, 0.3 + Math.sin(splash * Math.PI) * (1 + (i % 3) * 0.8), -3.2 + Math.sin(a * 3) * r]} userData={{noInk: true}}><sphereGeometry args={[0.14, 8, 6]} /><meshBasicMaterial color="#f4f8ff" /></mesh>; }) : null}
  </Toonify>
  <CameraRig t={t} from={[5, 4, -15]} to={[4.4, 3.4, -13]} look={[0, lerp(H, 1.5, smooth(t)), lerp(1.5, -2.6, smooth(t))]} fov={50} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e0b080" fog={0.012} /><Sky top="#6a7ab0" mid="#e8a878" low="#f8d8a8" /><Dusk />
  <Toonify w={0.014}><Cliff f={f} />
    <Character who="mongol" act="point" t={Math.min(sec(f) * 0.8, 1.1)} position={[0, H, 2.2]} rotation={Math.PI} />
    <Army f={f} z0={3.6} n={8} who="mongol" ry={Math.PI} y={H} act="idle" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[1.6, H + 1.9, -1.2]} to={[1.2, H + 1.8, -0.4]} look={[0, H + 1.4, 3]} fov={45} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#f0a060" fog={0.01} /><Sky top="#4a5aa0" mid="#f09a6a" low="#ffe0a0" /><Dusk />
  <mesh position={[0, 3, -70]} userData={{noInk: true}}><circleGeometry args={[5, 40]} /><meshBasicMaterial color="#ffd27a" toneMapped={false} fog={false} /></mesh>
  <Toonify w={0.014}><Steppe c="#8a7a4a" />
    <Horse position={[1.2, 0, -0.4]} rot={[0, -0.6, 0]} c="#f0ece4" />
    <Character who="jaloliddin" act="idle" t={sec(f)} position={[-0.4, 0, 0.2]} rotation={Math.PI} held="sword" />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.6, 5.4]} to={[0, 1.5, 4.4]} look={[0.3, 1.4, -2]} fov={45} f={f} />
  <Post bloom={1.0} threshold={0.7} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8b880" fog={0.012} /><Sky top="#6a7ab0" mid="#e8a878" low="#f8d8a8" /><Dusk />
  <Toonify w={0.014}><Steppe c="#a89060" /><Rider position={[0, 0, 0]} ry={0.4} t={sec(f)} /></Toonify>
  <CameraRig t={prog(f, d)} from={[6.4, 2.0, 4.2]} to={[5.4, 2.0, 3.4]} look={[0, 1.7, 0]} fov={45} f={f} />
  <Post bloom={0.6} threshold={0.8} />
</>);

export const JALOLIDDIN: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Hook rows={[['NIMA'], ['QILARDINGIZ?', '#ffcf4a']]} f={f} d={d} instant size={120} />,
    2: (f, d) => <Badge big="CHINGIZXON" small="hatto u ham unutmadi" f={f} d={d} at={0.4} y={250} col="#ff8a5a" />,
    3: (f, d) => <Place text="JALOLIDDIN MANGUBERDI" f={f} d={d} />,
    4: (f, d) => <Badge big="1220" small="Xorazm vayron" f={f} d={d} at={0.2} y={250} col="#ff6a5a" />,
    6: (f, d) => <><Badge big="1221" small="Parvon jangi" f={f} d={d} at={0.2} y={250} /><Stamp text="G'ALABA" f={f} d={d} at={1.6} y={520} size={120} col="#9ad06a" /></>,
    8: (f, d) => <Place text="HIND DARYOSI · 1221" f={f} d={d} />,
    9: (f, d) => <Stamp text="SAKRADI!" f={f} d={d} at={0.8} y={330} size={130} col="#ffcf4a" />,
    10: (f, d) => <Stamp text="TO'XTANG!" f={f} d={d} at={1.2} y={330} size={120} />,
    12: (f, d) => <Hook rows={[['2-QISM?', '#ffcf4a']]} f={f} d={d} top={250} size={150} />,
  },
};
