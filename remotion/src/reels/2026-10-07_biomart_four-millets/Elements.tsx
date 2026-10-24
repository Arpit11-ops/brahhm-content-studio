import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame} from 'remotion';
import {asset, clamp, CX, CY, display, H, PACK_RATIO, R_ARC, R_DISC, R_FIELD, R_HAIR, sans, W} from './theme';

/* ------------------------------------------------------------------ *
 * Curved type, set on a circular path.
 * `side: top`   reads left to right over the top of the ring.
 * `side: bottom` reads left to right under the ring, glyph tops
 *                pointing inward, the way the reference strapline sits.
 * ------------------------------------------------------------------ */
export const ArcText: React.FC<{
	text: string;
	radius: number;
	side: 'top' | 'bottom';
	offset: string;
	size: number;
	color: string;
	weight?: string;
	letterSpacing?: number;
	opacity?: number;
	scale?: number;
}> = ({text, radius, side, offset, size, color, weight = '800', letterSpacing = 4, opacity = 1, scale = 1}) => {
	const id = `arc-${side}-${radius}-${text.replace(/\W/g, '')}`;
	const sweep = side === 'top' ? 1 : 0;
	const d = `M ${CX - radius},${CY} A ${radius},${radius} 0 0,${sweep} ${CX + radius},${CY}`;
	return (
		<AbsoluteFill style={{opacity, transform: `scale(${scale})`}}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
				<defs>
					<path id={id} d={d} fill="none" />
				</defs>
				<text
					fill={color}
					style={{fontFamily: display, fontWeight: weight, fontSize: size, letterSpacing}}
				>
					<textPath href={`#${id}`} startOffset={offset} textAnchor="middle">
						{text}
					</textPath>
				</text>
			</svg>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ *
 * The comic splash that opens every beat: tapered wedges radiating
 * out of the centre, with a scatter of dots between them.
 * ------------------------------------------------------------------ */
export const Burst: React.FC<{progress: number; color: string}> = ({progress, color}) => {
	const spikes = 18;
	const grow = interpolate(progress, [0, 1], [0.15, 1.45], {...clamp, easing: Easing.out(Easing.cubic)});
	const fade = interpolate(progress, [0.55, 1], [1, 0], clamp);
	const paths: React.ReactElement[] = [];
	for (let i = 0; i < spikes; i++) {
		const a = (i / spikes) * Math.PI * 2;
		const long = i % 2 === 0;
		const inner = 150 * grow;
		const outer = (long ? 470 : 350) * grow;
		const halfW = long ? 0.055 : 0.035;
		const p = (r: number, t: number) => `${CX + Math.cos(t) * r},${CY + Math.sin(t) * r}`;
		paths.push(
			<path
				key={`s${i}`}
				d={`M ${p(inner, a - halfW)} L ${p(outer, a)} L ${p(inner, a + halfW)} Z`}
				fill={color}
			/>,
		);
		if (long) {
			const dr = 520 * grow;
			paths.push(<circle key={`d${i}`} cx={CX + Math.cos(a + 0.1) * dr} cy={CY + Math.sin(a + 0.1) * dr} r={10 * grow} fill={color} />);
		}
	}
	return (
		<AbsoluteFill style={{opacity: fade}}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
				<circle cx={CX} cy={CY} r={165 * grow} fill={color} />
				{paths}
			</svg>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ *
 * The ring stack: mid-tone field, three hairlines, inner disc, and
 * the white iris that sweeps outward as the pack arrives.
 * ------------------------------------------------------------------ */
export const Rings: React.FC<{
	local: number;
	mid: string;
	light: string;
	spin: number;
}> = ({local, mid, light, spin}) => {
	const field = interpolate(local, [6, 20], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
	const hair = interpolate(local, [10, 26], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const disc = interpolate(local, [14, 30], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
	const irisR = interpolate(local, [16, 40], [120, R_FIELD + 70], {...clamp, easing: Easing.out(Easing.cubic)});
	const irisO = interpolate(local, [16, 22, 40], [0, 0.95, 0], clamp);

	return (
		<AbsoluteFill>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
				<circle cx={CX} cy={CY} r={R_FIELD * field} fill={mid} />
				<g transform={`rotate(${spin} ${CX} ${CY})`} opacity={hair}>
					{R_HAIR.map((r, i) => (
						<circle
							key={r}
							cx={CX}
							cy={CY}
							r={r * hair}
							fill="none"
							stroke="rgba(255,255,255,0.82)"
							strokeWidth={i === 1 ? 5 : 3}
							strokeDasharray={i === 2 ? '26 16' : undefined}
						/>
					))}
				</g>
				<circle cx={CX} cy={CY} r={R_DISC * disc} fill={light} />
				<circle cx={CX} cy={CY} r={irisR} fill="none" stroke="#FFFFFF" strokeWidth={14} opacity={irisO} />
			</svg>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ *
 * Grain discs orbiting the ring. They fly in from outside, then drift.
 * ------------------------------------------------------------------ */
const ORBIT = [
	{angle: -0.55, radius: R_ARC + 18, size: 144, bob: 14, speed: 0.009},
	{angle: 0.42, radius: R_ARC + 54, size: 108, bob: 20, speed: -0.008},
	{angle: 3.32, radius: R_ARC + 10, size: 128, bob: 16, speed: 0.010},
	{angle: 4.05, radius: R_ARC + 60, size: 94, bob: 22, speed: -0.009},
	{angle: 5.10, radius: R_ARC + 24, size: 120, bob: 15, speed: 0.008},
];

export const Grains: React.FC<{local: number; grain: string}> = ({local, grain}) => (
	<AbsoluteFill>
		{ORBIT.map((o, i) => {
			const start = 24 + i * 3;
			const t = interpolate(local, [start, start + 18], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.2))});
			const drift = o.angle + local * o.speed * 0.06;
			const r = o.radius * interpolate(t, [0, 1], [1.7, 1]);
			const x = CX + Math.cos(drift) * r;
			const y = CY + Math.sin(drift) * r + Math.sin(local * 0.055 + i) * o.bob;
			const src = `grains/${grain}-${(i % 3) + 1}.png`;
			return (
				<Img
					key={i}
					src={asset(src)}
					style={{
						position: 'absolute',
						left: x - o.size / 2,
						top: y - o.size / 2,
						width: o.size,
						height: o.size,
						opacity: t,
						transform: `scale(${t}) rotate(${Math.sin(local * 0.03 + i) * 10}deg)`,
						filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.28))',
					}}
				/>
			);
		})}
	</AbsoluteFill>
);

/* ------------------------------------------------------------------ *
 * The pack. Rises out of the disc, then bobs. Scaled uniformly only:
 * never skewed, stretched, cropped or recoloured.
 * ------------------------------------------------------------------ */
export const Pack: React.FC<{local: number; src: string}> = ({local, src}) => {
	const rise = interpolate(local, [18, 42], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.1))});
	const h = 680;
	const w = h * PACK_RATIO;
	const y = interpolate(rise, [0, 1], [290, 0]) + Math.sin(local * 0.05) * 9;
	return (
		<Img
			src={asset(src)}
			style={{
				position: 'absolute',
				left: CX - w / 2,
				top: CY - h / 2 + 26 + y,
				width: w,
				height: h,
				opacity: interpolate(local, [18, 32], [0, 1], clamp),
				transform: `scale(${interpolate(rise, [0, 1], [0.82, 1])})`,
				filter: 'drop-shadow(0 34px 44px rgba(0,0,0,0.34))',
			}}
		/>
	);
};

/* ------------------------------------------------------------------ *
 * Persistent chrome: logo plate at the top, website CTA above the
 * Instagram caption bar. Both hold for the whole reel, the way the
 * reference locks its logo and order strip.
 * ------------------------------------------------------------------ */
export const Chrome: React.FC<{ctaPulse?: number}> = ({ctaPulse = 0}) => {
	const frame = useCurrentFrame();
	const intro = interpolate(frame, [0, 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<AbsoluteFill>
			<div
				style={{
					position: 'absolute',
					left: CX - 230,
					top: 196,
					width: 460,
					height: 150,
					borderRadius: 26,
					background: '#FFFFFF',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					opacity: intro,
					transform: `scale(${interpolate(intro, [0, 1], [0.9, 1])})`,
					boxShadow: '0 14px 30px rgba(0,0,0,0.20)',
				}}
			>
				<Img src={asset('biomart-logo.png')} style={{width: 384}} />
			</div>

			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 368,
					width: W,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 18,
					opacity: intro,
					transform: `scale(${1 + ctaPulse * 0.06})`,
				}}
			>
				<span style={{fontFamily: sans, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,0.9)', letterSpacing: 1}}>
					Shop now on
				</span>
				<span
					style={{
						fontFamily: sans,
						fontWeight: 700,
						fontSize: 34,
						color: '#1B8A3E',
						background: '#FFFFFF',
						padding: '11px 28px',
						borderRadius: 999,
						letterSpacing: 0.5,
						boxShadow: '0 10px 22px rgba(0,0,0,0.22)',
					}}
				>
					biomart.in
				</span>
			</div>
		</AbsoluteFill>
	);
};
