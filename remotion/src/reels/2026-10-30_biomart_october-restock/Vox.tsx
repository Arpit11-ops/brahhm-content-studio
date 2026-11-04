import {getLength, getPointAtLength} from '@remotion/paths';
import React from 'react';
import {Easing, Img, interpolate, useCurrentFrame} from 'remotion';
import {C, PackKey, asset, clamp, packH, serif, tight} from './theme';

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

export const fade = (f: number, start: number, dur = 8) => interpolate(f, [start, start + dur], [0, 1], clamp);

const rise = (f: number, start: number, from: number, dur = 14) =>
	interpolate(f, [start, start + dur], [from, 0], {...clamp, easing: easeOut});

/**
 * Real pack cut-out with the Vox sticker outline. Enters with a fade and a short
 * rise only: uniform size, no skew, no beat pulse, label never covered.
 */
export const Pack: React.FC<{
	k: PackKey;
	width: number;
	left: number;
	top: number;
	start: number;
	tilt?: number;
	from?: number;
	opacity?: number;
}> = ({k, width, left, top, start, tilt = 0, from = 34, opacity = 1}) => {
	const frame = useCurrentFrame();
	const height = packH(k, width);
	const ring = 6;
	const shadow = [
		`drop-shadow(${ring}px 0 0 ${C.white})`,
		`drop-shadow(-${ring}px 0 0 ${C.white})`,
		`drop-shadow(0 ${ring}px 0 ${C.white})`,
		`drop-shadow(0 -${ring}px 0 ${C.white})`,
		`drop-shadow(0 14px 18px rgba(26,26,26,0.18))`,
	].join(' ');
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				width,
				height,
				opacity: fade(frame, start, 8) * opacity,
				translate: `0px ${rise(frame, start, from)}px`,
				rotate: `${tilt}deg`,
			}}
		>
			<Img src={asset(`packs/${k}.png`)} style={{width, height, filter: shadow}} />
		</div>
	);
};

/** Hollow dashed pouch outline, the "empty slot" the pack fills (Vox milk shelf). */
export const Ghost: React.FC<{left: number; top: number; width: number; height: number; start: number; hideFrom?: number}> = ({
	left,
	top,
	width,
	height,
	start,
	hideFrom,
}) => {
	const frame = useCurrentFrame();
	const out = hideFrom === undefined ? 1 : interpolate(frame, [hideFrom, hideFrom + 6], [1, 0], clamp);
	return (
		<svg
			width={width}
			height={height}
			style={{position: 'absolute', left, top, overflow: 'visible', opacity: fade(frame, start, 8) * out}}
		>
			<rect
				x={3}
				y={3}
				width={width - 6}
				height={height - 6}
				rx={18}
				fill="rgba(26,26,26,0.03)"
				stroke={C.ghost}
				strokeWidth={4}
				strokeDasharray="16 12"
			/>
			<line x1={18} y1={height * 0.09} x2={width - 18} y2={height * 0.09} stroke={C.ghost} strokeWidth={3} strokeDasharray="8 10" />
		</svg>
	);
};

/** Shelf plank that draws on left to right. */
export const Shelf: React.FC<{y: number; start: number; left?: number; width?: number}> = ({y, start, left = 60, width = 960}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [start, start + 14], [0, 1], {...clamp, easing: easeOut});
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top: y,
				width: width * p,
				height: 14,
				background: C.gold,
				borderRadius: 4,
				boxShadow: `0 10px 0 ${C.goldSoft}`,
			}}
		/>
	);
};

/** Giant heavy italic caps, word by word — the Vox "MARKET BASKET" treatment. */
export const Caps: React.FC<{text: string; start: number; top: number; size: number; color?: string}> = ({
	text,
	start,
	top,
	size,
	color = C.ink,
}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				top,
				width: 1080,
				textAlign: 'center',
				fontFamily: tight,
				fontWeight: 900,
				fontStyle: 'italic',
				fontSize: size,
				lineHeight: 0.9,
				letterSpacing: -4,
				color,
				opacity: fade(frame, start, 6),
				translate: `0px ${rise(frame, start, 26, 12)}px`,
			}}
		>
			{text}
		</div>
	);
};

