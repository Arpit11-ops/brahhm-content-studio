import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {wipe} from '@remotion/transitions/wipe';
import {C, file, FRAUNCES, INTER, forestA, reveal} from './theme';
import {FadeUp, RiseLines, WordRise, kenBurns} from './motion';
import {VO} from './vo-timings';
import {IconPress, IconNoChem, IconShield, IconSeed, IconFlame, IconFlask, IconDrop, IconWind} from './icons';

/* ----------------------------------------------------------- durations */

// Beat length is driven by its voiceover line + a hold, so each line fits its scene.
const TR = 13;
const PAD = 16;
const beat = (k: keyof typeof VO): number => Math.ceil(VO[k].duration * 30) + PAD;
const D = {hook: beat('hook'), refined: beat('refined'), pressed: beat('pressed'), proof: beat('proof'), end: beat('cta')};
export const REEL_FRAMES = D.hook + D.refined + D.pressed + D.proof + D.end - 4 * TR;

const SHADOW = '0 3px 26px rgba(0,0,0,0.55)';

/* ------------------------------------------------------------- bg utils */

const Grain: React.FC<{opacity?: number}> = ({opacity = 0.06}) => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay'}}>
    <svg width="100%" height="100%">
      <filter id="g">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#g)" opacity={opacity} />
    </svg>
  </AbsoluteFill>
);

const Vignette: React.FC<{strength?: number}> = ({strength = 0.4}) => (
  <AbsoluteFill style={{background: `radial-gradient(85% 70% at 50% 44%, transparent 48%, rgba(10,8,2,${strength}) 100%)`, pointerEvents: 'none'}} />
);

// Full-bleed photographic beat with a slow Ken-Burns move.
const Photo: React.FC<{src: string; dur: number; overlay?: number; from?: number; to?: number; panY?: number}> = ({
  src,
  dur,
  overlay = 0,
  from = 1.06,
  to = 1.16,
  panY = -22,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#1a1206'}}>
      <Img
        src={file(src)}
        style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', ...kenBurns(frame, dur, from, to, panY)}}
      />
      {overlay > 0 && <AbsoluteFill style={{background: `rgba(16,12,4,${overlay})`}} />}
      <Vignette />
      <Grain />
    </AbsoluteFill>
  );
};

// A top or bottom gradient scrim so type stays legible over photos.
const Scrim: React.FC<{side: 'top' | 'bottom'; strength?: number}> = ({side, strength = 0.72}) => (
  <AbsoluteFill
    style={{
      background:
        side === 'top'
          ? `linear-gradient(to bottom, rgba(12,9,3,${strength}) 0%, rgba(12,9,3,0) 42%)`
          : `linear-gradient(to top, rgba(12,9,3,${strength}) 0%, rgba(12,9,3,0) 46%)`,
      pointerEvents: 'none',
    }}
  />
);

const Kicker: React.FC<{left: string; index?: string; color?: string; delay?: number}> = ({left, index, color = C.cream, delay = 2}) => {
  const frame = useCurrentFrame();
  const o = reveal(frame, delay, delay + 14);
  return (
    <div
      style={{
        position: 'absolute',
        top: 200,
        left: 90,
        right: 90,
        display: 'flex',
        justifyContent: 'space-between',
        fontFamily: INTER,
        fontWeight: 800,
        fontSize: 25,
        letterSpacing: '0.2em',
        color,
        opacity: o,
        textShadow: SHADOW,
      }}
    >
      <span>{left}</span>
      {index ? <span style={{color: C.goldBright}}>{index}</span> : null}
    </div>
  );
};

/* --------------------------------------------------------------- hook */

