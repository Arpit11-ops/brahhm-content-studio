import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Easing,
	Img,
	interpolate,
	Sequence,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {noise2D} from '@remotion/noise';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

const {fontFamily: DISPLAY} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
// latin-ext carries the rupee sign (U+20B9) for the price stickers.
const {fontFamily: SANS} = loadInter('normal', {weights: ['600', '700'], subsets: ['latin', 'latin-ext']});

// ---- greendipz canonical palette (Brand Bible v2) ----
const GREEN = '#1FAD10';
const RED = '#CC2229';
const BLUE = '#2E7FD4';
const MINT = '#E9F9E6';
const CHARCOAL = '#1A1A1A';
const WHITE = '#FFFFFF';

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;
const file = (p: string) => staticFile(`reels/2026-10-27_greendipz_skip-the-takeaway/${p}`);

// The edit sits on the music's bar grid: MiroMaxMusic "Stylish Funk Smooth Party", 117.5 BPM,
// so one bar (4 beats) = 61.28 frames. Scene cuts land on bar lines, i.e. on downbeats.
const BAR = (FPS * 60 * 4) / 117.5;
const barAt = (n: number) => Math.round(n * BAR);
const MUSIC_START_S = 24.66; // strongest downbeat in the track (see audio/LICENSE-music.txt)

// Bars 0-4: five sauce beats · bars 5-6: range · bars 7-8: end card.
const HERO_BARS = 5;
const RANGE_AT = barAt(HERO_BARS);
const END_AT = barAt(HERO_BARS + 2);
export const SKIP_TAKEAWAY_DURATION = barAt(HERO_BARS + 4); // 551 frames, 18.4 s

const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const POP = Easing.bezier(0.34, 1.56, 0.64, 1);
const tween = (f: number, [a, b]: [number, number], [from, to]: [number, number], easing = OUT) =>
	interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
const linear = (f: number, [a, b]: [number, number], [from, to]: [number, number]) => tween(f, [a, b], [from, to], Easing.linear);

