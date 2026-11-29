import {lightLeak} from '@remotion/effects/light-leak';
import {noise} from '@remotion/effects/noise';
import {vignette} from '@remotion/effects/vignette';
import React from 'react';
import {AbsoluteFill, Easing, interpolate, Solid, useCurrentFrame, useVideoConfig} from 'remotion';
import {seededRandom} from '../../kit/timing';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Film grain + a soft vignette over the whole reel (WebGL effects on a transparent Solid). */
export const GrainVignette: React.FC = () => {
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<Solid width={width} height={height} color="transparent" style={{position: 'absolute', inset: 0, opacity: 0.55}} effects={[vignette({amount: 0.45, radius: 0.85})]} />
			<Solid width={width} height={height} color="#808080" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.1}} effects={[noise({amount: 1, seed: 7})]} />
		</AbsoluteFill>
	);
};

/** Warm light leak played over a cut (lives inside a TransitionSeries.Overlay). */
export const LeakOverlay: React.FC<{seed?: number; hueShift?: number}> = ({seed = 2, hueShift = 0}) => {
	const frame = useCurrentFrame();
	const {durationInFrames, width, height} = useVideoConfig();
	return (
		<Solid
			width={width}
			height={height}
			style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.6}}
			effects={[
				lightLeak({
					seed,
					hueShift,
					progress: interpolate(frame, [0, durationInFrames - 1], [0, 1], clamp),
				}),
			]}
		/>
	);
};

/* ---------------- particles (deterministic: seeded, frame-driven) ---------------- */

type Kind = 'crumb' | 'seed' | 'salt';

const look = (kind: Kind, r: () => number, size: number): React.CSSProperties => {
	if (kind === 'seed') {
		// cumin: slim, ribbed, dark brown
		return {width: size * 2.6, height: size * 0.75, borderRadius: '50%', background: 'linear-gradient(90deg,#3a1f0c,#6b4320 45%,#3a1f0c)', boxShadow: 'inset 0 0 0 1px rgba(20,8,0,.35)'};
	}
	if (kind === 'salt') {
		const pts = Array.from({length: 6}, (_, i) => {
			const a = (i / 6) * Math.PI * 2 + r() * 0.5;
			const rr = 38 + r() * 12;
			return `${50 + Math.cos(a) * rr}% ${50 + Math.sin(a) * rr}%`;
		}).join(',');
		return {width: size, height: size, clipPath: `polygon(${pts})`, background: 'linear-gradient(135deg,#ffe3e0,#e7a3a6 55%,#b8706f)'};
	}
	const rad = `${40 + r() * 30}% ${50 + r() * 30}% ${45 + r() * 30}% ${55 + r() * 25}%`;
	return {width: size, height: size * (0.75 + r() * 0.4), borderRadius: rad, background: 'radial-gradient(circle at 35% 30%,#f6c46b,#d58a2c 60%,#9c5a17)'};
};

/** Radial burst from a point — crumbs and seeds flying out with gravity (the cookie snap). */
export const Burst: React.FC<{x: number; y: number; start?: number; count?: number; seed?: number}> = ({x, y, start = 0, count = 46, seed = 11}) => {
	const frame = useCurrentFrame() - start;
	const r = seededRandom(seed);
	const parts = Array.from({length: count}, () => ({
		kind: (r() < 0.3 ? 'seed' : 'crumb') as Kind,
		ang: r() * Math.PI * 2,
		speed: 9 + r() * 26,
		size: 6 + r() * 18,
		spin: (r() - 0.5) * 30,
		depth: r(),
		look: r() * 1000,
	}));
	if (frame < 0) return null;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{parts.map((p, i) => {
				const lr = seededRandom(Math.floor(p.look) + i);
				const t = frame;
				const drag = 1 - Math.exp(-t / 14);
				const dx = Math.cos(p.ang) * p.speed * 14 * drag;
				const dy = Math.sin(p.ang) * p.speed * 14 * drag + 0.55 * t * t * 0.18;
				const near = p.depth > 0.82; // a few big, soft crumbs right at the lens
				const scale = near ? 2.4 : 0.6 + p.depth * 0.8;
				const o = interpolate(t, [0, 3, 34, 48], [0, 1, 1, 0], clamp);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x + dx,
							top: y + dy,
							...look(p.kind, lr, p.size),
							scale: String(scale),
							rotate: `${p.spin * t}deg`,
							opacity: o,
							filter: near ? 'blur(5px)' : p.depth < 0.25 ? 'blur(1.5px)' : undefined,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/** Slow floating field (seeds drifting around levitating cookies, salt falling past the honey). */
export const Drift: React.FC<{kind: Kind; count?: number; seed?: number; fall?: number; area?: [number, number, number, number]}> = ({
	kind,
	count = 18,
	seed = 3,
	fall = 0.6,
	area = [120, 380, 840, 1000],
}) => {
	const frame = useCurrentFrame();
	const r = seededRandom(seed);
	const [ax, ay, aw, ah] = area;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: count}, (_, i) => {
				const x0 = ax + r() * aw;
				const y0 = ay + r() * ah;
				const size = (kind === 'salt' ? 14 : 9) + r() * 14;
				const ph = r() * Math.PI * 2;
				const depth = r();
				const lr = seededRandom(seed * 100 + i);
				const sty = look(kind, lr, size);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x0 + Math.sin(frame / 22 + ph) * 18,
							top: y0 + frame * fall * (0.6 + depth) + Math.cos(frame / 27 + ph) * 10,
							...sty,
							rotate: `${(ph * 57 + frame * (depth - 0.5) * 3) % 360}deg`,
							scale: String(0.7 + depth * 0.7),
							filter: depth < 0.2 ? 'blur(2px)' : undefined,
							opacity: interpolate(frame, [0, 8], [0, 1], clamp),
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/** Short decaying camera shake for impacts. */
export const shake = (frame: number, at: number, amp = 14, len = 9) => {
	const t = frame - at;
	if (t < 0 || t > len) return '0px 0px';
	const k = (1 - t / len) * amp;
	return `${Math.sin(t * 2.3) * k}px ${Math.cos(t * 3.1) * k * 0.7}px`;
};

export const ease = Easing.bezier(0.16, 1, 0.3, 1);