const Hook: React.FC = () => (
  <AbsoluteFill style={{fontFamily: FRAUNCES}}>
    <Audio src={file('vo/hook.wav')} premountFor={30} />
    <Photo src="stills/oil_pour.png" dur={D.hook} overlay={0.34} from={1.05} to={1.2} />
    <Scrim side="bottom" strength={0.68} />
    <Kicker left="PUSHT ORGANIC · SINCE 2003" color={C.cream} />
    <div style={{position: 'absolute', left: 90, right: 90, bottom: 360}}>
      <RiseLines
        start={8}
        stagger={7}
        dur={20}
        lines={[
          <span key="a">COLD</span>,
          <span key="b">
            PRESSED<span style={{color: C.goldBright}}>?</span>
          </span>,
        ]}
        lineStyle={{fontWeight: 900, fontSize: 146, lineHeight: 0.88, letterSpacing: '-0.035em', color: C.cream, textShadow: SHADOW}}
      />
      <FadeUp delay={34} style={{marginTop: 34}}>
        <span style={{fontFamily: INTER, fontWeight: 700, fontSize: 36, letterSpacing: '0.02em', color: C.cream, textShadow: SHADOW}}>
          what the word actually means
        </span>
      </FadeUp>
    </div>
  </AbsoluteFill>
);

/* ------------------------------------------------------------ refined */

const RefStep: React.FC<{frame: number; at: number; n: string; label: string; Icon: React.FC<{size?: number; color?: string}>}> = ({frame, at, n, label, Icon}) => {
  const o = reveal(frame, at, at + 14);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 30, marginBottom: 32, opacity: o, transform: `translateX(${(1 - o) * -28}px)`}}>
      <div style={{width: 80, height: 80, borderRadius: '50%', border: '2px solid #39424A', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto', background: '#0D0F0E'}}>
        <Icon size={40} color="#9BA4AA" />
      </div>
      <span style={{fontFamily: INTER, fontWeight: 800, fontSize: 26, color: '#636B71', letterSpacing: '0.08em', flex: '0 0 auto'}}>{n}</span>
      <span style={{fontFamily: INTER, fontWeight: 800, fontSize: 62, color: '#AEB7BB', letterSpacing: '-0.01em'}}>{label}</span>
    </div>
  );
};

const Refined: React.FC = () => {
  const frame = useCurrentFrame();
  const lineH = reveal(frame, 14, 66) * 420;
  return (
    <AbsoluteFill style={{fontFamily: FRAUNCES, backgroundColor: '#0D0F0E'}}>
      <Audio src={file('vo/refined.wav')} premountFor={30} />
      <AbsoluteFill style={{background: 'radial-gradient(90% 70% at 50% 26%, #1b2228 0%, #0a0c0b 72%)'}} />
      <AbsoluteFill style={{opacity: 0.07, backgroundImage: `linear-gradient(rgba(180,200,210,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(180,200,210,0.6) 1px, transparent 1px)`, backgroundSize: '92px 92px'}} />
      <Grain opacity={0.05} />
      <Kicker left="01 · REFINED OIL" index="×" color="#8A9499" />
      <div style={{position: 'absolute', left: 90, right: 90, top: 318}}>
        <RiseLines
          start={4}
          stagger={6}
          dur={16}
          lines={[
            <span key="1">Four steps</span>,
            <span key="2">
              from the <span style={{color: '#C0392B'}}>seed</span>
            </span>,
          ]}
          lineStyle={{fontFamily: FRAUNCES, fontWeight: 900, fontSize: 76, lineHeight: 0.96, letterSpacing: '-0.03em', color: '#D8DEE2'}}
        />
      </div>
      <div style={{position: 'absolute', left: 130, top: 660, width: 2, height: lineH, background: '#2C343A'}} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 622}}>
        <RefStep frame={frame} at={20} n="01" label="HEAT" Icon={IconFlame} />
        <RefStep frame={frame} at={34} n="02" label="SOLVENT" Icon={IconFlask} />
        <RefStep frame={frame} at={48} n="03" label="BLEACH" Icon={IconDrop} />
        <RefStep frame={frame} at={62} n="04" label="DEODORISE" Icon={IconWind} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ pressed */

