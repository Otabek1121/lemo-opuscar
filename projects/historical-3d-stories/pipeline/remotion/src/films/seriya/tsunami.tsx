// 12-tsunami: "do not build below this stone" — 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, canvasTex, lerp, prog, V3} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Night, Sea, Sky} from '../kleopatra/shots';
import {Character} from './cast';
import {Badge, Hook, Place, ShotProps, Stamp, Story} from './Film';
import {clamp01, Pine, sec, smooth} from './jp';
import {JHouse} from './ninja';
import tl from '../../../../../stories/12-tsunami/timeline_uz.json';
import {Timeline} from '../../types';

const stoneTex = () => canvasTex('tstone', 256, 768, (c, w, h) => {
  c.fillStyle = '#8a8a80'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? '#00000018' : '#ffffff12'; c.fillRect((i * 97) % w, (i * 233) % h, 3, 3); }
  c.fillStyle = '#26261f'; c.font = 'bold 64px "Noto Sans CJK JP", "Noto Sans JP", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  ['此', '処', 'よ', 'り', '下', 'に', '家', 'を', '建', 'て', 'る', 'な'].forEach((ch, i) => c.fillText(ch, i < 6 ? w * 0.65 : w * 0.35, 90 + (i % 6) * 110));
});
/** Tsunami stone: rough slab with vertical inscription. */
const Stone: React.FC<{position: V3; s?: number; rot?: number}> = ({position, s = 1, rot = 0}) => (
  <group position={position} scale={s} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.15, 0]}><boxGeometry args={[1.2, 0.3, 0.8]} /><T c="#6a6a60" /></mesh>
    <mesh position={[0, 1.3, 0]}><boxGeometry args={[0.75, 2.1, 0.28]} /><T c="#8a8a80" /></mesh>
    <mesh position={[0, 1.3, 0.141]}><planeGeometry args={[0.7, 2.05]} /><meshToonMaterial map={stoneTex()} /></mesh>
  </group>
);
/** Hill rising from the shore toward -z. */
const Hill: React.FC<{c?: string}> = ({c = '#4a7a3e'}) => (
  <mesh position={[0, 30 * Math.sin(0.3), -4 - 30 * Math.cos(0.3)]} rotation={[-Math.PI / 2 + 0.3, 0, 0]}><planeGeometry args={[80, 60]} /><T c={c} /></mesh>
);
const Box: React.FC<{position: V3; c: string; s?: V3}> = ({position, c, s = [1.6, 1.4, 1.4]}) => (
  <group position={position}><mesh position={[0, s[1] / 2, 0]}><boxGeometry args={s} /><T c={c} /></mesh><mesh position={[0, s[1] + 0.1, 0]}><boxGeometry args={[s[0] + 0.2, 0.2, s[2] + 0.2]} /><T c="#3a3a44" /></mesh></group>
);
const Town: React.FC<{shake?: number; f?: number}> = ({shake = 0, f = 0}) => (<>
  {Array.from({length: 14}, (_, i) => { const x = -9 + (i % 7) * 3, z = -2 - Math.floor(i / 7) * 3.2, j = shake * Math.sin(f * 1.7 + i); return <group key={i} rotation={[0, 0, j * 0.04]}><Box position={[x + j * 0.05, 0, z]} c={['#e8e0d0', '#d8c8a8', '#c8d0d8', '#e0c8b8'][i % 4]} s={[1.8, 1.2 + (i % 3) * 0.6, 1.6]} /></group>; })}
</>);
/** Giant breaking wave: a curled half-cylinder with foam. */
const Wave: React.FC<{position: V3; h: number; f: number}> = ({position, h, f}) => (
  <group position={position} scale={[1, h, h]}>
    <mesh position={[0, 0.45, 0]}><boxGeometry args={[80, 0.9, 0.5]} /><T c="#2a6a8a" /></mesh>
    <mesh position={[0, 0.9, -0.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.14, 0.14, 80, 16]} /><T c="#4a9ab8" /></mesh>
    {Array.from({length: 40}, (_, i) => <mesh key={i} position={[-39 + i * 2, 1.0 + 0.03 * Math.sin(f * 0.3 + i), 0.05]} userData={{noInk: true}}><sphereGeometry args={[0.12, 8, 6]} /><meshBasicMaterial color="#f4f8ff" /></mesh>)}
  </group>
);
const Day: React.FC = () => (<><hemisphereLight args={['#f0f4ff', '#3a4a30', 0.9]} /><directionalLight position={[6, 10, 6]} intensity={1.4} color="#fff4e0" /></>);
const SeaAt: React.FC<{y: number; f: number; c?: string}> = ({y, f, c = '#2a6a8a'}) => <group position={[0, y, 0]}><Sea color={c} f={f} /></group>;

const S1: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#c8d8e0" fog={0.02} /><Sky top="#6a9ac8" mid="#b8d4e0" low="#eef2e8" /><Day />
  <Toonify w={0.014}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><T c="#5a8a4a" /></mesh><Stone position={[0, 0, 0]} /><Pine position={[-2, 0, -3]} s={1.2} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0.6, 1.6, 5.2]} to={[0.3, 1.5, 4.0]} look={[0, 1.3, 0]} fov={42} f={f} />
  <Post bloom={0.3} threshold={0.9} />
