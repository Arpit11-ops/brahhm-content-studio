import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE} from './theme';

// Cinematic film grain (overlay blend).
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.05}) => {
	const frame = useCurrentFrame();
	const seed = frame % 90;
	return (
		<div style={{position: 'absolute', inset: 0, opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
			<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
				<filter id={`grain-${seed}`}>
					<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed={seed} stitchTiles="stitch" />
				</filter>
				<rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
			</svg>
		</div>
	);
};

// Warm edge darkening for focus.
export const Vignette: React.FC<{intensity?: number}> = ({intensity = 0.55}) => (
	<div
		style={{
			position: 'absolute',
			inset: 0,
			background: `radial-gradient(ellipse 80% 70% at 50% 52%, transparent 40%, rgba(10,6,0,${intensity}) 100%)`,
			pointerEvents: 'none',
		}}
	/>
);

// Kinetic reveal: rise + unmask + sharpen, relative to its Sequence start, staggered by `delay` frames.
export const Reveal: React.FC<{delay?: number; children: React.ReactNode; dist?: number}> = ({delay = 0, children, dist = 42}) => {
	const f = useCurrentFrame() - delay;
	const opacity = interpolate(f, [0, 13], [0, 1], clamp);
	const y = interpolate(f, [0, 20], [dist, 0], EASE);
	const blur = interpolate(f, [0, 13], [12, 0], clamp);
	const wipe = interpolate(f, [0, 18], [100, 0], EASE);
	return (
		<div style={{opacity, transform: `translateY(${y}px)`, filter: `blur(${blur}px)`, clipPath: `inset(${wipe}% 0 0 0)`}}>
			{children}
		</div>
	);
};

// Candle-style flicker multiplier (0.85–1.08), deterministic per frame.
export const flicker = (frame: number, speed = 1): number => {
	const t = (frame * speed) / 30;
	return 0.96 + 0.06 * Math.sin(t * 11.3) + 0.04 * Math.sin(t * 23.7 + 1.3) + 0.02 * Math.sin(t * 41.1);
};

// Easing re-export for inline use.
export const easeOut = (f: number, a: number, b: number, from: number, to: number) =>
	interpolate(f, [a, b], [from, to], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