const Pressed: React.FC = () => (
  <AbsoluteFill style={{fontFamily: FRAUNCES}}>
    <Audio src={file('vo/pressed.wav')} premountFor={30} />
    <Photo src="stills/seed_bed.png" dur={D.pressed} overlay={0.42} from={1.08} to={1.18} />
    <Scrim side="top" strength={0.3} />
    <Kicker left="02 · COLD-PRESSED" index="✓" color={C.cream} />
    <div style={{position: 'absolute', left: 90, right: 90, top: 460}}>
      <RiseLines
        start={6}
        stagger={9}
        dur={18}
        lines={[
          <span key="1">JUST THE SEED</span>,
          <span key="2">SLOW-PRESSED</span>,
          <span key="3">
            NOTHING <span style={{color: C.goldBright}}>ELSE</span>
          </span>,
        ]}
        lineStyle={{fontFamily: INTER, fontWeight: 800, fontSize: 84, lineHeight: 1.12, letterSpacing: '-0.01em', color: C.cream, textShadow: SHADOW}}
      />
    </div>
    <div style={{position: 'absolute', left: 90, right: 120, bottom: 320}}>
      <WordRise
        text="one is pressed, the other is processed"
        start={70}
        stagger={2}
        dur={16}
        style={{fontFamily: FRAUNCES, fontWeight: 900, fontSize: 58, lineHeight: 1.0, letterSpacing: '-0.02em', color: C.cream, textShadow: SHADOW}}
        wordStyle={(w) => (w.startsWith('processed') ? {color: C.goldBright} : undefined)}
      />
    </div>
  </AbsoluteFill>
);

/* -------------------------------------------------------------- proof */

const Proof: React.FC = () => (
  <AbsoluteFill style={{fontFamily: FRAUNCES}}>
    <Audio src={file('vo/proof.wav')} premountFor={30} />
    <Photo src="stills/hero.png" dur={D.proof} overlay={0} from={1.02} to={1.08} panY={-10} />
    <Scrim side="top" strength={0.62} />
    <Scrim side="bottom" strength={0.5} />
    <Kicker left="03 · THE BOTTLE" color={C.cream} />
    <div style={{position: 'absolute', left: 90, right: 90, top: 290}}>
      <RiseLines
        start={6}
        stagger={8}
        dur={18}
        lines={[
          <span key="1">No heat,</span>,
          <span key="2">
            no <span style={{color: C.goldBright}}>chemicals</span>
          </span>,
        ]}
        lineStyle={{fontFamily: FRAUNCES, fontWeight: 900, fontSize: 92, lineHeight: 0.95, letterSpacing: '-0.03em', color: C.cream, textShadow: SHADOW}}
      />
    </div>
    <div style={{position: 'absolute', left: 90, right: 90, bottom: 250}}>
      <FadeUp delay={40}>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: '0.14em', color: C.goldBright, textShadow: SHADOW}}>
          PUSHT BLACK MUSTARD OIL
        </div>
      </FadeUp>
      <FadeUp delay={54} style={{marginTop: 14}}>
        <div style={{fontFamily: INTER, fontWeight: 700, fontSize: 21, letterSpacing: '0.08em', color: C.cream, opacity: 0.92, textShadow: SHADOW}}>
          COLD-PRESSED · USDA ORGANIC · JAIVIK BHARAT · PGS-INDIA
        </div>
      </FadeUp>
    </div>
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- end */

const Badge: React.FC<{frame: number; at: number; Icon: React.FC<{size?: number; color?: string}>; label: string}> = ({frame, at, Icon, label}) => {
  const o = reveal(frame, at, at + 14);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '13px 24px 13px 18px', border: `1.5px solid ${forestA(0.3)}`, borderRadius: 14, background: 'rgba(26,92,26,0.05)', marginBottom: 15, width: 'fit-content', opacity: o, transform: `translateY(${(1 - o) * 18}px)`}}>
      <Icon size={32} color={C.gold} />
      <span style={{fontFamily: INTER, fontWeight: 800, fontSize: 27, color: C.forest, letterSpacing: '0.01em'}}>{label}</span>
    </div>
  );
};

