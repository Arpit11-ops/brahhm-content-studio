import React, {useMemo} from 'react';
import {Img, interpolate, useCurrentFrame} from 'remotion';
import {A, type AssetName} from './assets';
import {clamp, expoOut, lerp, pop, ramp, seeded} from './motion';
import {C, SAFE, T, W, art, display, file, hand, sans} from './theme';
import {VO} from './vo-timings';

/** Size helper: give a width, get the asset's true-aspect height. */
export const dims = (name: AssetName, w: number) => ({w, h: Math.round((w * A[name].h) / A[name].w)});

/* ------------------------------------------------------------------ */
/* Cut-out sticker. The torn white paper edge is baked offline          */
/* (tools/sticker.py -> *_s.png). x/y are the CENTRE.                   */
/* ------------------------------------------------------------------ */
export const Cut: React.FC<{
	name: AssetName;
	w: number;
	x: number;
	y: number;
	scale?: number;
	rotate?: number;
	opacity?: number;
	sticker?: boolean;
	shadow?: number;
	z?: number;
}> = ({name, w, x, y, scale = 1, rotate = 0, opacity = 1, sticker = true, shadow = 0.22, z}) => {
	const {h} = dims(name, w);
	if (opacity <= 0.001 || scale <= 0.001) return null;
	return (
		<Img
			src={art(`${name}${sticker ? '_s' : ''}.png`)}
			style={{
				position: 'absolute',
				left: x - w / 2,
				top: y - h / 2,
				width: w,
				height: h,
				scale: `${scale}`,
				rotate: `${rotate}deg`,
				opacity,
				zIndex: z,
				filter: `drop-shadow(6px 14px 12px rgba(18,58,49,${shadow}))`,
			}}
		/>
	);
};

/* ------------------------------------------------------------------ */
/* The real packs. Uniform scale only, never warped, never cropped.    */
/* Shine is a light band masked to the pack's own alpha.               */
/* ------------------------------------------------------------------ */
export const PACKS = {
	dream: {w: 1434, h: 2662},
	tulsi: {w: 499, h: 836},
	tummy: {w: 1433, h: 2655},
	liv: {w: 1437, h: 2663},
} as const;
export type PackName = keyof typeof PACKS;
export const packH = (p: PackName, width: number) => (width * PACKS[p].h) / PACKS[p].w;

