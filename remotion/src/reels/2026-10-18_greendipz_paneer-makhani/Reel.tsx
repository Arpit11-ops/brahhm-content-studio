import {Audio} from '@remotion/media';
import {CameraMotionBlur} from '@remotion/motion-blur';
import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {BRAND, FPS, asset, clamp, display, easeIn, f01, pop, sans} from './theme';

// ---------------------------------------------------------------------------
// greendipz Paneer Makhani Gravy 370g — hybrid motion-graphics reel.
// Flat green world + kinetic type -> makhani ingredients deconstruct/orbit ->
// real jar rises as they converge -> hairline proof -> quiet website CTA.
// 1080x1920, 30fps, 600 frames (20s). No music yet (VO only) — music is the
// finishing pass. Pack is the real cut-out: moved/scaled only, never warped.
// ---------------------------------------------------------------------------

export const PANEER_MAKHANI_DURATION = 600;

// VO placement (frames). Reveals downstream are derived from word timings.
const VO_HOOK = 12;
const VO_DECON = 96; // pulled earlier so ingredients populate as the hook lifts
const VO_REVEAL = 312;
const VO_CTA = 516;

// Beat boundaries.
const REVEAL_START = 300; // jar rises, ingredients converge
const PROOF_START = 430;
const CTA_START = 510;

// Jar geometry (cut-out is 900x1814 -> ratio 0.496).
const JAR_CX = 540;
const JAR_CY = 848;
const JAR_H = 940;
const JAR_W = JAR_H * 0.496;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- Flat ingredient shapes ----------

type IngType = 'tomato' | 'cashew' | 'garlic' | 'basil' | 'spice' | 'butter' | 'coriander';

const Shape: React.FC<{type: IngType; size: number}> = ({type, size}) => {
  const common = {width: size, height: size, overflow: 'visible'} as const;
  switch (type) {
    case 'tomato':
      return (
        <svg viewBox="0 0 100 100" style={common}>
          <circle cx="50" cy="56" r="40" fill="#D93025" />
          <circle cx="38" cy="46" r="11" fill="#F0604D" opacity={0.7} />
          <path d="M50 20 l-10 -10 M50 18 l0 -12 M50 20 l10 -10" stroke="#2E7D32" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M38 18 q12 -12 24 0 q-12 8 -24 0Z" fill="#43A047" />
        </svg>
      );
    case 'cashew':
      return (
        <svg viewBox="0 0 100 100" style={common}>
          <path d="M30 20 C70 12 92 44 74 72 C64 88 44 90 36 78 C48 78 60 66 58 52 C56 40 44 34 30 40 C20 44 20 28 30 20 Z" fill="#EBD9A6" />
          <path d="M34 26 C60 22 78 46 66 66" stroke="#D8C080" strokeWidth="4" fill="none" opacity={0.7} />
        </svg>
      );
    case 'garlic':
      return (
        <svg viewBox="0 0 100 100" style={common}>
          <path d="M50 14 C66 26 74 52 68 74 C64 88 36 88 32 74 C26 52 34 26 50 14 Z" fill="#F4ECE2" />
          <path d="M50 16 C50 40 50 70 50 84" stroke="#D9C9B8" strokeWidth="4" />
          <path d="M50 16 C58 30 62 58 60 80" stroke="#E7DBCB" strokeWidth="3" opacity={0.8} />
        </svg>
      );
    case 'basil':
      return (
        <svg viewBox="0 0 100 100" style={common}>
          <path d="M50 8 C84 24 86 72 50 94 C14 72 16 24 50 8 Z" fill="#3B9E2E" />
          <path d="M50 14 L50 90" stroke="#2C7A22" strokeWidth="4" />
          <path d="M50 34 L30 26 M50 50 L28 44 M50 66 L32 62 M50 34 L70 26 M50 50 L72 44 M50 66 L68 62" stroke="#2C7A22" strokeWidth="3" />
        </svg>
      );
    case 'spice':
      return (
        <svg viewBox="0 0 100 100" style={common}>
          {[
            [28, 40, 9],
            [52, 30, 7],
            [70, 48, 8],
            [40, 62, 7],
            [60, 68, 6],
            [48, 48, 8],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? '#7A2E12' : '#9B3A17'} />
          ))}
        </svg>
      );
    case 'butter':
      return (
        <svg viewBox="0 0 100 100" style={common}>
          <rect x="18" y="30" width="64" height="44" rx="8" fill="#F4C430" />
          <rect x="18" y="30" width="64" height="14" rx="8" fill="#FBE08A" />
          <rect x="18" y="30" width="64" height="44" rx="8" fill="none" stroke="#D9A61E" strokeWidth="3" />
        </svg>
      );
    case 'coriander':
      return (
        <svg viewBox="0 0 100 100" style={common}>
          <path d="M50 92 L50 46" stroke="#2C7A22" strokeWidth="4" />
          <path d="M50 46 C36 30 30 40 40 52 C30 50 32 64 46 56 M50 46 C64 30 70 40 60 52 C70 50 68 64 54 56 M50 30 C42 16 52 12 54 24 C62 16 64 28 52 34" fill="#46B035" stroke="#2C7A22" strokeWidth="2" />
        </svg>
      );
  }
};

