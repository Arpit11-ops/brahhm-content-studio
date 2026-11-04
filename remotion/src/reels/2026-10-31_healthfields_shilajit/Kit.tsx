import {noise2D} from '@remotion/noise';
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import {camera, clamp, expoOut, float, glide, lerp, ramp, seeded} from './motion';
import {SPRITES} from './sprites';
import {C, H, SAFE, T, W, caps, file, sans, serif, wd} from './theme';
import {VO} from './vo-timings';

/* ================================================================== */
/* GROUND + ATMOSPHERE                                                 */
/* ================================================================== */

/** Deep-teal ground with a soft diffused glow (Bible: never black, never a hard spotlight). */
export const Ground: React.FC<{gx?: number; gy?: number; r?: number; i?: number; opacity?: number}> = ({gx = 540, gy = 900, r = 780, i = 1, opacity = 1}) => (
	<AbsoluteFill
		style={{
			opacity,
			background: `radial-gradient(circle ${r}px at ${gx}px ${gy}px, rgba(44,122,110,${0.85 * i}) 0%, rgba(26,107,90,${0.42 * i}) 38%, rgba(0,60,50,0) 72%), linear-gradient(180deg, ${C.deep2} 0%, ${C.deep} 55%, ${C.ink} 100%)`,
		}}
	/>
);

/** Animated film grain + vignette, over everything. */
export const Finish: React.FC = () => {
	const f = useCurrentFrame();
	const r = seeded(f * 7919 + 3);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill
				style={{
					backgroundImage: `url(${file('grain.png')})`,
					backgroundSize: '256px 256px',
					backgroundPosition: `${Math.floor(r() * 256)}px ${Math.floor(r() * 256)}px`,
					mixBlendMode: 'overlay',
					opacity: 0.16,
				}}
			/>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 95% 80% at 50% 46%, rgba(6,32,28,0) 55%, rgba(6,32,28,0.62) 100%)'}} />
		</AbsoluteFill>
	);
};

