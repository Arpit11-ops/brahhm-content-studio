import {Audio} from '@remotion/media';
import {CameraMotionBlur} from '@remotion/motion-blur';
import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, interpolateColors, spring, useCurrentFrame} from 'remotion';
import {SKUS} from './skus';
import {
  BRAND,
  CX,
  CY,
  R_BAND,
  R_DISC,
  R_HOLE,
  R_OUTER,
  Sku,
  World,
  asset,
  clamp,
  display,
  easeIn,
  easeOut,
  sans,
} from './theme';

// Timeline (30 fps). Same grammar as the reference: splash intro, then one flat
// colour world per jar, joined by a white iris ring, then a range end card.
// Locked to the music: 75.94 BPM, one beat = 23.70 frames, downbeat 0 at frame 6
// (audio/music.wav starts 12.61s into the track). Every world swap lands on a bar line.
const BEAT = 23.7;
const DOWNBEAT0 = 6;
const onBeat = (b: number) => Math.round(DOWNBEAT0 + b * BEAT);
const SWAPS = [0, onBeat(6), onBeat(10), onBeat(14)]; // 148, 243, 338
const END = onBeat(18); // 433, end card
export const GREENDIPZ_FLAVOUR_WHEEL_DURATION = onBeat(22); // 527 ≈ 17.6s

const HOOK = 'PICK YOUR FLAVOUR';
const HOOK_IN = 14;
const HOOK_OUT = 54;
const FIRST_NAME_IN = 58;
const BOTTOM_ARC = 'JUST REAL INGREDIENTS';

const pop = Easing.bezier(0.34, 1.56, 0.64, 1); // back-out overshoot
const f01 = (f: number, a: number, b: number, easing = easeOut) => interpolate(f, [a, b], [0, 1], {...clamp, easing});

// ---------- Arc text ----------

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
};

// Top arcs run clockwise (letters face out); bottom arcs run counter-clockwise
// (letters face the centre), matching how the reference sets its two arcs.
const ArcText: React.FC<{
  id: string;
  text: string;
  r: number;
  from: number;
  to: number;
  size: number;
  color: string;
  opacity?: number;
  scale?: number;
  spacing?: number;
  shadow?: string;
}> = ({id, text, r, from, to, size, color, opacity = 1, scale = 1, spacing = 2, shadow}) => {
  const [x1, y1] = polar(r, from);
  const [x2, y2] = polar(r, to);
  const sweep = to > from ? 1 : 0;
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  const d = `M ${x1} ${y1} A ${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}`;
  return (
    <svg
      width={1080}
      height={1920}
      style={{position: 'absolute', inset: 0, opacity, transform: `scale(${scale})`, transformOrigin: `${CX}px ${CY}px`}}
    >
      <defs>
        <path id={id} d={d} fill="none" />
      </defs>
      <text
        fontFamily={display}
        fontSize={size}
        fill={color}
        letterSpacing={spacing}
        style={shadow ? {filter: `drop-shadow(${shadow})`} : undefined}
      >
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {text}
        </textPath>
      </text>
    </svg>
  );
};

// ---------- Rings ----------

const Drip: React.FC<{x: number; y: number; s: number; rot: number; color: string}> = ({x, y, s, rot, color}) => (
  <path
    d="M 0 -20 C 8 -8 12 2 12 8 C 12 15 6 20 0 20 C -6 20 -12 15 -12 8 C -12 2 -8 -8 0 -20 Z"
    fill={color}
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
  />
);

