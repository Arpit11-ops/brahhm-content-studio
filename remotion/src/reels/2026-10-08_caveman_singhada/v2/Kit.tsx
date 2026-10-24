import React, {useMemo} from 'react';
import {Img, interpolate, useCurrentFrame} from 'remotion';
import {VO} from '../vo-timings';
import {clamp, expoOut, lerp, pop, ramp, seeded} from './motion';
import {C, SAFE, T, W, display, marker, sans, shared} from './theme';

/* ------------------------------------------------------------------ */
/* Cut-out: photographic sticker. The torn bone edge is baked offline   */
/* (tools/sticker.py -> *_s.png) so renders stay WebGL-free. x/y are    */
/* the CENTRE. Transforms come in pre-computed; scenes own choreography.*/
/* ------------------------------------------------------------------ */
export const Cut: React.FC<{
	src: string;
	w: number;
	h: number;
	x: number;
	y: number;
	scale?: number;
	rotate?: number;
	opacity?: number;
	edgeWidth?: number; // 0 = raw cut-out (no paper edge)
	torn?: boolean;
	seed?: number;
	shadow?: number;
	z?: number;
}> = ({src, w, h, x, y, scale = 1, rotate = 0, opacity = 1, edgeWidth = 9, shadow = 0.6, z}) => {
	const sticker = edgeWidth > 0;
	return (
		<Img
			src={sticker ? src.replace(/\.png$/, '_s.png') : src}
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
				filter: `drop-shadow(10px 22px 18px rgba(0,0,0,${shadow}))`,
			}}
		/>
	);
};

