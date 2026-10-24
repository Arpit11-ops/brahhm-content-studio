import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {clamp, expoOut, lerp, ramp} from './motion';
import {H, W} from './theme';

/* ------------------------------------------------------------------ */
/* Flood: an oil level that rises from the bottom with a live wavy     */
/* surface. The body is a soft tint (text stays legible); the surface  */
/* band + sheen carry the rich oil colour. The whole reel's transitions */
/* are these vertical fills, never horizontal page slides.             */
/* ------------------------------------------------------------------ */
const wavePath = (topY: number, f: number, amp: number, phase: number) => {
	const pts: string[] = [];
	for (let x = -60; x <= W + 60; x += 30) {
		const y = topY + Math.sin(x / 150 + f / 18 + phase) * amp + Math.sin(x / 61 - f / 25 + phase) * amp * 0.5;
		pts.push(`${x} ${y.toFixed(1)}`);
	}
	let d = `M -60 ${H + 80} L ${pts[0]}`;
	for (let i = 1; i < pts.length; i++) d += ` L ${pts[i]}`;
	d += ` L ${W + 60} ${H + 80} Z`;
	return d;
};

export const Flood: React.FC<{
	body: string;
	surface: string;
	riseStart: number;
	riseDur?: number;
	level?: number; // final fill fraction of the frame (0..1)
	drainStart?: number;
	drainDur?: number;
	amp?: number;
	phase?: number;
	opacity?: number;
}> = ({body, surface, riseStart, riseDur = 20, level = 1.08, drainStart, drainDur = 18, amp = 14, phase = 0, opacity = 1}) => {
	const f = useCurrentFrame();
	let fill = ramp(f, riseStart, riseStart + riseDur, expoOut) * level;
	if (drainStart !== undefined) fill -= ramp(f, drainStart, drainStart + drainDur, expoOut) * level;
	if (fill <= 0.001) return null;
	const topY = H - fill * H;
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity, pointerEvents: 'none'}}>
			<path d={wavePath(topY, f, amp, phase)} fill={body} />
			{/* surface band in the rich oil colour */}
			<path d={wavePath(topY, f, amp, phase)} fill="none" stroke={surface} strokeWidth={10} opacity={0.9} />
			{/* sheen highlight riding the surface */}
			<path d={wavePath(topY - 6, f + 3, amp, phase)} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={3} />
		</svg>
	);
};

/* ------------------------------------------------------------------ */
/* PourStream: a thick falling oil ribbon from a source to a target,    */
/* revealed downward, with a rounded leading drop and a spreading pool.  */
/* ------------------------------------------------------------------ */
export const PourStream: React.FC<{
	from: [number, number];
	to: [number, number];
	start: number;
	dur?: number;
	color: string;
	width?: number;
	curve?: number;
	opacity?: number;
}> = ({from, to, start, dur = 16, color, width = 30, curve = 60, opacity = 1}) => {
	const f = useCurrentFrame();
	if (f < start) return null;
	const p = lerp(f, start, start + dur, 0, 1, expoOut);
	const midx = (from[0] + to[0]) / 2 + curve;
	const d = `M ${from[0]} ${from[1]} Q ${midx} ${(from[1] + to[1]) / 2} ${to[0]} ${to[1]}`;
	const pool = ramp(f, start + dur - 4, start + dur + 10);
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity, pointerEvents: 'none'}}>
			<defs>
				<linearGradient id={`ps-${start}`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor={color} stopOpacity={0.5} />
					<stop offset="40%" stopColor={color} stopOpacity={1} />
					<stop offset="100%" stopColor={color} stopOpacity={1} />
				</linearGradient>
			</defs>
			{/* spreading pool at landing */}
			<ellipse cx={to[0]} cy={to[1]} rx={90 * pool} ry={22 * pool} fill={color} opacity={0.85 * pool} />
			<path d={d} fill="none" stroke={`url(#ps-${start})`} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
			<path d={d} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={width * 0.22} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} transform="translate(-4 0)" />
		</svg>
	);
};

/* ------------------------------------------------------------------ */
/* Drop: a single oil droplet that falls and squashes on landing.       */
/* ------------------------------------------------------------------ */
export const Drop: React.FC<{x: number; y0: number; y1: number; start: number; dur?: number; r?: number; color: string}> = ({x, y0, y1, start, dur = 14, r = 16, color}) => {
	const f = useCurrentFrame();
	if (f < start || f > start + dur + 8) return null;
	const t = interpolate(f, [start, start + dur], [0, 1], clamp);
	const ease = t * t; // gravity accel
	const y = y0 + (y1 - y0) * ease;
	const landing = ramp(f, start + dur - 2, start + dur + 6);
	const sx = 1 + landing * 0.8;
	const sy = 1 - landing * 0.6;
	return (
		<div
			style={{
				position: 'absolute',
				left: x - r,
				top: y - r * 1.3,
				width: r * 2,
				height: r * 2.6,
				background: `radial-gradient(circle at 40% 30%, rgba(255,255,255,0.7), ${color} 55%)`,
				borderRadius: '50% 50% 50% 50% / 62% 62% 38% 38%',
				scale: `${sx} ${sy}`,
				opacity: 1 - ramp(f, start + dur + 2, start + dur + 8),
			}}
		/>
	);
};

/* ------------------------------------------------------------------ */
/* Ripple: concentric rings that expand and fade from an impact point.  */
/* ------------------------------------------------------------------ */
export const Ripple: React.FC<{x: number; y: number; start: number; color: string; rings?: number; max?: number; dur?: number}> = ({x, y, start, color, rings = 3, max = 260, dur = 34}) => {
	const f = useCurrentFrame();
	if (f < start || f > start + dur + 12) return null;
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
			{new Array(rings).fill(0).map((_, i) => {
				const d = i * 6;
				const t = interpolate(f, [start + d, start + d + dur], [0, 1], clamp);
				if (t <= 0) return null;
				return <ellipse key={i} cx={x} cy={y} rx={max * t} ry={max * t * 0.32} fill="none" stroke={color} strokeWidth={4 * (1 - t)} opacity={(1 - t) * 0.8} />;
			})}
		</svg>
	);
};