const Rings: React.FC<{world: World; zoom: number; stripeDraw: number}> = ({world, zoom, stripeDraw}) => {
  const stripes = [R_OUTER, R_OUTER - 12, R_OUTER - 24];
  return (
    <svg
      width={1080}
      height={1920}
      style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${CX}px ${CY}px`}}
    >
      {stripes.map((r, i) => {
        const c = 2 * Math.PI * r;
        return (
          <circle
            key={r}
            cx={CX}
            cy={CY}
            r={r}
            fill="none"
            stroke={BRAND.white}
            strokeOpacity={0.85 - i * 0.12}
            strokeWidth={4}
            strokeDasharray={c}
            strokeDashoffset={c * (1 - stripeDraw)}
            transform={`rotate(-90 ${CX} ${CY})`}
          />
        );
      })}
      <circle cx={CX} cy={CY} r={R_BAND} fill={world.band} />
      <circle cx={CX} cy={CY} r={R_DISC} fill={world.disc} />
      <circle cx={CX} cy={CY} r={R_HOLE} fill={world.band} />
      {/* small sauce flicks on the annulus, like the reference's juice splashes */}
      <Drip x={CX - 150} y={CY - 175} s={1.1} rot={-35} color={world.band} />
      <Drip x={CX - 118} y={CY - 196} s={0.8} rot={-10} color={world.band} />
      <Drip x={CX - 182} y={CY - 140} s={0.6} rot={-60} color={world.band} />
      <circle cx={CX - 90} cy={CY - 205} r={7} fill={world.band} />
    </svg>
  );
};

// ---------- Intro splash ----------

// Irregular paint-splat outline: a circle with spiky lobes.
const SPLAT = (() => {
  const pts: string[] = [];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 100 + (i % 2 === 0 ? 14 : -6) + (i % 5 === 0 ? 22 : 0) + (i % 7 === 0 ? -10 : 0);
    pts.push(`${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`);
  }
  return `M ${pts.join(' L ')} Z`;
})();

const DROPS = Array.from({length: 16}, (_, i) => ({
  a: (i / 16) * 360 + (i % 3) * 7,
  len: 26 + (i % 4) * 14,
  w: 7 + (i % 3) * 3,
  dist: 420 + (i % 5) * 120,
}));

// White droplets thrown off the splat; they keep flying after the colour floods the frame.
const Drops: React.FC<{frame: number}> = ({frame}) => {
  if (frame < 6 || frame > 24) return null;
  const dropT = f01(frame, 6, 22);
  const dropFade = 1 - f01(frame, 17, 24);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {DROPS.map((d, i) => {
        const dist = 120 + d.dist * dropT;
        const [x, y] = [CX + Math.cos((d.a * Math.PI) / 180) * dist, CY + Math.sin((d.a * Math.PI) / 180) * dist];
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={d.len * (1 - dropT * 0.4)}
            ry={d.w}
            fill={BRAND.white}
            opacity={dropFade}
            transform={`rotate(${d.a} ${x} ${y})`}
          />
        );
      })}
    </svg>
  );
};

const Intro: React.FC<{frame: number; color: string}> = ({frame, color}) => {
  const dot = f01(frame, 0, 6, pop);
  const splat = interpolate(frame, [5, 14], [0.4, 15], {...clamp, easing: easeIn});
  return (
    <AbsoluteFill style={{backgroundColor: BRAND.white}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {frame < 6 ? (
          <circle cx={CX} cy={CY} r={34 * dot} fill={color} />
        ) : (
          <path d={SPLAT} fill={color} transform={`translate(${CX} ${CY}) scale(${splat})`} />
        )}
      </svg>
      <Drops frame={frame} />
    </AbsoluteFill>
  );
};

// ---------- Motion helpers ----------

// Springs start from rest, so nothing jumps hundreds of pixels on its first frame.
const FPS = 30;
const springAt = (frame: number, at: number, config = {damping: 15, stiffness: 110, mass: 0.9}) =>
  spring({frame: frame - at, fps: FPS, config});
const smooth = Easing.inOut(Easing.cubic);

// ---------- Scene timing ----------

// Each world is revealed by a growing circle (white ring on its edge) that is
// half open on the downbeat. Scene 0 comes out of the splash instead.
const REVEAL = 20;
const REVEAL_R = 1230; // reaches the far corners from the ring centre

type Timing = {reveal: number; rings: number; pack: number; ing: number; name: number; use: number};
const sceneTiming = (k: number): Timing => {
  if (k === 0) return {reveal: -1, rings: 12, pack: 30, ing: 34, name: FIRST_NAME_IN, use: FIRST_NAME_IN + 6};
  const s = k < SKUS.length ? SWAPS[k] : END;
  return {reveal: s - REVEAL / 2, rings: s - REVEAL / 2, pack: s - 4, ing: s, name: s + 2, use: s + 8};
};
const SCENES = [0, 1, 2, 3, 4]; // 4 = end card
const TIMES = SCENES.map(sceneTiming);

const revealRadius = (frame: number, k: number) =>
  k === 0 ? REVEAL_R : interpolate(frame, [TIMES[k].reveal, TIMES[k].reveal + REVEAL], [0, REVEAL_R], {...clamp, easing: smooth});

// ---------- Pack + ingredients ----------

const PACK_X = CX + 40;
const PACK_Y = CY + 70; // pack centre sits low, breaking out of the ring like the reference
const PACK_ROT = -12;

const Pack: React.FC<{sku: Sku; at: number; frame: number}> = ({sku, at, frame}) => {
  if (frame < at) return null;
  const p = springAt(frame, at);
  const float = Math.sin(frame / 18) * 6;
  const h = sku.packH;
  const w = h * sku.packRatio;
  return (
    <Img
      src={asset(`packs/${sku.pack}`)}
      style={{
        position: 'absolute',
        width: w,
        height: h,
        left: PACK_X - w / 2,
        top: PACK_Y + (1 - p) * 720 + float - h / 2,
        transform: `rotate(${PACK_ROT + (1 - p) * -22}deg) scale(${0.9 + 0.1 * p})`,
        filter: 'drop-shadow(0 26px 30px rgba(0,0,0,0.28))',
      }}
    />
  );
};

const Ingredients: React.FC<{sku: Sku; at: number; frame: number; front: boolean}> = ({sku, at, frame, front}) => (
  <>
    {sku.ing.map((g, i) => {
      if (!!g.front !== front) return null;
      const st = at + i * 3;
      if (frame < st) return null;
      const p = springAt(frame, st, {damping: 13, stiffness: 120, mass: 0.8});
      const bob = Math.sin(frame / 15 + i * 1.7) * 8;
      const sway = Math.sin(frame / 22 + i) * 5;
      return (
        <Img
          key={g.src}
          src={asset(`ing/${g.src}`)}
          style={{
            position: 'absolute',
            width: g.size,
            left: g.x + g.from[0] * 0.8 * (1 - p) - g.size / 2,
            top: g.y + g.from[1] * 0.8 * (1 - p) + bob - g.size / 2,
            transform: `rotate(${g.rot + (1 - p) * 70 + sway}deg) scale(${0.7 + 0.3 * p})`,
            opacity: Math.min(1, p * 4),
            filter: 'drop-shadow(0 10px 12px rgba(0,0,0,0.22))',
          }}
        />
      );
    })}
  </>
);

// ---------- Fixed chrome ----------

const LogoBadge: React.FC<{frame: number}> = ({frame}) => {
  const p = frame < 26 ? 0 : springAt(frame, 26, {damping: 14, stiffness: 140, mass: 0.7});
  return (
    <div
      style={{
        position: 'absolute',
        left: CX - 125,
        top: 172 + (1 - p) * -120,
        width: 250,
        height: 140,
        borderRadius: 70,
        background: BRAND.white,
        boxShadow: '0 10px 24px rgba(0,0,0,0.18)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: Math.min(1, p * 2),
      }}
    >
      <Img src={asset('logo.png')} style={{width: 196}} />
    </div>
  );
};

const CtaRow: React.FC<{lead: string; pill: string; color: string; t: number}> = ({lead, pill, color, t}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 1460,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 14,
      fontFamily: sans,
      fontWeight: 700,
      fontSize: 38,
      color: BRAND.white,
      opacity: t,
      transform: `translateY(${(1 - t) * 30}px)`,
    }}
  >
    <span style={{textShadow: '0 2px 8px rgba(0,0,0,0.25)'}}>{lead}</span>
    <span style={{background: color, color: BRAND.ink, padding: '6px 22px', borderRadius: 40, fontWeight: 800}}>{pill}</span>
  </div>
);

const UseLine: React.FC<{text: string; t: number}> = ({text, t}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 1388,
      textAlign: 'center',
      fontFamily: sans,
      fontWeight: 700,
      fontSize: 42,
      color: BRAND.white,
      letterSpacing: 1,
      opacity: t,
      transform: `translateY(${(1 - t) * 20}px)`,
      textShadow: '0 2px 10px rgba(0,0,0,0.28)',
    }}
  >
    {text}
  </div>
);

// ---------- End card ----------

// One shelf row, no pack overlapping another, so every label stays fully visible.
const END_PACKS = [
  {x: 168, h: 520, rot: -4},
  {x: 425, h: 370, rot: -2},
  {x: 698, h: 500, rot: 2},
  {x: 911, h: 520, rot: 4},
];

const EndPacks: React.FC<{at: number; frame: number}> = ({at, frame}) => (
  <>
    {SKUS.map((sku, i) => {
      const st = at + i * 4;
      if (frame < st) return null;
      const p = springAt(frame, st);
      const e = END_PACKS[i];
      const w = e.h * sku.packRatio;
      const baseY = CY + 330; // bottoms line up on one shelf
      return (
        <Img
          key={sku.key}
          src={asset(`packs/${sku.pack}`)}
          style={{
            position: 'absolute',
            width: w,
            height: e.h,
            left: e.x - w / 2,
            top: baseY - e.h + (1 - p) * 700,
            transform: `rotate(${e.rot}deg)`,
            transformOrigin: '50% 100%',
            filter: 'drop-shadow(0 22px 26px rgba(0,0,0,0.28))',
          }}
        />
      );
    })}
  </>
);

// ---------- Scenes ----------

const Scene: React.FC<{k: number; frame: number}> = ({k, frame}) => {
  const t = TIMES[k];
  const isEnd = k === SKUS.length;
  const sku = isEnd ? null : SKUS[k];
  const world = sku ? sku.world : SKUS[0].world;

  const ringP = k === 0 ? (frame < t.rings ? 0 : springAt(frame, t.rings, {damping: 13, stiffness: 90, mass: 1})) : springAt(frame, t.rings, {damping: 14, stiffness: 120, mass: 0.8});
  const zoom = k === 0 ? 0.15 + 0.85 * ringP : 0.85 + 0.15 * ringP;
  const stripeDraw = f01(frame, t.rings + 4, t.rings + 22, smooth);

  const hookT = k === 0 ? f01(frame, HOOK_IN, HOOK_IN + 12, pop) * (1 - f01(frame, HOOK_OUT, HOOK_OUT + 6, smooth)) : 0;
  const nameT = sku ? f01(frame, t.name, t.name + 12, pop) : 0;
  const useT = sku ? f01(frame, t.use, t.use + 12) : 0;
  const endHookT = isEnd ? f01(frame, t.name, t.name + 12, pop) : 0;

  return (
    <AbsoluteFill style={{backgroundColor: world.bg}}>
      <Rings world={world} zoom={zoom} stripeDraw={stripeDraw} />
      {sku && <Ingredients sku={sku} at={t.ing} frame={frame} front={false} />}
      {sku && <Pack sku={sku} at={t.pack} frame={frame} />}
      {sku && <Ingredients sku={sku} at={t.ing} frame={frame} front />}
      {isEnd && <EndPacks at={t.pack} frame={frame} />}

      {hookT > 0 && (
        <ArcText id="hook" text={HOOK} r={468} from={-165} to={-15} size={92} color={BRAND.white} opacity={hookT} scale={0.92 + 0.08 * hookT} shadow="0 4px 10px rgba(0,0,0,0.25)" />
      )}
      {sku && nameT > 0 && (
        <ArcText id={`name-${sku.key}`} text={sku.name} r={468} from={-170} to={-10} size={sku.nameSize} color={sku.world.title} opacity={nameT} scale={0.92 + 0.08 * nameT} shadow="0 4px 10px rgba(0,0,0,0.22)" />
      )}
      {endHookT > 0 && (
        <ArcText id="hook-end" text={HOOK} r={468} from={-165} to={-15} size={92} color={BRAND.white} opacity={endHookT} scale={0.92 + 0.08 * endHookT} shadow="0 4px 10px rgba(0,0,0,0.25)" />
      )}
      {sku && useT > 0 && <UseLine text={sku.use} t={useT} />}
    </AbsoluteFill>
  );
};

// White ring riding the edge of the reveal circle.
const RevealRing: React.FC<{r: number}> = ({r}) => {
  if (r <= 0 || r >= REVEAL_R) return null;
  const q = r / REVEAL_R;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <circle cx={CX} cy={CY} r={r} fill="none" stroke={BRAND.white} strokeWidth={interpolate(q, [0, 0.4, 1], [18, 40, 12])} opacity={1 - q * 0.4} />
    </svg>
  );
};

// ---------- Sound ----------

const Sfx: React.FC<{name: string; at: number; volume: number; rate?: number}> = ({name, at, volume, rate = 1}) => (
  <Sequence from={at} durationInFrames={30} layout="none">
    <Audio src={asset(`audio/sfx/${name}.wav`)} volume={volume} playbackRate={rate} />
  </Sequence>
);

const POP_RATES = [1, 1.18, 0.9, 1.1, 0.95, 1.25];

const Soundtrack: React.FC = () => {
  const cues: {name: string; at: number; volume: number; rate?: number}[] = [{name: 'splat', at: 5, volume: 0.55}];
  // Whoosh under the intro ring and every reveal.
  cues.push({name: 'whoosh', at: 10, volume: 0.45});
  for (const k of [1, 2, 3, 4]) cues.push({name: 'whoosh', at: Math.round(TIMES[k].reveal), volume: 0.45});
  // Jar landing thump + one pop per ingredient as its spring settles.
  SKUS.forEach((sku, k) => {
    cues.push({name: 'thump', at: TIMES[k].pack + 11, volume: 0.6});
    sku.ing.forEach((_, i) => cues.push({name: 'pop', at: TIMES[k].ing + i * 3 + 9, volume: 0.28, rate: POP_RATES[i]}));
  });
  // End card: a pop as each jar lands on the shelf.
  SKUS.forEach((_, i) => cues.push({name: 'pop', at: TIMES[4].pack + i * 4 + 11, volume: 0.4, rate: 0.85 + i * 0.12}));

  const fadeOut = (f: number) => interpolate(f, [GREENDIPZ_FLAVOUR_WHEEL_DURATION - 18, GREENDIPZ_FLAVOUR_WHEEL_DURATION], [1, 0], clamp);
  return (
    <>
      <Audio src={asset('audio/music.wav')} volume={fadeOut} />
      {cues.map((c, i) => (
        <Sfx key={i} {...c} />
      ))}
    </>
  );
};

// ---------- Reel ----------

const Visuals: React.FC = () => {
  const frame = useCurrentFrame();

  // The splat floods the frame by frame 14; only then does the ring layout take over.
  if (frame < 14) {
    return <Intro frame={frame} color={SKUS[0].world.bg} />;
  }

  // A scene is drawn from the start of its reveal until the next one has fully covered it.
  const visible = SCENES.filter((k) => {
    const start = k === 0 ? 0 : TIMES[k].reveal;
    const next = TIMES[k + 1];
    return frame >= start && (!next || frame < next.reveal + REVEAL);
  });

  // Pill colour follows whichever world is revealing; the end card switches to white.
  const discs = [...SKUS.map((s) => s.world.disc)];
  let pill = discs[0];
  for (let k = 1; k < SKUS.length; k++) {
    const r0 = TIMES[k].reveal;
    if (frame >= r0) pill = interpolateColors(frame, [r0, r0 + REVEAL], [discs[k - 1], discs[k]]);
  }
  const endT = f01(frame, TIMES[4].reveal, TIMES[4].reveal + REVEAL, smooth);

  // Bottom arc steps aside on the end card so it never crosses a label.
  const bottomT = f01(frame, 22, 36) * (1 - endT);
  const ctaT = f01(frame, 34, 48) * (1 - f01(frame, TIMES[4].reveal, TIMES[4].reveal + 8));
  const endCtaT = f01(frame, END + 6, END + 18);
  const introRing = interpolate(frame, [10, 10 + REVEAL], [0, REVEAL_R], {...clamp, easing: smooth});

  return (
    <AbsoluteFill>
      {visible.map((k) => {
        const r = revealRadius(frame, k);
        return (
          <AbsoluteFill key={k} style={k === 0 || r >= REVEAL_R ? undefined : {clipPath: `circle(${r}px at ${CX}px ${CY}px)`}}>
            <Scene k={k} frame={frame} />
          </AbsoluteFill>
        );
      })}
      {visible.slice(1).map((k) => (
        <RevealRing key={`ring-${k}`} r={revealRadius(frame, k)} />
      ))}
      <RevealRing r={introRing} />
      <Drops frame={frame} />

      {/* Bottom arc, constant like the reference's "DELICIOUS FRUIT CHUNKS" */}
      <ArcText id="bottom" text={BOTTOM_ARC} r={508} from={180} to={86} size={62} color={BRAND.white} opacity={bottomT} spacing={3} shadow="0 3px 8px rgba(0,0,0,0.25)" />

      <LogoBadge frame={frame} />
      {ctaT > 0 && <CtaRow lead="Now on" pill="biomart.in" color={pill} t={ctaT} />}
      {endCtaT > 0 && <CtaRow lead="Shop now on" pill="biomart.in" color={BRAND.white} t={endCtaT} />}
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill>
    {/* Real camera-style motion blur: each frame blends sub-frame samples, so fast
        moves (jar rise, ingredient fly-ins, reveal ring) smear instead of strobing. */}
    <CameraMotionBlur shutterAngle={180} samples={6}>
      <Visuals />
    </CameraMotionBlur>
    <Soundtrack />
  </AbsoluteFill>
);