// Music is mastered hot (about -5.5 LUFS momentary), so it sits well below unity.
const musicGain = (f: number) =>
	0.38 *
	interpolate(f, [0, 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) *
	interpolate(f, [SKIP_TAKEAWAY_DURATION - 21, SKIP_TAKEAWAY_DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// Motion stays smooth: entrances (one overshoot on arrival is fine), slow drifts and
// continuous spins. No rhythmic scale bumps on packs or props.

// ---------------------------------------------------------------------------
// Doodles: simple vector ingredients, used as big tonal silhouettes in the hero
// beats and as small drawn-on accents on the range and end cards.
// ---------------------------------------------------------------------------

type Motif = 'garlic' | 'chilli' | 'leaf' | 'tomato';

const SHAPES: Record<Motif, {body: string; lines: string[]}> = {
	garlic: {
		body: 'M100 30 C 92 55, 40 70, 40 125 C 40 165, 75 180, 100 180 C 125 180, 160 165, 160 125 C 160 70, 108 55, 100 30 Z',
		lines: ['M100 62 C 86 96, 86 150, 100 180', 'M100 62 C 114 96, 114 150, 100 180', 'M72 92 C 56 116, 60 160, 82 177', 'M128 92 C 144 116, 140 160, 118 177'],
	},
	chilli: {
		body: 'M44 62 C 96 40, 162 92, 172 172 C 140 124, 92 94, 40 84 Z',
		lines: ['M42 72 C 30 62, 22 48, 27 32'],
	},
	leaf: {
		body: 'M30 170 C 40 90, 110 30, 175 25 C 170 95, 115 165, 30 170 Z',
		lines: ['M30 170 C 80 120, 130 70, 175 25'],
	},
	tomato: {
		body: 'M100 52 C 150 52, 180 86, 180 122 C 180 160, 145 186, 100 186 C 55 186, 20 160, 20 122 C 20 86, 50 52, 100 52 Z',
		lines: ['M100 54 L 100 30', 'M100 56 C 86 42, 70 44, 60 52', 'M100 56 C 114 42, 130 44, 140 52'],
	},
};

const Silhouette: React.FC<{kind: Motif; color: string; style: React.CSSProperties}> = ({kind, color, style}) => (
	<svg viewBox="0 0 200 200" style={{position: 'absolute', ...style}}>
		<path d={SHAPES[kind].body} fill={color} />
	</svg>
);

const Doodle: React.FC<{kind: Motif; fill: string; stroke: string; progress: number; style: React.CSSProperties}> = ({
	kind,
	fill,
	stroke,
	progress,
	style,
}) => {
	const fillO = interpolate(progress, [0.6, 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const dash = {pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - progress};
	return (
		<svg viewBox="0 0 200 200" style={{position: 'absolute', overflow: 'visible', ...style}}>
			<path d={SHAPES[kind].body} fill={fill} fillOpacity={fillO} stroke={stroke} strokeWidth={7} strokeLinejoin="round" {...dash} />
			{SHAPES[kind].lines.map((d) => (
				<path key={d} d={d} fill="none" stroke={stroke} strokeWidth={6} strokeLinecap="round" {...dash} />
			))}
		</svg>
	);
};

// Slow noise drift for doodles so the cards never sit dead still.
const drift = (seed: string, f: number, amp = 12) =>
	`translate(${noise2D(seed, f * 0.012, 0) * amp}px, ${noise2D(seed, 0, f * 0.012) * amp}px) rotate(${noise2D(seed, f * 0.01, 7) * 6}deg)`;

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

// Tilted ribbon tag: the bar wipes in from the left and settles into its tilt, the
// letters pop up from inside the bar one after another, then a light shine sweeps across.
const Ribbon: React.FC<{
	text: string;
	color: string;
	x: number;
	y: number;
	size: number;
	rotate: number;
	f: number;
	start: number;
}> = ({text, color, x, y, size, rotate, f, start}) => {
	const bar = tween(f, [start, start + 8], [0, 1]);
	const tilt = tween(f, [start, start + 14], [rotate - 10, rotate], POP);
	const shine = linear(f, [start + 24, start + 38], [-60, 140]);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${tilt}deg)`}}>
			<div
				style={{
					position: 'relative',
					overflow: 'hidden',
					transform: `scaleX(${bar})`,
					transformOrigin: 'left center',
					background: color,
					padding: '6px 46px 0',
					boxShadow: '12px 12px 0 rgba(0,0,0,0.22)',
				}}
			>
				<div style={{fontFamily: DISPLAY, fontSize: size, lineHeight: 1.1, letterSpacing: 3, color: WHITE, whiteSpace: 'nowrap'}}>
					{text.split('').map((ch, i) => {
						const p = tween(f, [start + 5 + i * 2, start + 13 + i * 2], [0, 1], POP);
						return (
							<span
								key={i}
								style={{
									display: 'inline-block',
									opacity: Math.min(1, p * 2),
									transform: `translateY(${(1 - p) * 70}px) scale(${0.5 + 0.5 * p})`,
								}}
							>
								{ch === ' ' ? ' ' : ch}
							</span>
						);
					})}
				</div>
				<div
					style={{
						position: 'absolute',
						top: 0,
						bottom: 0,
						left: `${shine}%`,
						width: '40%',
						transform: 'skewX(-20deg)',
						background: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0) 100%)',
					}}
				/>
			</div>
		</div>
	);
};

// Stripe wipe in brand green + chilli red, skewed and motion-blurred. Centred on a bar
// line; the screen is fully covered at the midpoint, which is when the scene switches.
const STRIPES = [
	{w: 620, c: GREEN},
	{w: 380, c: RED},
	{w: 700, c: GREEN},
	{w: 300, c: RED},
	{w: 600, c: GREEN},
];
const STRIPE_W = STRIPES.reduce((sum, st) => sum + st.w, 0);
const WIPE = 14;

const Wipe: React.FC = () => {
	const f = useCurrentFrame();
	const x = tween(f, [0, WIPE], [WIDTH + 250, -STRIPE_W - 250], Easing.bezier(0.45, 0, 0.55, 1));
	return (
		<div style={{position: 'absolute', top: 0, left: x, height: HEIGHT, display: 'flex', transform: 'skewX(-12deg)'}}>
			{STRIPES.map((st, i) => (
				<div key={i} style={{width: st.w, height: '100%', background: st.c}} />
			))}
		</div>
	);
};

// Soft steam wisps drifting up off a hot plate.
const Steam: React.FC<{cx: number; cy: number; f: number; seed: string}> = ({cx, cy, f, seed}) => {
	const fadeIn = tween(f, [10, 22], [0, 1]);
	return (
		<svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', left: 0, top: 0, filter: 'blur(9px)'}}>
			{[-70, 0, 70].map((dx, i) => {
				const cycle = 46;
				const t = ((f + i * 15) % cycle) / cycle;
				const baseY = cy + 60 - t * 300;
				const pts = Array.from({length: 7}, (_, k) => {
					const y = baseY - k * 34;
					const x = cx + dx + noise2D(`${seed}-${i}`, k * 0.35, (f + i * 40) * 0.025) * 34;
					return `${k === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
				}).join(' ');
				return (
					<path
						key={dx}
						d={pts}
						fill="none"
						stroke={WHITE}
						strokeWidth={24}
						strokeLinecap="round"
						strokeLinejoin="round"
						opacity={Math.sin(Math.PI * t) * 0.3 * fadeIn}
					/>
				);
			})}
		</svg>
	);
};