/** Market-green highlighter band that wipes in behind a word. */
export const Highlight: React.FC<{
	children: React.ReactNode;
	start: number;
	left: number;
	top: number;
	size: number;
	font?: 'tight' | 'serif';
	ink?: string;
	band?: string;
	tilt?: number;
	italic?: boolean;
}> = ({children, start, left, top, size, font = 'tight', ink = C.white, band = C.green, tilt = -1.2, italic = true}) => {
	const frame = useCurrentFrame();
	const w = interpolate(frame, [start, start + 11], [0, 1], {...clamp, easing: easeOut});
	return (
		<div style={{position: 'absolute', left, top, rotate: `${tilt}deg`}}>
			<div style={{position: 'relative', display: 'inline-block', padding: `${size * 0.06}px ${size * 0.22}px`}}>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: band,
						scale: `${w} 1`,
						transformOrigin: 'left center',
						borderRadius: 4,
					}}
				/>
				<span
					style={{
						position: 'relative',
						fontFamily: font === 'tight' ? tight : serif,
						fontWeight: font === 'tight' ? 900 : 400,
						fontStyle: italic ? 'italic' : 'normal',
						fontSize: size,
						lineHeight: 1.05,
						letterSpacing: font === 'tight' ? -1 : 0,
						color: ink,
						whiteSpace: 'pre',
						opacity: fade(frame, start + 4, 6),
					}}
				>
					{children}
				</span>
			</div>
		</div>
	);
};

/** Numbered marker + serif heading. The active number gets a drawn green ring. */
export const Heading: React.FC<{n: string; text: string; start: number; top?: number}> = ({n, text, start, top = 250}) => {
	const frame = useCurrentFrame();
	const ring = interpolate(frame, [start + 6, start + 22], [0, 1], {...clamp, easing: easeOut});
	const R = 52;
	const LEN = 2 * Math.PI * (R + 12);
	return (
		<div style={{position: 'absolute', left: 80, top, display: 'flex', alignItems: 'center', gap: 34}}>
			<div style={{position: 'relative', width: R * 2, height: R * 2, opacity: fade(frame, start, 6)}}>
				<svg width={R * 2 + 40} height={R * 2 + 40} style={{position: 'absolute', left: -20, top: -20, overflow: 'visible'}}>
					<circle cx={R + 20} cy={R + 20} r={R} fill={C.ivory} stroke={C.ink} strokeWidth={4} />
					<circle
						cx={R + 20}
						cy={R + 20}
						r={R + 12}
						fill="none"
						stroke={C.green}
						strokeWidth={7}
						strokeLinecap="round"
						strokeDasharray={LEN}
						strokeDashoffset={LEN * (1 - ring)}
						transform={`rotate(-80 ${R + 20} ${R + 20})`}
					/>
				</svg>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontFamily: tight,
						fontWeight: 800,
						fontSize: 64,
						color: C.ink,
					}}
				>
					{n}
				</div>
			</div>
			<div
				style={{
					fontFamily: serif,
					fontSize: 112,
					lineHeight: 1,
					color: C.ink,
					opacity: fade(frame, start + 4, 8),
					translate: `0px ${rise(frame, start + 4, 18)}px`,
				}}
			>
				{text}
			</div>
		</div>
	);
};

/** Small caps label, the end of a callout. */
export const Label: React.FC<{
	text: string;
	start: number;
	left: number;
	top: number;
	width?: number;
	size?: number;
	color?: string;
	align?: 'left' | 'center' | 'right';
}> = ({text, start, left, top, width, size = 38, color = C.ink, align = 'left'}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				width,
				textAlign: align,
				fontFamily: tight,
				fontWeight: 800,
				fontSize: size,
				letterSpacing: 2,
				textTransform: 'uppercase',
				color,
				whiteSpace: 'pre',
				opacity: fade(frame, start, 7),
				translate: `0px ${rise(frame, start, 10, 10)}px`,
			}}
		>
			{text}
		</div>
	);
};

/**
 * Dotted route that draws from A to B with a dot riding its tip — the Vox milk
 * supply-chain line. A solid mask path reveals the dashed stroke so the dashes
 * stay put while the line grows.
 */
