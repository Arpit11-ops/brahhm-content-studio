import {Audio} from '@remotion/media';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from './Background';
import {BranDiagram} from './BranDiagram';
import {BowlIcon, CurvedArrow, DropIcon, GrainIcon, LeafIcon, PanIcon, Sparkle, WavyIcon} from './Icons';
import {C, PACK_RATIO, asset, clamp, sans, script, serif} from './theme';
import {VO} from './vo-timings';

export const PUSHT_RED_BASMATI_DURATION = 705; // 23.5s @ 30fps

// Beat anchors (frames @ 30fps) — VO starts at each anchor
const T = {
  l1: 10,  // "This is red basmati rice"
  l2: 100, // "Certified organic. Unpolished."
  l3: 190, // "The outer layer is the bran. The red colour is anthocyanin..."
  l4: 400, // "Nuttier than basmati. Slightly chewy. Holds a tempering well."
  l5: 540, // "Red Basmati, one kilo pack. Two hundred twenty rupees. Order at pusht dot in."
};

// Pack geometry
const PACK_H = 720;
const PACK_W = PACK_H * PACK_RATIO; // 505
const PACK_LEFT = 540 - PACK_W / 2; // 287
const PACK_TOP = 380;
// Pack edge anchor points for arrows to point to:
const packAnchor = {
  topLeft: [PACK_LEFT + 30, PACK_TOP + 70] as [number, number],
  topRight: [PACK_LEFT + PACK_W - 30, PACK_TOP + 70] as [number, number],
  midLeft: [PACK_LEFT + 10, PACK_TOP + 380] as [number, number],
  midRight: [PACK_LEFT + PACK_W - 10, PACK_TOP + 380] as [number, number],
};

const fadeEnvelope = (frame: number, inStart: number, inEnd: number, outStart?: number, outEnd?: number) => {
  const fadeIn = interpolate(frame, [inStart, inEnd], [0, 1], clamp);
  if (outStart !== undefined && outEnd !== undefined) {
    const fadeOut = interpolate(frame, [outStart, outEnd], [1, 0], clamp);
    return Math.min(fadeIn, fadeOut);
  }
  return fadeIn;
};

const dimEnvelope = (frame: number, holdStart: number, dimStart: number, dimEnd: number, dimTo: number) => {
  if (frame < holdStart) return 0;
  if (frame < dimStart) return 1;
  return interpolate(frame, [dimStart, dimEnd], [1, dimTo], clamp);
};

