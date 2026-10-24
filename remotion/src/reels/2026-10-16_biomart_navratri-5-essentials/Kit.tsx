import {noise2D, noise3D} from '@remotion/noise';
import {evolvePath, interpolatePath} from '@remotion/paths';
import React from 'react';
import {Img, interpolate, spring, useVideoConfig} from 'remotion';
import {C, H, PACKS, PackKey, W, asset, clamp, easeInOut, easeOut, font, lerp} from './theme';

// ============================================================================
// Rich motion-graphics toolkit — Vox kinetic type + Paper Boat parallax/draw-on
// + Gimmick 3D-float ingredients + flat-2D sweeps. Everything animates with
// useCurrentFrame via spring()/interpolate()/Easing, @remotion/paths (morph +
// draw-on), @remotion/noise (organic drift). Packs: entrance arc + slow parallax
// drift only, NO rhythmic per-beat scale pulses (memory: feedback_no_beat_pulse_on_packs).
// ============================================================================

// ---------- smooth blob path (same command count → interpolatePath-safe) ----------
export const blobPath = (cx: number, cy: number, r: number, seed: number, amp = 0.2, n = 8): string => {
	const pts: [number, number][] = [];
	for (let i = 0; i < n; i++) {
		const a = (i / n) * Math.PI * 2;
		const rr = r * (1 + amp * Math.sin(seed * 1.3 + i * 2.1) + amp * 0.5 * Math.cos(seed * 0.7 + i * 3.3));
		pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
	}
	const mid = (i: number): [number, number] => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
	let d = `M ${mid(n - 1)[0].toFixed(1)} ${mid(n - 1)[1].toFixed(1)}`;
	for (let i = 0; i < n; i++) d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mid(i)[0].toFixed(1)} ${mid(i)[1].toFixed(1)}`;
	return d + ' Z';
};

// large soft morphing blob behind everything (@remotion/paths interpolatePath morph + drift)
export const MorphBlob: React.FC<{f: number; cx: number; cy: number; r: number; color: string; op?: number; seedA: number; seedB: number; drift?: number}> = ({
	f,
	cx,
	cy,
	r,
	color,
	op = 0.5,
	seedA,
	seedB,
	drift = 0.14,
}) => {
	const ping = (Math.sin(f * 0.02) + 1) / 2;
	const d = interpolatePath(ping, blobPath(cx, cy, r, seedA), blobPath(cx, cy, r, seedB));
	const dx = Math.sin(f * drift * 0.1) * 40;
	const dy = Math.cos(f * drift * 0.08) * 34;
	const rot = f * drift * 0.3;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'blur(60px)', opacity: op}}>
			<g transform={`translate(${dx} ${dy}) rotate(${rot} ${cx} ${cy})`}>
				<path d={d} fill={color} />
			</g>
		</svg>
	);
};

// ---------- gradient + vignette base ----------
export const BaseBg: React.FC<{c1: string; c2: string; angle?: number}> = ({c1, c2, angle = 150}) => (
	<>
		<div style={{position: 'absolute', inset: 0, background: `linear-gradient(${angle}deg, ${c1}, ${c2})`}} />
		<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(130% 90% at 50% 42%, transparent 48%, rgba(0,0,0,0.28) 100%)'}} />
	</>
);

// ---------- film grain (SVG turbulence, reseeded per frame) ----------
export const Grain: React.FC<{f: number; op?: number}> = ({f, op = 0.055}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: op, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
		<filter id={`gr${Math.floor(f / 2)}`}>
			<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 20} stitchTiles="stitch" />
		</filter>
		<rect width={W} height={H} filter={`url(#gr${Math.floor(f / 2)})`} />
	</svg>
);

// ---------- festive toran / bunting across the top ----------
export const Toran: React.FC<{f: number; color?: string; accent?: string}> = ({f, color = C.marigold, accent = C.forest}) => {
	const n = 11;
	return (
		<svg width={W} height={260} style={{position: 'absolute', top: 0, left: 0}}>
			<path d={`M -20 44 Q ${W / 2} 150 ${W + 20} 44`} stroke={accent} strokeWidth={5} fill="none" opacity={0.55} />
			{Array.from({length: n}).map((_, i) => {
				const x = 40 + (i * (W - 80)) / (n - 1);
				const yOnString = 44 + Math.sin((i / (n - 1)) * Math.PI) * 106;
				const sway = Math.sin(f * 0.05 + i) * 4;
				const len = 46 + (i % 2) * 14;
				return (
					<g key={i} transform={`translate(${x + sway} ${yOnString})`}>
						<path d={`M -22 0 L 22 0 L 0 ${len} Z`} fill={i % 2 ? color : accent} opacity={0.9} />
						<circle cx={0} cy={len + 7} r={6} fill={i % 2 ? accent : color} />
					</g>
				);
			})}
		</svg>
	);
};

