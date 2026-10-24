import React, {useMemo} from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import {camera, clamp, float, ramp, seeded} from './motion';
import {C, H, T, W, art, file} from './theme';

/** Paper ground: the cream sheet everything is laid on. Slow drift so it never sits dead. */
export const Paper: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: C.cream, overflow: 'hidden'}}>
			<Img
				src={art('bg_paper.jpg')}
				style={{
					position: 'absolute',
					left: -90,
					top: -160,
					width: W + 180,
					height: H + 320,
					objectFit: 'cover',
					translate: `${float(f, 12, 460)}px ${interpolate(f, [0, T.end], [0, -70], clamp)}px`,
					scale: interpolate(f, [0, T.end], [1.06, 1.0], clamp),
				}}
			/>
		</AbsoluteFill>
	);
};

/**
 * Where the soft key light sits over time. It follows the subject from shot to shot.
 * [frame, x, y, radius, intensity]
 */
const LIGHT: readonly [number, number, number, number, number][] = [
	[0, 540, 900, 200, 0],
	[12, 540, 900, 640, 1],
	[T.years, 520, 700, 700, 1],
	[T.years + 60, 540, 1000, 760, 0.9],
	[T.four, 540, 950, 820, 0.8],
	[T.dream, 360, 960, 640, 1],
	[T.tulsi, 600, 1050, 700, 1],
	[T.tummy, 540, 1030, 700, 1],
	[T.liv, 520, 950, 700, 1],
	[T.total, 540, 950, 820, 0.85],
	[T.cta, 540, 880, 700, 1.05],
	[T.end, 540, 860, 720, 1.05],
];
const sample = (f: number, i: number) => interpolate(f, LIGHT.map((k) => k[0]), LIGHT.map((k) => k[i]), {...clamp, easing: camera});

const FLECKS = 46;

/** Atmosphere over the film: light pool, drifting tea flecks, paper grain, soft vignette. */
export const Atmos: React.FC = () => {
	const f = useCurrentFrame();
	const flecks = useMemo(() => {
		const r = seeded(2003);
		return new Array(FLECKS).fill(0).map(() => ({
			x: r() * W,
			y: r() * H,
			size: 3 + r() * 7,
			speed: 0.25 + r() * 0.7,
			sway: 8 + r() * 22,
			phase: r() * 300,
			rot: r() * 360,
			hue: r(),
			depth: r(),
		}));
	}, []);
	const lx = sample(f, 1);
	const ly = sample(f, 2);
	const lr = sample(f, 3);
	const li = sample(f, 4);
	const g = seeded(f * 977 + 13);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(circle ${lr}px at ${lx}px ${ly}px, rgba(255,252,240,${0.42 * li}) 0%, rgba(255,250,235,${0.12 * li}) 50%, rgba(255,255,255,0) 100%)`,
					mixBlendMode: 'screen',
				}}
			/>
			{/* drifting dried-leaf flecks, like tea dust caught in window light */}
			{flecks.map((m, i) => {
				const y = ((((m.y - f * m.speed * (0.5 + m.depth)) % (H + 40)) + H + 40) % (H + 40)) - 20;
				const x = m.x + Math.sin((f + m.phase) / 44) * m.sway;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: m.size * (0.5 + m.depth),
							height: m.size * (0.28 + m.depth * 0.3),
							borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
							background: m.hue < 0.55 ? 'rgba(26,107,90,0.5)' : m.hue < 0.85 ? 'rgba(46,139,87,0.4)' : 'rgba(192,57,43,0.32)',
							rotate: `${m.rot + f * (m.depth - 0.5) * 2}deg`,
							opacity: (0.25 + 0.5 * m.depth) * ramp(f, 6, 30),
							filter: m.depth < 0.3 ? 'blur(1.6px)' : undefined,
						}}
					/>
				);
			})}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(60,45,20,0.16) 100%)'}} />
			<AbsoluteFill
				style={{
					backgroundImage: `url(${file('grain.png')})`,
					backgroundRepeat: 'repeat',
					backgroundPosition: `${Math.floor(g() * 256)}px ${Math.floor(g() * 256)}px`,
					opacity: 0.22,
					mixBlendMode: 'multiply',
				}}
			/>
			{/* open from paper */}
			<AbsoluteFill style={{backgroundColor: C.paper, opacity: 1 - ramp(f, 0, 12)}} />
		</AbsoluteFill>
	);
};