const End: React.FC = () => {
  const frame = useCurrentFrame();
  const packX = reveal(frame, 8, 42);
  return (
    <AbsoluteFill style={{fontFamily: FRAUNCES, backgroundColor: C.cream}}>
      <Audio src={file('vo/cta.wav')} premountFor={30} />
      <AbsoluteFill style={{background: `radial-gradient(120% 80% at 36% 34%, ${C.cream} 0%, ${C.creamDeep} 100%)`}} />
      <AbsoluteFill style={{opacity: 0.05, backgroundImage: `linear-gradient(${forestA(0.5)} 1px, transparent 1px), linear-gradient(90deg, ${forestA(0.5)} 1px, transparent 1px)`, backgroundSize: '84px 84px'}} />
      <Grain opacity={0.04} />

      {/* pack hero, right */}
      <Img
        src={file('packs/mustard-oil.png')}
        style={{position: 'absolute', right: 20, top: '50%', height: 1140, transform: `translateY(-50%) translateX(${(1 - packX) * 90}px)`, opacity: packX, filter: 'drop-shadow(0 30px 50px rgba(36,31,18,0.3))'}}
      />

      {/* left column */}
      <div style={{position: 'absolute', top: 196, left: 90, fontFamily: INTER, fontWeight: 800, fontSize: 26, letterSpacing: '0.2em', color: C.forest, opacity: reveal(frame, 2, 16)}}>PUSHT ORGANIC</div>

      <div style={{position: 'absolute', left: 90, top: 300, width: 610}}>
        <FadeUp delay={6}>
          <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: '0.1em', color: C.gold}}>READ THE LABEL · NOT THE FRONT</div>
        </FadeUp>
        <div style={{marginTop: 20}}>
          <RiseLines
            start={10}
            stagger={6}
            dur={18}
            lines={[<span key="1">Black Mustard</span>, <span key="2">Oil</span>]}
            lineStyle={{fontFamily: FRAUNCES, fontWeight: 900, fontSize: 70, lineHeight: 0.92, letterSpacing: '-0.03em', color: C.forest}}
          />
        </div>
        <FadeUp delay={26} style={{marginTop: 20, display: 'flex', alignItems: 'baseline', gap: 18}}>
          <span style={{fontFamily: INTER, fontWeight: 800, fontSize: 78, color: C.gold, letterSpacing: '-0.01em'}}>₹380</span>
          <span style={{fontFamily: INTER, fontWeight: 700, fontSize: 26, color: C.ink, opacity: 0.68}}>1 Litre</span>
        </FadeUp>
      </div>

      {/* benefit badges */}
      <div style={{position: 'absolute', left: 90, top: 760}}>
        <Badge frame={frame} at={34} Icon={IconPress} label="Cold-Pressed" />
        <Badge frame={frame} at={44} Icon={IconNoChem} label="No Chemicals" />
        <Badge frame={frame} at={54} Icon={IconShield} label="Certified Organic" />
        <Badge frame={frame} at={64} Icon={IconSeed} label="Single Ingredient" />
      </div>

      {/* CTA */}
      <FadeUp delay={72} style={{position: 'absolute', left: 90, bottom: 240}}>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 42, letterSpacing: '0.03em', color: C.forest}}>Order at pusht.in</div>
        <div style={{width: reveal(frame, 82, 102) * 320, height: 6, background: C.gold, borderRadius: 3, marginTop: 14}} />
      </FadeUp>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- assembly */

export const Reel: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#0D0F0E'}}>
    <Audio src={file('audio/explainer-background.mp3')} volume={0.14} premountFor={30} />
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={D.hook}>
        <Hook />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition timing={linearTiming({durationInFrames: TR})} presentation={fade()} />
      <TransitionSeries.Sequence durationInFrames={D.refined}>
        <Refined />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition timing={linearTiming({durationInFrames: TR})} presentation={wipe({direction: 'from-left'})} />
      <TransitionSeries.Sequence durationInFrames={D.pressed}>
        <Pressed />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition timing={linearTiming({durationInFrames: TR})} presentation={fade()} />
      <TransitionSeries.Sequence durationInFrames={D.proof}>
        <Proof />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition timing={linearTiming({durationInFrames: TR})} presentation={fade()} />
      <TransitionSeries.Sequence durationInFrames={D.end}>
        <End />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
