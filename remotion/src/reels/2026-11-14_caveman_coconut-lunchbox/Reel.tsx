import {Audio} from '@remotion/media';
import {interpolate, Series} from 'remotion';
import {EndCard} from './EndCard';
import {Scene} from './Scene';
import {asset, clamp} from './theme';
import {VO} from './vo-timings';

// Caveman Coconut Millet Cookies — Children's Day RELATE animated reel (Storyboard A,
// flat 2D vector). Five Flow-animated beats (muted) + kinetic headlines synced to the
// Kokoro VO + warm acoustic bed ducked under the voice.
const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const PAD_IN = 12;
const TAIL = 20;

const B1 = PAD_IN + f(VO.l1.duration) + TAIL;
const B2 = PAD_IN + f(VO.l2.duration) + TAIL;
const B3 = PAD_IN + f(VO.l3.duration) + TAIL;
const B4 = PAD_IN + f(VO.l4.duration) + TAIL;
const GAP = 10;
const END_HOLD = 52;
const B5 = PAD_IN + f(VO.l5.duration) + GAP + f(VO.l6.duration) + END_HOLD;

export const COCONUT_LUNCHBOX_DURATION = B1 + B2 + B3 + B4 + B5;

// Reel-time frames where the voice is speaking, so the music ducks under it.
const S1 = 0;
const S2 = B1;
const S3 = B1 + B2;
const S4 = B1 + B2 + B3;
const S5 = B1 + B2 + B3 + B4;
const L5end = S5 + PAD_IN + f(VO.l5.duration);
const SPEECH: [number, number][] = [
  [S1 + PAD_IN, S1 + PAD_IN + f(VO.l1.duration)],
  [S2 + PAD_IN, S2 + PAD_IN + f(VO.l2.duration)],
  [S3 + PAD_IN, S3 + PAD_IN + f(VO.l3.duration)],
  [S4 + PAD_IN, S4 + PAD_IN + f(VO.l4.duration)],
  [S5 + PAD_IN, L5end],
  [L5end + GAP, L5end + GAP + f(VO.l6.duration)],
];

export const Reel: React.FC = () => {
  return (
    <>
      <Series>
        <Series.Sequence name="Beat 1 — packed with love" durationInFrames={B1} premountFor={FPS}>
          <Scene
            clip="clips/beat1.mp4"
            voKey="l1"
            voFrames={f(VO.l1.duration)}
            padIn={PAD_IN}
            words={['Every', 'morning,', 'packed', 'with', 'love']}
          />
        </Series.Sequence>

        <Series.Sequence name="Beat 2 — half came home" durationInFrames={B2} premountFor={FPS}>
          <Scene
            clip="clips/beat2.mp4"
            voKey="l2"
            voFrames={f(VO.l2.duration)}
            padIn={PAD_IN}
            words={['Half', 'came', 'home', 'by', 'evening']}
            accentIndices={[0]}
          />
        </Series.Sequence>

        <Series.Sequence name="Beat 3 — so she packed these" durationInFrames={B3} premountFor={FPS}>
          <Scene
            clip="clips/beat3.mp4"
            voKey="l3"
            voFrames={f(VO.l3.duration)}
            padIn={PAD_IN}
            words={['So', 'she', 'packed', 'these']}
            accentIndices={[3]}
          />
        </Series.Sequence>

        <Series.Sequence name="Beat 4 — ingredients" durationInFrames={B4} premountFor={FPS}>
          <Scene
            clip="clips/beat4.mp4"
            voKey="l4"
            voFrames={f(VO.l4.duration)}
            padIn={PAD_IN}
            words={['millet', '·', 'coconut', '·', 'honey']}
            size={66}
          />
        </Series.Sequence>

        <Series.Sequence name="Beat 5 — empty box + CTA" durationInFrames={B5} premountFor={FPS}>
          <EndCard clip="clips/beat5.mp4" padIn={PAD_IN} gap={GAP} />
        </Series.Sequence>
      </Series>

      {/* Warm acoustic bed, ducked under the voiceover, 1s fade in/out. */}
      <Audio
        name="Music"
        src={asset('audio/acoustic-guitar-sunrise-travel.mp3')}
        volume={(fr) => {
          const d = Math.min(...SPEECH.map(([a, b]) => (fr < a ? a - fr : fr > b ? fr - b : 0)));
          const duck = interpolate(d, [0, 10], [0.16, 0.5], clamp);
          const fadeIn = interpolate(fr, [0, FPS], [0, 1], clamp);
          const fadeOut = interpolate(fr, [COCONUT_LUNCHBOX_DURATION - FPS, COCONUT_LUNCHBOX_DURATION], [1, 0], clamp);
          return duck * fadeIn * fadeOut;
        }}
      />
    </>
  );
};