/** Foreground mineral flecks (parallax plane P4): sparse, blurred, drifting up. */
export const Flecks: React.FC<{count?: number; opacity?: number; seed?: number; camY?: number}> = ({count = 26, opacity = 1, seed = 41, camY = 0}) => {
	const f = useCurrentFrame();
	const parts = useMemo(() => {
		const r = seeded(seed);
		return new Array(count).fill(0).map(() => ({x: r() * W, y: r() * H, s: 2 + r() * 7, sp: 0.2 + r() * 0.6, sway: 6 + r() * 20, ph: r() * 400, d: r(), gold: r() > 0.45}));
	}, [count, seed]);
	if (opacity <= 0.001) return null;
	return (
		<AbsoluteFill style={{pointerEvents: 'none', opacity}}>
			{parts.map((p, i) => {
				const depth = 0.6 + p.d * 1.1;
				const y = ((((p.y - f * p.sp * depth - camY * 1.3 * depth) % (H + 60)) + H + 60) % (H + 60)) - 30;
				const x = p.x + Math.sin((f + p.ph) / 50) * p.sway;
				const tw = 0.55 + 0.45 * Math.sin((f + p.ph) / 23);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: p.s * depth,
							height: p.s * depth,
							borderRadius: '50%',
							background: p.gold ? C.goldHi : C.cream,
							opacity: (0.18 + 0.4 * p.d) * tw,
							filter: `blur(${p.d > 0.7 ? 3 : 1}px)`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/** Drifting mist band (soft horizontal haze). */
export const Mist: React.FC<{y: number; opacity?: number; speed?: number; h?: number}> = ({y, opacity = 0.35, speed = 0.4, h = 260}) => {
	const f = useCurrentFrame();
	const x = ((f * speed) % 600) - 300;
	return (
		<div
			style={{
				position: 'absolute',
				left: -400 + x,
				top: y - h / 2,
				width: W + 800,
				height: h,
				opacity,
				background: `radial-gradient(ellipse 40% 50% at 30% 50%, rgba(156,195,184,0.55), rgba(156,195,184,0) 70%), radial-gradient(ellipse 35% 45% at 72% 55%, rgba(156,195,184,0.45), rgba(156,195,184,0) 70%)`,
				filter: 'blur(18px)',
			}}
		/>
	);
};

/** Soft teal-cream light leak for the big turns. */
export const Leak: React.FC<{at: number; dur?: number; strength?: number}> = ({at, dur = 24, strength = 0.35}) => {
	const f = useCurrentFrame();
	if (f < at - 1 || f > at + dur + 1) return null;
	const p = (f - at) / dur;
	const bell = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI);
	const x = -200 + 1300 * p;
	return (
		<AbsoluteFill
			style={{
				mixBlendMode: 'screen',
				opacity: bell * strength,
				background: `radial-gradient(circle 560px at ${x}px ${700 + 400 * p}px, rgba(255,240,210,0.9), rgba(255,240,210,0) 70%), radial-gradient(circle 420px at ${x + 280}px ${520 + 300 * p}px, rgba(150,220,205,0.75), rgba(150,220,205,0) 70%)`,
			}}
		/>
	);
};

/* ================================================================== */
/* IMAGES                                                              */
/* ================================================================== */

type SpriteSet = keyof typeof SPRITES;
export const spr = (set: SpriteSet, i: number) => SPRITES[set][i];
/** Centred sprite. w sets width, height follows the true aspect. */
export const Sprite: React.FC<{
	set: SpriteSet;
	i: number;
	x: number;
	y: number;
	w: number;
	rotate?: number;
	opacity?: number;
	scale?: number;
	blur?: number;
	shadow?: number;
	style?: React.CSSProperties;
}> = ({set, i, x, y, w, rotate = 0, opacity = 1, scale = 1, blur = 0, shadow = 0.35, style}) => {
	if (opacity <= 0.001 || scale <= 0.001) return null;
	const s = spr(set, i);
	const h = (w * s.h) / s.w;
	return (
		<Img
			src={file(`sprites/${set}/${s.file}`)}
			style={{
				position: 'absolute',
				left: x - w / 2,
				top: y - h / 2,
				width: w,
				height: h,
				rotate: `${rotate}deg`,
				scale: `${scale}`,
				opacity,
				filter: `${blur ? `blur(${blur}px) ` : ''}drop-shadow(0 ${w * 0.05}px ${w * 0.06}px rgba(3,20,17,${shadow}))`,
				...style,
			}}
		/>
	);
};

/** A shine band swept across an image, masked to that image's own alpha. */
export const Shine: React.FC<{src: string; w: number; h: number; at: number; dur?: number; strength?: number}> = ({src, w, h, at, dur = 26, strength = 0.55}) => {
	const f = useCurrentFrame();
	if (f < at || f > at + dur + 2) return null;
	const s = interpolate(f, [at, at + dur], [-40, 140], {...clamp, easing: expoOut});
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				width: w,
				height: h,
				background: `linear-gradient(105deg, rgba(255,255,255,0) ${s - 14}%, rgba(255,250,235,${strength}) ${s}%, rgba(255,255,255,0) ${s + 14}%)`,
				WebkitMaskImage: `url(${src})`,
				WebkitMaskSize: '100% 100%',
				maskImage: `url(${src})`,
				maskSize: '100% 100%',
				mixBlendMode: 'screen',
			}}
		/>
	);
};

/** The real Health Fields jar. Uniform scale only, never warped, never cropped, nothing on the label. */
export const JAR = {w: 1087, h: 1038, src: () => file('packs/jar.png')}; // team-supplied front view (2026-10-31)
export const Jar: React.FC<{x: number; y: number; w: number; opacity?: number; shineAt?: number; shadow?: number}> = ({x, y, w, opacity = 1, shineAt = -999, shadow = 1}) => {
	if (opacity <= 0.001) return null;
	const h = (w * JAR.h) / JAR.w;
	const src = JAR.src();
	return (
		<>
			<div
				style={{
					position: 'absolute',
					left: x - w * 0.52,
					top: y + h * 0.43,
					width: w * 1.04,
					height: h * 0.16,
					borderRadius: '50%',
					background: 'radial-gradient(ellipse at center, rgba(3,18,15,0.7) 0%, rgba(3,18,15,0) 70%)',
					filter: 'blur(6px)',
					opacity: opacity * shadow,
				}}
			/>
			<div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity}}>
				<Img src={src} style={{width: w, height: h, filter: 'drop-shadow(0 22px 24px rgba(3,18,15,0.45))'}} />
				<Shine src={src} w={w} h={h} at={shineAt} />
			</div>
		</>
	);
};