// Fine animated film grain over the whole reel for a printed-poster texture.
const Grain: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', left: 0, top: 0, opacity: 0.1, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
			<filter id="grain">
				<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 60} stitchTiles="stitch" />
				<feColorMatrix type="saturate" values="0" />
			</filter>
			<rect width="100%" height="100%" filter="url(#grain)" />
		</svg>
	);
};

// ---------------------------------------------------------------------------
// Hero beats: split colour field, jar slides left out of the seam, plate slides
// right out of it and turns slowly, steam, tonal ingredient silhouette, ribbon
// word, spinning price sticker, slow push-in on the whole beat.
// ---------------------------------------------------------------------------

type Hero = {
	key: string;
	pack: string;
	plate: string;
	left: string;
	right: string;
	shade: string;
	accent: string;
	word: string;
	price: string;
	weight: string;
	jar: 'tall' | 'squat';
	motif: Motif;
};

// Field colours are taken from each jar's own label. The words read across the beats:
// "Skip the takeaway order tonight".
const HEROES: Hero[] = [
	{key: 'manchurian', pack: 'packs/manchurian.png', plate: 'plates/manchurian.png', left: '#0B6C78', right: '#35B5C4', shade: '#085762', accent: RED, word: 'SKIP', price: '340', weight: '240 g', jar: 'tall', motif: 'garlic'},
	{key: 'schezwan', pack: 'packs/schezwan.png', plate: 'plates/schezwan.png', left: '#B81E24', right: '#F3E9CF', shade: '#8E1419', accent: GREEN, word: 'THE', price: '250', weight: '240 g', jar: 'tall', motif: 'chilli'},
	{key: 'kungpao', pack: 'packs/kungpao.png', plate: 'plates/kungpao.png', left: '#3B2418', right: '#F2C9A0', shade: '#291710', accent: RED, word: 'TAKEAWAY', price: '310', weight: '240 g', jar: 'tall', motif: 'leaf'},
	{key: 'salsa', pack: 'packs/salsa.png', plate: 'plates/salsa.png', left: '#22384A', right: '#F2B53A', shade: '#172836', accent: RED, word: 'ORDER', price: '261', weight: '325 g', jar: 'squat', motif: 'chilli'},
	{key: 'arrabbiata', pack: 'packs/arrabbiata.png', plate: 'plates/arrabbiata.png', left: '#1B2D52', right: '#9CCDEB', shade: '#121F3A', accent: RED, word: 'TONIGHT', price: '270', weight: '325 g', jar: 'squat', motif: 'tomato'},
];

