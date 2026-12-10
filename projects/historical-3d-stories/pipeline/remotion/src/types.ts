export type Shot = {
  index: number;
  start: number;
  duration: number;
  text: string;
  clip: string | null;
  keyframe: string | null;
  voice: string | null;
  sfxFiles: string[];
  card: {framing: string; camera: string; action: string};
  sfx: string[];
};
export type Timeline = {
  id: string;
  lang: string;
  title: string;
  fps: number;
  durationInFrames: number;
  music: string | null;
  shots: Shot[];
};
export type ShortProps = {storyId: string; lang: string; timeline?: Timeline};