export const Pack: React.FC<{
	p: PackName;
	x: number;
	y: number;
	width: number;
	scale?: number;
	rotate?: number;
	opacity?: number;
	shineAt?: number;
}> = ({p, x, y, width, scale = 1, rotate = 0, opacity = 1, shineAt = -999}) => {
	const f = useCurrentFrame();
	if (opacity <= 0.001 || scale <= 0.001) return null;
	const h = packH(p, width);
	const src = file(`packs/${p}.png`);
	const sweep = interpolate(f, [shineAt, shineAt + 24], [-60, 160], {...clamp, easing: expoOut});
	return (
		<>
			<div
				style={{
					position: 'absolute',
					left: x - width * 0.45,
					top: y + h * 0.47,
					width: width * 0.9,
					height: 36,
					borderRadius: '50%',
					background: 'radial-gradient(ellipse at center, rgba(18,58,49,0.38) 0%, rgba(18,58,49,0) 70%)',
					opacity,
					scale: `${scale} ${scale}`,
					transformOrigin: `${width * 0.45}px ${-h * 0.47}px`,
					filter: 'blur(4px)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					left: x - width / 2,
					top: y - h / 2,
					width,
					height: h,
					scale: `${scale}`,
					rotate: `${rotate}deg`,
					opacity,
				}}
			>
				<Img src={src} style={{width, height: h, filter: 'drop-shadow(0 18px 18px rgba(18,58,49,0.28))'}} />
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 16}%, rgba(255,255,255,0.6) ${sweep}%, rgba(255,255,255,0) ${sweep + 16}%)`,
						WebkitMaskImage: `url(${src})`,
						WebkitMaskSize: '100% 100%',
						maskImage: `url(${src})`,
						maskSize: '100% 100%',
						mixBlendMode: 'screen',
						opacity: f >= shineAt && f <= shineAt + 26 ? 1 : 0,
					}}
				/>
			</div>
		</>
	);
};

/* ------------------------------------------------------------------ */
/* Kinetic display type: each letter rises from behind a mask line.    */
/* ------------------------------------------------------------------ */
export const Kinetic: React.FC<{
	text: string;
	start: number;
	x: number;
	y: number;
	size: number;
	color?: string;
	width?: number;
	align?: 'left' | 'center' | 'right';
	stagger?: number;
	exitAt?: number;
	tracking?: number;
}> = ({text, start, x, y, size, color = C.ink, width = 900, align = 'left', stagger = 1.5, exitAt, tracking = -1}) => {
	const f = useCurrentFrame();
	const words = text.split(' ');
	let n = 0;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
				columnGap: size * 0.2,
				fontFamily: display,
				fontWeight: 900,
				fontSize: size,
				lineHeight: 0.9,
				letterSpacing: tracking,
				color,
				textTransform: 'uppercase',
			}}
		>
			{words.map((word, wi) => (
				<span key={wi} style={{display: 'inline-flex', overflow: 'hidden', paddingBottom: size * 0.06}}>
					{word.split('').map((ch, ci) => {
						const s = start + n++ * stagger;
						const inY = lerp(f, s, s + 15, 105, 0);
						const outY = exitAt === undefined ? 0 : lerp(f, exitAt + ci * 0.7, exitAt + ci * 0.7 + 10, 0, -105);
						return (
							<span key={ci} style={{display: 'inline-block', translate: `0 ${inY + outY}%`, rotate: `${lerp(f, s, s + 15, 7, 0)}deg`}}>
								{ch}
							</span>
						);
					})}
				</span>
			))}
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Karaoke caption: the line appears, words darken as they're spoken.  */
/* ------------------------------------------------------------------ */
type Line = keyof typeof VO;
const LINE_TEXT: Partial<Record<Line, string>> = {
	hook: 'Look at the logo on any Health Fields box',
	years: 'Since 2003. Twenty three years in organic food',
	four: 'Today that stamp sits on four very different teas',
	dream: 'Dream Infusion is chamomile, ashwagandha and brahmi. No caffeine',
	tulsi: 'The green tea uses three tulsis. Vana, Rama and Krishna',
	tummy: 'Tummy Relax reads like a spice box. Fennel, cumin, ajwain, ginger',
	liv: 'Liv Detox opens with dandelion and milk thistle',
	total: 'Twenty two organic botanicals, in unbleached paper bags',
};
// caption word -> VO word index, where the caption folds "two thousand three" into "2003"
const MAP: Partial<Record<Line, number[]>> = {years: [0, 3, 4, 5, 6, 7, 8, 9]};

export const Captions: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			{(Object.keys(LINE_TEXT) as Line[]).map((k) => {
				const start = T[k];
				const end = start + Math.round(VO[k].duration * 30) + 6;
				if (f < start - 2 || f > end + 6) return null;
				const words = (LINE_TEXT[k] as string).split(' ');
				const timing = VO[k].words;
				const o = Math.min(ramp(f, start - 2, start + 5), 1 - ramp(f, end, end + 6));
				return (
					<div
						key={k}
						style={{
							position: 'absolute',
							left: 70,
							top: SAFE.captionY,
							width: 940,
							textAlign: 'center',
							fontFamily: sans,
							fontWeight: 700,
							fontSize: 40,
							lineHeight: 1.28,
							opacity: o,
							translate: `0 ${lerp(f, start - 2, start + 8, 12, 0)}px`,
						}}
					>
						<span style={{background: 'rgba(251,247,238,0.82)', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '4px 14px', borderRadius: 10}}>
							{words.map((w, i) => {
								const idx = MAP[k]?.[i] ?? i;
								const t = timing[Math.min(idx, timing.length - 1)];
								const spoken = f >= start + Math.round(t.start * 30);
								return (
									<span key={i} style={{color: spoken ? C.ink : 'rgba(18,58,49,0.3)'}}>
										{w}{' '}
									</span>
								);
							})}
						</span>
					</div>
				);
			})}
		</>
	);
};

/* ------------------------------------------------------------------ */
/* Leader stroke: hand-drawn, double pass, with a dot where it lands.  */
/* ------------------------------------------------------------------ */
export const Stroke: React.FC<{d: string; start: number; dur?: number; end?: [number, number]; width?: number; color?: string; opacity?: number}> = ({
	d,
	start,
	dur = 14,
	end,
	width = 5,
	color = C.teal,
	opacity = 1,
}) => {
	const f = useCurrentFrame();
	const p = lerp(f, start, start + dur, 0, 1);
	if (f < start) return null;
	return (
		<svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', opacity}}>
			<path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
			<path d={d} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={width * 0.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} transform="translate(3 -2)" />
			{end ? <circle cx={end[0]} cy={end[1]} r={width * 1.5 * pop(f, start + dur - 2)} fill={color} /> : null}
		</svg>
	);
};

/* ------------------------------------------------------------------ */
/* Dashed journey path (Vox): draws on as a dashed line.               */
/* ------------------------------------------------------------------ */
export const DashPath: React.FC<{id: string; d: string; progress: number; color?: string; width?: number; dash?: string; opacity?: number}> = ({
	id,
	d,
	progress,
	color = C.teal,
	width = 6,
	dash = '4 16',
	opacity = 1,
}) => {
	if (progress <= 0) return null;
	return (
		<svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', opacity}}>
			<defs>
				<mask id={id} maskUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={2320}>
					<path d={d} fill="none" stroke="#fff" strokeWidth={width * 4} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
				</mask>
			</defs>
			<path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} mask={`url(#${id})`} />
		</svg>
	);
};