/* ------------------------------------------------------------------ */
/* The real pack. Uniform scale only, never warped. The shine is a CSS  */
/* light band masked to the pack's own alpha, so it only ever touches   */
/* the pack — no WebGL.                                                  */
/* ------------------------------------------------------------------ */
export const PACK = {w: 913, h: 444}; // padded cut-out size (see asset prep)
export const Pack: React.FC<{
	x: number;
	y: number;
	width: number;
	scale?: number;
	rotate?: number;
	opacity?: number;
	shineAt: number;
}> = ({x, y, width, scale = 1, rotate = 0, opacity = 1, shineAt}) => {
	const f = useCurrentFrame();
	const h = (width * PACK.h) / PACK.w;
	const src = shared('packs/raw_pack_pad.png');
	const sweep = interpolate(f, [shineAt, shineAt + 24], [-60, 160], {...clamp, easing: expoOut});
	return (
		<>
			{/* contact shadow on the ground plane */}
			<div
				style={{
					position: 'absolute',
					left: x - width * 0.42,
					top: y + h * 0.34,
					width: width * 0.84,
					height: 50,
					borderRadius: '50%',
					background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 70%)',
					opacity,
					scale: `${scale} 1`,
					filter: 'blur(6px)',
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
				<Img src={src} style={{width, height: h, filter: 'drop-shadow(0 30px 28px rgba(0,0,0,0.7))'}} />
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 18}%, rgba(255,246,228,0.55) ${sweep}%, rgba(255,255,255,0) ${sweep + 18}%)`,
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
	weight?: number;
	tracking?: number;
	exitAt?: number;
	skew?: boolean;
}> = ({text, start, x, y, size, color = C.bone, width = 900, align = 'left', stagger = 1.6, weight = 900, tracking = -1, exitAt, skew = true}) => {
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
				fontWeight: weight,
				fontSize: size,
				lineHeight: 0.92,
				letterSpacing: tracking,
				color,
				textTransform: 'uppercase',
			}}
		>
			{words.map((word, wi) => (
				<span key={wi} style={{display: 'inline-flex', overflow: 'hidden', paddingBottom: size * 0.06}}>
					{word.split('').map((ch, ci) => {
						const s = start + n++ * stagger;
						const inY = lerp(f, s, s + 16, 105, 0);
						const outY = exitAt === undefined ? 0 : lerp(f, exitAt + ci * 0.8, exitAt + ci * 0.8 + 10, 0, -105);
						return (
							<span
								key={ci}
								style={{
									display: 'inline-block',
									translate: `0 ${inY + outY}%`,
									rotate: skew ? `${lerp(f, s, s + 16, 8, 0)}deg` : undefined,
								}}
							>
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
/* Karaoke caption: the line appears, words light up as they're spoken.*/
/* ------------------------------------------------------------------ */
type Line = keyof typeof VO;
const LINE_TEXT: Partial<Record<Line, string>> = {
	hook: 'It takes four seconds to open a pack of Singhada cookies',
	pond: 'The crop inside grew in a pond, not a field',
	what: 'Singhada is the water chestnut. North Indian farmers harvest it from standing water',
	flour: "It's dried, then milled into a pale fine flour",
	blend: 'Caveman blends that flour with sorghum millet. Neither one has gluten',
	seeds: 'Then four seeds go in. Sesame, sunflower, watermelon, pumpkin',
	butter: 'Baked with real butter. No palm oil',
};

export const Captions: React.FC = () => {
	const f = useCurrentFrame();
	const keys = Object.keys(LINE_TEXT) as Line[];
	return (
		<>
			{keys.map((k) => {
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
							left: 90,
							top: SAFE.captionY,
							width: 900,
							textAlign: 'center',
							fontFamily: sans,
							fontWeight: 600,
							fontSize: 40,
							lineHeight: 1.3,
							opacity: o,
							translate: `0 ${lerp(f, start - 2, start + 8, 14, 0)}px`,
						}}
					>
						{words.map((wd, i) => {
							const t = timing[Math.min(i, timing.length - 1)];
							const spoken = f >= start + Math.round(t.start * 30);
							return (
								<span
									key={i}
									style={{
										color: spoken ? C.bone : 'rgba(243,234,219,0.32)',
										textShadow: '0 2px 18px rgba(0,0,0,0.9)',
									}}
								>
									{wd}{' '}
								</span>
							);
						})}
					</div>
				);
			})}
		</>
	);
};

/* ------------------------------------------------------------------ */
/* Cave stroke: a hand-drawn Cave Red leader, double-pass dry brush,   */
/* with a dot where it lands.                                          */
/* ------------------------------------------------------------------ */
export const Stroke: React.FC<{d: string; start: number; dur?: number; end?: [number, number]; width?: number; color?: string}> = ({
	d,
	start,
	dur = 14,
	end,
	width = 6,
	color = C.red,
}) => {
	const f = useCurrentFrame();
	const p = lerp(f, start, start + dur, 0, 1);
	return (
		<svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
			<path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
			<path
				d={d}
				fill="none"
				stroke={color}
				strokeOpacity={0.45}
				strokeWidth={width * 0.45}
				strokeLinecap="round"
				pathLength={1}
				strokeDasharray="1 1"
				strokeDashoffset={1 - p}
				transform="translate(3 -2)"
			/>
			{end ? <circle cx={end[0]} cy={end[1]} r={width * 1.6 * pop(f, start + dur - 2)} fill={color} /> : null}
		</svg>
	);
};

/* ------------------------------------------------------------------ */
/* Marker note: Permanent Marker in Cave Red, written on left → right. */
/* ------------------------------------------------------------------ */
export const Note: React.FC<{text: string; start: number; x: number; y: number; size?: number; rotate?: number; color?: string; dur?: number}> = ({
	text,
	start,
	x,
	y,
	size = 46,
	rotate = -4,
	color = C.bone, // chalk on a cave wall — red marker on near-black lacked contrast
	dur = 16,
}) => {
	const f = useCurrentFrame();
	const p = lerp(f, start, start + dur, 0, 100);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				fontFamily: marker,
				fontSize: size,
				color,
				rotate: `${rotate}deg`,
				whiteSpace: 'nowrap',
				clipPath: `inset(-20% ${100 - p}% -20% -5%)`,
				textShadow: '0 2px 12px rgba(0,0,0,0.6)',
			}}
		>
			{text}
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Label: small-caps tag, bone on a torn black chip.                   */
/* ------------------------------------------------------------------ */
export const Tag: React.FC<{text: string; start: number; x: number; y: number; size?: number; color?: string; bg?: string; rotate?: number}> = ({
	text,
	start,
	x,
	y,
	size = 34,
	color = C.bone,
	bg = 'rgba(11,8,7,0.82)',
	rotate = 0,
}) => {
	const f = useCurrentFrame();
	const s = pop(f, start, {damping: 13});
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				padding: `${size * 0.22}px ${size * 0.45}px`,
				background: bg,
				fontFamily: display,
				fontWeight: 800,
				fontSize: size,
				letterSpacing: 2.5,
				color,
				textTransform: 'uppercase',
				whiteSpace: 'nowrap',
				scale: `${s}`,
				transformOrigin: 'left center',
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
/* Ink stamp: slams down with overshoot and a few frames of shake.     */
/* ------------------------------------------------------------------ */
export const Stamp: React.FC<{text: string; start: number; x: number; y: number; size?: number; rotate?: number}> = ({
	text,
	start,
	x,
	y,
	size = 150,
	rotate = -7,
}) => {
	const f = useCurrentFrame();
	const s = interpolate(pop(f, start, {damping: 9, stiffness: 220, mass: 0.6}), [0, 1], [2.2, 1]);
	const shake = f >= start + 4 && f < start + 12 ? (seeded(f * 31)() - 0.5) * 12 : 0;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				translate: `-50% -50%`,
				rotate: `${rotate}deg`,
				scale: s,
				opacity: ramp(f, start, start + 3),
				marginLeft: shake,
				marginTop: shake * 0.6,
			}}
		>
			<svg width="0" height="0" style={{position: 'absolute'}}>
				<filter id="ink">
					<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
					<feDisplacementMap in="SourceGraphic" scale="9" />
				</filter>
			</svg>
			<div
				style={{
					filter: 'url(#ink)',
					border: `${size * 0.06}px solid ${C.red}`,
					outline: `${size * 0.02}px solid ${C.red}`,
					outlineOffset: size * 0.05,
					padding: `${size * 0.04}px ${size * 0.18}px ${size * 0.02}px`,
					fontFamily: display,
					fontWeight: 900,
					fontSize: size,
					lineHeight: 1,
					letterSpacing: 2,
					color: C.red,
					whiteSpace: 'nowrap',
					background: 'rgba(11,8,7,0.35)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Ripples: perspective-flattened rings expanding from a point.        */
/* ------------------------------------------------------------------ */
export const Ripples: React.FC<{x: number; y: number; start: number; rings?: number; maxR?: number; flatten?: number}> = ({
	x,
	y,
	start,
	rings = 5,
	maxR = 560,
	flatten = 0.42,
}) => {
	const f = useCurrentFrame();
	return (
		<svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
			{new Array(rings).fill(0).map((_, i) => {
				const s = start + i * 7;
				const p = lerp(f, s, s + 70, 0, 1);
				if (f < s) return null;
				return (
					<ellipse
						key={i}
						cx={x}
						cy={y}
						rx={p * maxR}
						ry={p * maxR * flatten}
						fill="none"
						stroke={i === 0 ? C.red : C.bone}
						strokeWidth={i === 0 ? 5 : 2.5}
						opacity={(1 - p) * (i === 0 ? 0.95 : 0.55)}
					/>
				);
			})}
		</svg>
	);
};

/* ------------------------------------------------------------------ */
/* Stopwatch ring: completes one circle, then collapses to a red drop. */
/* ------------------------------------------------------------------ */
export const Stopwatch: React.FC<{x: number; y: number; r: number; start: number; dur: number; collapseAt: number; fallTo: number}> = ({
	x,
	y,
	r,
	start,
	dur,
	collapseAt,
	fallTo,
}) => {
	const f = useCurrentFrame();
	const p = lerp(f, start, start + dur, 0, 1, (t) => t); // linear: it's a clock
	const collapse = ramp(f, collapseAt, collapseAt + 10);
	const rr = r * (1 - collapse * 0.97);
	const fall = lerp(f, collapseAt + 10, collapseAt + 24, 0, fallTo - y, (t) => t * t);
	const ticks = 12;
	return (
		<svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
			<g transform={`translate(0 ${fall})`} opacity={ramp(f, start - 4, start + 4)}>
				{new Array(ticks).fill(0).map((_, i) => {
					const a = (i / ticks) * Math.PI * 2 - Math.PI / 2;
					const lit = p >= i / ticks;
					return (
						<line
							key={i}
							x1={x + Math.cos(a) * (rr + 14)}
							y1={y + Math.sin(a) * (rr + 14)}
							x2={x + Math.cos(a) * (rr + 30)}
							y2={y + Math.sin(a) * (rr + 30)}
							stroke={lit ? C.red : 'rgba(243,234,219,0.25)'}
							strokeWidth={5}
							strokeLinecap="round"
							opacity={1 - collapse}
						/>
					);
				})}
				<circle cx={x} cy={y} r={rr} fill="none" stroke="rgba(243,234,219,0.18)" strokeWidth={6} opacity={1 - collapse} />
				<circle
					cx={x}
					cy={y}
					r={rr}
					fill={collapse > 0.85 ? C.red : 'none'}
					stroke={C.red}
					strokeWidth={10}
					strokeLinecap="round"
					pathLength={1}
					strokeDasharray="1 1"
					strokeDashoffset={1 - p}
					transform={`rotate(-90 ${x} ${y})`}
				/>
			</g>
		</svg>
	);
};

/* ------------------------------------------------------------------ */
/* Particles: seeded burst with gravity (flour puff, seed sprinkle).   */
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
	blur?: number;
	shape?: 'dot' | 'seed';
}> = ({x, y, start, count = 40, spread = 9, up = 10, gravity = 0.45, life: L = 40, colors = [C.bone], size = [4, 10], seed = 1, blur = 0, shape = 'dot'}) => {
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
				const px = x + p.vx * t;
				const py = y + p.vy * t + 0.5 * gravity * t * t;
				const o = interpolate(t, [0, 4, L * 0.7, L], [0, 1, 0.8, 0], clamp);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: px,
							top: py,
							width: shape === 'seed' ? p.s * 0.55 : p.s,
							height: p.s,
							borderRadius: shape === 'seed' ? '50% 50% 50% 50% / 60% 60% 40% 40%' : '50%',
							background: p.c,
							opacity: o,
							rotate: `${p.rot + p.spin * t}deg`,
							filter: blur ? `blur(${blur}px)` : undefined,
						}}
					/>
				);
			})}
		</>
	);
};

/* ------------------------------------------------------------------ */
/* Counter: number ticks up, Vox hero-number style.                    */
/* ------------------------------------------------------------------ */
export const Counter: React.FC<{to: number; start: number; dur: number; x: number; y: number; size: number; suffix?: string; color?: string}> = ({
	to,
	start,
	dur,
	x,
	y,
	size,
	suffix = '',
	color = C.bone,
}) => {
	const f = useCurrentFrame();
	const v = Math.round(lerp(f, start, start + dur, 0, to));
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				translate: '-50% 0',
				fontFamily: display,
				fontWeight: 900,
				fontSize: size,
				lineHeight: 0.85,
				letterSpacing: -3,
				color,
				fontVariantNumeric: 'tabular-nums',
				whiteSpace: 'nowrap',
				opacity: ramp(f, start - 2, start + 4),
				scale: `${interpolate(pop(f, start), [0, 1], [0.7, 1])}`,
			}}
		>
			{v}
			<span style={{fontSize: size * 0.42, letterSpacing: 0, marginLeft: size * 0.06}}>{suffix}</span>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Light leak, CSS-only: two warm blobs drift across on a bell curve.  */
/* Marks the big transitions without a WebGL context.                  */
/* ------------------------------------------------------------------ */
export const Leak: React.FC<{at: number; dur?: number; from?: [number, number]; to?: [number, number]; strength?: number}> = ({
	at,
	dur = 22,
	from = [-200, 300],
	to = [900, 1500],
	strength = 0.55,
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
				background: `radial-gradient(circle 520px at ${x}px ${y}px, rgba(255,170,90,0.9), rgba(255,120,40,0) 70%), radial-gradient(circle 380px at ${x + 260}px ${y - 180}px, rgba(255,80,40,0.7), rgba(190,26,26,0) 70%)`,
				pointerEvents: 'none',
			}}
		/>
	);
};