type Ing = {type: IngType; rx: number; ry: number; fx: number; fy: number; size: number; at: number; rot: number};

// Orbit resting positions around the jar centre; they fly in from offscreen,
// hold through the deconstruct beat, then converge into the jar on the reveal.
const INGS: Ing[] = [
  {type: 'basil', rx: 648, ry: 536, fx: 120, fy: -520, size: 164, at: VO_DECON - 18, rot: 14},
  {type: 'coriander', rx: 430, ry: 520, fx: -120, fy: -520, size: 150, at: VO_DECON - 8, rot: -6},
  {type: 'butter', rx: 236, ry: 848, fx: -520, fy: 0, size: 128, at: VO_DECON + 2, rot: -8},
  {type: 'tomato', rx: 262, ry: 648, fx: -360, fy: -420, size: 172, at: VO_DECON + 8, rot: -12},
  {type: 'cashew', rx: 840, ry: 726, fx: 460, fy: -120, size: 150, at: VO_DECON + 22, rot: 18},
  {type: 'spice', rx: 792, ry: 1030, fx: 440, fy: 420, size: 128, at: VO_DECON + 32, rot: 0},
  {type: 'garlic', rx: 286, ry: 1012, fx: -360, fy: 420, size: 140, at: VO_DECON + 40, rot: 8},
];

const Ingredient: React.FC<{g: Ing; frame: number}> = ({g, frame}) => {
  const conv = f01(frame, REVEAL_START, REVEAL_START + 52, easeIn);
  if (frame < g.at || conv >= 1) return null;
  const flyP = f01(frame, g.at, g.at + 20, pop);
  const bob = Math.sin(frame / 16 + g.rx) * 7 * (1 - conv);
  const sway = Math.sin(frame / 22 + g.ry) * 4;

  // fly-in offset, then converge toward the jar centre.
  let x = g.rx + g.fx * (1 - flyP);
  let y = g.ry + g.fy * (1 - flyP) + bob;
  x = lerp(x, JAR_CX, conv);
  y = lerp(y, JAR_CY, conv);

  const scale = (0.7 + 0.3 * flyP) * (1 - 0.45 * conv);
  const rot = g.rot + (1 - flyP) * 80 + sway;
  const opacity = Math.min(1, flyP * 3) * (1 - conv);

  return (
    <div
      style={{
        position: 'absolute',
        left: x - g.size / 2,
        top: y - g.size / 2,
        width: g.size,
        height: g.size,
        transform: `rotate(${rot}deg) scale(${scale})`,
        opacity,
        // White sticker-halo lifts every ingredient off the green world (the
        // green garnish especially), then a soft drop shadow for depth.
        filter:
          'drop-shadow(0 0 3px rgba(255,255,255,0.95)) drop-shadow(0 0 1px rgba(255,255,255,0.95)) drop-shadow(0 12px 14px rgba(0,0,0,0.26))',
      }}
    >
      <Shape type={g.type} size={g.size} />
    </div>
  );
};

// ---------- Jar ----------

const Jar: React.FC<{frame: number}> = ({frame}) => {
  if (frame < REVEAL_START - 6) return null;
  const rise = f01(frame, REVEAL_START, REVEAL_START + 34, pop);
  const float = Math.sin((frame - REVEAL_START) / 20) * 4; // gentle continuous float, no beat pulse
  const top = JAR_CY - JAR_H / 2 + (1 - rise) * 760 + float;
  return (
    <Img
      src={asset('packs/paneer_makhani_gravy_front.png')}
      style={{
        position: 'absolute',
        width: JAR_W,
        height: JAR_H,
        left: JAR_CX - JAR_W / 2,
        top,
        transform: `rotate(${(1 - rise) * -14}deg)`,
        filter: 'drop-shadow(0 30px 34px rgba(0,0,0,0.30))',
      }}
    />
  );
};

