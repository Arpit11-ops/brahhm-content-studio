import {Audio, Video} from '@remotion/media';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, asset, clamp, display, sans} from './theme';
import {VO} from './vo-timings';

export type EndCardProps = {
  clip: string; // 'clips/beat5.mp4'
  padIn: number; // frames before l5 starts
  gap: number; // frames between l5 end and l6 start
};

// Final beat: Flow-animated pack hero clip (muted). All text lives in the CLEAR
// TOP ZONE above the pack so the pack stays fully visible. "Now it comes home
// empty" (l5) cross-fades into the Children's Day wish + quiet CTA (l6).
const SHADOW = '0 2px 0 rgba(255,246,233,0.95), 0 8px 22px rgba(80,40,10,0.22)';

export const EndCard: React.FC<EndCardProps> = ({clip, padIn, gap}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);

  const l5Frames = f(VO.l5.duration);
  const l6From = padIn + l5Frames + gap;

  const sceneOpacity = interpolate(frame, [0, 8], [0, 1], clamp);

  const emptyIn = interpolate(frame, [padIn + 4, padIn + Math.max(l5Frames, 18)], [0, 1], clamp);
  const emptyOut = interpolate(frame, [l6From - 6, l6From + 10], [1, 0], clamp);
  const emptyO = Math.min(emptyIn, emptyOut);

  const wishO = interpolate(frame, [l6From, l6From + 12], [0, 1], clamp);
  const wishY = interpolate(frame, [l6From, l6From + 16], [28, 0], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const ctaO = interpolate(frame, [l6From + 12, l6From + 26], [0, 1], clamp);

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

      <Audio src={asset('vo/l5.wav')} from={padIn} premountFor={fps} />
      <Audio src={asset('vo/l6.wav')} from={l6From} premountFor={fps} />

      {/* Caveman brand logo — top centre, persistent on the end beat */}
      <Img
        src={asset('logo.png')}
        style={{
          position: 'absolute',
          top: 52,
          left: '50%',
          width: 200,
          transformOrigin: 'top center',
          transform: `translateX(-50%) scale(${interpolate(frame, [2, 20], [0.82, 1], {
            ...clamp,
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          })})`,
          opacity: interpolate(frame, [2, 16], [0, 1], clamp),
          filter: 'drop-shadow(0 6px 14px rgba(80,40,10,0.18))',
        }}
      />

      {/* "Now it comes home empty" — top zone */}
      <div
        style={{
          position: 'absolute',
          top: 205,
          width: '100%',
          textAlign: 'center',
          padding: '0 70px',
          opacity: emptyO,
          fontFamily: display,
          fontWeight: 800,
          fontSize: 82,
          lineHeight: 1.05,
          color: C.brown,
          textShadow: SHADOW,
        }}
      >
        Now it comes home <span style={{color: C.caveRed}}>empty</span>
      </div>

      {/* Children's Day wish + quiet website CTA — same clear top zone, above the pack */}
      <div
        style={{
          position: 'absolute',
          top: 195,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 70px',
        }}
      >
        <div
          style={{
            fontFamily: display,
            fontWeight: 800,
            fontSize: 84,
            color: C.caveRed,
            textAlign: 'center',
            lineHeight: 1.02,
            opacity: wishO,
            transform: `translateY(${wishY}px)`,
            textShadow: SHADOW,
          }}
        >
          Happy Children&rsquo;s Day
        </div>
        <div
          style={{
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 36,
            color: C.brown,
            marginTop: 14,
            opacity: ctaO,
            textShadow: '0 1px 0 rgba(255,246,233,0.9)',
          }}
        >
          Caveman Coconut Cookies
        </div>
        <div
          style={{
            fontFamily: sans,
            fontWeight: 600,
            fontSize: 38,
            color: C.white,
            background: C.caveRed,
            padding: '13px 32px',
            borderRadius: 999,
            marginTop: 20,
            opacity: ctaO,
            boxShadow: '0 10px 24px rgba(120,20,20,0.3)',
          }}
        >
          Shop now on caveman.co.in
        </div>
      </div>
    </AbsoluteFill>
  );
};
