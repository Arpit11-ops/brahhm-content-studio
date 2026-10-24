import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame} from 'remotion';
import {C, PACK_RATIO, asset, clamp, sans, serif} from './theme';

export const CAVEMAN_JOWAR_PISTA_DURATION = 270; // 9s @ 30fps, same as the reference

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

// Timed from the reference: everything lands inside ~1s, the headline keeps
// writing itself until ~3s, then the poster holds under a slow pull-back.
const T = {
  logo: 0,
  hero: 4,
  headline: 9,
  subtitle: 12,
  dots: 13,
  card: 15,
  cta: 26,
};

const HEADLINE = ['Real Butter', 'Big Crunch'];
const SUBTITLE = 'Organic Jowar Pista Millet Cookies';
const BULLETS = ['Made with jowar and millets', 'Topped with chopped pistachios', 'Crisp, nutty and buttery'];

// Layout (1080 × 1350)
const CARD = {left: 96, top: 590, width: 900, height: 372};
const PACK_W = 520;
const PACK_H = PACK_W * PACK_RATIO;
const STACK_LEFT = 520;
const BED = {top: 900, w: 1080, h: 564};
const STACK_BOTTOM = BED.top + 234;

// Front copy of the cookie bed: everything outside the pack's span, plus the
// cookies whose tops sit in front of the lower box (outline in bed-image px).
const FRONT_CLIP = `polygon(0px 0px, 520px 0px, 520px 300px, 560px 292px, 600px 298px, 612px 265px, 640px 228px, 680px 208px, 705px 204px, 740px 208px, 775px 225px, 798px 255px, 806px 250px, 822px 218px, 850px 198px, 890px 188px, 930px 197px, 958px 218px, 972px 240px, 990px 248px, 1040px 250px, 1040px 0px, 1080px 0px, 1080px 564px, 0px 564px)`;

const fade = (f: number, start: number, dur: number) => interpolate(f, [start, start + dur], [0, 1], clamp);

// Letters fade in one by one in their final positions, so the layout never shifts.
const Reveal: React.FC<{text: string; start: number; perChar: number; settle?: number; frame: number}> = ({
  text,
  start,
  perChar,
  settle = 0,
  frame,
}) => (
  <>
    {text.split('').map((ch, i) => {
      const s = start + i * perChar;
      const o = interpolate(frame, [s, s + 6], [0, 1], clamp);
      const x = interpolate(frame, [s, s + 8], [settle, 0], {...clamp, easing: easeOut});
      return (
        <span key={i} style={{opacity: o, display: 'inline-block', transform: `translateX(${x}px)`, whiteSpace: 'pre'}}>
          {ch}
        </span>
      );
    })}
  </>
);

const Dots: React.FC<{left: number; top: number; frame: number; start: number}> = ({left, top, frame, start}) => {
  const dashW = interpolate(frame, [start, start + 8], [0, 44], {...clamp, easing: easeOut});
  const dot = (o: number) => ({width: 12, height: 12, borderRadius: 6, background: C.ink, opacity: o});
  return (
    <div style={{position: 'absolute', left, top, display: 'flex', gap: 8, alignItems: 'center'}}>
      <div style={{width: dashW, height: 12, borderRadius: 6, background: C.ink}} />
      <div style={dot(fade(frame, start + 4, 5))} />
      <div style={dot(fade(frame, start + 7, 5))} />
    </div>
  );
};

