import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SPRITES, SpriteSet} from './sprites';
import {PackKey, asset, clamp, packH, tight} from './theme';

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** Deterministic 0–1 noise so every render places particles identically. */
export const rand = (seed: number) => {
	const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
	return x - Math.floor(x);
};

export const fade = (f: number, start: number, dur = 6) => interpolate(f, [start, start + dur], [0, 1], clamp);

/** Camera shake that decays after an impact frame. Returns a px offset. */
export const shake = (frame: number, impacts: number[], amp = 16) => {
	let x = 0;
	let y = 0;
	for (const at of impacts) {
		const t = frame - at;
		if (t < 0 || t > 14) continue;
		const k = amp * Math.exp(-t / 3.5);
		x += Math.sin(t * 2.9 + at) * k;
		y += Math.cos(t * 3.7 + at) * k * 0.7;
	}
	return {x, y};
};

/** White impact flash. */
export const Flash: React.FC<{at: number; strength?: number}> = ({at, strength = 0.55}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [at, at + 1, at + 6], [0, strength, 0], clamp);
	return <AbsoluteFill style={{background: '#FFFFFF', opacity: o, pointerEvents: 'none'}} />;
};

/** Slowly turning sunburst rays, faded out toward the edges. */
export const Rays: React.FC<{color: string; cx: number; cy: number; start: number}> = ({color, cx, cy, start}) => {
	const frame = useCurrentFrame();
	const rot = (frame - start) * 0.35;
	return (
		<AbsoluteFill
			style={{
				background: `repeating-conic-gradient(from ${rot}deg at ${cx}px ${cy}px, ${color} 0deg 7deg, transparent 7deg 15deg)`,
				WebkitMaskImage: `radial-gradient(circle at ${cx}px ${cy}px, black 0px, black 380px, transparent 900px)`,
				maskImage: `radial-gradient(circle at ${cx}px ${cy}px, black 0px, black 380px, transparent 900px)`,
				opacity: fade(frame, start, 10),
			}}
		/>
	);
};

/** Pop-art halftone dots, strongest at the bottom of the frame. */
export const Halftone: React.FC<{color: string}> = ({color}) => (
	<AbsoluteFill
		style={{
			backgroundImage: `radial-gradient(circle, ${color} 30%, transparent 32%)`,
			backgroundSize: '28px 28px',
			WebkitMaskImage: 'linear-gradient(to bottom, transparent 30%, black 100%)',
			maskImage: 'linear-gradient(to bottom, transparent 30%, black 100%)',
		}}
	/>
);

/** Giant countdown number: springs down from 2x, offset pop-art shadow. */
export const SlamNumber: React.FC<{
	text: string;
	at: number;
	color: string;
	shadow: string;
	left: number;
	top: number;
	size: number;
}> = ({text, at, color, shadow, left, top, size}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < at) return null;
	const s = spring({frame: frame - at, fps, config: {damping: 11, stiffness: 210, mass: 0.7}});
	const scale = 2.3 - 1.3 * s;
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				fontFamily: tight,
				fontWeight: 900,
				fontStyle: 'italic',
				fontSize: size,
				lineHeight: 0.82,
				letterSpacing: -size * 0.06,
				color,
				textShadow: `${size * 0.035}px ${size * 0.035}px 0 ${shadow}`,
				scale: `${scale}`,
				transformOrigin: '30% 60%',
				opacity: interpolate(frame, [at, at + 2], [0, 1], clamp),
			}}
		>
			{text}
		</div>
	);
};

/** Word built letter by letter on a band that wipes in behind it. */
export const LetterWord: React.FC<{
	text: string;
	at: number;
	size: number;
	top: number;
	color: string;
	band: string;
	tilt?: number;
}> = ({text, at, size, top, color, band, tilt = -2.5}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const w = interpolate(frame, [at - 2, at + 9], [0, 1], {...clamp, easing: easeOut});
	const letters = text.split('');
	return (
		<div style={{position: 'absolute', left: 0, top, width: 1080, display: 'flex', justifyContent: 'center', rotate: `${tilt}deg`}}>
			<div style={{position: 'relative', padding: `${size * 0.04}px ${size * 0.22}px`}}>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: band,
						scale: `${w} 1`,
						transformOrigin: 'left center',
						borderRadius: 6,
					}}
				/>
				<div style={{position: 'relative', display: 'flex', whiteSpace: 'pre'}}>
					{letters.map((ch, i) => {
						const t = frame - (at + i * 1.4);
						const s = t < 0 ? 0 : spring({frame: t, fps, config: {damping: 12, stiffness: 240, mass: 0.6}});
						return (
							<span
								key={i}
								style={{
									display: 'inline-block',
									fontFamily: tight,
									fontWeight: 900,
									fontStyle: 'italic',
									fontSize: size,
									lineHeight: 1,
									letterSpacing: -size * 0.02,
									color,
									opacity: t < 0 ? 0 : Math.min(1, s * 1.6),
									translate: `0px ${(1 - s) * size * 0.7}px`,
									rotate: `${(1 - s) * 14}deg`,
								}}
							>
								{ch}
							</span>
						);
					})}
				</div>
			</div>
		</div>
	);
};