export const SPATULA = {w: 249, h: 754};
export const Spatula: React.FC<{x: number; y: number; w: number; rotate?: number; opacity?: number; shineAt?: number}> = ({x, y, w, rotate = 0, opacity = 1, shineAt = -999}) => {
	if (opacity <= 0.001) return null;
	const h = (w * SPATULA.h) / SPATULA.w;
	const src = file('packs/spatula.png');
	return (
		<div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${rotate}deg`, opacity}}>
			<Img src={src} style={{width: w, height: h, filter: 'drop-shadow(0 14px 14px rgba(3,18,15,0.5))'}} />
			<Shine src={src} w={w} h={h} at={shineAt} strength={0.7} />
		</div>
	);
};

/* ================================================================== */
/* LINE WORK (topographic, trail, leaders)                            */
/* ================================================================== */

type PathRec = {readonly d: string; readonly l: number};

/** Contour field that draws itself level by level and breathes. */
export const Contours: React.FC<{
	paths: readonly PathRec[];
	levels: number;
	progress: number; // 0..1 draw-on
	width?: number;
	opacity?: number;
	color?: string;
	reverse?: boolean; // draw from the top level down (rings: centre outward)
	vw?: number;
	vh?: number;
	style?: React.CSSProperties;
}> = ({paths, levels, progress, width = 2, opacity = 1, color = C.gold, reverse = false, vw = W, vh = H, style}) => {
	const f = useCurrentFrame();
	if (opacity <= 0.001 || progress <= 0) return null;
	const span = 7;
	return (
		<svg width={vw} height={vh} viewBox={`0 0 ${vw} ${vh}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity, ...style}}>
			{paths.map((p, i) => {
				const lvl = reverse ? levels - 1 - p.l : p.l;
				const pi = Math.max(0, Math.min(1, (progress * (levels + span) - lvl) / span));
				if (pi <= 0) return null;
				const breathe = 0.62 + 0.38 * (0.5 + 0.5 * noise2D('topo', p.l * 0.37, f * 0.012));
				const major = p.l % 5 === 0;
				return (
					<path
						key={i}
						d={p.d}
						fill="none"
						stroke={color}
						strokeWidth={major ? width * 1.6 : width}
						strokeOpacity={breathe * (major ? 0.95 : 0.6)}
						strokeLinecap="round"
						strokeLinejoin="round"
						pathLength={1}
						strokeDasharray="1 1"
						strokeDashoffset={1 - expoOut(pi)}
					/>
				);
			})}
		</svg>
	);
};