export const Route: React.FC<{d: string; id: string; start: number; dur?: number; color?: string; dot?: boolean}> = ({
	d,
	id,
	start,
	dur = 22,
	color = C.green,
	dot = true,
}) => {
	const frame = useCurrentFrame();
	const len = getLength(d);
	const p = interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const tip = getPointAtLength(d, len * p) ?? {x: 0, y: 0};
	const dotOpacity = Math.min(fade(frame, start, 3), interpolate(frame, [start + dur, start + dur + 8], [1, 0], clamp));
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<defs>
				<mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
					<path d={d} fill="none" stroke="#fff" strokeWidth={14} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
				</mask>
			</defs>
			<path d={d} fill="none" stroke={color} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" mask={`url(#${id})`} />
			{dot ? <circle cx={tip.x} cy={tip.y} r={13} fill={color} opacity={dotOpacity} /> : null}
		</svg>
	);
};

/** Thin solid leader from a label to its subject. */
export const Leader: React.FC<{d: string; start: number; dur?: number; color?: string}> = ({d, start, dur = 12, color = C.ink}) => {
	const frame = useCurrentFrame();
	const len = getLength(d);
	const p = interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: easeOut});
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<path d={d} fill="none" stroke={color} strokeWidth={3} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
			<circle cx={(getPointAtLength(d, len) ?? {x: 0}).x} cy={(getPointAtLength(d, len) ?? {y: 0}).y} r={7} fill={color} opacity={p >= 1 ? 1 : 0} />
		</svg>
	);
};

/** A loose hand-drawn marker loop (Vox wage-gap circle). Overshoots its start. */
const loopPath = (cx: number, cy: number, rx: number, ry: number) => {
	const pts: string[] = [];
	const turns = 1.12;
	const steps = 90;
	for (let i = 0; i <= steps; i++) {
		const t = (i / steps) * Math.PI * 2 * turns - Math.PI * 0.6;
		const wobble = 1 + 0.035 * Math.sin(i * 0.37) + 0.02 * Math.sin(i * 0.11 + 1.3);
		const grow = 1 + (i / steps) * 0.05;
		pts.push(`${(cx + Math.cos(t) * rx * wobble * grow).toFixed(1)},${(cy + Math.sin(t) * ry * wobble).toFixed(1)}`);
	}
	return `M${pts.join(' L')}`;
};

export const Scribble: React.FC<{cx: number; cy: number; rx: number; ry: number; start: number; dur?: number; color?: string; width?: number}> = ({
	cx,
	cy,
	rx,
	ry,
	start,
	dur = 18,
	color = C.green,
	width = 9,
}) => {
	const frame = useCurrentFrame();
	const d = loopPath(cx, cy, rx, ry);
	const len = getLength(d);
	const p = interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<path
				d={d}
				fill="none"
				stroke={color}
				strokeWidth={width}
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeDasharray={len}
				strokeDashoffset={len * (1 - p)}
			/>
		</svg>
	);
};

/** Hand-drawn marker underline that sweeps left to right with a slight wave. */
export const Swoosh: React.FC<{x1: number; x2: number; y: number; start: number; dur?: number; color?: string; width?: number}> = ({
	x1,
	x2,
	y,
	start,
	dur = 16,
	color = C.green,
	width = 9,
}) => {
	const frame = useCurrentFrame();
	const steps = 40;
	const pts = Array.from({length: steps + 1}, (_, i) => {
		const t = i / steps;
		const x = x1 + (x2 - x1) * t;
		const yy = y + Math.sin(t * Math.PI * 2.2) * 7 - t * 10;
		return `${x.toFixed(1)},${yy.toFixed(1)}`;
	});
	const d = `M${pts.join(' L')}`;
	const len = getLength(d);
	const p = interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<path
				d={d}
				fill="none"
				stroke={color}
				strokeWidth={width}
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeDasharray={len}
				strokeDashoffset={len * (1 - p)}
			/>
		</svg>
	);
};