// ---------- diya glow (soft flickering radial) ----------
export const Diya: React.FC<{f: number; x: number; y: number; r: number; color?: string}> = ({f, x, y, r, color = C.marigold}) => {
	const flick = 0.72 + noise2D('diya', f * 0.12, 0) * 0.28;
	return (
		<div
			style={{
				position: 'absolute',
				left: x - r,
				top: y - r,
				width: r * 2,
				height: r * 2,
				borderRadius: '50%',
				background: `radial-gradient(circle, ${color} 0%, rgba(232,167,44,0.0) 68%)`,
				opacity: 0.5 * flick,
				filter: 'blur(6px)',
			}}
		/>
	);
};

// ---------- noise-driven falling marigold petals ----------
const PETAL_N = 22;
export const Petals: React.FC<{f: number; color?: string; op?: number; front?: boolean}> = ({f, color = C.marigold, op = 0.55, front = false}) => (
	<>
		{Array.from({length: PETAL_N}).map((_, i) => {
			const isFront = i % 4 === 0;
			if (front !== isFront) return null;
			const speed = 0.5 + ((i * 13) % 7) / 9;
			const baseX = (i * 97) % W;
			const y = ((f * speed + i * 53) % (H + 160)) - 80;
			const nx = noise2D(`px${i}`, f * 0.01, i) * 70;
			const sway = Math.sin(f * 0.03 + i) * 26 + nx;
			const size = (isFront ? 22 : 13) + ((i * 7) % 12);
			const rot = (i * 47 + f * speed * 2.4) % 360;
			return (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: baseX + sway,
						top: y,
						width: size,
						height: size * 1.5,
						background: i % 2 ? color : '#F3B84A',
						opacity: op * (isFront ? 0.75 : 1),
						borderRadius: '50% 50% 50% 50% / 62% 62% 38% 38%',
						transform: `rotate(${rot}deg)`,
						filter: isFront ? 'blur(2.5px)' : 'none',
					}}
				/>
			);
		})}
	</>
);

// ---------- Gimmick-style orbiting ingredients (depth = scale + blur + opacity) ----------
export type GrainKind = 'rice' | 'chana' | 'mustard' | 'besan' | 'millet';

const drawGrain = (kind: GrainKind, s: number) => {
	switch (kind) {
		case 'rice':
			return <div style={{width: s * 2.4, height: s, borderRadius: '50%', background: 'linear-gradient(90deg,#fff,#ece3cf)', transform: 'rotate(18deg)'}} />;
		case 'chana':
			return <div style={{width: s * 1.5, height: s * 1.5, borderRadius: '48% 52% 50% 50%', background: 'radial-gradient(circle at 35% 30%,#8a5a2b,#5a3414)'}} />;
		case 'mustard':
			return <div style={{width: s, height: s, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%,#6b4b1a,#2e1d08)'}} />;
		case 'besan':
			return <div style={{width: s * 1.6, height: s * 1.6, borderRadius: '50%', background: 'radial-gradient(circle,#f2cf5e,rgba(242,207,94,0))', filter: 'blur(1px)'}} />;
		case 'millet':
			return <div style={{width: s * 1.1, height: s * 1.1, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%,#efe6c8,#c9b887)'}} />;
	}
};

export const Orbit: React.FC<{f: number; cx: number; cy: number; rx: number; ry: number; count: number; kind: GrainKind; seed: number; speed?: number; show: 'back' | 'front'}> = ({
	f,
	cx,
	cy,
	rx,
	ry,
	count,
	kind,
	seed,
	speed = 0.012,
	show,
}) => (
	<>
		{Array.from({length: count}).map((_, i) => {
			const ang = seed + (i / count) * Math.PI * 2 + f * speed * (1 + (i % 3) * 0.1);
			const depth = Math.sin(ang); // -1 back .. +1 front
			const isFront = depth >= 0;
			if ((show === 'front') !== isFront) return null;
			const wob = noise3D('orb', i, f * 0.02, seed) * 26;
			const x = cx + Math.cos(ang) * rx + wob;
			const y = cy + Math.sin(ang) * ry * 0.55 + Math.cos(f * 0.03 + i) * 10;
			const dd = (depth + 1) / 2; // 0..1
			const sc = lerp(dd, 0.55, 1.35);
			const base = kind === 'besan' ? 13 : kind === 'chana' ? 15 : 11;
			return (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: x,
						top: y,
						opacity: lerp(dd, 0.35, 0.95),
						filter: `blur(${lerp(dd, 2.4, 0)}px)`,
						transform: `translate(-50%,-50%) scale(${sc})`,
					}}
				>
					{drawGrain(kind, base)}
				</div>
			);
		})}
	</>
);

// ---------- mustard drizzle arc (draw-on) ----------
export const Drizzle: React.FC<{f: number; at: number; color?: string}> = ({f, at, color = '#C98A1E'}) => {
	const d = `M 160 520 C 360 360 760 760 940 520`;
	const prog = interpolate(f, [at, at + 20], [0, 1], {...clamp, easing: easeOut});
	const ev = evolvePath(prog, d);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<path d={d} stroke={color} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.55} strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
		</svg>
	);
};