/* ------------------------------------------------------------------ */
/* Hand note: Caveat, written on left → right.                         */
/* ------------------------------------------------------------------ */
export const Note: React.FC<{text: string; start: number; x: number; y: number; size?: number; rotate?: number; color?: string; dur?: number}> = ({
	text,
	start,
	x,
	y,
	size = 56,
	rotate = -4,
	color = C.red,
	dur = 16,
}) => {
	const f = useCurrentFrame();
	if (f < start) return null;
	const p = lerp(f, start, start + dur, 0, 100);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				fontFamily: hand,
				fontWeight: 700,
				fontSize: size,
				color,
				rotate: `${rotate}deg`,
				whiteSpace: 'nowrap',
				clipPath: `inset(-20% ${100 - p}% -20% -5%)`,
			}}
		>
			{text}
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Label: small-caps tag on a torn teal chip.                          */
/* ------------------------------------------------------------------ */
export const Tag: React.FC<{text: string; start: number; x: number; y: number; size?: number; color?: string; bg?: string; rotate?: number; origin?: string}> = ({
	text,
	start,
	x,
	y,
	size = 34,
	color = C.paper,
	bg = C.teal,
	rotate = 0,
	origin = 'left center',
}) => {
	const f = useCurrentFrame();
	if (f < start) return null;
	const s = pop(f, start, {damping: 13});
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				padding: `${size * 0.2}px ${size * 0.42}px ${size * 0.14}px`,
				background: bg,
				fontFamily: display,
				fontWeight: 800,
				fontSize: size,
				letterSpacing: 2.5,
				color,
				textTransform: 'uppercase',
				whiteSpace: 'nowrap',
				scale: `${s}`,
				transformOrigin: origin,
				rotate: `${rotate}deg`,
				opacity: ramp(f, start, start + 4),
				clipPath: 'polygon(0% 6%, 4% 0%, 38% 4%, 70% 0%, 100% 5%, 98% 50%, 100% 96%, 62% 100%, 30% 95%, 2% 100%, 0% 55%)',
			}}
		>
			{text}
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Ink stamp in Organic Red: slams down with overshoot and a shake.    */
/* ------------------------------------------------------------------ */
export const Stamp: React.FC<{text: string; start: number; x: number; y: number; size?: number; rotate?: number}> = ({text, start, x, y, size = 110, rotate = -7}) => {
	const f = useCurrentFrame();
	if (f < start) return null;
	const s = interpolate(pop(f, start, {damping: 9, stiffness: 220, mass: 0.6}), [0, 1], [2.2, 1]);
	const shake = f >= start + 4 && f < start + 12 ? (seeded(f * 31)() - 0.5) * 10 : 0;
	return (
		<div style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', rotate: `${rotate}deg`, scale: s, opacity: ramp(f, start, start + 3), marginLeft: shake, marginTop: shake * 0.6}}>
			<svg width="0" height="0" style={{position: 'absolute'}}>
				<filter id="ink">
					<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
					<feDisplacementMap in="SourceGraphic" scale="7" />
				</filter>
			</svg>
			<div
				style={{
					filter: 'url(#ink)',
					border: `${size * 0.06}px solid ${C.red}`,
					outline: `${size * 0.02}px solid ${C.red}`,
					outlineOffset: size * 0.05,
					padding: `${size * 0.05}px ${size * 0.18}px ${size * 0.02}px`,
					fontFamily: display,
					fontWeight: 900,
					fontSize: size,
					lineHeight: 1,
					letterSpacing: 2,
					color: C.red,
					whiteSpace: 'nowrap',
					background: 'rgba(251,247,238,0.55)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Particles: seeded burst with gravity (petals, leaf flecks).         */
/* ------------------------------------------------------------------ */
export const Burst: React.FC<{
	x: number;
	y: number;
	start: number;
	count?: number;
	spread?: number;
	up?: number;
	gravity?: number;
	life?: number;
	colors?: string[];
	size?: [number, number];
	seed?: number;
	shape?: 'dot' | 'petal';
}> = ({x, y, start, count = 30, spread = 8, up = 10, gravity = 0.4, life: L = 40, colors = [C.teal], size = [5, 11], seed = 1, shape = 'dot'}) => {
	const f = useCurrentFrame();
	const parts = useMemo(() => {
		const r = seeded(seed);
		return new Array(count).fill(0).map(() => ({
			vx: (r() - 0.5) * spread * 2,
			vy: -up * (0.4 + r() * 0.9),
			s: size[0] + r() * (size[1] - size[0]),
			c: colors[Math.floor(r() * colors.length)],
			rot: r() * 360,
			spin: (r() - 0.5) * 20,
			delay: r() * 6,
		}));
	}, [count, spread, up, seed, colors, size]);
	const t0 = f - start;
	if (t0 < 0 || t0 > L + 10) return null;
	return (
		<>
			{parts.map((p, i) => {
				const t = Math.max(0, t0 - p.delay);
				const o = interpolate(t, [0, 4, L * 0.7, L], [0, 1, 0.85, 0], clamp);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x + p.vx * t,
							top: y + p.vy * t + 0.5 * gravity * t * t,
							width: shape === 'petal' ? p.s * 0.5 : p.s,
							height: shape === 'petal' ? p.s * 1.4 : p.s,
							borderRadius: shape === 'petal' ? '50% 50% 50% 50% / 70% 70% 30% 30%' : '50%',
							background: p.c,
							opacity: o,
							rotate: `${p.rot + p.spin * t}deg`,
						}}
					/>
				);
			})}
		</>
	);
};

/* ------------------------------------------------------------------ */
/* Soft light leak, CSS-only, for the big turns. Warm white, not ember. */
/* ------------------------------------------------------------------ */
export const Leak: React.FC<{at: number; dur?: number; from?: [number, number]; to?: [number, number]; strength?: number}> = ({
	at,
	dur = 22,
	from = [-200, 300],
	to = [900, 1500],
	strength = 0.5,
}) => {
	const f = useCurrentFrame();
	if (f < at - 1 || f > at + dur + 1) return null;
	const p = (f - at) / dur;
	const bell = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI);
	const x = from[0] + (to[0] - from[0]) * p;
	const y = from[1] + (to[1] - from[1]) * p;
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				mixBlendMode: 'screen',
				opacity: bell * strength,
				background: `radial-gradient(circle 520px at ${x}px ${y}px, rgba(255,236,200,0.95), rgba(255,236,200,0) 70%), radial-gradient(circle 380px at ${x + 260}px ${y - 180}px, rgba(160,225,215,0.8), rgba(160,225,215,0) 70%)`,
				pointerEvents: 'none',
			}}
		/>
	);
};
