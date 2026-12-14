// 22-feniks: the Phoenix Lights, 1997 — UFO series ep.3, 12 shots, toon 3D
import React from 'react';
import {Atmos, CameraRig, lerp, prog} from '../kit';
import {Post, T, Toonify} from '../Toon';
import {Night, Sky, Stars} from '../kleopatra/shots';
import {Character as Modern} from './cast';
import {Badge, Hook as Title, Place, ShotProps, Stamp, Story} from './Film';
import {Alien, appear, Flares, NightCity, Podium, VShape, Waves} from './nlo';
import {clamp01, sec, smooth} from './jp';
import tl from '../../../../../stories/22-feniks/timeline_uz.json';
import {Timeline} from '../../types';

const Dusk: React.FC<{k?: number}> = ({k = 1}) => (<><Atmos bg="#1a1a3a" fog={0.008} /><Sky top="#06081e" mid="#1a1e48" low="#5a3a5a" /><Stars n={800} /><Night k={1.5 * k} /></>);
const Street: React.FC = () => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#26222e" /></mesh>
  <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6, 200]} /><T c="#36323e" /></mesh>
  {[-5, 5].map((x) => <group key={x} position={[x, 0, -3]}><mesh position={[0, 2, 0]}><cylinderGeometry args={[0.06, 0.08, 4, 6]} /><T c="#333" /></mesh><mesh position={[0, 4, 0]}><sphereGeometry args={[0.2, 10, 8]} /><meshBasicMaterial color="#ffd890" toneMapped={false} /></mesh><pointLight position={[0, 3.8, 0]} intensity={6} distance={8} color="#ffcf8a" /></group>)}
</>);
const Crowd: React.FC<{f: number; n?: number; z?: number; act?: 'look' | 'point' | 'idle' | 'talk'; ry?: number}> = ({f, n = 6, z = 0, act = 'look', ry = Math.PI}) => (<>
  {Array.from({length: n}, (_, i) => <Modern key={i} who={(['modern', 'modernF', 'farmer', 'suit', 'modernF', 'modern'] as const)[i % 6]} act={i % 3 === 1 && act === 'look' ? 'point' : act} t={sec(f) + i * 0.7} position={[-2.6 + (i % 4) * 1.6 + (Math.floor(i / 4) % 2) * 0.8, 0, z + Math.floor(i / 4) * 1.3]} rotation={ry + (i % 2 ? 0.2 : -0.2)} />)}
</>);
const Room: React.FC<{c?: string}> = ({c = '#4a4058'}) => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><T c="#3a3040" /></mesh>
  <mesh position={[0, 2, -2.6]}><boxGeometry args={[10, 4, 0.2]} /><T c={c} /></mesh>
</>);
const Phone: React.FC<{position: [number, number, number]}> = ({position}) => (<group position={position}>
  <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.3, 0.12, 0.24]} /><T c="#1a1a1a" /></mesh>
  <mesh position={[0, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.04, 0.22, 6, 10]} /><T c="#1a1a1a" /></mesh>
</group>);
const Flag: React.FC<{position: [number, number, number]}> = ({position}) => (<group position={position}>
  <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.03, 0.03, 2.4, 6]} /><T c="#c8a040" /></mesh>
  <mesh position={[0.4, 2.0, 0]}><planeGeometry args={[0.8, 0.5]} /><T c="#a8301a" side={2} /></mesh>
  <mesh position={[0.4, 2.0, 0.01]}><circleGeometry args={[0.12, 12]} /><T c="#ffd040" /></mesh>
</group>);

const S1: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Atmos bg="#2a2e60" fog={0.006} /><Sky top="#2a3070" mid="#4a4a90" low="#a06a8a" /><Stars n={800} /><Night k={1.5} />
  <Toonify w={0.02}><NightCity n={30} /></Toonify>
  <VShape position={[lerp(-5, 5, t), 14, -6]} s={4.5} f={f} />
  <CameraRig t={t} from={[0, 1.6, 10]} to={[0, 1.6, 10]} look={[0, 12, -6]} fov={60} f={f} shake={0.01} />
  <Post bloom={1.3} threshold={0.5} />
