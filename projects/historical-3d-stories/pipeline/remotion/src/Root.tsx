import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {Short} from './Short';
import {LANGS, STORIES} from './stories';
import {ShortProps, Timeline} from './types';
import {TemurFilm, TIMELINES as TEMUR} from './films/temur/Film';
import {KoepckeFilm, TIMELINES as KOEPCKE} from './films/koepcke/Film';
import {UlugbekFilm, TIMELINES as ULUGBEK} from './films/ulugbek/Film';
import {Sheet} from './films/ulugbek/shots';
import {KleopatraFilm, TIMELINES as KLEO} from './films/kleopatra/Film';
import {Sheet as KSheet} from './films/kleopatra/shots';
import {Kleopatra2Film, TIMELINES as KLEO2} from './films/kleopatra/Film2';
import {Kleopatra3Film, TIMELINES as KLEO3} from './films/kleopatra/Film3';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame} from 'remotion';
const SheetComp: React.FC = () => { const f = useCurrentFrame(); return <ThreeCanvas width={1080} height={1920} shadows><Sheet f={f} d={60} /></ThreeCanvas>; };
const KSheetComp: React.FC = () => { const f = useCurrentFrame(); return <ThreeCanvas width={1080} height={1920} shadows><KSheet f={f} d={60} /></ThreeCanvas>; };
import {SeriesFilm} from './films/seriya/Film';
import {FUGU} from './films/seriya/fugu';
import {OKINAVA} from './films/seriya/okinava';
import {NINJA} from './films/seriya/ninja';
import {KATANA} from './films/seriya/katana';
import {TSUNAMI} from './films/seriya/tsunami';
import {JALOLIDDIN} from './films/seriya/jaloliddin';
import {XORAZMIY} from './films/seriya/xorazmiy';
import {IBNSINO} from './films/seriya/ibnsino';
import {MUMIYA} from './films/seriya/mumiya';
import {FIRAVN} from './films/seriya/firavn';
import {LANAT} from './films/seriya/lanat';
import {NIMITZ} from './films/seriya/nimitz';
import {ROSWELL} from './films/seriya/roswell';
import {FENIKS} from './films/seriya/feniks';
import {WOW} from './films/seriya/wow';
import {KELSA} from './films/seriya/kelsa';
import {PIRAMIDA} from './films/seriya/piramida';
import {QIN} from './films/seriya/qin';
import {POMPEY} from './films/seriya/pompey';
import {BERMUDA} from './films/seriya/bermuda';
import {VOYNICH} from './films/seriya/voynich';
import {MOAI} from './films/seriya/moai';
import {YamaguchiFilm, TIMELINES as YAMA} from './films/yamaguchi/Film';

const calculateMetadata: CalculateMetadataFunction<ShortProps> = async ({props}) => {
  const res = await fetch(staticFile(`stories/${props.storyId}/timeline_${props.lang}.json`));
  const timeline = (await res.json()) as Timeline;
  return {
    durationInFrames: timeline.durationInFrames,
    fps: timeline.fps,
    props: {...props, timeline},
  };
};