</>);
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#c8d8e0" fog={0.008} /><Sky top="#6a9ac8" mid="#b8d4e0" low="#eef2e8" /><Day />
  <Toonify w={0.012}><SeaAt y={-0.3} f={f} /><Hill />
    <JHouse position={[-3, 3.5, -16]} rot={0.3} /><JHouse position={[2, 3.9, -17]} rot={-0.3} /><JHouse position={[5.5, 3.3, -15.5]} />
    <Stone position={[0, 2.0, -11]} s={1.2} /><Pine position={[-6, 3.1, -14.5]} s={1.4} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 7, 10]} to={[0, 6, 6]} look={[0, 2.5, -12]} fov={45} f={f} />
  <Post bloom={0.3} threshold={0.9} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#d0d8d8" fog={0.03} /><Sky top="#7aa0c0" mid="#c8d8d8" low="#eef0e8" /><Day />
  <Toonify w={0.012}><SeaAt y={-0.3} f={f} /><mesh position={[-6, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[10, 80]} /><T c="#7a8a5a" /></mesh>
    {[0, 1, 2, 3, 4].map((i) => <Stone key={i} position={[-3, 0, 2 - i * 6]} rot={0.9} s={0.9 + (i % 2) * 0.2} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[-1, 1.8, 6]} to={[-1.4, 1.6, 4.5]} look={[-3, 1.2, -6]} fov={45} f={f} />
  <Post bloom={0.3} threshold={0.9} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8c898" fog={0.02} /><Sky top="#7a8ac0" mid="#e8b888" low="#f8e0b0" />
  <hemisphereLight args={['#ffe0b0', '#3a2a1a', 0.9]} /><directionalLight position={[-4, 5, 6]} intensity={1.4} color="#ffd8a0" />
  <Toonify w={0.014}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><T c="#6a8a4a" /></mesh>
    <Stone position={[0.6, 0, 0]} rot={-0.3} /><Character who="elderM" act="point" t={Math.min(sec(f), 1.2)} position={[-0.8, 0, 0.6]} rotation={0.9} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[-0.1, 1.6, 5.6]} to={[-0.1, 1.5, 4.6]} look={[-0.1, 1.3, 0.2]} fov={42} f={f} />
  <Post bloom={0.4} threshold={0.85} />
</>);
const S5: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#1a2430" fog={0.03} /><Night k={2} />
  <Toonify w={0.012}><SeaAt y={-0.2} f={f * 3} c="#1e3a4a" /><mesh position={[0, 0.2, -2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 8]} /><T c="#4a4030" /></mesh>
    <JHouse position={[-3, 0.2, -3]} rot={0.2} /><JHouse position={[2, 0.2, -4]} rot={-0.2} />
    <Wave position={[0, 0, lerp(18, 4, smooth(t))]} h={4} f={f} />
  </Toonify>
  <CameraRig t={t} from={[9, 4.5, -9]} to={[8, 4, -7.5]} look={[0, 1.8, 5]} fov={48} f={f} shake={0.04 * t} />
  <Post bloom={0.6} threshold={0.8} />
</>); };
const S6: React.FC<ShotProps> = ({f, d}) => { const hit = (sec(f) * 1.5) % 1; return (<>
  <Atmos bg="#c8d0d8" fog={0.02} /><Sky top="#8a9ab0" mid="#c8d0d8" low="#e8e8e0" /><Day />
  <Toonify w={0.014}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><T c="#6a7a4a" /></mesh>
    <Stone position={[0.3, 0, 0]} /><Character who="smith" act="interact" t={hit * 1.2} position={[-0.6, 0, 0.7]} rotation={0.9} />
    <Character who="villager" act="idle" t={sec(f)} position={[1.4, 0, 0.9]} rotation={-0.5} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.3, 1.7, 5.8]} to={[0.3, 1.6, 4.8]} look={[0.3, 1.2, 0.3]} fov={42} f={f} />
  <Post bloom={0.3} threshold={0.9} />
</>); };
const S7: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#c8e0f0" fog={0.012} /><Sky top="#5a9ad8" mid="#a8d0f0" low="#eef6f8" /><Day />
  <Toonify w={0.012}><SeaAt y={-0.3} f={f} c="#3a8ab0" /><mesh position={[0, 0, -8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 14]} /><T c="#b8b0a0" /></mesh><Town /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 9, 14]} to={[0, 8, 12]} look={[0, 0.5, -5]} fov={45} f={f} />
  <Post bloom={0.3} threshold={0.9} />
</>);
const S8: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#9aa4ac" fog={0.02} /><Sky top="#6a7a8a" mid="#9aa4ac" low="#c8ccc8" /><Day />
  <Toonify w={0.012}><SeaAt y={-0.3} f={f} c="#3a6a80" /><mesh position={[0, 0, -8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 14]} /><T c="#a8a090" /></mesh><Town shake={1} f={f} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 8, 12]} to={[0, 7.4, 11]} look={[0, 0.5, -5]} fov={45} f={f} shake={0.08} />
  <Post bloom={0.3} threshold={0.9} />