/** Reason line: each word pops on its own VO timing. */
export const PopWords: React.FC<{words: {text: string; at: number}[]; top: number; size: number; color: string; highlight?: number; hiColor?: string}> = ({
	words,
	top,
	size,
	color,
	highlight,
	hiColor,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<div
			style={{
				position: 'absolute',
				left: 50,
				top,
				width: 980,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: `0px ${size * 0.26}px`,
			}}
		>
			{words.map((w, i) => {
				const t = frame - w.at;
				const s = t < 0 ? 0 : spring({frame: t, fps, config: {damping: 10, stiffness: 260, mass: 0.5}});
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							fontFamily: tight,
							fontWeight: 800,
							fontSize: size,
							lineHeight: 1.15,
							textShadow: '0 4px 0 rgba(0,0,0,0.22)',
							color: i === highlight && hiColor ? hiColor : color,
							opacity: t < 0 ? 0 : 1,
							scale: `${0.4 + 0.6 * s}`,
							translate: `0px ${(1 - s) * 30}px`,
						}}
					>
						{w.text}
					</span>
				);
			})}
		</div>
	);
};

/**
 * Real pack cut-out that whips in from the side on a spring. Blur tracks the
 * spring's speed, so it reads as motion blur and resolves to a sharp label.
 * Uniform scale only; the label face is never covered or distorted.
 */
export const WhipPack: React.FC<{
	k: PackKey;
	width: number;
	left: number;
	top: number;
	at: number;
	from?: number;
	tilt?: number;
	outline?: string;
}> = ({k, width, left, top, at, from = 900, tilt = -4, outline = '#FFFFFF'}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < at) return null;
	const sp = (f: number) => spring({frame: f - at, fps, config: {damping: 13, stiffness: 150, mass: 0.8}});
	const s = sp(frame);
	const v = Math.abs(sp(frame) - sp(frame - 1)) * from;
	const height = packH(k, width);
	const ring = 7;
	const stroke = [
		`drop-shadow(${ring}px 0 0 ${outline})`,
		`drop-shadow(-${ring}px 0 0 ${outline})`,
		`drop-shadow(0 ${ring}px 0 ${outline})`,
		`drop-shadow(0 -${ring}px 0 ${outline})`,
		`drop-shadow(18px 26px 0 rgba(0,0,0,0.22))`,
	].join(' ');
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				width,
				height,
				translate: `${(1 - s) * from}px 0px`,
				rotate: `${tilt + (1 - s) * 18}deg`,
				filter: `blur(${Math.min(14, v * 0.12).toFixed(2)}px)`,
			}}
		>
			<Img src={asset(`packs/${k}.png`)} style={{width, height, filter: stroke}} />
		</div>
	);
};

/**
 * Ingredient burst from behind the pack. Particles fly out on an exponential
 * ease, keep drifting with a little gravity and spin, and sit on two depths:
 * small and soft behind the pack, large and sharp in front of it.
 */