// ---------- Pack: arc-in (spring) + slow parallax drift + one-time specular glint ----------
export const Pack: React.FC<{f: number; at: number; k: PackKey; x: number; y: number; h: number; enterRot?: number; fromX?: number; fromY?: number}> = ({
	f,
	at,
	k,
	x,
	y,
	h,
	enterRot = 0,
	fromX = -520,
	fromY = 360,
}) => {
	const {fps} = useVideoConfig();
	const s = spring({frame: f - at, fps, config: {damping: 15, mass: 1.1, stiffness: 90}});
	const meta = PACKS[k];
	const w = h * (meta.w / meta.h);
	// slow continuous parallax drift (NOT a scale pulse)
	const driftX = Math.sin(f * 0.018) * 10;
	const driftY = Math.cos(f * 0.022) * 12 + noise2D('pk', f * 0.01, 0) * 8;
	const px = lerp(s, x + fromX, x) + driftX;
	const py = lerp(s, y + fromY, y) + driftY;
	const rot = lerp(s, enterRot, 0) + Math.sin(f * 0.02) * 0.8;
	const op = interpolate(f - at, [0, 8], [0, 1], clamp);
	// specular glint sweeps across once on entrance
	const g = interpolate(f - at, [6, 26], [-40, 140], clamp);
	return (
		<div style={{position: 'absolute', left: px - w / 2, top: py - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, opacity: op}}>
			<Img src={asset(meta.file)} style={{width: w, height: h, filter: `drop-shadow(0 ${h * 0.035}px ${h * 0.055}px rgba(8,34,16,0.4))`}} />
			<div
				style={{
					position: 'absolute',
					inset: 0,
					background: `linear-gradient(115deg, transparent ${g - 16}%, rgba(255,255,255,0.55) ${g}%, transparent ${g + 16}%)`,
					mixBlendMode: 'screen',
					opacity: f - at > 6 && f - at < 28 ? 0.9 : 0,
				}}
			/>
		</div>
	);
};

// ---------- kinetic typography: per-word spring stagger, key word gold ----------
export const Kinetic: React.FC<{
	f: number;
	at: number;
	y: number;
	text: string;
	size: number;
	color?: string;
	keyWord?: string;
	keyColor?: string;
	weight?: number;
	spacing?: number;
	stagger?: number;
	upper?: boolean;
}> = ({f, at, y, text, size, color = C.charcoal, keyWord, keyColor = C.marigold, weight = 800, spacing = 0, stagger = 2.5, upper = false}) => {
	const {fps} = useVideoConfig();
	const words = text.split(' ');
	return (
		<div style={{position: 'absolute', left: 0, width: W, top: y, textAlign: 'center', fontFamily: font, lineHeight: 1.05}}>
			{words.map((wd, i) => {
				const s = spring({frame: f - at - i * stagger, fps, config: {damping: 13, mass: 0.8, stiffness: 110}});
				const isKey = keyWord ? wd.replace(/[^A-Za-z]/g, '').toLowerCase() === keyWord.toLowerCase() : false;
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							margin: '0 0.14em',
							transform: `translateY(${lerp(s, 34, 0)}px) scale(${lerp(s, 0.8, 1)})`,
							opacity: interpolate(f - at - i * stagger, [0, 7], [0, 1], clamp),
							fontWeight: isKey ? 800 : weight,
							fontSize: isKey ? size * 1.04 : size,
							letterSpacing: `${spacing}em`,
							color: isKey ? keyColor : color,
							textTransform: upper ? 'uppercase' : 'none',
						}}
					>
						{wd}
					</span>
				);
			})}
		</div>
	);
};

// ---------- hand-drawn highlight underline that draws on under the hero word ----------
export const Underline: React.FC<{f: number; at: number; cx: number; y: number; wdt: number; color?: string; sw?: number}> = ({f, at, cx, y, wdt, color = C.marigold, sw = 12}) => {
	const d = `M ${cx - wdt / 2} ${y} C ${cx - wdt / 4} ${y + 14} ${cx + wdt / 4} ${y - 12} ${cx + wdt / 2} ${y + 4}`;
	const ev = evolvePath(interpolate(f, [at, at + 14], [0, 1], {...clamp, easing: easeOut}), d);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			<path d={d} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
		</svg>
	);
};