</>);
const S9: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#5a6a78" fog={0.01} /><Sky top="#3a4a5a" mid="#6a7a88" low="#9aa4a8" /><Day />
  <Toonify w={0.012}><SeaAt y={-0.3} f={f * 3} c="#2a5a70" /><mesh position={[0, 0, 4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 14]} /><T c="#a8a090" /></mesh>
    {Array.from({length: 6}, (_, i) => <Box key={i} position={[-8 + i * 3.2, 0, 4]} c="#e0d8c8" />)}
    <Wave position={[0, 0, lerp(-30, -8, smooth(t))]} h={lerp(6, 11, t)} f={f} />
  </Toonify>
  <CameraRig t={t} from={[0, 1.6, 12]} to={[0, 1.4, 11]} look={[0, 6, -10]} fov={50} f={f} shake={0.05} />
  <Post bloom={0.4} threshold={0.85} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#9aa8b0" fog={0.01} /><Sky top="#6a8aa0" mid="#a8b8c0" low="#d8dcd8" /><Day />
  <Toonify w={0.012}><Hill c="#5a7a48" /><SeaAt y={lerp(-0.3, 1.5, smooth(t * 1.4))} f={f * 2} c="#4a6a70" />
    <Stone position={[0, 2.0, -11]} s={1.2} /><JHouse position={[-3, 3.5, -16]} rot={0.3} /><JHouse position={[2, 3.9, -17]} rot={-0.3} />
  </Toonify>
  <CameraRig t={t} from={[6, 7, 4]} to={[5, 6.2, 2]} look={[0, 2.2, -11]} fov={45} f={f} />
  <Post bloom={0.3} threshold={0.9} />
</>); };
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#e8d0a8" fog={0.015} /><Sky top="#7a9ac0" mid="#e8c8a0" low="#f8e8c8" /><Day />
  <Toonify w={0.014}><Grass2 />
    <JHouse position={[-3.4, 0, -4]} rot={0.3} /><JHouse position={[3, 0, -5]} rot={-0.3} />
    <Character who="elderF" act="idle" t={sec(f)} position={[-0.7, 0, 0]} rotation={0.2} /><Character who="kimonoF" act="talk" t={sec(f) + 1} position={[0.5, 0, 0.2]} rotation={-0.3} /><Character who="villager" act="idle" t={sec(f) + 2} position={[1.6, 0, -0.6]} rotation={-0.4} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.8, 6]} to={[0, 1.7, 4.8]} look={[0, 1.3, -1]} fov={45} f={f} />
  <Post bloom={0.3} threshold={0.9} />
</>);
const Grass2: React.FC = () => <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><T c="#6a8a4a" /></mesh>;
const S12: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#f0b070" fog={0.01} /><Sky top="#4a5aa0" mid="#f09a6a" low="#ffe0a0" />
  <hemisphereLight args={['#ffd8a0', '#3a2a30', 0.8]} /><directionalLight position={[0, 3, -20]} intensity={1.6} color="#ffc070" />
  <Toonify w={0.014}><Grass2 /><Stone position={[0.7, 0, -0.4]} /><Character who="elderM" act="idle" t={sec(f)} position={[-0.5, 0, 0.3]} rotation={0.3} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.5, 4.6]} to={[0, 1.4, 3.7]} look={[0.1, 1.3, 0]} fov={42} f={f} />
  <Post bloom={0.8} threshold={0.75} />
</>);

export const TSUNAMI: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Hook rows={[['«BU TOSHDAN PASTDA'], ['UY QURMANG!»', '#ffcf4a']]} f={f} d={d} instant size={92} />,
    2: (f, d) => <Badge big="2011" small="qishloq qutqarildi" f={f} d={d} at={0.3} y={250} />,
    3: (f, d) => <Badge big="600 YIL" small="eng qadimgi toshlar" f={f} d={d} at={2.2} y={250} />,
    5: (f, d) => <Badge big="1896 · 1933" small="ulkan tsunamilar" f={f} d={d} at={0.2} y={250} col="#ff8a5a" />,
    6: (f, d) => <Place text="ANEYOSHI · IVATE" f={f} d={d} />,
    8: (f, d) => <Badge big="9.0" small="11-mart 2011" f={f} d={d} at={0.2} y={250} col="#ff6a5a" />,
    9: (f, d) => <Badge big="40 M" small="to'lqin" f={f} d={d} at={0.6} y={250} col="#9ad0ff" />,
    10: (f, d) => <Badge big="90 M" small="toshdan pastda to'xtadi" f={f} d={d} at={1.6} y={250} />,
    11: (f, d) => <Stamp text="OMON" f={f} d={d} at={1.4} y={330} size={150} col="#9ad06a" />,
    12: (f, d) => <Hook rows={[['SIZ-CHI?', '#ffcf4a']]} f={f} d={d} top={250} size={150} />,
  },
};
void clamp01;