const SEAM = 470;
const PLATE_CENTRE_Y = 880;
// Tall 240 g jars stand 820 px; the squat 325 g jars are sized by width instead.
// Both are centred on the plate, and the sticker sits on the jar's cap.
const jarBox = (jar: Hero['jar']) => {
	const h = jar === 'tall' ? 820 : Math.round(450 / (713 / 894));
	const w = jar === 'tall' ? Math.round((h * 493) / 1152) : 450;
	const top = PLATE_CENTRE_Y - h / 2;
	return {w, h, top, left: Math.round((SEAM - w) / 2), stickerY: top + 30};
};
const PLATE = 900;
const PLATE_LEFT = 10; // relative to the seam
const PLATE_TOP = 430;
// The ribbon word sits in the band under the jar and plate, never across the label face.
const RIBBON_Y = 1400;
const STICKER_X = 440;
const SHADOW = 'drop-shadow(0 28px 36px rgba(0,0,0,0.35))';

const PriceSticker: React.FC<{price: string; weight: string; accent: string; y: number; f: number}> = ({price, weight, accent, y: STICKER_Y, f}) => {
	const pop = tween(f, [18, 28], [0, 1], POP);
	const spin = tween(f, [18, 30], [-100, 8]);
	const burst = tween(f, [24, 32], [0, 1]);
	return (
		<>
			<div
				style={{
					position: 'absolute',
					left: STICKER_X,
					top: STICKER_Y,
					width: 200,
					height: 200,
					borderRadius: '50%',
					background: WHITE,
					boxShadow: `0 0 0 8px ${accent}, 0 18px 30px rgba(0,0,0,0.3)`,
					transform: `translate(-50%, -50%) rotate(${spin}deg) scale(${pop})`,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				<div style={{display: 'flex', alignItems: 'baseline', color: RED}}>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 50, marginRight: 2}}>₹</span>
					<span style={{fontFamily: DISPLAY, fontSize: 92, lineHeight: 1}}>{price}</span>
				</div>
				<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, color: CHARCOAL, marginTop: 2}}>{weight}</div>
			</div>
			{/* burst strokes off the sticker's upper right */}
			<div style={{position: 'absolute', left: STICKER_X + 92, top: STICKER_Y - 96}}>
				{[-58, -24, 10].map((deg, i) => (
					<div
						key={deg}
						style={{
							position: 'absolute',
							left: i * 30,
							top: 0,
							width: 9,
							height: 46 - i * 6,
							borderRadius: 5,
							background: accent,
							transformOrigin: 'bottom center',
							transform: `rotate(${deg + 30}deg) scaleY(${burst})`,
						}}
					/>
				))}
			</div>
		</>
	);
};