// ---------- Type layers ----------

const Hook: React.FC<{frame: number}> = ({frame}) => {
  const out = f01(frame, 74, 88);
  if (out >= 1) return null;
  const l1 = f01(frame, 6, 22, pop);
  const l2 = f01(frame, 16, 34, pop);
  const tag = f01(frame, 28, 44, pop);
  const outT = 1 - out;
  const outScale = 1 + out * 0.12;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: outT}}>
      <div style={{textAlign: 'center', transform: `scale(${outScale})`}}>
        <div
          style={{
            fontFamily: display,
            fontSize: 150,
            lineHeight: 0.98,
            color: BRAND.white,
            letterSpacing: 2,
            opacity: l1,
            transform: `translateY(${(1 - l1) * 60}px) scale(${0.9 + l1 * 0.1})`,
            textShadow: '0 6px 18px rgba(0,0,0,0.25)',
          }}
        >
          RESTAURANT
        </div>
        <div
          style={{
            fontFamily: display,
            fontSize: 232,
            lineHeight: 0.92,
            color: BRAND.cream,
            letterSpacing: 1,
            opacity: l2,
            transform: `translateY(${(1 - l2) * 70}px) scale(${0.9 + l2 * 0.1})`,
            textShadow: '0 8px 22px rgba(0,0,0,0.28)',
          }}
        >
          MAKHANI
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: sans,
            fontWeight: 800,
            fontSize: 48,
            color: BRAND.mint,
            letterSpacing: 2,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 30}px)`,
          }}
        >
          skip the restaurant
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Top label band: cross-fades deconstruct line -> reveal line.
const TopLabel: React.FC<{frame: number}> = ({frame}) => {
  const deconT = f01(frame, VO_DECON + 10, VO_DECON + 26) * (1 - f01(frame, REVEAL_START - 10, REVEAL_START + 4));
  const revealT = f01(frame, REVEAL_START + 20, REVEAL_START + 36) * (1 - f01(frame, PROOF_START - 6, PROOF_START + 8));
  const base: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 250,
    textAlign: 'center',
    fontFamily: sans,
    fontWeight: 800,
    color: BRAND.white,
    letterSpacing: 2,
    textShadow: '0 3px 12px rgba(0,0,0,0.28)',
  };
  return (
    <>
      {deconT > 0 && (
        <div style={{...base, fontSize: 52, opacity: deconT, transform: `translateY(${(1 - deconT) * 18}px)`}}>
          real tomatoes&nbsp;&nbsp;·&nbsp;&nbsp;cashew&nbsp;&nbsp;·&nbsp;&nbsp;garlic
        </div>
      )}
      {revealT > 0 && (
        <div style={{...base, fontSize: 60, opacity: revealT, transform: `translateY(${(1 - revealT) * 18}px)`}}>
          just real ingredients
        </div>
      )}
    </>
  );
};

// Hairline proof row (no solid chip blocks).
const PROOF = ['100% VEGAN', 'GLUTEN FREE', 'NO ARTIFICIAL COLOURS'];
const Proof: React.FC<{frame: number}> = ({frame}) => {
  const outT = f01(frame, CTA_START - 4, CTA_START + 10);
  if (outT >= 1 || frame < PROOF_START - 10) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1372,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
        opacity: 1 - outT,
      }}
    >
      {PROOF.map((p, i) => {
        const t = f01(frame, PROOF_START + i * 10, PROOF_START + i * 10 + 14, pop);
        return (
          <React.Fragment key={p}>
            {i > 0 && <span style={{width: 2, height: 24, background: BRAND.white, opacity: 0.55 * t}} />}
            <span
              style={{
                fontFamily: sans,
                fontWeight: 700,
                fontSize: 26,
                color: BRAND.white,
                letterSpacing: 1,
                opacity: t,
                transform: `translateY(${(1 - t) * 14}px)`,
                textShadow: '0 2px 8px rgba(0,0,0,0.25)',
              }}
            >
              {p}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Cta: React.FC<{frame: number}> = ({frame}) => {
  const t = f01(frame, CTA_START + 4, CTA_START + 20, pop);
  if (t <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1444,
        textAlign: 'center',
        fontFamily: sans,
        fontWeight: 800,
        fontSize: 52,
        color: BRAND.white,
        letterSpacing: 1,
        opacity: t,
        transform: `translateY(${(1 - t) * 24}px)`,
        textShadow: '0 3px 12px rgba(0,0,0,0.3)',
      }}
    >
      Order at biomart.in
    </div>
  );
};

// ---------- Background ----------

const Bg: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(130% 90% at 50% 42%, ${BRAND.green} 0%, ${BRAND.green} 46%, ${BRAND.greenDeep} 100%)`,
    }}
  />
);