export const Burst: React.FC<{
	set: SpriteSet;
	at: number;
	cx: number;
	cy: number;
	count: number;
	layer: 'back' | 'front';
	seed: number;
	scale?: number;
	spread?: number;
	/** Particles fade out as they approach this y, keeping the word band clear. */
	avoidY?: number;
}> = ({set, at, cx, cy, count, layer, seed, scale = 1, spread = 1, avoidY = 99999}) => {
	const frame = useCurrentFrame();
	const sprites: readonly {file: string; w: number; h: number}[] = SPRITES[set];
	if (frame < at || sprites.length === 0) return null;
	const t = frame - at;
	const setMax = Math.max(...sprites.map((s) => Math.max(s.w, s.h)));
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: count}, (_, i) => {
				const r = (n: number) => rand(seed * 101 + i * 17 + n);
				const sp = sprites[Math.floor(r(1) * sprites.length)];
				const ang = r(2) * Math.PI * 2;
				const dist = (layer === 'front' ? 380 : 300) * (0.55 + r(3) * 0.8) * spread;
				const out = 1 - Math.exp(-t / 6);
				const drift = t * (0.6 + r(4) * 0.8);
				const x = cx + Math.cos(ang) * (dist * out + drift);
				const y = cy + Math.sin(ang) * (dist * out + drift) * 1.15 + t * t * 0.012;
				const base = (layer === 'front' ? 1.0 : 0.6) * (0.65 + r(5) * 0.6) * scale;
				// Keep relative size inside a sheet (a corn kernel stays smaller than the cob).
				const longSide = Math.max(sp.w, sp.h);
				const k = (170 * base * Math.sqrt(longSide / setMax)) / longSide;
				const rot = r(6) * 360 + t * (r(7) - 0.5) * 9;
				const appear = interpolate(t, [i * 0.25, i * 0.25 + 3], [0, 1], clamp) * interpolate(y, [avoidY - 90, avoidY], [1, 0], clamp);
				return (
					<Img
						key={i}
						src={asset(`v2/sprites/${set}/${sp.file}`)}
						style={{
							position: 'absolute',
							left: x - (sp.w * k) / 2,
							top: y - (sp.h * k) / 2,
							width: sp.w * k,
							height: sp.h * k,
							rotate: `${rot}deg`,
							scale: `${0.3 + 0.7 * appear}`,
							opacity: appear * (layer === 'back' ? 0.92 : 1),
							filter:
								layer === 'back'
									? 'blur(1.6px) drop-shadow(6px 10px 0 rgba(0,0,0,0.12))'
									: 'drop-shadow(10px 16px 0 rgba(0,0,0,0.2))',
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/** Diagonal wipe: reveals children from bottom-left to top-right. */
export const Wipe: React.FC<{at: number; dur?: number; children: React.ReactNode}> = ({at, dur = 9, children}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [at, at + dur], [0, 100], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const mask = p >= 100 ? 'none' : `linear-gradient(to top right, black ${p}%, transparent ${p}%)`;
	return <AbsoluteFill style={{WebkitMaskImage: mask, maskImage: mask}}>{children}</AbsoluteFill>;
};

/** Circular rubber stamp that slams down and settles with a tilt. */
export const Stamp: React.FC<{at: number; left: number; top: number; size: number; color: string; fill?: string; lines: [string, string]}> = ({
	at,
	left,
	top,
	size,
	color,
	fill = 'none',
	lines,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < at) return null;
	const s = spring({frame: frame - at, fps, config: {damping: 10, stiffness: 260, mass: 0.6}});
	const r = size / 2;
	return (
		<div style={{position: 'absolute', left, top, width: size, height: size, scale: `${2.4 - 1.4 * s}`, rotate: `${-14 + (1 - s) * 20}deg`, opacity: Math.min(1, s * 2)}}>
			<svg width={size} height={size}>
				<defs>
					<path id="stampArc" d={`M ${r * 0.24} ${r} A ${r * 0.76} ${r * 0.76} 0 1 1 ${r * 1.76} ${r}`} />
				</defs>
				<circle cx={r} cy={r} r={r - 6} fill={fill} stroke={color} strokeWidth={10} />
				<circle cx={r} cy={r} r={r * 0.6} fill="none" stroke={color} strokeWidth={5} />
				<text fontFamily={tight} fontWeight={900} fontSize={size * 0.118} fill={color} letterSpacing={2}>
					<textPath href="#stampArc" startOffset="50%" textAnchor="middle">
						{lines[0]}
					</textPath>
				</text>
				<text
					x={r}
					y={r + size * 0.055}
					textAnchor="middle"
					fontFamily={tight}
					fontWeight={900}
					fontStyle="italic"
					fontSize={size * 0.16}
					fill={color}
				>
					{lines[1]}
				</text>
			</svg>
		</div>
	);
};

/** Logo on an ivory pill so it reads on every colour world. */
export const LogoPill: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			left: (1080 - 270) / 2,
			top: 64,
			width: 270,
			height: 96,
			borderRadius: 48,
			background: '#FBF5E6',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			boxShadow: '0 8px 0 rgba(0,0,0,0.14)',
		}}
	>
		<Img src={asset('logo.png')} style={{width: 220, height: 69}} />
	</div>
);

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.35}) => (
	<AbsoluteFill
		style={{
			backgroundImage: `url(${asset('grain.png')})`,
			backgroundRepeat: 'repeat',
			opacity,
			mixBlendMode: 'multiply',
			pointerEvents: 'none',
		}}
	/>
);
