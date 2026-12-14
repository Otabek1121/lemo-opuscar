// 28-voynich: the Voynich manuscript — mystery series, 12 shots, toon 3D
import React, {useMemo} from 'react';
import {random} from 'remotion';
import {Atmos, CameraRig, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Big, Sky, Warm} from '../kleopatra/shots';
import {Character as P} from './cast';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {Candle, sec, smooth} from './jp';
import {Book, ease01, House, RomanColumn, voyPage} from './mystery';
import tl from '../../../../../stories/28-voynich/timeline_uz.json';
import {Timeline} from '../../types';

const usePages = () => useMemo(() => ({plant: voyPage('plant', 1), plant2: voyPage('plant', 2), stars: voyPage('stars'), bath: voyPage('bath')}), []);
const Study: React.FC<{f: number}> = ({f}) => (<>
  <Atmos bg="#1a120c" fog={0.04} /><hemisphereLight args={['#ffd8a0', '#100804', 0.35]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#3a2618" /></mesh>
  <mesh position={[0, 0.75, 0]}><boxGeometry args={[2.6, 0.1, 1.6]} /><T c="#5a3820" /></mesh>
  <mesh position={[0, 2, -2]}><boxGeometry args={[10, 4, 0.2]} /><T c="#4a3424" /></mesh>
  {[-3, -1.8, 1.8, 3].map((x) => <group key={x} position={[x, 0, -1.8]}>{[0.6, 1.3, 2.0, 2.7].map((y, j) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1, 0.5, 0.3]} /><T c={['#6a2a1a', '#2a4a3a', '#5a4a2a', '#3a2a4a'][(j + Math.round(x)) & 3]} /></mesh>)}</group>)}
  <Candle position={[0.95, 0.8, 0.2]} f={f} />
  <pointLight position={[0.9, 1.3, 0.3]} color="#ffb060" intensity={6} distance={6} />
</>);
const Plant3D: React.FC<{position: [number, number, number]; g: number; seed: number}> = ({position, g, seed}) => (
  <group position={position} scale={g}>
    <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.03, 0.05, 1.2, 6]} /><T c="#4a6a2a" /></mesh>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3 + seed) * 0.25, 0.4 + i * 0.12, Math.sin(i * 1.3 + seed) * 0.25]} rotation={[0.6, i * 1.3, 0]} scale={[1, 0.25, 0.5]}><sphereGeometry args={[0.22, 10, 6]} /><T c="#6a9a3a" /></mesh>)}
    <mesh position={[0, 1.3, 0]}><sphereGeometry args={[0.2, 14, 10]} /><T c={seed % 2 ? '#d04a6a' : '#4a6ad0'} e={seed % 2 ? '#a02a4a' : '#2a4aa0'} ei={0.4} /></mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={'r' + i} position={[Math.cos(i) * 0.12, -0.12, Math.sin(i) * 0.12]} rotation={[Math.sin(i) * 0.6, 0, Math.cos(i) * 0.6]}><cylinderGeometry args={[0.01, 0.025, 0.3, 4]} /><T c="#8a5a2a" /></mesh>)}
  </group>
);
const Glyphs: React.FC<{f: number; n?: number}> = ({f, n = 14}) => (<>
  {Array.from({length: n}, (_, i) => <Big key={i} s={['qokedy', 'daiin', 'chol', 'shedy', 'otaiin', 'okal', 'qotar', 'dar'][i % 8]} position={[(random('gx' + i) - 0.5) * 3, 1.2 + ((random('gy' + i) * 2 + f * 0.01) % 2), (random('gz' + i) - 0.5) * 1.6]} scale={0.25} col="#ffcf4a" o={0.85} />)}
</>);