// ---------- Sound (VO only for v1; music is the finishing pass) ----------

const Voice: React.FC = () => (
  <>
    <Sequence from={VO_HOOK} layout="none">
      <Audio src={asset('vo/hook.wav')} volume={1} />
    </Sequence>
    <Sequence from={VO_DECON} layout="none">
      <Audio src={asset('vo/deconstruct.wav')} volume={1} />
    </Sequence>
    <Sequence from={VO_REVEAL} layout="none">
      <Audio src={asset('vo/reveal.wav')} volume={1} />
    </Sequence>
    <Sequence from={VO_CTA} layout="none">
      <Audio src={asset('vo/cta.wav')} volume={1} />
    </Sequence>
  </>
);

// Music bed (Funky Funk Short_30s, Watermello / Pixabay) ducked under the VO,
// plus whoosh on each ingredient fly-in, a thump on the jar landing, and soft
// pops as the ingredients merge into the jar. VO stays the dominant channel.
const asfx = (n: string) => asset(`audio/sfx/${n}.wav`);

const Sfx: React.FC<{name: string; at: number; volume: number; rate?: number}> = ({name, at, volume, rate = 1}) => (
  <Sequence from={at} durationInFrames={30} layout="none">
    <Audio src={asfx(name)} volume={volume} playbackRate={rate} />
  </Sequence>
);

// Absolute-frame windows the music ducks under (VO line start -> end).
const VO_WINDOWS: [number, number][] = [
  [VO_HOOK, VO_HOOK + 58],
  [VO_DECON, VO_DECON + 98],
  [VO_REVEAL, VO_REVEAL + 56],
  [VO_CTA, VO_CTA + 52],
];
const BED = 0.5;
const DUCK = 0.2;

const musicVolume = (f: number) => {
  let target = BED;
  for (const [a, b] of VO_WINDOWS) {
    if (f >= a - 6 && f <= b + 8) {
      const v = f < a ? interpolate(f, [a - 6, a], [BED, DUCK], clamp) : f > b ? interpolate(f, [b, b + 8], [DUCK, BED], clamp) : DUCK;
      target = Math.min(target, v);
    }
  }
  const fadeIn = interpolate(f, [0, 10], [0, 1], clamp);
  const fadeOut = interpolate(f, [PANEER_MAKHANI_DURATION - 22, PANEER_MAKHANI_DURATION - 2], [1, 0], clamp);
  return target * fadeIn * fadeOut;
};

const Soundtrack: React.FC = () => {
  const cues: {name: string; at: number; volume: number; rate?: number}[] = [
    ...INGS.map((g, i) => ({name: 'whoosh', at: Math.max(0, g.at - 2), volume: 0.2, rate: 0.9 + (i % 4) * 0.12})),
    {name: 'thump', at: REVEAL_START + 22, volume: 0.5},
    ...[0, 1, 2, 3].map((i) => ({name: 'pop', at: REVEAL_START + 6 + i * 7, volume: 0.17, rate: 0.9 + i * 0.1})),
  ];
  return (
    <>
      <Audio src={asset('audio/music.mp3')} volume={musicVolume} />
      <Voice />
      {cues.map((c, i) => (
        <Sfx key={i} {...c} />
      ))}
    </>
  );
};

// ---------- Reel ----------

const Visuals: React.FC = () => {
  const frame = useCurrentFrame();
  // Whole-reel safety fade out on the last 10 frames.
  const endFade = interpolate(frame, [PANEER_MAKHANI_DURATION - 10, PANEER_MAKHANI_DURATION], [1, 1], clamp);
  return (
    <AbsoluteFill style={{opacity: endFade}}>
      <Bg />
      {INGS.map((g) => (
        <Ingredient key={g.type} g={g} frame={frame} />
      ))}
      <Jar frame={frame} />
      <TopLabel frame={frame} />
      <Hook frame={frame} />
      <Proof frame={frame} />
      <Cta frame={frame} />
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: BRAND.green}}>
    <CameraMotionBlur shutterAngle={170} samples={5}>
      <Visuals />
    </CameraMotionBlur>
    <Soundtrack />
  </AbsoluteFill>
);

// FPS re-export kept for parity with other reels' modules.
export {FPS};
