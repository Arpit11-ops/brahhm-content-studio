import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from './theme';

// Cinematic film grain (adapted from the video toolkit's FilmGrain).
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.05}) => {
	const frame = useCurrentFrame();
	const seed = frame % 90;
	return (
		<div style={{position: 'absolute', inset: 0, opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
			<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
				<filter id={`grain-${seed}`}>
					<feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed={seed} stitchTiles="stitch" />
				</filter>
				<rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
			</svg>
		</div>
	);
};

// Cinematic edge darkening.
export const Vignette: React.FC<{intensity?: number}> = ({intensity = 0.4}) => (
	<div
		style={{
			position: 'absolute',
			inset: 0,
			background: `radial-gradient(ellipse at center, transparent 46%, rgba(0,0,0,${intensity}) 100%)`,
			pointerEvents: 'none',
		}}
	/>
);

// Warm gold light-leak that sweeps across once, early in the beat.
export const LightLeak: React.FC<{from?: number}> = ({from = 0}) => {
	const f = useCurrentFrame() - from;
	const x = interpolate(f, [0, 110], [-25, 125], clamp);
	const o = interpolate(f, [0, 18, 80, 110], [0, 0.55, 0.45, 0], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				pointerEvents: 'none',
				opacity: o,
				mixBlendMode: 'screen',
				background: `radial-gradient(55% 38% at ${x}% 16%, rgba(231,207,156,0.6) 0%, rgba(231,207,156,0) 62%)`,
			}}
		/>
	);
};

// Kinetic reveal: each element rises + unmasks + sharpens, staggered by `delay` frames.
export const Reveal: React.FC<{delay?: number; children: React.ReactNode}> = ({delay = 0, children}) => {
	const f = useCurrentFrame() - delay;
	const ease = {...clamp, easing: Easing.out(Easing.cubic)} as const;
	const opacity = interpolate(f, [0, 16], [0, 1], clamp);
	const y = interpolate(f, [0, 20], [52, 0], ease);
	const blur = interpolate(f, [0, 14], [12, 0], clamp);
	const wipe = interpolate(f, [0, 18], [100, 0], ease);
	return (
		<div style={{opacity, transform: `translateY(${y}px)`, filter: `blur(${blur}px)`, clipPath: `inset(${wipe}% 0 0 0)`}}>
			{children}
		</div>
	);
};

// A thin gold rule that draws out from the left.
export const DrawRule: React.FC<{delay?: number; width?: number; color: string}> = ({delay = 0, width = 150, color}) => {
	const f = useCurrentFrame() - delay;
	const w = interpolate(f, [0, 22], [0, width], {...clamp, easing: Easing.out(Easing.cubic)});
	return <div style={{width: w, height: 4, background: color, borderRadius: 2}} />;
};
