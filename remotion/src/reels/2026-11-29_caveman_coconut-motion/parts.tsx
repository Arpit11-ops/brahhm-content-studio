import {noise} from '@remotion/effects/noise';
import {vignette} from '@remotion/effects/vignette';
import {evolvePath} from '@remotion/paths';
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, Solid, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {asset, C, TYPE_SHADOW} from './theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.55, 0.055, 0.675, 0.19);

type Sp = {src: string; w: number; h: number};

/** A sprite placed by its centre, uniform scale only. */
export const Piece: React.FC<{s: Sp; x: number; y: number; scale: number; rot?: number; blur?: number; opacity?: number; shadow?: boolean}> = ({
	s,
	x,
	y,
	scale,
	rot = 0,
	blur = 0,
	opacity = 1,
	shadow = true,
}) => {
	const w = s.w * scale;
	const h = s.h * scale;
	const f: string[] = [];
	if (shadow) f.push(`drop-shadow(0 ${18 * scale}px ${22 * scale}px rgba(60,0,0,.38))`);
	if (blur > 0.2) f.push(`blur(${blur}px)`);
	return <Img src={s.src} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${rot}deg`, opacity, filter: f.join(' ') || undefined}} />;
};

/** Ref 1 painterly gradient: deep Cave Red pooling to warm coral, hue drifting, brushed texture + faint line-art pattern. */
export const RedWorld: React.FC<{drift?: number; pattern?: number}> = ({drift = 0, pattern = 0.07}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const t = frame + drift;
	const cx = 50 + Math.sin(t / 70) * 8;
	const cy = 44 + Math.cos(t / 85) * 6;
	return (
		<AbsoluteFill>
			<AbsoluteFill
				style={{
					background: `radial-gradient(120% 80% at ${cx}% ${cy}%, ${C.coral} 0%, #D0301F 38%, ${C.red} 62%, ${C.crimson} 100%)`,
				}}
			/>
			{/* brushed paint blotches */}
			<AbsoluteFill style={{background: `radial-gradient(40% 25% at ${30 + Math.sin(t / 50) * 6}% 22%, rgba(255,120,70,.22), transparent 70%), radial-gradient(45% 30% at ${72 + Math.cos(t / 60) * 5}% 78%, rgba(120,0,0,.28), transparent 70%)`}} />
			<Img src={asset('pattern.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply', opacity: pattern, scale: '1.08', translate: `0px ${-t * 0.25}px`}} />
			<Solid width={width} height={height} color="#808080" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.12}} effects={[noise({amount: 1, seed: 3})]} />
		</AbsoluteFill>
	);
};

/** Ref 3 soft cream world with the red line-art pattern clearly visible. */
export const CreamWorld: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: `radial-gradient(90% 70% at 50% 45%, #FFFDF8 0%, ${C.cream} 55%, #F7DCC2 100%)`}}>
			<Img src={asset('pattern.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply', opacity: 0.16, translate: `0px ${-frame * 0.35}px`, scale: '1.08'}} />
		</AbsoluteFill>
	);
};

export const GrainVignette: React.FC = () => {
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<Solid width={width} height={height} color="transparent" style={{position: 'absolute', inset: 0, opacity: 0.5}} effects={[vignette({amount: 0.4, radius: 0.9})]} />
			<Solid width={width} height={height} color="#808080" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.08}} effects={[noise({amount: 1, seed: 9})]} />
		</AbsoluteFill>
	);
};

/** Ref 2 burst: short strokes radiating out around a headline as it lands. */
export const BurstLines: React.FC<{x: number; y: number; at: number; color?: string; r0?: number; r1?: number; n?: number}> = ({x, y, at, color = C.cream, r0 = 200, r1 = 330, n = 10}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame - at, [0, 12], [0, 1], {...clamp, easing: EASE_OUT});
	const fade = interpolate(frame - at, [8, 16], [1, 0], clamp);
	if (frame < at || fade <= 0) return null;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: n}, (_, i) => {
				const a = (i / n) * Math.PI * 2 + 0.3;
				const ra = r0 + (r1 - r0) * p * 0.6;
				const rb = ra + 60 * (1 - p * 0.5);
				return <line key={i} x1={x + Math.cos(a) * ra} y1={y + Math.sin(a) * ra * 0.8} x2={x + Math.cos(a) * rb} y2={y + Math.sin(a) * rb * 0.8} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={fade} />;
			})}
		</svg>
	);
};