/** VO transcript line, kept above the lower third. */
export const Subtitle: React.FC<{text: string; start: number; end: number; top: number}> = ({text, start, end, top}) => {
	const frame = useCurrentFrame();
	const o = Math.min(fade(frame, start, 5), interpolate(frame, [end - 5, end], [1, 0], clamp));
	return (
		<div
			style={{
				position: 'absolute',
				left: 110,
				top,
				width: 860,
				textAlign: 'center',
				fontFamily: tight,
				fontWeight: 600,
				fontSize: 40,
				lineHeight: 1.3,
				color: C.ink,
				opacity: o,
			}}
		>
			{text}
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Flat vector icons, drawn in code so they stay in the Vox flat style */
/* ------------------------------------------------------------------ */

/** Empty woven shopping basket, side view: open rim, arched handle, weave rows. */
export const Basket: React.FC<{cx: number; cy: number; r: number; start: number}> = ({cx, cy, r, start}) => {
	const frame = useCurrentFrame();
	const rimY = cy - r * 0.35;
	const baseY = cy + r * 0.85;
	const topHalf = r * 1.15;
	const baseHalf = r * 0.85;
	const rows = 6;
	const xAt = (y: number, side: -1 | 1) => cx + side * (topHalf + ((baseHalf - topHalf) * (y - rimY)) / (baseY - rimY));
	return (
		<svg
			width={1080}
			height={1920}
			style={{
				position: 'absolute',
				left: 0,
				top: 0,
				overflow: 'visible',
				opacity: fade(frame, start, 8),
				translate: `0px ${rise(frame, start, 30, 16)}px`,
			}}
		>
			<path
				d={`M${cx - topHalf * 0.78} ${rimY} C${cx - topHalf * 0.78} ${rimY - r * 1.4} ${cx + topHalf * 0.78} ${rimY - r * 1.4} ${cx + topHalf * 0.78} ${rimY}`}
				fill="none"
				stroke={C.gold}
				strokeWidth={24}
				strokeLinecap="round"
			/>
			<path
				d={`M${xAt(rimY, -1)} ${rimY} L${xAt(rimY, 1)} ${rimY} L${xAt(baseY, 1)} ${baseY} Q${cx} ${baseY + 22} ${xAt(baseY, -1)} ${baseY} Z`}
				fill={C.goldSoft}
				stroke={C.gold}
				strokeWidth={9}
				strokeLinejoin="round"
			/>
			{Array.from({length: rows}, (_, i) => {
				const y0 = rimY + ((baseY - rimY) * i) / rows;
				const y1 = rimY + ((baseY - rimY) * (i + 1)) / rows;
				const l = xAt(y1, -1) + 6;
				const rr = xAt(y1, 1) - 6;
				const cols = 9;
				return (
					<g key={i}>
						{i > 0 ? <line x1={xAt(y0, -1)} y1={y0} x2={xAt(y0, 1)} y2={y0} stroke={C.gold} strokeWidth={5} /> : null}
						{Array.from({length: cols}, (__, j) => {
							const x = l + ((rr - l) * (j + (i % 2 ? 0.5 : 0.25))) / cols;
							return <line key={j} x1={x} y1={y0 + 8} x2={x} y2={y1 - 8} stroke={C.gold} strokeWidth={4} strokeLinecap="round" opacity={0.7} />;
						})}
					</g>
				);
			})}
			<ellipse cx={cx} cy={rimY} rx={topHalf + 6} ry={34} fill="#6E4E1E" />
			<ellipse cx={cx} cy={rimY} rx={topHalf + 6} ry={34} fill="none" stroke={C.gold} strokeWidth={18} />
		</svg>
	);
};

// Peanut flecks: a golden-angle spiral keeps them evenly spread without randomness.
const speckles = Array.from({length: 46}, (_, i) => ({
	a: (i * 137.5 * Math.PI) / 180,
	d: Math.sqrt((i + 0.5) / 46) * 0.86,
}));

/** Three peanut-gur laddoos stacked like a little pyramid. */
export const Laddoo: React.FC<{cx: number; cy: number; start: number}> = ({cx, cy, start}) => {
	const frame = useCurrentFrame();
	const balls = [
		{x: cx - 72, y: cy + 30, s: start},
		{x: cx + 72, y: cy + 30, s: start + 4},
		{x: cx, y: cy - 62, s: start + 8},
	];
	const R = 74;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<ellipse cx={cx} cy={cy + 108} rx={190} ry={26} fill={C.gold} opacity={0.22 * fade(frame, start, 8)} />
			{balls.map((b, i) => (
				<g key={i} opacity={fade(frame, b.s, 6)} transform={`translate(0 ${rise(frame, b.s, 24, 12)})`}>
					<circle cx={b.x} cy={b.y} r={R} fill="#B87A2E" />
					<circle cx={b.x - R * 0.12} cy={b.y - R * 0.14} r={R * 0.84} fill="#CB9140" />
					<circle cx={b.x - R * 0.3} cy={b.y - R * 0.32} r={R * 0.36} fill="#DCA858" opacity={0.75} />
					{speckles.map((p, j) => (
						<ellipse
							key={j}
							cx={b.x + Math.cos(p.a + i) * R * p.d}
							cy={b.y + Math.sin(p.a + i) * R * p.d}
							rx={j % 4 === 0 ? 6 : 4}
							ry={j % 4 === 0 ? 4 : 3}
							transform={`rotate(${(j * 47) % 180} ${b.x + Math.cos(p.a + i) * R * p.d} ${b.y + Math.sin(p.a + i) * R * p.d})`}
							fill={j % 3 === 0 ? '#7A4A18' : '#F3DDB0'}
							opacity={0.9}
						/>
					))}
				</g>
			))}
		</svg>
	);
};

/** Glass of chai with steam that draws upward. */
export const Chai: React.FC<{cx: number; cy: number; start: number}> = ({cx, cy, start}) => {
	const frame = useCurrentFrame();
	const steam = interpolate(frame, [start + 8, start + 30], [0, 1], clamp);
	const steamPath = (x: number) => `M${x} ${cy - 120} C${x - 22} ${cy - 160} ${x + 22} ${cy - 190} ${x} ${cy - 235}`;
	return (
		<svg
			width={1080}
			height={1920}
			style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fade(frame, start, 7)}}
		>
			<g transform={`translate(0 ${rise(frame, start, 26, 12)})`}>
				<ellipse cx={cx} cy={cy + 112} rx={150} ry={26} fill={C.gold} opacity={0.25} />
				<path
					d={`M${cx - 92} ${cy - 104} L${cx + 92} ${cy - 104} L${cx + 72} ${cy + 104} L${cx - 72} ${cy + 104} Z`}
					fill="rgba(255,255,255,0.75)"
					stroke={C.ink}
					strokeWidth={5}
					strokeLinejoin="round"
				/>
				<path d={`M${cx - 86} ${cy - 64} L${cx + 86} ${cy - 64} L${cx + 72} ${cy + 100} L${cx - 72} ${cy + 100} Z`} fill="#B5773A" />
				<rect x={cx - 84} y={cy - 70} width={168} height={14} fill="#D9A867" />
				{[cx - 40, cx, cx + 40].map((x, i) => {
					const d = steamPath(x);
					const len = getLength(d);
					return (
						<path
							key={i}
							d={d}
							fill="none"
							stroke={C.ink}
							strokeWidth={5}
							strokeLinecap="round"
							opacity={0.55}
							strokeDasharray={len}
							strokeDashoffset={len * (1 - steam)}
						/>
					);
				})}
			</g>
		</svg>
	);
};