const S1: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); return (<>
  <Study f={f} /><Book position={[-0.1, 0.82, 0.1]} left={p.plant} right={p.stars} />
  <CameraRig t={prog(f, d)} from={[0, 2.4, 2.4]} to={[0, 1.9, 1.3]} look={[0, 0.8, 0]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.6} />
</>); };
const S2: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); return (<>
  <Study f={f} /><Book position={[-0.1, 0.82, 0.1]} left={p.bath} right={p.plant2} />
  <CameraRig t={prog(f, d)} from={[-0.5, 1.6, 0.6]} to={[0.4, 1.5, 0.6]} look={[0, 0.82, 0.05]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.6} />
</>); };
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#d0c8a8" fog={0.01} /><Sky top="#5a8ac8" low="#f0e0b8" /><Warm k={1.1} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#7a9a4a" /></mesh>
  <Toonify w={0.02}>
    <House position={[0, 0, -6]} w={10} h={4} d={4} c="#e8d0a0" />
    {[-3, -1.5, 0, 1.5, 3].map((x) => <RomanColumn key={x} position={[x, 0, -3.6]} h={3.4} />)}
    {[-6, 6].map((x) => <group key={x} position={[x, 0, -3]}><mesh position={[0, 2.5, 0]}><coneGeometry args={[0.5, 5, 8]} /><T c="#2a4a2a" /></mesh></group>)}
    <P who="suit" act="walk" t={sec(f)} position={[0.6, 0, 1 - sec(f) * 0.5]} rotation={Math.PI} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[2.4, 1.7, 5]} to={[1.4, 1.8, 3.6]} look={[0, 1.6, -3]} fov={50} f={f} />
  <Post bloom={0.4} threshold={0.8} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); const pages = [p.plant, p.stars, p.bath, p.plant2]; const k = Math.floor(f / 18) % 4; return (<>
  <Study f={f} /><Book position={[-0.1, 0.82, 0.1]} left={pages[k]} right={pages[(k + 1) % 4]} />
  <CameraRig t={prog(f, d)} from={[0, 2.1, 1.2]} to={[0, 1.8, 0.8]} look={[0, 0.82, 0]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.6} />
</>); };
const S5: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#141a10" fog={0.05} /><hemisphereLight args={['#d0ffb0', '#100804', 0.7]} /><pointLight position={[0, 3, 2]} color="#e0ffc0" intensity={8} distance={10} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#2a3a1a" /></mesh>
  <Toonify w={0.012}>{[[-1, 0, -0.5], [0.2, 0, 0], [1.2, 0, -0.8], [-0.3, 0, -1.8], [0.9, 0, 0.9]].map((pp, i) => <Plant3D key={i} position={pp as [number, number, number]} g={ease01(f, i * 6, i * 6 + 24)} seed={i} />)}</Toonify>
  <CameraRig t={prog(f, d)} from={[0, 1.6, 4]} to={[0.4, 1.3, 3]} look={[0, 0.8, -0.4]} fov={46} f={f} />
  <Post bloom={1.0} threshold={0.55} />
</>);
const S6: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); return (<>
  <Study f={f} /><Book position={[-0.1, 0.82, 0.1]} left={p.stars} right={p.bath} />
  <CameraRig t={prog(f, d)} from={[-0.25, 1.4, 0.45]} to={[0.3, 1.4, 0.45]} look={[0, 0.82, 0.05]} fov={46} f={f} />
  <Post bloom={0.9} threshold={0.6} />
</>); };
const S7: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); return (<>
  <Atmos bg="#1a1c20" fog={0.03} /><hemisphereLight args={['#d0d8e0', '#101010', 0.6]} /><pointLight position={[0, 2.6, 1]} intensity={8} distance={8} color="#fff0d0" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#2a2a2e" /></mesh>
  <mesh position={[0, 0.75, 0]}><boxGeometry args={[3, 0.1, 1.4]} /><T c="#4a4a40" /></mesh>
  <Book position={[0, 0.82, 0.1]} left={p.plant} right={p.stars} s={0.8} />
  <Toonify w={0.012}>
    <P who="soldier" act="look" t={sec(f)} position={[-1.2, 0, -0.9]} rotation={0.4} />
    <P who="suit" act="talk" t={sec(f) + 1} position={[1.2, 0, -0.9]} rotation={-0.4} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0, 2.4, 4.8]} to={[0, 2.2, 4.0]} look={[0, 1.2, -0.6]} fov={48} f={f} />
  <Post bloom={0.5} threshold={0.7} />