</>); };
const S2: React.FC<ShotProps> = ({f, d}) => (<>
  <Dusk />
  <Toonify w={0.012}><Street /><NightCity n={30} /><Crowd f={f} n={7} z={0} /></Toonify>
  <VShape position={[0, 12, -14]} s={2.2} f={f} />
  <CameraRig t={prog(f, d)} from={[0.6, 1.4, -5]} to={[0.4, 1.2, -4]} look={[0, 2, 1]} fov={52} f={f} />
  <Post bloom={1.2} threshold={0.5} />
</>);
const S3: React.FC<ShotProps> = ({f, d}) => (<>
  <Dusk />
  <Toonify w={0.03}><NightCity n={90} /></Toonify>
  <CameraRig t={prog(f, d)} from={[0, 26, 30]} to={[4, 20, 22]} look={[0, 0, -16]} fov={46} f={f} />
  <Post bloom={1.0} threshold={0.55} />
</>);
const S4: React.FC<ShotProps> = ({f, d}) => { const n = Math.floor(clamp01(f / (d * 0.6)) * 5.99); return (<>
  <Dusk />
  <Toonify w={0.03}><NightCity n={30} /></Toonify>
  <group position={[0, 10, -12]} rotation={[-Math.PI / 2 + 0.25, 0, 0]} scale={2.4}>
    {[[0, 1.9], [-1.4, 0.4], [1.4, 0.4], [-2.7, -1.15], [2.7, -1.15]].slice(0, n).map(([x, y], i) => <mesh key={i} position={[x, y, 0]}><sphereGeometry args={[0.18, 12, 10]} /><meshBasicMaterial color="#ffb14a" toneMapped={false} /></mesh>)}
  </group>
  <CameraRig t={prog(f, d)} from={[0, 2, 12]} to={[0, 2.4, 10]} look={[0, 9, -12]} fov={50} f={f} />
  <Post bloom={1.6} threshold={0.45} />
</>); };
const S5: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Dusk />
  <Toonify w={0.03}><NightCity n={60} /></Toonify>
  <VShape position={[lerp(-14, 10, t), 9, -10]} s={4} f={f} />
  <CameraRig t={smooth(t)} from={[-6, 4, 14]} to={[2, 4, 14]} look={[-4, 7, -10]} lookTo={[6, 7, -10]} fov={52} f={f} />
  <Post bloom={1.3} threshold={0.5} />
</>); };
const S6: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#1a1828" fog={0.03} /><hemisphereLight args={['#c0c8ff', '#202020', 0.7]} /><pointLight position={[0, 2.2, 0.8]} intensity={8} distance={6} color="#ffe0b0" />
  <Toonify w={0.014}><Room />
    <mesh position={[0, 0.72, -0.4]}><boxGeometry args={[2.4, 0.08, 1]} /><T c="#6a4a2a" /></mesh>
    {[-0.6, 0.6].map((x) => <Phone key={x} position={[x, 0.76, -0.4]} />)}
    <Modern who="modernF" act="talk" t={sec(f)} position={[0, 0, -1.3]} />
  </Toonify>
  {[-0.6, 0.6].map((x, i) => <Waves key={x} position={[x, 1.0, -0.4]} f={f + i * 20} col="#ffcf4a" s={0.25} />)}
  <CameraRig t={prog(f, d)} from={[0.8, 1.8, 3.4]} to={[0.5, 1.7, 2.8]} look={[0, 1.1, -0.8]} fov={44} f={f} />
  <Post bloom={0.9} threshold={0.65} />
</>);
const Press: React.FC<ShotProps & {alien?: boolean}> = ({f, d, alien}) => (<>
  <Atmos bg="#2a2638" fog={0.02} /><hemisphereLight args={['#ffffff', '#2a2a3a', 0.9]} /><directionalLight position={[3, 5, 5]} intensity={1.2} />
  <Toonify w={0.014}><Room c="#2a3a5a" /><Podium position={[0, 0, -1.2]} /><Flag position={[-1.5, 0, -2]} />
    {alien ? <Alien position={[0.9, 0, -1.4]} f={f} wave={1} s={1.05} /> : null}
    <Modern who="suit" act="talk" t={sec(f)} position={[alien ? -0.7 : 0, 0, -1.7]} />
    {[-1.6, -0.5, 0.6, 1.7].map((x, i) => <Modern key={x} who={i % 2 ? 'modernF' : 'modern'} act={alien ? 'point' : 'idle'} t={sec(f) + i} position={[x, 0, 1.4 + (i % 2) * 0.5]} rotation={Math.PI} />)}
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.4, 2.8, 6.4]} to={[0.2, 2.6, 5.4]} look={[0, 1.3, -1.4]} fov={44} f={f} />
  <Post bloom={0.5} threshold={0.85} />