const rise = (frame: number, start: number, dur: number, amount: number) =>
  interpolate(frame, [start, start + dur], [amount, 0], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Pre-existing callouts fade out when end card arrives (frame 540) — cleaner end frame.
  const dim = dimEnvelope(frame, T.l2, T.l5 - 20, T.l5 + 20, 0);

  // Pack rise + hold
  const packSlide = interpolate(frame, [0, 30], [900, 0], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Hook text fades in with l1, fades out before l2
  const hookOp = fadeEnvelope(frame, T.l1, T.l1 + 16, T.l2 - 20, T.l2);
  const hookRise = rise(frame, T.l1, 20, 30);

  // Pusht wordmark — appears early, stays throughout
  const wordmarkOp = fadeEnvelope(frame, 0, 20);

  // CERTIFIED ORGANIC — appears with "Certified"
  const certAt = T.l2 + Math.round(VO.l2.words[0].start * fps);
  const certOp = fadeEnvelope(frame, certAt, certAt + 20) * dim;

  // UNPOLISHED — appears with "Unpolished"
  const unpWord = VO.l2.words.findIndex((w) => w.text.toLowerCase().startsWith('unpolished'));
  const unpAt = T.l2 + Math.round(VO.l2.words[unpWord >= 0 ? unpWord : 2].start * fps);
  const unpOp = fadeEnvelope(frame, unpAt, unpAt + 20) * dim;

  // BRAN DIAGRAM — appears with "outer layer"
  const branAt = T.l3 + Math.round(VO.l3.words[2].start * fps); // "layer"
  const branOp = fadeEnvelope(frame, branAt, branAt + 24) * dim;

  // ANTHOCYANIN — appears when "anthocyanin" is spoken
  const anthoIdx = VO.l3.words.findIndex((w) => w.text.toLowerCase().startsWith('anthocyanin'));
  const anthoAt = anthoIdx >= 0 ? T.l3 + Math.round(VO.l3.words[anthoIdx].start * fps) : T.l3 + 70;
  const anthoOp = fadeEnvelope(frame, anthoAt, anthoAt + 20) * dim;

  // CUISINE cluster — appears during l4, fades at end card
  const nuttyIdx = VO.l4.words.findIndex((w) => w.text.toLowerCase().startsWith('nuttier'));
  const chewyIdx = VO.l4.words.findIndex((w) => w.text.toLowerCase().startsWith('chewy'));
  const holdsIdx = VO.l4.words.findIndex((w) => w.text.toLowerCase().startsWith('holds'));
  const nuttyAt = T.l4 + Math.round(VO.l4.words[nuttyIdx >= 0 ? nuttyIdx : 0].start * fps);
  const chewyAt = T.l4 + Math.round(VO.l4.words[chewyIdx >= 0 ? chewyIdx : 3].start * fps);
  const holdsAt = T.l4 + Math.round(VO.l4.words[holdsIdx >= 0 ? holdsIdx : 6].start * fps);
  const cuisineFadeOut = fadeEnvelope(frame, nuttyAt, nuttyAt + 16, T.l5 - 15, T.l5 + 5);

  // End card — appears with l5, builds up over "Red Basmati" / "₹220" / "Order at pusht.in"
  const basmatiIdx = VO.l5.words.findIndex((w) => w.text.toLowerCase().startsWith('basmati'));
  const twoIdx = VO.l5.words.findIndex((w) => w.text.toLowerCase() === 'two');
  const orderIdx = VO.l5.words.findIndex((w) => w.text.toLowerCase().startsWith('order'));
  const nameAt = T.l5 + Math.round(VO.l5.words[basmatiIdx >= 0 ? basmatiIdx : 1].start * fps) - 6;
  const priceAt = T.l5 + Math.round(VO.l5.words[twoIdx >= 0 ? twoIdx : 4].start * fps) - 6;
  const ctaAt = T.l5 + Math.round(VO.l5.words[orderIdx >= 0 ? orderIdx : 9].start * fps) - 4;

  const nameOp = fadeEnvelope(frame, nameAt, nameAt + 14);
  const nameRise = rise(frame, nameAt, 22, 24);
  const priceOp = fadeEnvelope(frame, priceAt, priceAt + 12);
  const priceScale = interpolate(frame, [priceAt, priceAt + 20], [0.84, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const ctaOp = fadeEnvelope(frame, ctaAt, ctaAt + 14);

  return (
    <AbsoluteFill>
      <Background />

      {/* VO stack */}
      <Audio src={asset('vo/l1.wav')} from={T.l1} premountFor={fps} />
      <Audio src={asset('vo/l2.wav')} from={T.l2} premountFor={fps} />
      <Audio src={asset('vo/l3.wav')} from={T.l3} premountFor={fps} />
      <Audio src={asset('vo/l4.wav')} from={T.l4} premountFor={fps} />
      <Audio src={asset('vo/l5.wav')} from={T.l5} premountFor={fps} />

      {/* Music — acoustic guitar sunrise travel, ducked under VO */}
      <Audio
        src={asset('audio/acoustic-guitar-sunrise-travel.mp3')}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, 30], [0, 1], clamp);
          const fadeOut = interpolate(f, [PUSHT_RED_BASMATI_DURATION - 30, PUSHT_RED_BASMATI_DURATION], [1, 0], clamp);
          // Speech windows — the music ducks hard when VO is speaking.
          const windows: [number, number][] = [
            [T.l1, T.l1 + Math.round(VO.l1.duration * fps)],
            [T.l2, T.l2 + Math.round(VO.l2.duration * fps)],
            [T.l3, T.l3 + Math.round(VO.l3.duration * fps)],
            [T.l4, T.l4 + Math.round(VO.l4.duration * fps)],
            [T.l5, T.l5 + Math.round(VO.l5.duration * fps)],
          ];
          const d = Math.min(...windows.map(([a, b]) => (f < a ? a - f : f > b ? f - b : 0)));
          const duck = interpolate(d, [0, 8], [0.12, 0.42], clamp);
          return fadeIn * fadeOut * duck;
        }}
      />

      {/* Pusht wordmark top */}
      <div
        style={{
          position: 'absolute',
          top: 60,
          width: '100%',
          textAlign: 'center',
          opacity: wordmarkOp,
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 32,
          letterSpacing: 10,
          color: C.forest,
        }}
      >
        PUSHT ORGANIC
      </div>

      {/* Hook — script tagline + display name, fades out before beat 2 */}
      <div
        style={{
          position: 'absolute',
          top: 170,
          width: '100%',
          textAlign: 'center',
          opacity: hookOp,
          transform: `translateY(${hookRise}px)`,
        }}
      >
        <div
          style={{
            fontFamily: script,
            fontWeight: 700,
            fontSize: 68,
            color: C.gold,
            lineHeight: 1,
          }}
        >
          this is
        </div>
        <div
          style={{
            fontFamily: serif,
            fontWeight: 900,
            fontSize: 130,
            color: C.forest,
            lineHeight: 1,
            marginTop: 10,
          }}
        >
          RED BASMATI
        </div>
      </div>

      {/* The pack — always visible, rises in at start */}
      <Img
        src={asset('packs/red-basmati-front.png')}
        style={{
          position: 'absolute',
          width: PACK_W,
          height: PACK_H,
          left: PACK_LEFT,
          top: PACK_TOP,
          transform: `translateY(${packSlide}px)`,
          filter: 'drop-shadow(0 36px 48px rgba(60,40,20,0.25))',
          zIndex: 2,
        }}
      />

      {/* CERTIFIED ORGANIC callout — upper-left of pack */}
      <div style={{position: 'absolute', opacity: certOp, zIndex: 3}}>
        <div style={{position: 'absolute', left: 110, top: 310}}>
          <LeafIcon size={92} color={C.forest} drawFrom={certAt} drawDur={22} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 60,
            top: 418,
            width: 200,
            textAlign: 'center',
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: 2,
            color: C.forest,
            lineHeight: 1.1,
          }}
        >
          CERTIFIED<br />ORGANIC
        </div>
        <CurvedArrow
          from={[220, 360]}
          to={packAnchor.topLeft}
          bend={[230, 310]}
          drawFrom={certAt + 6}
          drawDur={22}
          color={C.ink}
          width={3}
        />
      </div>

      {/* UNPOLISHED callout — upper-right of pack */}
      <div style={{position: 'absolute', opacity: unpOp, zIndex: 3}}>
        <div style={{position: 'absolute', left: 880, top: 310}}>
          <GrainIcon size={92} color={C.forest} drawFrom={unpAt} drawDur={22} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 830,
            top: 418,
            width: 200,
            textAlign: 'center',
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: 2,
            color: C.forest,
            lineHeight: 1.1,
          }}
        >
          UNPOLISHED
        </div>
        <CurvedArrow
          from={[870, 360]}
          to={packAnchor.topRight}
          bend={[850, 310]}
          drawFrom={unpAt + 6}
          drawDur={22}
          color={C.ink}
          width={3}
        />
      </div>

      {/* BRAN DIAGRAM — mid-left, labels stacked below so they stay clear of pack */}
      <div style={{opacity: branOp, zIndex: 3}}>
        <BranDiagram x={40} y={700} size={200} drawFrom={branAt} />
        <CurvedArrow
          from={[200, 800]}
          to={packAnchor.midLeft}
          bend={[250, 760]}
          drawFrom={branAt + 20}
          drawDur={22}
          color={C.burgundy}
          width={3}
        />
      </div>

      {/* ANTHOCYANIN callout — mid-right (icon, script, caption stacked) */}
      <div style={{opacity: anthoOp, zIndex: 3}}>
        <div style={{position: 'absolute', left: 920, top: 710}}>
          <DropIcon size={80} color={C.burgundy} drawFrom={anthoAt} drawDur={22} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 830,
            top: 820,
            width: 230,
            textAlign: 'center',
            fontFamily: script,
            fontWeight: 700,
            fontSize: 52,
            color: C.burgundy,
            lineHeight: 1,
          }}
        >
          anthocyanin
        </div>
        <div
          style={{
            position: 'absolute',
            left: 830,
            top: 876,
            width: 230,
            textAlign: 'center',
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 16,
            letterSpacing: 2.5,
            color: C.burgundy,
            lineHeight: 1.3,
          }}
        >
          THE RED PIGMENT<br />IN THE BRAN
        </div>
        <CurvedArrow
          from={[910, 770]}
          to={packAnchor.midRight}
          bend={[880, 760]}
          drawFrom={anthoAt + 6}
          drawDur={22}
          color={C.burgundy}
          width={3}
        />
      </div>

      {/* CUISINE cluster — bottom, three facts stagger in with VO l4 */}
      <div style={{position: 'absolute', opacity: cuisineFadeOut, zIndex: 3}}>
        {/* NUTTY */}
        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 1230,
            display: 'flex',
            alignItems: 'center',
            opacity: fadeEnvelope(frame, nuttyAt, nuttyAt + 16),
            transform: `translateX(${rise(frame, nuttyAt, 20, -40)}px)`,
          }}
        >
          <BowlIcon size={72} color={C.forest} drawFrom={nuttyAt} drawDur={20} />
          <div
            style={{
              marginLeft: 24,
              fontFamily: sans,
              fontWeight: 700,
              fontSize: 60,
              letterSpacing: 2,
              color: C.forest,
              whiteSpace: 'nowrap',
            }}
          >
            NUTTY
          </div>
        </div>
        {/* CHEWY */}
        <div
          style={{
            position: 'absolute',
            left: 420,
            top: 1230,
            display: 'flex',
            alignItems: 'center',
            opacity: fadeEnvelope(frame, chewyAt, chewyAt + 16),
            transform: `translateX(${rise(frame, chewyAt, 20, -40)}px)`,
          }}
        >
          <WavyIcon size={72} color={C.forest} drawFrom={chewyAt} drawDur={20} />
          <div
            style={{
              marginLeft: 24,
              fontFamily: sans,
              fontWeight: 700,
              fontSize: 60,
              letterSpacing: 2,
              color: C.forest,
              whiteSpace: 'nowrap',
            }}
          >
            CHEWY
          </div>
        </div>
        {/* HOLDS TADKA */}
        <div
          style={{
            position: 'absolute',
            left: 180,
            top: 1340,
            display: 'flex',
            alignItems: 'center',
            opacity: fadeEnvelope(frame, holdsAt, holdsAt + 16),
            transform: `translateX(${rise(frame, holdsAt, 20, -40)}px)`,
          }}
        >
          <PanIcon size={72} color={C.gold} drawFrom={holdsAt} drawDur={20} />
          <div
            style={{
              marginLeft: 24,
              fontFamily: sans,
              fontWeight: 700,
              fontSize: 56,
              letterSpacing: 2,
              color: C.gold,
              whiteSpace: 'nowrap',
            }}
          >
            HOLDS A TADKA
          </div>
        </div>
      </div>

      {/* END CARD — RED BASMATI + ₹220 + CTA, builds in with l5. Each layer sits
          directly on AbsoluteFill so width:100% resolves to the full 1080px frame. */}
      <div
        style={{
          position: 'absolute',
          top: 1170,
          left: 0,
          width: '100%',
          textAlign: 'center',
          opacity: nameOp,
          transform: `translateY(${nameRise}px)`,
          zIndex: 4,
        }}
      >
        <div style={{fontFamily: serif, fontWeight: 900, fontSize: 108, lineHeight: 1, color: C.forest}}>
          RED BASMATI
        </div>
        <div
          style={{
            fontFamily: sans,
            fontWeight: 500,
            fontSize: 32,
            letterSpacing: 6,
            marginTop: 14,
            color: C.ink,
          }}
        >
          1 KG · UNPOLISHED
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1340,
          left: 0,
          width: '100%',
          textAlign: 'center',
          opacity: priceOp,
          transform: `scale(${priceScale})`,
          zIndex: 4,
        }}
      >
        <span style={{fontFamily: serif, fontWeight: 700, fontSize: 112, color: C.gold}}>
          ₹220
        </span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1480,
          left: 0,
          width: '100%',
          textAlign: 'center',
          opacity: ctaOp,
          zIndex: 4,
        }}
      >
        <div style={{fontFamily: sans, fontWeight: 600, fontSize: 44, letterSpacing: 3, color: C.forest}}>
          Order at pusht.in
        </div>
      </div>

      {/* Sparkles — subtle motion life */}
      <Sparkle x={190} y={260} size={28} delay={20} color={C.gold} />
      <Sparkle x={880} y={260} size={24} delay={60} color={C.gold} />
      <Sparkle x={120} y={1100} size={22} delay={120} color={C.gold} />
      <Sparkle x={960} y={1120} size={26} delay={180} color={C.gold} />
      <Sparkle x={540} y={200} size={20} delay={240} color={C.goldSoft} />
    </AbsoluteFill>
  );
};
