import React, {useMemo} from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import {camera, clamp, float, life, ramp, seeded} from './motion';
import {C, H, T, W, art, shared} from './theme';

/**
 * Where the warm key light sits, over time. The light pool follows the subject
 * from shot to shot, so the ground is never a static wallpaper — it is lit
 * for whatever is on stage. [frame, x, y, radius, intensity]
 */
const LIGHT: readonly [number, number, number, number, number][] = [
	[0, 540, 960, 120, 0],
	[10, 540, 900, 560, 1],
	[100, 560, 860, 620, 1],
	[118, 540, 1000, 700, 0.75], // pond: cooler, wider
	[190, 520, 980, 720, 0.75],
	[205, 520, 860, 600, 1.05], // the nut, centre stage
	[360, 560, 900, 600, 1],
	[380, 300, 900, 520, 1], // process chain, light dollies with camera
	[450, 760, 900, 560, 1],
	[470, 540, 900, 640, 1],
	[580, 540, 880, 560, 1.1], // cookie
	[720, 540, 900, 760, 0.85], // numbers: broad and even
	[830, 540, 860, 600, 1.15], // pack hero
	[950, 540, 860, 640, 1.15],
];

const sample = (f: number, i: number) =>
	interpolate(
		f,
		LIGHT.map((k) => k[0]),
		LIGHT.map((k) => k[i]),
		{...clamp, easing: camera},
	);

const DUST = 70;

export const World: React.FC = () => {
	const f = useCurrentFrame();

	const motes = useMemo(() => {
		const r = seeded(4207);
		return new Array(DUST).fill(0).map(() => ({
			x: r() * W,
			y: r() * H,
			size: 1.2 + r() * 3.6,
			speed: 0.35 + r() * 1.1, // px per frame upward
			sway: 6 + r() * 18,
			phase: r() * 300,
			depth: r(), // 0 far … 1 near
		}));
	}, []);

	const lx = sample(f, 1);
	const ly = sample(f, 2);
	const lr = sample(f, 3);
	const li = sample(f, 4);

	// Pond plate owns the water beats, crossfading over the stone.
	const pond = life(f, T.pond - 4, T.flour + 6, 14, 22);

	// Grain jitters every frame (deterministic) so it reads as film, not texture.
	const g = seeded(f * 977 + 13);
	const gx = Math.floor(g() * 256);
	const gy = Math.floor(g() * 256);

	// Slow global drift — the ground breathes even on locked-off shots.
	const driftX = float(f, 14, 420);
	const driftY = interpolate(f, [0, T.end], [0, -60], clamp);

	return (
		<AbsoluteFill style={{backgroundColor: C.ink, overflow: 'hidden'}}>
			{/* cave stone plate */}
			<Img
				src={art('bg_stone.jpg')}
				style={{
					position: 'absolute',
					left: -90,
					top: -120,
					width: W + 180,
					height: H + 240,
					objectFit: 'cover',
					translate: `${driftX}px ${driftY}px`,
					scale: interpolate(f, [0, T.end], [1.08, 1.0], clamp),
					filter: 'brightness(0.62) saturate(0.9)',
				}}
			/>

			{/* pond plate — slow turn, like looking down while drifting */}
			<Img
				src={art('bg_pond.jpg')}
				style={{
					position: 'absolute',
					left: -160,
					top: -200,
					width: W + 320,
					height: H + 400,
					objectFit: 'cover',
					opacity: pond,
					rotate: `${interpolate(f, [T.pond, T.flour], [-4, 5], clamp)}deg`,
					scale: interpolate(f, [T.pond, T.flour], [1.18, 1.04], {...clamp, easing: camera}),
					filter: 'brightness(0.7) saturate(0.95)',
				}}
			/>

			{/* travelling warm key light */}
			<AbsoluteFill
				style={{
					background: `radial-gradient(circle ${lr}px at ${lx}px ${ly}px, rgba(232,160,80,${0.34 * li}) 0%, rgba(190,26,26,${0.1 * li}) 45%, rgba(0,0,0,0) 100%)`,
					mixBlendMode: 'screen',
				}}
			/>

			{/* dust motes in the light — parallax by depth */}
			<AbsoluteFill style={{mixBlendMode: 'screen'}}>
				{motes.map((m, i) => {
					const y = (((m.y - f * m.speed * (0.5 + m.depth)) % (H + 40)) + H + 40) % (H + 40) - 20;
					const x = m.x + Math.sin((f + m.phase) / 40) * m.sway;
					// motes glow only where the light falls
					const d = Math.hypot(x - lx, y - ly) / Math.max(lr, 1);
					const lit = Math.max(0, 1 - d) * li;
					const twinkle = 0.55 + 0.45 * Math.sin((f + m.phase) / 9);
					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: x,
								top: y,
								width: m.size * (0.6 + m.depth),
								height: m.size * (0.6 + m.depth),
								borderRadius: '50%',
								background: '#FFD9A8',
								opacity: (0.12 + 0.75 * lit) * twinkle * ramp(f, 6, 30),
								filter: m.depth < 0.35 ? 'blur(1.5px)' : undefined,
							}}
						/>
					);
				})}
			</AbsoluteFill>

			{/* vignette — always dark at the edges, black around the logo (Brand Bible) */}
			<AbsoluteFill
				style={{
					background:
						'radial-gradient(ellipse 78% 62% at 50% 52%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 78%, rgba(0,0,0,0.92) 100%)',
				}}
			/>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 14%)'}} />

			{/* animated film grain */}
			<AbsoluteFill
				style={{
					backgroundImage: `url(${shared('grain.png')})`,
					backgroundRepeat: 'repeat',
					backgroundPosition: `${gx}px ${gy}px`,
					opacity: 0.55,
					mixBlendMode: 'overlay',
				}}
			/>

			{/* open from black */}
			<AbsoluteFill style={{backgroundColor: C.black, opacity: 1 - ramp(f, 0, 14)}} />
		</AbsoluteFill>
	);
};
