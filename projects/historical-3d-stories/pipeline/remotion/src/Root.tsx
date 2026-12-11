import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {Short} from './Short';
import {LANGS, STORIES} from './stories';
import {ShortProps, Timeline} from './types';
import {TemurFilm, TIMELINES as TEMUR} from './films/temur/Film';
import {KoepckeFilm, TIMELINES as KOEPCKE} from './films/koepcke/Film';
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
  </>
);
