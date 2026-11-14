import {Audio, Video} from '@remotion/media';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, asset, clamp, display} from './theme';

export type SceneProps = {
  clip: string; // e.g. 'clips/beat1.mp4'
  voKey: string; // e.g. 'l1'
  voFrames: number; // frames of the VO line duration
  padIn: number; // frames before the VO starts
  words: string[]; // headline words, revealed in sequence
  accentIndices?: number[]; // indices rendered in Cave Red
  size?: number; // headline font size
};

// One beat: full-frame Flow-animated clip (muted — our VO is the audio) with a
// kinetic headline in the clear upper third, plus the beat's voiceover.
export const Scene: React.FC<SceneProps> = ({
  clip,
  voKey,
  voFrames,
  padIn,
  words,
  accentIndices = [],
  size = 80,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const sceneOpacity = interpolate(frame, [0, 8], [0, 1], clamp);

  const revealStart = padIn + 4;
  const revealEnd = padIn + Math.max(voFrames, 18);
  const step = words.length > 1 ? (revealEnd - revealStart) / words.length : 0;

  return (
    <AbsoluteFill style={{backgroundColor: C.cream}}>
      <AbsoluteFill style={{opacity: sceneOpacity}}>
        <Video
          src={asset(clip)}
          loop
          muted
          volume={0}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      <Audio src={asset(`vo/${voKey}.wav`)} from={padIn} premountFor={fps} />

      <div
        style={{
          position: 'absolute',
          top: 150,
          width: '100%',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '0 20px',
          padding: '0 80px',
        }}
      >
        {words.map((word, i) => {
          const at = revealStart + i * step;
          const o = interpolate(frame, [at, at + 7], [0, 1], clamp);
          const y = interpolate(frame, [at, at + 10], [26, 0], {
            ...clamp,
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          const accent = accentIndices.includes(i);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                fontFamily: display,
                fontWeight: 800,
                fontSize: size,
                lineHeight: 1.04,
                color: accent ? C.caveRed : C.brown,
                opacity: o,
                transform: `translateY(${y}px)`,
                textShadow: '0 2px 0 rgba(255,246,233,0.95), 0 8px 22px rgba(80,40,10,0.22)',
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