</>); };
const S8: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); const y = lerp(0.6, -0.6, (f % 50) / 50); return (<>
  <Atmos bg="#0a1620" fog={0} /><hemisphereLight args={['#c0e0ff', '#000', 0.8]} />
  <mesh position={[0, 0, 0]}><planeGeometry args={[1.5, 2]} /><meshBasicMaterial map={p.plant2} toneMapped={false} /></mesh>
  <mesh position={[0, y, 0.02]}><planeGeometry args={[1.7, 0.03]} /><meshBasicMaterial color="#4affff" toneMapped={false} /></mesh>
  <CameraRig t={prog(f, d)} from={[0, 0, 3.4]} to={[0, 0, 2.7]} look={[0, 0, 0]} fov={46} f={f} />
  <Post bloom={1.2} threshold={0.5} />
</>); };
const S9: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); return (<>
  <Study f={f} /><Book position={[-0.1, 0.82, 0.1]} left={p.bath} right={p.plant} />
  <CameraRig t={prog(f, d)} from={[0.6, 2.0, 1.8]} to={[0.3, 1.7, 1.2]} look={[0, 0.82, 0]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.6} />
</>); };
const S10: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); return (<>
  <Study f={f} /><Book position={[-0.1, 0.82, 0.1]} left={p.plant2} right={p.stars} />
  <Glyphs f={f} />
  <CameraRig t={prog(f, d)} from={[0, 1.9, 2.6]} to={[0, 2.0, 2.0]} look={[0, 1.3, 0]} fov={48} f={f} />
  <Post bloom={1.2} threshold={0.5} />
</>); };
const S11: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); return (<>
  <Atmos bg="#1a1814" fog={0.03} /><hemisphereLight args={['#fff0d8', '#100c08', 0.5]} /><pointLight position={[0, 2.4, 0.6]} intensity={10} distance={6} color="#fff0d0" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#2a2420" /></mesh>
  <mesh position={[0, 0.45, 0]}><boxGeometry args={[1.8, 0.9, 1.2]} /><T c="#2a2018" /></mesh>
  <Book position={[0, 0.94, 0]} left={p.plant} right={p.bath} s={0.9} />
  <mesh position={[0, 1.25, 0]}><boxGeometry args={[1.7, 0.6, 1.1]} /><meshStandardMaterial color="#c8e0ff" transparent opacity={0.15} roughness={0.05} /></mesh>
  <CameraRig t={prog(f, d)} from={[1.8, 1.8, 2.6]} to={[1.0, 1.6, 2.0]} look={[0, 1.0, 0]} fov={44} f={f} />
  <Post bloom={0.8} threshold={0.6} />
</>); };
const S12: React.FC<ShotProps> = ({f, d}) => { const p = usePages(); return (<>
  <Study f={f} /><Book position={[-0.1, 0.82, 0.1]} left={p.stars} right={p.plant} open={1 - 0.8 * ease01(f, d * 0.3, d * 0.9)} />
  <CameraRig t={smooth(prog(f, d, false))} from={[-0.4, 2.2, 1.8]} to={[-0.4, 2.8, 3.2]} look={[-0.1, 0.9, 0]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.6} />
</>); };

export const VOYNICH: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['600 YIL', '#ffcf4a'], ['HECH KIM'], ["O'QIY OLMADI"]]} f={f} d={d} instant size={116} top={210} />,
    2: (f, d) => <Title rows={[['OXIRIGACHA', '#ffcf4a'], ["KO'RING"]]} f={f} d={d} top={260} size={110} />,
    3: (f, d) => <Place text="ITALIYA · 1912-YIL" f={f} d={d} />,
    4: (f, d) => <Badge big="240" small="sahifa · noma'lum alifbo" f={f} d={d} at={10} y={250} />,
    5: (f, d) => <Stamp text="YER YUZIDA YO'Q" f={f} d={d} at={Math.round(d * 0.5)} y={300} size={84} col="#7fe08a" />,
    6: (f, d) => <Place text="YULDUZLAR · YASHIL SUV" f={f} d={d} />,
    7: (f, d) => <Badge big="NATIJA: 0" small="urush kodbuzarlari" f={f} d={d} at={Math.round(d * 0.5)} y={250} col="#ff5a4a" />,
    8: (f, d) => <Badge big="XV ASR" small="1404–1438-yillar" f={f} d={d} at={Math.round(d * 0.4)} y={250} col="#7fe8ff" />,
    9: (f, d) => <Stamp text="ALDOVMI?" f={f} d={d} at={Math.round(d * 0.4)} y={300} size={130} />,
    10: (f, d) => <Badge big="SIRLI TIL?" small="yoki tibbiyot kitobi" f={f} d={d} at={10} y={250} col="#ffcf4a" />,
    11: (f, d) => <Place text="YEL UNIVERSITETI · AQSH" f={f} d={d} />,
    12: (f, d) => <Title rows={[['SIZ'], ["O'QIRMIDINGIZ?", '#ffcf4a']]} f={f} d={d} top={240} size={110} />,
  },
};