// ---------- big countdown number: odometer roll-in + spring overshoot ----------
export const BigNumber: React.FC<{f: number; at: number; digit: string; x: number; y: number; size: number; color: string}> = ({f, at, digit, x, y, size, color}) => {
	const {fps} = useVideoConfig();
	const s = spring({frame: f - at, fps, config: {damping: 12, mass: 1, stiffness: 120}});
	const prev = String(Number(digit) + 1);
	const roll = interpolate(f - at, [0, 14], [1, 0], {...clamp, easing: easeInOut}); // 1→0 roll from prev to current
	const op = interpolate(f - at, [0, 10], [0, 1], clamp);
	return (
		<div style={{position: 'absolute', left: x - size, top: y - size, width: size * 2, height: size * 1.25, overflow: 'hidden', opacity: op, transform: `scale(${lerp(s, 0.7, 1)})`, transformOrigin: 'center'}}>
			<div style={{transform: `translateY(${-roll * size * 1.25}px)`, textAlign: 'center', fontFamily: font, fontWeight: 800, fontSize: size, lineHeight: 1.25, color}}>
				<div>{digit}</div>
				<div>{prev}</div>
			</div>
		</div>
	);
};

// ---------- diagonal / radial sweep transition (covers the hard cut, reveals next) ----------
export const Sweep: React.FC<{f: number; at: number; color: string; mode: 'diagL' | 'diagR' | 'radial'}> = ({f, at, color, mode}) => {
	const p = interpolate(f, [at, at + 20], [0, 1], {...clamp, easing: easeInOut});
	if (p <= 0 || p >= 1) return null;
	if (mode === 'radial') {
		// expand to cover, then a hole opens to reveal
		const r = p < 0.5 ? lerp(p / 0.5, 0, 1500) : 1500;
		const hole = p < 0.5 ? 0 : lerp((p - 0.5) / 0.5, 0, 1700);
		return (
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<mask id={`m${at}`}>
						<rect width={W} height={H} fill="white" />
						<circle cx={W / 2} cy={H / 2} r={hole} fill="black" />
					</mask>
				</defs>
				<circle cx={W / 2} cy={H / 2} r={r} fill={color} mask={`url(#m${at})`} />
			</svg>
		);
	}
	// diagonal panel: sweeps in to cover, then off
	const dir = mode === 'diagL' ? 1 : -1;
	const tx = p < 0.5 ? lerp(p / 0.5, dir * (W + 700), 0) : lerp((p - 0.5) / 0.5, 0, -dir * (W + 700));
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<div style={{position: 'absolute', top: -200, left: -200, width: W + 400, height: H + 400, background: color, transform: `translateX(${tx}px) rotate(${dir * 8}deg)`}} />
			<div style={{position: 'absolute', top: -200, left: -200, width: W + 400, height: H + 400, background: 'rgba(255,255,255,0.14)', transform: `translateX(${tx + dir * 90}px) rotate(${dir * 8}deg)`}} />
		</div>
	);
};

// ---------- outline trust pill ----------
export const Pill: React.FC<{f: number; at: number; y: number; text: string; color: string}> = ({f, at, y, text, color}) => {
	const {fps} = useVideoConfig();
	const s = spring({frame: f - at, fps, config: {damping: 14, stiffness: 120}});
	return (
		<div style={{position: 'absolute', left: 0, width: W, top: y, textAlign: 'center', opacity: s, transform: `translateY(${lerp(s, 18, 0)}px)`}}>
			<span style={{display: 'inline-flex', alignItems: 'center', gap: 12, border: `2.5px solid ${color}`, borderRadius: 100, padding: '12px 30px', fontFamily: font, fontWeight: 700, fontSize: 30, letterSpacing: '0.04em', color, textTransform: 'uppercase'}}>
				<span style={{width: 15, height: 15, borderRadius: '50%', background: color, display: 'inline-block'}} />
				{text}
			</span>
		</div>
	);
};

// ---------- simple spring rise for small single lines ----------
export const Rise: React.FC<{f: number; at: number; y: number; text: string; size: number; color?: string; weight?: number; spacing?: number; upper?: boolean}> = ({
	f,
	at,
	y,
	text,
	size,
	color = C.charcoal,
	weight = 700,
	spacing = 0,
	upper = false,
}) => {
	const {fps} = useVideoConfig();
	const s = spring({frame: f - at, fps, config: {damping: 14, stiffness: 120}});
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				width: W,
				top: y,
				textAlign: 'center',
				fontFamily: font,
				fontWeight: weight,
				fontSize: size,
				letterSpacing: `${spacing}em`,
				color,
				textTransform: upper ? 'uppercase' : 'none',
				opacity: s,
				transform: `translateY(${lerp(s, 22, 0)}px)`,
			}}
		>
			{text}
		</div>
	);
};
