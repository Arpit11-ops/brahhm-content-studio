import React, {useMemo} from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import {camera, clamp, float, ramp, seeded} from './motion';
import {C, H, T, W, art, file} from './theme';

/** Paper ground: the warm ivory sheet everything is laid on. Slow drift so it never sits dead. */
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
			{/* a warm golden-hour wash over the paper, so the ground reads as sunlit field light */}
			<AbsoluteFill style={{background: 'linear-gradient(160deg, rgba(243,199,114,0.16) 0%, rgba(239,231,200,0) 45%, rgba(107,74,42,0.10) 100%)'}} />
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
	[T.years, 500, 700, 720, 1],
	[T.years + 60, 540, 1000, 760, 0.9],
	[T.four, 540, 950, 820, 0.85],
	[T.ground, 360, 980, 660, 1],
	[T.sun, 600, 980, 680, 1],
	[T.sesame, 440, 1000, 680, 1],
	[T.mustard, 600, 980, 700, 1],
	[T.single, 540, 980, 820, 0.9],
	[T.cta, 540, 900, 720, 1.05],
	[T.end, 540, 880, 740, 1.05],
];
const sample = (f: number, i: number) => interpolate(f, LIGHT.map((k) => k[0]), LIGHT.map((k) => k[i]), {...clamp, easing: camera});

const FLECKS = 44;

/** Atmosphere over the film: golden light pool, drifting chaff/husk flecks, paper grain, vignette. */
export const Atmos: React.FC = () => {
	const f = useCurrentFrame();
	const flecks = useMemo(() => {
		const r = seeded(2003);
		return new Array(FLECKS).fill(0).map(() => ({
			x: r() * W,
			y: r() * H,
			size: 3 + r() * 7,
			speed: 0.22 + r() * 0.65,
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
					background: `radial-gradient(circle ${lr}px at ${lx}px ${ly}px, rgba(255,240,205,${0.46 * li}) 0%, rgba(250,225,170,${0.14 * li}) 50%, rgba(255,255,255,0) 100%)`,
					mixBlendMode: 'screen',
				}}
			/>
			{/* drifting chaff/husk flecks caught in warm field light */}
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
							background: m.hue < 0.55 ? 'rgba(139,105,20,0.45)' : m.hue < 0.85 ? 'rgba(26,92,26,0.34)' : 'rgba(226,165,44,0.4)',
							rotate: `${m.rot + f * (m.depth - 0.5) * 2}deg`,
							opacity: (0.25 + 0.5 * m.depth) * ramp(f, 6, 30),
							filter: m.depth < 0.3 ? 'blur(1.6px)' : undefined,
						}}
					/>
				);
			})}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(60,45,20,0.18) 100%)'}} />
			<AbsoluteFill
				style={{
					backgroundImage: `url(${file('grain.png')})`,
					backgroundRepeat: 'repeat',
					backgroundPosition: `${Math.floor(g() * 256)}px ${Math.floor(g() * 256)}px`,
					opacity: 0.2,
					mixBlendMode: 'multiply',
				}}
			/>
			{/* open from paper */}
			<AbsoluteFill style={{backgroundColor: C.paper, opacity: 1 - ramp(f, 0, 12)}} />
		</AbsoluteFill>
	);
};
