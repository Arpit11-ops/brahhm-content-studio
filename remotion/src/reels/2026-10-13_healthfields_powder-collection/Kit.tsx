import {getLength} from '@remotion/paths';
import React from 'react';
import {Img, interpolate} from 'remotion';
import {C, H, PACK_RATIO, PackKey, W, asset, clamp, easeInOut, font, pop} from './theme';

// ---------- Pack (real cut-out, uniform scale + rotate only) ----------

export const Pack: React.FC<{k: PackKey; x: number; y: number; h: number; rot?: number; op?: number; shadow?: boolean}> = ({
	k,
	x,
	y,
	h,
	rot = 0,
	op = 1,
	shadow = true,
}) => {
	const w = h * PACK_RATIO;
	return (
		<Img
			src={asset(`packs/${k}.png`)}
			style={{
				position: 'absolute',
				left: x - w / 2,
				top: y - h / 2,
				width: w,
				height: h,
				transform: `rotate(${rot}deg)`,
				opacity: op,
				filter: shadow ? `drop-shadow(0 ${h * 0.025}px ${h * 0.04}px rgba(0,40,30,0.22))` : undefined,
			}}
		/>
	);
};

// ---------- Letter-pop caps (reference: each letter scales up from its baseline) ----------

export type Line = {text: string; at: number};

export const Pop: React.FC<{
	f: number;
	lines: Line[];
	x?: number;
	y: number;
	size: number;
	color?: string;
	lh?: number;
	rot?: number;
	stagger?: number;
	outAt?: number; // letter-spacing blow-out + fade (end-card move)
	op?: number;
}> = ({f, lines, x = W / 2, y, size, color = C.ink, lh = 1.02, rot = 0, stagger = 1.4, outAt, op = 1}) => {
	const out = outAt === undefined ? 0 : interpolate(f, [outAt, outAt + 14], [0, 1], {...clamp, easing: easeInOut});
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				width: W,
				top: y,
				transform: `translate(${x - W / 2}px, -50%) rotate(${rot}deg)`,
				textAlign: 'center',
				fontFamily: font,
				fontWeight: 900,
				fontSize: size,
				lineHeight: lh,
				color,
				opacity: op * (1 - out),
				letterSpacing: `${0.01 + out * 0.5}em`,
			}}
		>
			{lines.map((l, li) => (
				<div key={li} style={{whiteSpace: 'nowrap'}}>
					{[...l.text].map((ch, i) => {
						const p = interpolate(f, [l.at + i * stagger, l.at + i * stagger + 8], [0, 1], {...clamp, easing: pop});
						return (
							<span
								key={i}
								style={{
									display: 'inline-block',
									transform: `translateY(${(1 - p) * size * 0.35}px) scale(${p})`,
									transformOrigin: '50% 90%',
									opacity: Math.min(1, p * 2),
									whiteSpace: 'pre',
								}}
							>
								{ch}
							</span>
						);
					})}
				</div>
			))}
		</div>
	);
};

// ---------- Wavy band wipe (white + colour stripes on the leading edge) ----------

const wavePath = (edge: number, amp: number, phase: number) => {
	let d = `M 0 -50 L ${W} -50 L ${W} ${edge}`;
	for (let x = W; x >= 0; x -= 40) {
		d += ` L ${x} ${edge + amp * Math.sin((x / W) * Math.PI * 2.2 + phase)}`;
	}
	return d + ' Z';
};

export const WaveWipe: React.FC<{f: number; start: number; dur?: number; body: string; stripes: string[]}> = ({
	f,
	start,
	dur = 18,
	body,
	stripes,
}) => {
	if (f < start || f > start + dur + 2) return null;
	const e = interpolate(f, [start, start + dur], [-260, H + 360], {...clamp, easing: easeInOut});
	const layers = [...stripes, body];
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			{layers.map((c, i) => (
				<path key={i} d={wavePath(e - i * 55, 34, f * 0.12 + i * 0.6)} fill={c} />
			))}
		</svg>
	);
};

// ---------- Concentric iris (circles zoom out of a point) ----------

export const Iris: React.FC<{f: number; start: number; dur?: number; colors: string[]; cx?: number; cy?: number}> = ({
	f,
	start,
	dur = 22,
	colors,
	cx = W / 2,
	cy = H / 2,
}) => {
	if (f < start || f > start + dur + 2) return null;
	const R = interpolate(f, [start, start + dur], [0, 2600], {...clamp, easing: (t) => t * t});
	// colors[last] is the new world (outermost lands last and fills the frame)
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			{colors.map((c, i) => {
				const r = R * (1 - i / colors.length) - (i === 0 ? 0 : 0);
				return r > 0 ? <circle key={i} cx={cx} cy={cy} r={r} fill={c} /> : null;
			})}
		</svg>
	);
};

// ---------- Self-drawing doodle line ----------

export const Doodle: React.FC<{f: number; d: string; at: number; dur?: number; color: string; width?: number; tail?: number}> = ({
	f,
	d,
	at,
	dur = 16,
	color,
	width = 9,
	tail = 22,
}) => {
	const head = interpolate(f, [at, at + dur], [0, 1], {...clamp, easing: easeInOut});
	const back = interpolate(f, [at + tail, at + tail + dur], [0, 1], {...clamp, easing: easeInOut});
	if (head <= 0 || back >= 1) return null;
	const len = getLength(d);
	const start = back * len;
	const visible = (head - back) * len;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<path
				d={d}
				fill="none"
				stroke={color}
				strokeWidth={width}
				strokeLinecap="round"
				strokeDasharray={`0 ${start} ${visible} ${len * 2}`}
			/>
		</svg>
	);
};

// ---------- Ingredient illustrations (drawn, not photographed) ----------