const HeroBeat: React.FC<{h: Hero; dur: number}> = ({h, dur}) => {
	const f = useCurrentFrame();
	const jar = jarBox(h.jar);
	const push = linear(f, [0, dur], [1, 1.04]);
	const jarX = tween(f, [0, 11], [SEAM - jar.left + 10, 0]);
	const plateX = tween(f, [1, 12], [-(PLATE_LEFT + PLATE + 10), 0]);
	const plateTurn = linear(f, [0, dur], [-6, 6]);
	const motif = tween(f, [5, 16], [0, 1]);
	const motifTurn = linear(f, [0, dur], [-16, -8]);

	return (
		<AbsoluteFill style={{background: `linear-gradient(to right, ${h.left} 0px, ${h.left} ${SEAM}px, ${h.right} ${SEAM}px, ${h.right} 100%)`}}>
			<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 45%'}}>
				<Silhouette
					kind={h.motif}
					color={h.shade}
					style={{left: -45, top: 190, width: 560, height: 560, opacity: motif, transform: `rotate(${motifTurn}deg) scale(${0.9 + 0.1 * motif})`}}
				/>
				{/* plate: slides right out of the seam, then keeps turning slowly */}
				<div style={{position: 'absolute', left: SEAM, top: 0, width: WIDTH - SEAM, height: HEIGHT, overflow: 'hidden'}}>
					<Img
						src={file(h.plate)}
						style={{
							position: 'absolute',
							left: PLATE_LEFT,
							top: PLATE_TOP,
							width: PLATE,
							height: PLATE,
							objectFit: 'contain',
							transform: `translateX(${plateX}px) rotate(${plateTurn}deg)`,
							filter: SHADOW,
						}}
					/>
				</div>
				<Steam cx={SEAM + PLATE_LEFT + PLATE / 2 - 20} cy={PLATE_TOP + PLATE / 2} f={f} seed={h.key} />
				{/* jar: slides left out of the seam (real pack photo, moved only) */}
				<div style={{position: 'absolute', left: 0, top: 0, width: SEAM, height: HEIGHT, overflow: 'hidden'}}>
					<Img
						src={file(h.pack)}
						style={{position: 'absolute', left: jar.left, top: jar.top, width: jar.w, height: jar.h, transform: `translateX(${jarX}px)`, filter: SHADOW}}
					/>
				</div>
				<Ribbon text={h.word} color={h.accent} x={SEAM} y={RIBBON_Y} size={150} rotate={-6} f={f} start={10} />
				<PriceSticker price={h.price} weight={h.weight} accent={h.accent} y={jar.stickerY} f={f} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------------------
// Range beat: WITH / greendipz / SAUCES over a two-step podium. The three hero
// jars stand on the back step, evenly spaced; Salsa and Arrabbiata stand on the
// front step in the gaps. The front jars only overlap the plain glass at the
// base of the back jars, so all five labels read in full.
// ---------------------------------------------------------------------------

const BACK_BASE = 1190;
const FRONT_BASE = 1460;
const BACK_H = 520;
const FRONT_H = 330;
const backW = Math.round((BACK_H * 493) / 1152);
const frontW = Math.round((FRONT_H * 713) / 894);

const BACK_JARS = [
	{src: 'packs/manchurian.png', cx: 540 - (backW + 40), delay: 8},
	{src: 'packs/kungpao.png', cx: 540 + (backW + 40), delay: 11},
	{src: 'packs/schezwan.png', cx: 540, delay: 14},
];
const FRONT_JARS = [
	{src: 'packs/salsa.png', cx: 400, from: -1, delay: 20},
	{src: 'packs/arrabbiata.png', cx: 680, from: 1, delay: 22},
];

const Step: React.FC<{top: number; height: number; width: number; face: string; lip: string; rise: number}> = ({top, height, width, face, lip, rise}) => (
	<div
		style={{
			position: 'absolute',
			left: (WIDTH - width) / 2,
			top: top - 24,
			width,
			height: height + 24,
			transform: `translateY(${(1 - rise) * 600}px)`,
			boxShadow: '0 30px 50px rgba(0,0,0,0.18)',
		}}
	>
		<div style={{height: 24, background: lip, borderRadius: '14px 14px 0 0'}} />
		<div style={{height, background: `linear-gradient(rgba(0,0,0,0) 25%, rgba(0,0,0,0.2) 100%), ${face}`}} />
	</div>
);

const RangeBeat: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const push = linear(f, [0, dur], [1, 1.03]);
	const withO = tween(f, [2, 10], [0, 1]);
	const logo = tween(f, [4, 16], [0, 1], POP);

	return (
		<AbsoluteFill style={{background: MINT}}>
			<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 55%'}}>
				<Doodle kind="chilli" fill={RED} stroke={RED} progress={tween(f, [26, 42], [0, 1])} style={{left: 50, top: 420, width: 150, height: 150, transform: `rotate(-20deg) ${drift('rc', f)}`}} />
				<Doodle kind="garlic" fill={WHITE} stroke={CHARCOAL} progress={tween(f, [30, 46], [0, 1])} style={{left: 880, top: 250, width: 130, height: 130, transform: `rotate(12deg) ${drift('rg', f)}`}} />
				<Doodle kind="leaf" fill={GREEN} stroke={GREEN} progress={tween(f, [34, 50], [0, 1])} style={{left: 890, top: 520, width: 120, height: 120, transform: drift('rl', f)}} />

				<Step top={BACK_BASE} height={FRONT_BASE - BACK_BASE} width={860} face={GREEN} lip="#7EDB72" rise={tween(f, [0, 12], [0, 1])} />
				{BACK_JARS.map((j) => {
					// Falls in from fully off-screen, lands on the step, one small hop upward.
					// The hop never dips below the step, so a jar never sinks into the podium.
					const fall = tween(f, [j.delay, j.delay + 10], [-1400, 0], Easing.in(Easing.quad));
					const hop = -28 * Math.sin(Math.PI * interpolate(f, [j.delay + 10, j.delay + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
					const y = fall + hop;
					return (
						<Img
							key={j.src}
							src={file(j.src)}
							style={{position: 'absolute', left: j.cx - backW / 2, top: BACK_BASE - BACK_H, width: backW, height: BACK_H, transform: `translateY(${y}px)`, filter: SHADOW}}
						/>
					);
				})}
				<Step top={FRONT_BASE} height={90} width={760} face="#168A0B" lip="#4CC23E" rise={tween(f, [3, 15], [0, 1])} />
				{FRONT_JARS.map((j) => {
					const x = tween(f, [j.delay, j.delay + 12], [j.from * 700, 0]);
					return (
						<Img
							key={j.src}
							src={file(j.src)}
							style={{position: 'absolute', left: j.cx - frontW / 2, top: FRONT_BASE - FRONT_H, width: frontW, height: FRONT_H, transform: `translateX(${x}px)`, filter: SHADOW}}
						/>
					);
				})}

				{/* text sits above the jars, so the falling jars pass behind the logo */}
				<div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', opacity: withO, fontFamily: DISPLAY, fontSize: 80, color: GREEN, letterSpacing: 4}}>WITH</div>
				<Img
					src={file('logo.png')}
					style={{position: 'absolute', left: (WIDTH - 340) / 2, top: 292, width: 340, height: Math.round((340 * 369) / 642), transform: `scale(${logo})`}}
				/>
				<Ribbon text="SAUCES" color={RED} x={WIDTH / 2} y={560} size={120} rotate={-5} f={f} start={18} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------------------
// End card: SHOP NOW / ON biomart.in (Protocol 10 website CTA, no full stop).
// ---------------------------------------------------------------------------

const EndCard: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const push = linear(f, [0, dur], [1, 1.03]);
	const lineO = tween(f, [26, 36], [0, 1]);
	const lineY = tween(f, [26, 38], [24, 0]);
	const swoosh = tween(f, [34, 48], [0, 1]);

	return (
		<AbsoluteFill style={{background: BLUE}}>
			<AbsoluteFill style={{transform: `scale(${push})`}}>
				<Doodle kind="chilli" fill={RED} stroke={WHITE} progress={tween(f, [4, 22], [0, 1])} style={{left: 90, top: 1170, width: 230, height: 230, transform: `rotate(-12deg) ${drift('ec', f, 16)}`}} />
				<Doodle kind="garlic" fill={WHITE} stroke="#1B4F8C" progress={tween(f, [8, 26], [0, 1])} style={{left: 740, top: 1160, width: 230, height: 230, transform: drift('eg', f, 16)}} />
				<Doodle kind="leaf" fill={GREEN} stroke={WHITE} progress={tween(f, [6, 24], [0, 1])} style={{left: 800, top: 560, width: 150, height: 150, transform: `rotate(18deg) ${drift('el', f, 16)}`}} />

				<Ribbon text="SHOP NOW" color={RED} x={WIDTH / 2} y={880} size={150} rotate={-5} f={f} start={12} />
				<div style={{position: 'absolute', top: 1010, width: '100%', textAlign: 'center', opacity: lineO, transform: `translateY(${lineY}px)`}}>
					<span style={{fontFamily: DISPLAY, fontSize: 70, color: WHITE, letterSpacing: 3}}>ON </span>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 70, color: MINT}}>biomart.in</span>
				</div>
				{/* hand-drawn underline under the domain */}
				<svg width={440} height={50} viewBox="0 0 440 50" style={{position: 'absolute', left: 362, top: 1098, overflow: 'visible'}}>
					<path d="M6 30 C 110 12, 250 40, 432 14" fill="none" stroke={GREEN} strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - swoosh} />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// Small logo, locked top-centre through the hero beats and the end card
// (the range beat carries its own big logo). Sits above the wipes, like the reference.
const TopLogo: React.FC = () => {
	const f = useCurrentFrame();
	const out = linear(f, [RANGE_AT - 4, RANGE_AT], [1, 0]);
	const back = linear(f, [END_AT, END_AT + 4], [0, 1]);
	const opacity = f < END_AT ? out : back;
	const w = 250;
	return <Img src={file('logo.png')} style={{position: 'absolute', left: (WIDTH - w) / 2, top: 205, width: w, height: Math.round((w * 369) / 642), opacity}} />;
};

// SFX (synthesised, see remotion/tools/synth_sfx.py): a whoosh under the opening slide and
// every stripe wipe, a pop on every sticker, the range logo and the SHOP NOW ribbon.
const WIPE_BARS = [1, 2, 3, 4, HERO_BARS, HERO_BARS + 2];
const WHOOSHES = [0, ...WIPE_BARS.map((n) => barAt(n) - WIPE / 2)];
const POPS = [...HEROES.map((_, i) => barAt(i) + 18), RANGE_AT + 4, END_AT + 12];

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: CHARCOAL}}>
			{HEROES.map((h, i) => {
				const dur = barAt(i + 1) - barAt(i);
				return (
					<Sequence key={h.key} from={barAt(i)} durationInFrames={dur}>
						<CameraMotionBlur shutterAngle={180} samples={6}>
							<HeroBeat h={h} dur={dur} />
						</CameraMotionBlur>
					</Sequence>
				);
			})}
			<Sequence from={RANGE_AT} durationInFrames={END_AT - RANGE_AT}>
				<CameraMotionBlur shutterAngle={180} samples={6}>
					<RangeBeat dur={END_AT - RANGE_AT} />
				</CameraMotionBlur>
			</Sequence>
			<Sequence from={END_AT} durationInFrames={SKIP_TAKEAWAY_DURATION - END_AT}>
				<EndCard dur={SKIP_TAKEAWAY_DURATION - END_AT} />
			</Sequence>

			{WIPE_BARS.map((n) => (
				<Sequence key={n} from={barAt(n) - WIPE / 2} durationInFrames={WIPE + 1}>
					<CameraMotionBlur shutterAngle={200} samples={8}>
						<Wipe />
					</CameraMotionBlur>
				</Sequence>
			))}

			<TopLogo />
			<Grain />

			{/* MiroMaxMusic "Stylish Funk Smooth Party" (Pixabay, no Content ID), cut from its strongest downbeat */}
			<Audio src={file('audio/music.mp3')} trimBefore={Math.round(MUSIC_START_S * FPS)} volume={musicGain} />
			{WHOOSHES.map((at) => (
				<Sequence key={`w${at}`} from={at} durationInFrames={16}>
					<Audio src={file('audio/whoosh.wav')} volume={0.5} />
				</Sequence>
			))}
			{POPS.map((at) => (
				<Sequence key={`p${at}`} from={at} durationInFrames={6}>
					<Audio src={file('audio/pop.wav')} volume={0.55} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