/** Dashed journey line drawn on through a mask, with a glowing head. */
export const Trail: React.FC<{d: string; progress: number; head?: [number, number] | null; vw?: number; vh?: number}> = ({d, progress, head, vw = W, vh = H}) => {
	if (progress <= 0) return null;
	return (
		<svg width={vw} height={vh} viewBox={`0 0 ${vw} ${vh}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<defs>
				<mask id="trail-mask" maskUnits="userSpaceOnUse" x={-200} y={-200} width={vw + 400} height={vh + 400}>
					<path d={d} fill="none" stroke="#fff" strokeWidth={40} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
				</mask>
				<filter id="trail-glow" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="6" />
				</filter>
			</defs>
			<path d={d} fill="none" stroke={C.goldHi} strokeOpacity={0.35} strokeWidth={14} strokeLinecap="round" mask="url(#trail-mask)" filter="url(#trail-glow)" />
			<path d={d} fill="none" stroke={C.cream} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 18" mask="url(#trail-mask)" />
			{head ? (
				<>
					<circle cx={head[0]} cy={head[1]} r={22} fill={C.goldHi} opacity={0.35} filter="url(#trail-glow)" />
					<circle cx={head[0]} cy={head[1]} r={10} fill={C.cream} />
				</>
			) : null}
		</svg>
	);
};

/** Hairline leader: anchor dot, a line with one elbow, drawn on. */
export const Leader: React.FC<{pts: [number, number][]; start: number; dur?: number; color?: string; width?: number; opacity?: number}> = ({
	pts,
	start,
	dur = 12,
	color = C.cream,
	width = 2.5,
	opacity = 1,
}) => {
	const f = useCurrentFrame();
	if (f < start || opacity <= 0.001) return null;
	const p = lerp(f, start, start + dur, 0, 1);
	const d = 'M' + pts.map((q) => `${q[0]},${q[1]}`).join(' L');
	const a = pts[0];
	const dot = glide(f, start);
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity, pointerEvents: 'none'}}>
			<circle cx={a[0]} cy={a[1]} r={13 * dot} fill="none" stroke={color} strokeOpacity={0.45} strokeWidth={2} />
			<circle cx={a[0]} cy={a[1]} r={6 * dot} fill={color} />
			<path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
		</svg>
	);
};

/** Hand-wobbled ellipse drawn around something (Vox markup, in muted gold). */
export const Ring: React.FC<{cx: number; cy: number; rx: number; ry: number; start: number; dur?: number; color?: string; width?: number; seed?: number; opacity?: number}> = ({
	cx,
	cy,
	rx,
	ry,
	start,
	dur = 16,
	color = C.goldHi,
	width = 5,
	seed = 3,
	opacity = 1,
}) => {
	const f = useCurrentFrame();
	const d = useMemo(() => {
		const r = seeded(seed);
		const n = 64;
		const pts: string[] = [];
		for (let i = 0; i <= n * 1.12; i++) {
			const t = (i / n) * Math.PI * 2 - 0.6;
			const k = 1 + (r() - 0.5) * 0.05 + (i / n) * 0.04;
			pts.push(`${(cx + Math.cos(t) * rx * k).toFixed(1)},${(cy + Math.sin(t) * ry * k).toFixed(1)}`);
		}
		return 'M' + pts.join(' L');
	}, [cx, cy, rx, ry, seed]);
	if (f < start || opacity <= 0.001) return null;
	const p = lerp(f, start, start + dur, 0, 1);
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity}}>
			<path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
		</svg>
	);
};

/** Strike-through line drawn left to right. */
export const Strike: React.FC<{x: number; y: number; w: number; start: number; dur?: number; color?: string; width?: number; exitAt?: number}> = ({x, y, w, start, dur = 10, color = C.goldHi, width = 7, exitAt}) => {
	const f = useCurrentFrame();
	if (f < start) return null;
	const p = lerp(f, start, start + dur, 0, 1);
	const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 10);
	if (out >= 1) return null;
	return <div style={{position: 'absolute', left: x, top: y - width / 2, width: w * p, height: width, background: color, borderRadius: width, rotate: '-2deg', transformOrigin: 'left center', opacity: 1 - out, translate: `0 ${-14 * out}px`}} />;
};

/* ================================================================== */
/* TYPE                                                                */
/* ================================================================== */

export type Word = {text: string; italic?: boolean; color?: string};

/** Serif kinetic headline: each letter rises from behind a mask line, words overlap. */
export const SerifLine: React.FC<{
	words: Word[];
	start: number;
	x: number;
	y: number;
	size: number;
	width?: number;
	align?: 'left' | 'center' | 'right';
	stagger?: number;
	exitAt?: number;
	color?: string;
	weight?: number;
}> = ({words, start, x, y, size, width = 920, align = 'center', stagger = 1.2, exitAt, color = C.cream, weight = 600}) => {
	const f = useCurrentFrame();
	if (f < start - 1) return null;
	let n = 0;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y - size * 0.18,
				width,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
				columnGap: size * 0.24,
				fontFamily: serif,
				fontWeight: weight,
				fontSize: size,
				lineHeight: 1.02,
				letterSpacing: -0.5,
			}}
		>
			{words.map((w, wi) => (
				<span key={wi} style={{display: 'inline-flex', overflow: 'hidden', paddingBottom: size * 0.16, paddingTop: size * 0.22, fontStyle: w.italic ? 'italic' : 'normal', color: w.color ?? color}}>
					{w.text.split('').map((ch, ci) => {
						const s = start + n++ * stagger;
						const inY = lerp(f, s, s + 18, 112, 0);
						const outY = exitAt === undefined ? 0 : lerp(f, exitAt + ci * 0.6, exitAt + ci * 0.6 + 12, 0, -112, camera);
						return (
							<span key={ci} style={{display: 'inline-block', translate: `0 ${inY + outY}%`, whiteSpace: 'pre'}}>
								{ch}
							</span>
						);
					})}
				</span>
			))}
		</div>
	);
};

/** Bold condensed caps label (the poster's callout layer), revealed left to right. */
export const Caps: React.FC<{
	text: string;
	start: number;
	x: number;
	y: number;
	size?: number;
	color?: string;
	align?: 'left' | 'right' | 'center';
	width?: number;
	exitAt?: number;
	tracking?: number;
	opacity?: number;
}> = ({text, start, x, y, size = 56, color = C.cream, align = 'left', width = 600, exitAt, tracking = 2, opacity = 1}) => {
	const f = useCurrentFrame();
	if (f < start || opacity <= 0.001) return null;
	const p = lerp(f, start, start + 14, 0, 100);
	const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 10);
	const clip = align === 'right' ? `inset(-30% -5% -30% ${100 - p}%)` : align === 'center' ? `inset(-30% ${(100 - p) / 2}% -30% ${(100 - p) / 2}%)` : `inset(-30% ${100 - p}% -30% -5%)`;
	return (
		<div
			style={{
				position: 'absolute',
				left: align === 'right' ? x - width : align === 'center' ? x - width / 2 : x,
				top: y,
				width,
				textAlign: align,
				fontFamily: caps,
				fontWeight: 700,
				fontSize: size,
				lineHeight: 1.0,
				letterSpacing: tracking,
				color,
				textTransform: 'uppercase',
				clipPath: clip,
				opacity: opacity * (1 - out),
				translate: `0 ${-14 * out}px`,
			}}
		>
			{text}
		</div>
	);
};

/** Thin outline pill (kicker / CTA), border draws on, text fades up. */
export const Pill: React.FC<{text: string; start: number; cx: number; y: number; size?: number; color?: string; exitAt?: number; font?: 'caps' | 'serif'}> = ({
	text,
	start,
	cx,
	y,
	size = 34,
	color = C.cream,
	exitAt,
	font = 'caps',
}) => {
	const f = useCurrentFrame();
	if (f < start) return null;
	const g = glide(f, start);
	const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 10);
	const widthChars = text.length * size * (font === 'caps' ? 0.52 : 0.5) + size * 2.2;
	const h = size * 2.05;
	return (
		<div style={{position: 'absolute', left: cx - widthChars / 2, top: y, width: widthChars, height: h, opacity: (1 - out) * Math.min(1, g * 1.4)}}>
			<svg width={widthChars} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<rect x={1.5} y={1.5} width={widthChars - 3} height={h - 3} rx={(h - 3) / 2} fill="rgba(6,32,28,0.28)" stroke={C.mist} strokeOpacity={0.85} strokeWidth={2.2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - g} />
			</svg>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontFamily: font === 'caps' ? caps : serif,
					fontWeight: font === 'caps' ? 600 : 500,
					fontSize: size,
					letterSpacing: font === 'caps' ? size * 0.16 : 0.5,
					textTransform: font === 'caps' ? 'uppercase' : 'none',
					color,
					translate: `0 ${lerp(f, start + 3, start + 18, 12, 0)}px`,
					opacity: ramp(f, start + 3, start + 14),
				}}
			>
				{text}
			</div>
		</div>
	);
};

/** Outline stamp that presses in (scale settle, no shake): NO ADDITIVES / NO FILLERS. */
export const Press: React.FC<{text: string; start: number; x: number; y: number; size?: number}> = ({text, start, x, y, size = 58}) => {
	const f = useCurrentFrame();
	if (f < start) return null;
	const g = glide(f, start, 160);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				translate: '-50% -50%',
				scale: interpolate(g, [0, 1], [1.35, 1]),
				opacity: Math.min(1, g * 1.6),
				padding: `${size * 0.16}px ${size * 0.36}px ${size * 0.12}px`,
				border: `3px solid ${C.goldHi}`,
				borderRadius: 6,
				outline: `1.5px solid rgba(227,197,127,0.55)`,
				outlineOffset: 6,
				fontFamily: caps,
				fontWeight: 700,
				fontSize: size,
				letterSpacing: 3,
				textTransform: 'uppercase',
				color: C.cream,
				whiteSpace: 'nowrap',
				background: 'rgba(6,32,28,0.35)',
			}}
		>
			{text}
		</div>
	);
};

/* ================================================================== */
/* CAPTIONS (word-synced, works without sound)                         */
/* ================================================================== */
type Line = keyof typeof VO;
// Caption pages: [line, firstWord, lastWord]. No trailing dots (NO DOTS rule).
const PAGES: [Line, number, number][] = [
	['hook', 0, 3],
	['hook', 4, 6],
	['where', 0, 8],
	['raw', 0, 4],
	['clean', 0, 9],
	['stays', 0, 7],
	['none', 0, 1],
	['none', 2, 3],
	['how', 0, 4],
	['how', 5, 11],
	['dose', 0, 6],
];
const DISPLAY: Partial<Record<string, string>> = {"It's": "It's", fulvic: 'fulvic', impurities: 'impurities'};

export const Captions: React.FC<{hideFrom?: number}> = ({hideFrom = 1e9}) => {
	const f = useCurrentFrame();
	return (
		<>
			{PAGES.map(([k, a, b], pi) => {
				const words = VO[k].words.slice(a, b + 1);
				const start = T[k] + Math.round(words[0].start * 30) - 3;
				const nextPage = PAGES[pi + 1];
				const natural = nextPage && nextPage[0] === k ? T[k] + Math.round(VO[k].words[nextPage[1]].start * 30) - 4 : T[k] + Math.round(words[words.length - 1].end * 30) + 14;
				// never overlap the next page, even across lines
				const nextStart = nextPage ? T[nextPage[0]] + Math.round(VO[nextPage[0]].words[nextPage[1]].start * 30) - 3 : 1e9;
				const hardEnd = Math.min(natural, nextStart - 9);
				if (f < start - 2 || f > hardEnd + 6 || f >= hideFrom) return null;
				const o = Math.min(ramp(f, start - 2, start + 5), 1 - ramp(f, hardEnd, hardEnd + 6));
				return (
					<div
						key={pi}
						style={{
							position: 'absolute',
							left: 70,
							top: SAFE.captionY,
							width: 940,
							textAlign: 'center',
							fontFamily: sans,
							fontWeight: 600,
							fontSize: 40,
							lineHeight: 1.32,
							opacity: o,
							translate: `0 ${lerp(f, start - 2, start + 8, 10, 0)}px`,
						}}
					>
						<span style={{background: 'rgba(6,32,28,0.6)', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '5px 16px', borderRadius: 12}}>
							{words.map((w, i) => {
								const spoken = f >= T[k] + Math.round(w.start * 30);
								const t = (DISPLAY[w.text] ?? w.text).replace(/[.]+$/, '');
								return (
									<span key={i} style={{color: spoken ? C.cream : 'rgba(241,230,207,0.38)'}}>
										{t}
										{i < words.length - 1 ? ' ' : ''}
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

export {wd, float};