type Art = {x: number; y: number; s: number; rot?: number; op?: number};
const place = ({x, y, s, rot = 0, op = 1}: Art): React.CSSProperties => ({
	position: 'absolute',
	left: x - s / 2,
	top: y - s / 2,
	width: s,
	height: s,
	transform: `rotate(${rot}deg)`,
	opacity: op,
	overflow: 'visible',
});

export const Amla: React.FC<Art> = (p) => (
	<svg viewBox="-50 -50 100 100" style={place(p)}>
		<defs>
			<radialGradient id="amla" cx="35%" cy="30%" r="75%">
				<stop offset="0%" stopColor="#DCEB8E" />
				<stop offset="60%" stopColor="#A8C24A" />
				<stop offset="100%" stopColor="#6F8E2A" />
			</radialGradient>
		</defs>
		<circle r="44" fill="url(#amla)" />
		{[-28, -10, 10, 28].map((x) => (
			<path key={x} d={`M ${x * 0.4} -42 Q ${x * 1.3} 0 ${x * 0.4} 42`} stroke="#86A43A" strokeWidth="2.5" fill="none" opacity="0.6" />
		))}
		<ellipse cx="-14" cy="-18" rx="10" ry="6" fill="#fff" opacity="0.35" />
	</svg>
);

export const Bibhitaki: React.FC<Art> = (p) => (
	<svg viewBox="-50 -50 100 100" style={place(p)}>
		<defs>
			<radialGradient id="bibh" cx="35%" cy="30%" r="80%">
				<stop offset="0%" stopColor="#B88A5E" />
				<stop offset="70%" stopColor="#7A5230" />
				<stop offset="100%" stopColor="#4E321C" />
			</radialGradient>
		</defs>
		<path d="M 0 -44 C 30 -40 38 0 30 24 C 22 44 -22 44 -30 24 C -38 0 -30 -40 0 -44 Z" fill="url(#bibh)" />
		<path d="M 0 -40 C 6 -10 6 14 0 40" stroke="#4E321C" strokeWidth="2" fill="none" opacity="0.5" />
		<ellipse cx="-12" cy="-16" rx="7" ry="10" fill="#fff" opacity="0.2" />
	</svg>
);

export const Haritaki: React.FC<Art> = (p) => (
	<svg viewBox="-50 -50 100 100" style={place(p)}>
		<defs>
			<linearGradient id="hari" x1="0" x2="1">
				<stop offset="0%" stopColor="#6E4A1E" />
				<stop offset="50%" stopColor="#B07A34" />
				<stop offset="100%" stopColor="#6E4A1E" />
			</linearGradient>
		</defs>
		<path d="M 0 -46 C 26 -36 26 30 0 46 C -26 30 -26 -36 0 -46 Z" fill="url(#hari)" />
		{[-14, -6, 6, 14].map((x) => (
			<path key={x} d={`M 0 -44 Q ${x * 1.4} 0 0 44`} stroke="#5A3A14" strokeWidth="2.2" fill="none" opacity="0.55" />
		))}
	</svg>
);

export const MoringaSprig: React.FC<Art> = (p) => (
	<svg viewBox="-50 -50 100 100" style={place(p)}>
		<path d="M 0 46 C 2 10 -2 -20 0 -46" stroke="#4E7A2A" strokeWidth="2.5" fill="none" />
		{[-36, -24, -12, 0, 12, 24].map((y, i) => (
			<g key={y}>
				<ellipse cx={-9} cy={y} rx={8 - i * 0.3} ry={4.5} fill="#5E9A34" transform={`rotate(-25 -9 ${y})`} />
				<ellipse cx={9} cy={y + 3} rx={8 - i * 0.3} ry={4.5} fill="#6FAE3E" transform={`rotate(25 9 ${y + 3})`} />
			</g>
		))}
		<ellipse cx={0} cy={-46} rx={4} ry={7} fill="#6FAE3E" />
	</svg>
);

export const Root: React.FC<Art> = (p) => (
	<svg viewBox="-50 -50 100 100" style={place(p)}>
		<path
			d="M -6 -46 C 4 -30 6 -10 2 6 C 0 18 -8 30 -16 44 M 2 0 C 12 10 22 22 30 40 M 0 -16 C -12 -6 -24 4 -36 10"
			stroke="#C9A06A"
			strokeWidth="9"
			strokeLinecap="round"
			fill="none"
		/>
		<path
			d="M -6 -46 C 4 -30 6 -10 2 6 C 0 18 -8 30 -16 44 M 2 0 C 12 10 22 22 30 40 M 0 -16 C -12 -6 -24 4 -36 10"
			stroke="#E8CFA2"
			strokeWidth="3.5"
			strokeLinecap="round"
			fill="none"
		/>
	</svg>
);

// ---------- Pinwheel: four cans, caps facing the hub (reference cross formation) ----------

export const Pinwheel: React.FC<{x: number; y: number; h: number; rot: number; op?: number; keys?: PackKey[]}> = ({
	x,
	y,
	h,
	rot,
	op = 1,
	keys = ['moringa', 'triphala', 'ashwagandha', 'triphala'],
}) => {
	const r = h * 0.56;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg)`, opacity: op}}>
			{keys.map((k, i) => {
				const a = i * 90;
				const rad = ((a - 90) * Math.PI) / 180;
				return <Pack key={i} k={k} x={Math.cos(rad) * r} y={Math.sin(rad) * r} h={h} rot={a + 180} shadow={false} />;
			})}
			<div
				style={{
					position: 'absolute',
					left: -h * 0.09,
					top: -h * 0.09,
					width: h * 0.18,
					height: h * 0.18,
					borderRadius: '50%',
					background: C.cream,
					border: `${h * 0.02}px solid ${C.ink}`,
				}}
			/>
		</div>
	);
};