const Swirls: React.FC = () => (
  <svg width={1080} height={1350} viewBox="0 0 1080 1350" style={{position: 'absolute', inset: 0}}>
    <g fill="none" stroke="#1A0A00" strokeOpacity={0.07} strokeWidth={2.5}>
      <path d="M 1100 40 C 900 90, 870 260, 1010 330 S 1150 520, 940 600" />
      <path d="M 1100 90 C 950 140, 940 280, 1050 350" />
      <path d="M -30 380 C 120 320, 260 420, 200 520 S 40 640, -40 600" />
      <path d="M 300 120 C 360 40, 520 50, 560 120" />
    </g>
  </svg>
);

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();

  const zoom = interpolate(frame, [0, 270], [1.07, 1], {...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1)});

  const heroO = interpolate(frame, [T.hero, T.hero + 12], [0.15, 1], clamp);
  const heroBlur = interpolate(frame, [T.hero, T.hero + 12], [8, 0], clamp);
  const heroRise = interpolate(frame, [T.hero, T.hero + 16], [24, 0], {...clamp, easing: easeOut});
  const heroStyle: React.CSSProperties = {opacity: heroO, filter: `blur(${heroBlur}px)`, transform: `translateY(${heroRise}px)`};

  const cardO = interpolate(frame, [T.card, T.card + 12], [0, 1], clamp);
  const cardX = interpolate(frame, [T.card, T.card + 14], [-36, 0], {...clamp, easing: easeOut});

  const ctaO = fade(frame, T.cta, 8);
  const ctaS = interpolate(frame, [T.cta, T.cta + 10], [0.85, 1], {...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1)});

  const musicVolume = (f: number) =>
    0.5 * Math.min(interpolate(f, [0, 6], [0, 1], clamp), interpolate(f, [240, 269], [1, 0], clamp));

  const bed = (front: boolean) => (
    <AbsoluteFill style={heroStyle}>
      <Img
        src={asset('mound.png')}
        style={{
          position: 'absolute',
          left: 0,
          top: BED.top,
          width: BED.w,
          height: BED.h,
          clipPath: front ? FRONT_CLIP : undefined,
        }}
      />
    </AbsoluteFill>
  );

  const box = (top: number) => (
    <Img src={asset('packs/jowar-pista.png')} style={{position: 'absolute', left: STACK_LEFT, top, width: PACK_W, height: PACK_H}} />
  );

  return (
    <AbsoluteFill style={{backgroundColor: C.white, fontFamily: sans, overflow: 'hidden'}}>
      <Audio src={asset('audio/super-funky-groove.mp3')} volume={musicVolume} />

      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 45%'}}>
        <Swirls />

        {/* Logo tab hanging from the top edge (black always surrounds the Caveman logo) */}
        <div
          style={{
            position: 'absolute',
            left: 40,
            top: 0,
            width: 230,
            height: 160,
            background: C.black,
            borderRadius: '0 0 22px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: fade(frame, T.logo, 8),
          }}
        >
          <Img src={asset('logo.png')} style={{width: 186, height: 'auto'}} />
        </div>

        <div
          style={{
            position: 'absolute',
            top: 178,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: serif,
            color: C.redDeep,
            fontSize: 124,
            lineHeight: 1.0,
            letterSpacing: -1,
          }}
        >
          <div>
            <Reveal text={HEADLINE[0]} start={T.headline} perChar={4} frame={frame} />
          </div>
          <div>
            <Reveal text={HEADLINE[1]} start={T.headline + HEADLINE[0].length * 4 + 6} perChar={4} frame={frame} />
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 452,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontSize: 38,
            fontWeight: 500,
            color: C.ink,
            letterSpacing: 0.5,
          }}
        >
          <Reveal text={SUBTITLE} start={T.subtitle} perChar={2.4} settle={14} frame={frame} />
        </div>

        <Dots left={CARD.left + 12} top={CARD.top - 36} frame={frame} start={T.dots} />

        {/* Info card sits behind the pack */}
        <div
          style={{
            position: 'absolute',
            left: CARD.left,
            top: CARD.top,
            width: CARD.width,
            height: CARD.height,
            background: C.red,
            borderRadius: 36,
            opacity: cardO,
            transform: `translateX(${cardX}px)`,
            boxShadow: '0 18px 40px rgba(139,0,0,0.18)',
            color: C.white,
          }}
        >
          <div style={{position: 'absolute', left: 44, top: 36, opacity: fade(frame, T.card + 6, 10)}}>
            <div style={{fontFamily: serif, fontSize: 64, lineHeight: 1}}>Gluten Free</div>
            <div style={{fontSize: 23, fontWeight: 500, marginTop: 12, opacity: 0.92}}>Millet-based, with real butter</div>
          </div>
          <div style={{position: 'absolute', left: 44, top: 152, display: 'flex', flexDirection: 'column', gap: 6}}>
            {BULLETS.map((b, i) => (
              <div key={b} style={{fontSize: 22, opacity: fade(frame, T.card + 10 + i * 3, 8)}}>
                •&nbsp;&nbsp;{b}
              </div>
            ))}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 44,
              top: 254,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 12,
              opacity: ctaO,
              transform: `scale(${ctaS})`,
              transformOrigin: 'left center',
            }}
          >
            <div
              style={{
                padding: '13px 30px',
                borderRadius: 999,
                background: C.white,
                color: C.red,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 2,
              }}
            >
              SHOP NOW
            </div>
            <div style={{fontSize: 22, fontWeight: 600, marginLeft: 6}}>caveman.co.in</div>
          </div>
        </div>

        {/* Hero: back of the cookie bed, two stacked boxes (pack of 2), front of the bed */}
        {bed(false)}
        <AbsoluteFill style={heroStyle}>
          <div
            style={{
              position: 'absolute',
              left: STACK_LEFT + 30,
              top: STACK_BOTTOM - 16,
              width: PACK_W - 60,
              height: 30,
              borderRadius: '50%',
              background: 'rgba(40,20,0,0.35)',
              filter: 'blur(14px)',
            }}
          />
          {box(STACK_BOTTOM - PACK_H)}
          <div
            style={{
              position: 'absolute',
              left: STACK_LEFT + 8,
              top: STACK_BOTTOM - PACK_H - 2,
              width: PACK_W - 16,
              height: 12,
              background: 'rgba(0,0,0,0.35)',
              filter: 'blur(6px)',
            }}
          />
          {box(STACK_BOTTOM - PACK_H * 2 + 2)}
        </AbsoluteFill>
        {bed(true)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