/** Ref 3 text entrance: slides in from the side with a directional smear that resolves to sharp. */
export const SlideWord: React.FC<{at: number; from?: 'left' | 'right' | 'bottom'; out?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, from = 'left', out, children, style}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - at, fps, durationInFrames: 12, config: {damping: 15, stiffness: 170}});
	const exit = out === undefined ? 0 : interpolate(frame - out, [0, 7], [0, 1], {...clamp, easing: EASE_IN});
	const dist = from === 'bottom' ? 0 : 520;
	const dx = (from === 'left' ? -1 : from === 'right' ? 1 : 0) * (1 - p) * dist + exit * -700;
	const dy = from === 'bottom' ? (1 - p) * 260 : 0;
	const speed = Math.abs(1 - p) + exit;
	const smear = Math.min(14, speed * 26);
	if (frame < at) return null;
	return (
		<div style={{translate: `${dx}px ${dy}px`, opacity: interpolate(frame - at, [0, 3], [0, 1], clamp) * (1 - exit), filter: smear > 0.5 ? `blur(${smear}px)` : undefined, ...style}}>
			{children}
		</div>
	);
};

/** Ref 2 organic splash wipe: a coconut-milk blob floods the frame, then tears open to reveal the next scene. */
export const SplashWipe: React.FC = () => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const half = durationInFrames / 2;
	const grow = interpolate(frame, [0, half], [0, 1], {...clamp, easing: EASE_IN});
	const open = interpolate(frame, [half, durationInFrames], [0, 1], {...clamp, easing: EASE_OUT});
	const blob = (s: number, seed: number) => {
		const pts = Array.from({length: 14}, (_, i) => {
			const a = (i / 14) * Math.PI * 2;
			const wob = 1 + 0.28 * Math.sin(i * 2.3 + seed) + 0.16 * Math.cos(i * 4.1 + seed * 2);
			return [540 + Math.cos(a) * s * wob, 960 + Math.sin(a) * s * wob * 1.2];
		});
		return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + 'Z';
	};
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<defs>
				<mask id="tear">
					<rect width={1080} height={1920} fill="white" />
					{open > 0 ? <path d={blob(open * 1500, 4.2)} fill="black" /> : null}
				</mask>
			</defs>
			<path d={blob(grow * 1500, 1.1)} fill={C.coconut} mask="url(#tear)" />
			{/* trailing droplets */}
			{grow > 0.15 && open < 0.6
				? Array.from({length: 7}, (_, i) => {
						const a = i * 0.9 + 0.4;
						const r = 380 + grow * 640 + i * 30;
						return <circle key={i} cx={540 + Math.cos(a) * r} cy={960 + Math.sin(a) * r * 1.15} r={26 - i * 2} fill={C.coconut} opacity={1 - open} />;
					})
				: null}
		</svg>
	);
};

/** Ref 3 hand-drawn arrow: a curved stroke drawing itself, with an arrow head at the end. */
export const DrawArrow: React.FC<{d: string; at: number; head: [number, number, number]; color?: string}> = ({d, at, head, color = C.cream}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame - at, [0, 12], [0, 1], {...clamp, easing: EASE_OUT});
	if (frame < at) return null;
	const {strokeDasharray, strokeDashoffset} = evolvePath(p, d);
	const [hx, hy, ha] = head;
	const hp = interpolate(frame - at, [10, 14], [0, 1], clamp);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 3px 6px rgba(60,0,0,.35))'}}>
			<path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
			<g transform={`translate(${hx} ${hy}) rotate(${ha})`} opacity={hp}>
				<path d="M -22 -14 L 0 0 L -22 14" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
			</g>
		</svg>
	);
};

export const H: React.CSSProperties = {fontFamily: 'inherit', color: C.cream, textTransform: 'uppercase', lineHeight: 0.92, textShadow: TYPE_SHADOW, margin: 0};