export const RemotionRoot: React.FC = () => (
  <>
    {STORIES.flatMap((id) =>
      LANGS.map((lang) => (
        <Composition
          key={`${id}-${lang}`}
          id={`S${id.replace(/[^a-zA-Z0-9]/g, '')}-${lang}`}
          component={Short}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={1800}
          defaultProps={{storyId: id, lang}}
          calculateMetadata={calculateMetadata}
        />
      )),
    )}
    {LANGS.map((lang) => (
      <Composition key={'film-temur-' + lang} id={`Film-temur-${lang}`} component={TemurFilm} width={1080} height={1920} fps={30}
        durationInFrames={TEMUR[lang].durationInFrames} defaultProps={{lang}} />
    ))}
    {LANGS.map((lang) => (
      <Composition key={'film-yamaguchi-' + lang} id={`Film-yamaguchi-${lang}`} component={YamaguchiFilm} width={1080} height={1920} fps={30}
        durationInFrames={YAMA[lang].durationInFrames} defaultProps={{lang}} />
    ))}
    {LANGS.map((lang) => (
      <Composition key={'film-koepcke-' + lang} id={`Film-koepcke-${lang}`} component={KoepckeFilm} width={1080} height={1920} fps={30}
        durationInFrames={KOEPCKE[lang].durationInFrames} defaultProps={{lang}} />
    ))}
    {LANGS.map((lang) => (
      <Composition key={'film-ulugbek-' + lang} id={`Film-ulugbek-${lang}`} component={UlugbekFilm} width={1080} height={1920} fps={30}
        durationInFrames={ULUGBEK[lang].durationInFrames} defaultProps={{lang}} />
    ))}
    <Composition id="UlugbekSheet" component={SheetComp} width={1080} height={1920} fps={30} durationInFrames={60} />
    {LANGS.map((lang) => (
      <Composition key={'film-kleopatra-' + lang} id={`Film-kleopatra-${lang}`} component={KleopatraFilm} width={1080} height={1920} fps={30}
        durationInFrames={KLEO[lang].durationInFrames} defaultProps={{lang}} />
    ))}
    {LANGS.map((lang) => (
      <Composition key={'film-kleopatra2-' + lang} id={`Film-kleopatra2-${lang}`} component={Kleopatra2Film} width={1080} height={1920} fps={30}
        durationInFrames={KLEO2[lang].durationInFrames} defaultProps={{lang}} />
    ))}
    {LANGS.map((lang) => (
      <Composition key={'film-kleopatra3-' + lang} id={`Film-kleopatra3-${lang}`} component={Kleopatra3Film} width={1080} height={1920} fps={30}
        durationInFrames={KLEO3[lang].durationInFrames} defaultProps={{lang}} />
    ))}
    <Composition id="Seriya-fugu" component={() => <SeriesFilm story={FUGU} />} width={1080} height={1920} fps={30} durationInFrames={FUGU.timeline.durationInFrames} />
    <Composition id="Seriya-okinava" component={() => <SeriesFilm story={OKINAVA} />} width={1080} height={1920} fps={30} durationInFrames={OKINAVA.timeline.durationInFrames} />
    <Composition id="Seriya-piramida" component={() => <SeriesFilm story={PIRAMIDA} />} width={1080} height={1920} fps={30} durationInFrames={PIRAMIDA.timeline.durationInFrames} />
    <Composition id="Seriya-lanat" component={() => <SeriesFilm story={LANAT} />} width={1080} height={1920} fps={30} durationInFrames={LANAT.timeline.durationInFrames} />
    <Composition id="Seriya-firavn" component={() => <SeriesFilm story={FIRAVN} />} width={1080} height={1920} fps={30} durationInFrames={FIRAVN.timeline.durationInFrames} />
    <Composition id="Seriya-mumiya" component={() => <SeriesFilm story={MUMIYA} />} width={1080} height={1920} fps={30} durationInFrames={MUMIYA.timeline.durationInFrames} />
    <Composition id="Seriya-ninja" component={() => <SeriesFilm story={NINJA} />} width={1080} height={1920} fps={30} durationInFrames={NINJA.timeline.durationInFrames} />
    <Composition id="Seriya-katana" component={() => <SeriesFilm story={KATANA} />} width={1080} height={1920} fps={30} durationInFrames={KATANA.timeline.durationInFrames} />
    <Composition id="Seriya-tsunami" component={() => <SeriesFilm story={TSUNAMI} />} width={1080} height={1920} fps={30} durationInFrames={TSUNAMI.timeline.durationInFrames} />
    <Composition id="Seriya-jaloliddin" component={() => <SeriesFilm story={JALOLIDDIN} />} width={1080} height={1920} fps={30} durationInFrames={JALOLIDDIN.timeline.durationInFrames} />
    <Composition id="Seriya-xorazmiy" component={() => <SeriesFilm story={XORAZMIY} />} width={1080} height={1920} fps={30} durationInFrames={XORAZMIY.timeline.durationInFrames} />
    <Composition id="Seriya-ibnsino" component={() => <SeriesFilm story={IBNSINO} />} width={1080} height={1920} fps={30} durationInFrames={IBNSINO.timeline.durationInFrames} />
    <Composition id="Seriya-nimitz" component={() => <SeriesFilm story={NIMITZ} />} width={1080} height={1920} fps={30} durationInFrames={NIMITZ.timeline.durationInFrames} />
    <Composition id="Seriya-roswell" component={() => <SeriesFilm story={ROSWELL} />} width={1080} height={1920} fps={30} durationInFrames={ROSWELL.timeline.durationInFrames} />
    <Composition id="Seriya-feniks" component={() => <SeriesFilm story={FENIKS} />} width={1080} height={1920} fps={30} durationInFrames={FENIKS.timeline.durationInFrames} />
    <Composition id="Seriya-wow" component={() => <SeriesFilm story={WOW} />} width={1080} height={1920} fps={30} durationInFrames={WOW.timeline.durationInFrames} />
    <Composition id="Seriya-qin" component={() => <SeriesFilm story={QIN} />} width={1080} height={1920} fps={30} durationInFrames={QIN.timeline.durationInFrames} />
    <Composition id="Seriya-pompey" component={() => <SeriesFilm story={POMPEY} />} width={1080} height={1920} fps={30} durationInFrames={POMPEY.timeline.durationInFrames} />
    <Composition id="Seriya-bermuda" component={() => <SeriesFilm story={BERMUDA} />} width={1080} height={1920} fps={30} durationInFrames={BERMUDA.timeline.durationInFrames} />
    <Composition id="Seriya-voynich" component={() => <SeriesFilm story={VOYNICH} />} width={1080} height={1920} fps={30} durationInFrames={VOYNICH.timeline.durationInFrames} />
    <Composition id="Seriya-moai" component={() => <SeriesFilm story={MOAI} />} width={1080} height={1920} fps={30} durationInFrames={MOAI.timeline.durationInFrames} />
    <Composition id="Seriya-kelsa" component={() => <SeriesFilm story={KELSA} />} width={1080} height={1920} fps={30} durationInFrames={KELSA.timeline.durationInFrames} />
    <Composition id="KleopatraSheet" component={KSheetComp} width={1080} height={1920} fps={30} durationInFrames={60} />
  </>
);