/** Makki roti on a tawa, top-down, with char spots. */
export const Roti: React.FC<{cx: number; cy: number; start: number}> = ({cx, cy, start}) => {
	const frame = useCurrentFrame();
	const roti = fade(frame, start + 8, 8);
	const spots = Array.from({length: 11}, (_, i) => ({
		a: (i * 97 * Math.PI) / 180,
		d: 0.15 + ((i * 41) % 65) / 100,
		r: 9 + ((i * 7) % 10),
	}));
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<g opacity={fade(frame, start, 7)} transform={`translate(0 ${rise(frame, start, 26, 12)})`}>
				<line x1={cx + 170} y1={cy + 40} x2={cx + 300} y2={cy + 110} stroke={C.ink} strokeWidth={26} strokeLinecap="round" />
				<circle cx={cx} cy={cy} r={196} fill="#2B2B2B" />
				<circle cx={cx} cy={cy} r={180} fill="#3A3A3A" />
				<g opacity={roti} transform={`translate(0 ${interpolate(frame, [start + 8, start + 20], [-30, 0], {...clamp, easing: easeOut})})`}>
					<circle cx={cx} cy={cy} r={150} fill="#E7B65A" />
					<circle cx={cx} cy={cy} r={150} fill="none" stroke="#C98F3B" strokeWidth={8} />
					{spots.map((s, i) => (
						<circle key={i} cx={cx + Math.cos(s.a) * 150 * s.d} cy={cy + Math.sin(s.a) * 150 * s.d} r={s.r} fill="#8A5A22" opacity={0.75} />
					))}
				</g>
			</g>
		</svg>
	);
};