</>);
const S7: React.FC<ShotProps> = (p) => <Press {...p} />;
const S8: React.FC<ShotProps> = (p) => <Press {...p} alien />;
const S9: React.FC<ShotProps> = ({f, d}) => (<>
  <Dusk />
  <Toonify w={0.03}><NightCity n={30} /></Toonify>
  <Flares f={f} n={8} y0={11} />
  <CameraRig t={prog(f, d)} from={[0, 3, 12]} to={[0, 3.4, 10]} look={[0, 8, -12]} fov={50} f={f} />
  <Post bloom={1.4} threshold={0.45} />
</>);
const S10: React.FC<ShotProps> = ({f, d}) => (<>
  <Atmos bg="#2a2018" fog={0.02} /><hemisphereLight args={['#ffe0b0', '#2a2018', 0.8]} /><directionalLight position={[-3, 5, 4]} intensity={1.3} color="#ffd8a0" />
  <Toonify w={0.014}><Room c="#5a4030" />
    <mesh position={[0, 0.72, -0.6]}><boxGeometry args={[2.0, 0.08, 1]} /><T c="#4a2e1a" /></mesh>
    <Modern who="suit" act="talk" t={sec(f)} position={[0, 0, -1.4]} />
  </Toonify>
  <CameraRig t={prog(f, d)} from={[0.6, 1.7, 2.6]} to={[0.3, 1.7, 1.9]} look={[0, 1.6, -1.4]} fov={42} f={f} />
  <Post bloom={0.5} threshold={0.85} />
</>);
const S11: React.FC<ShotProps> = ({f, d}) => (<>
  <Dusk />
  <Toonify w={0.012}><Street /><Modern who="suit" act="look" t={sec(f)} position={[0, 0, 0]} rotation={Math.PI} /></Toonify>
  <VShape position={[2, 12, -16]} s={3} f={f} body={appear(f, 10, 30)} />
  <CameraRig t={prog(f, d)} from={[1.2, 1.2, 2.6]} to={[0.9, 1.1, 2.0]} look={[1, 6, -16]} fov={50} f={f} />
  <Post bloom={1.3} threshold={0.5} />
</>);
const S12: React.FC<ShotProps> = ({f, d}) => { const t = prog(f, d, false); return (<>
  <Dusk />
  <Toonify w={0.012}><Street /><NightCity n={30} /><Crowd f={f} n={5} z={2} act="point" /></Toonify>
  <VShape position={[lerp(4, -4, t), 13, -18]} s={2.6} f={f} />
  <CameraRig t={smooth(t)} from={[3, 1.4, 7]} to={[2, 1.6, 6]} look={[0, 6, -10]} fov={52} f={f} />
  <Post bloom={1.2} threshold={0.5} />
</>); };

export const FENIKS: Story = {
  timeline: tl as unknown as Timeline,
  shots: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12],
  overlays: {
    1: (f, d) => <Title rows={[['TEPANGIZDA'], ['ULKAN', '#ffb14a'], ['UCHBURCHAK']]} f={f} d={d} instant size={120} top={200} />,
    2: (f, d) => <Title rows={[['OXIRIGACHA', '#ffcf4a'], ["KO'RING"]]} f={f} d={d} top={260} size={110} />,
    3: (f, d) => <Place text="FENIKS · 13-MART · 1997" f={f} d={d} />,
    4: (f, d) => <Badge big="5 CHIROQ" small="V shaklida · soat 20:00" f={f} d={d} at={Math.round(d * 0.6)} y={250} col="#ffb14a" />,
    5: (f, d) => <Badge big="OVOZSIZ" small="yulduzlarni to'sib" f={f} d={d} at={1.4 * 30} y={250} col="#7fe8ff" />,
    6: (f, d) => <Stamp text="JAVOB YO'Q" f={f} d={d} at={2.0 * 30} y={300} size={110} />,
    7: (f, d) => <Place text="GUBERNATOR FAYF SAYMINGTON" f={f} d={d} />,
    8: (f, d) => <Stamp text="HAMMA KULDI" f={f} d={d} at={1.8 * 30} y={280} size={100} col="#ffcf4a" rot={-6} />,
    9: (f, d) => <Badge big="RAKETA?" small="harbiylar javobi" f={f} d={d} at={1.0 * 30} y={250} />,
    10: (f, d) => <Title rows={[['"MEN HAM'], ['KO\'RGANMAN"', '#ffcf4a']]} f={f} d={d} top={240} size={110} />,
    11: (f, d) => <Stamp text="BOSHQA DUNYO" f={f} d={d} at={2.4 * 30} y={300} size={100} col="#7fe8ff" />,
    12: (f, d) => <Title rows={[['SIZ'], ["KO'RGANMISIZ?", '#ffb14a']]} f={f} d={d} top={240} size={120} />,
  },
};
