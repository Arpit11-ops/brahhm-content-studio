import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from './theme';

// Cinematic film grain.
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

// Edge darkening for focus.
export const Vignette: React.FC<{intensity?: number}> = ({intensity = 0.4}) => (
	<div
		style={{
			position: 'absolute',
			inset: 0,
			background: `radial-gradient(ellipse at center, transparent 44%, rgba(0,0,0,${intensity}) 100%)`,
			pointerEvents: 'none',
		}}
	/>
);

// Scrim that keeps text legible over footage. 'top' darkens the upper third, 'bottom' the lower third.
export const Scrim: React.FC<{side?: 'top' | 'bottom' | 'full'}> = ({side = 'bottom'}) => {
	const grad =
		side === 'top'
			? 'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.28) 26%, rgba(0,0,0,0) 46%)'
			: side === 'full'
				? 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.5) 100%)'
				: 'linear-gradient(0deg, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.3) 26%, rgba(0,0,0,0) 48%)';
	return <div style={{position: 'absolute', inset: 0, background: grad, pointerEvents: 'none'}} />;
};

// Kinetic reveal: rise + unmask + sharpen, staggered by `delay` frames.
export const Reveal: React.FC<{delay?: number; children: React.ReactNode}> = ({delay = 0, children}) => {
	const f = useCurrentFrame() - delay;
	const ease = {...clamp, easing: Easing.out(Easing.cubic)} as const;
	const opacity = interpolate(f, [0, 12], [0, 1], clamp);
	const y = interpolate(f, [0, 18], [46, 0], ease);
	const blur = interpolate(f, [0, 12], [10, 0], clamp);
	const wipe = interpolate(f, [0, 16], [100, 0], ease);
	return (
		<div style={{opacity, transform: `translateY(${y}px)`, filter: `blur(${blur}px)`, clipPath: `inset(${wipe}% 0 0 0)`}}>
			{children}
		</div>
	);
};

// A thin accent rule that draws out from the left.
export const DrawRule: React.FC<{delay?: number; width?: number; color: string}> = ({delay = 0, width = 150, color}) => {
	const f = useCurrentFrame() - delay;
	const w = interpolate(f, [0, 20], [0, width], {...clamp, easing: Easing.out(Easing.cubic)});
	return <div style={{width: w, height: 6, background: color, borderRadius: 3}} />;
};
