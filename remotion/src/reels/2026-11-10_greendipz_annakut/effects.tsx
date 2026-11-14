import React from 'react';
import {Easing, Img, interpolate, useCurrentFrame} from 'remotion';
import {anton, asset, C, clamp, tight} from './theme';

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

// Cinematic edge darkening (warm green-black).
export const Vignette: React.FC<{intensity?: number}> = ({intensity = 0.42}) => (
	<div
		style={{
			position: 'absolute',
			inset: 0,
			background: `radial-gradient(ellipse at center, transparent 46%, rgba(6,20,6,${intensity}) 100%)`,
			pointerEvents: 'none',
		}}
	/>
);

// Kinetic reveal: rise + unmask + sharpen, staggered by `delay`.
export const Reveal: React.FC<{delay?: number; y?: number; children: React.ReactNode}> = ({delay = 0, y = 46, children}) => {
	const f = useCurrentFrame() - delay;
	const ease = {...clamp, easing: Easing.out(Easing.cubic)} as const;
	const opacity = interpolate(f, [0, 15], [0, 1], clamp);
	const ty = interpolate(f, [0, 20], [y, 0], ease);
	const blur = interpolate(f, [0, 13], [10, 0], clamp);
	const wipe = interpolate(f, [0, 18], [100, 0], ease);
	return (
		<div style={{opacity, transform: `translateY(${ty}px)`, filter: `blur(${blur}px)`, clipPath: `inset(${wipe}% 0 0 0)`}}>
			{children}
		</div>
	);
};

// A thin rule that draws out from the left/centre.
export const DrawRule: React.FC<{delay?: number; width?: number; color?: string}> = ({delay = 0, width = 150, color = C.green}) => {
	const f = useCurrentFrame() - delay;
	const w = interpolate(f, [0, 22], [0, width], {...clamp, easing: Easing.out(Easing.cubic)});
	return <div style={{width: w, height: 4, background: color, borderRadius: 2}} />;
};

// Screen-blended overlay from a bright-on-black PNG (bokeh / sparkle / petals / steam).
// Optional slow vertical drift + opacity envelope so it reads as motion.
export const Screen: React.FC<{
	src: string;
	opacity?: number;
	drift?: number; // px travelled over the beat
	scale?: number;
	fadeFrames?: number;
	hold?: number; // total frames the overlay lives (for the fade-out tail)
}> = ({src, opacity = 0.5, drift = 0, scale = 1, fadeFrames = 14, hold = 9999}) => {
	const f = useCurrentFrame();
	const y = drift ? interpolate(f, [0, hold], [0, drift], clamp) : 0;
	const o = interpolate(f, [0, fadeFrames, hold - fadeFrames, hold], [0, opacity, opacity, 0], clamp);
	return (
		<Img
			src={asset(src)}
			style={{
				position: 'absolute',
				inset: 0,
				width: '100%',
				height: '100%',
				objectFit: 'cover',
				transform: `scale(${scale}) translateY(${y}px)`,
				opacity: o,
				mixBlendMode: 'screen',
				pointerEvents: 'none',
			}}
		/>
	);
};

// Running x / 7 counter, top-left inside the safe zone.
export const Counter: React.FC<{index: number; total?: number}> = ({index, total = 7}) => {
	const f = useCurrentFrame();
	const pop = interpolate(f, [0, 8, 14], [0.7, 1.12, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const o = interpolate(f, [0, 8], [0, 1], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				top: 168,
				left: 74,
				opacity: o,
				transform: `scale(${pop})`,
				transformOrigin: 'left center',
				fontFamily: tight,
				display: 'flex',
				alignItems: 'baseline',
				gap: 2,
				textShadow: '0 2px 18px rgba(0,0,0,0.6)',
			}}
		>
			<span style={{fontFamily: anton, fontSize: 92, color: C.green, lineHeight: 1}}>{index}</span>
			<span style={{fontFamily: anton, fontSize: 52, color: C.cream, lineHeight: 1, opacity: 0.9}}>/ {total}</span>
		</div>
	);
};
