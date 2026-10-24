import React from 'react';
import {Easing, Img, interpolate, useCurrentFrame} from 'remotion';
import {C, clamp, display, sans} from './theme';

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

export const fade = (f: number, start: number, dur = 8) =>
	interpolate(f, [start, start + dur], [0, 1], clamp);

/**
 * Vox Creative signature: a photographic cut-out carrying a hand-drawn sticker
 * outline. Built from stacked drop-shadows so the stroke hugs the alpha edge,
 * with a small fixed rotation so it reads as cut by hand rather than by code.
 */
export const Sticker: React.FC<{
	src: string;
	width: number;
	height: number;
	left: number;
	top: number;
	outline?: string;
	ring?: number;
	tilt?: number;
	start: number;
	rise?: number;
	scaleFrom?: number;
}> = ({src, width, height, left, top, outline = C.amber, ring = 7, tilt = 0, start, rise = 28, scaleFrom = 0.94}) => {
	const frame = useCurrentFrame();
	const o = fade(frame, start, 9);
	const shadow = [
		`drop-shadow(${ring}px 0 0 ${outline})`,
		`drop-shadow(-${ring}px 0 0 ${outline})`,
		`drop-shadow(0 ${ring}px 0 ${outline})`,
		`drop-shadow(0 -${ring}px 0 ${outline})`,
		`drop-shadow(${ring * 0.7}px ${ring * 0.7}px 0 ${outline})`,
		`drop-shadow(-${ring * 0.7}px ${ring * 0.7}px 0 ${outline})`,
		`drop-shadow(${ring * 0.7}px -${ring * 0.7}px 0 ${outline})`,
		`drop-shadow(-${ring * 0.7}px -${ring * 0.7}px 0 ${outline})`,
	].join(' ');
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				width,
				height,
				opacity: o,
				translate: `0px ${interpolate(frame, [start, start + 14], [rise, 0], {...clamp, easing: easeOut})}px`,
				scale: interpolate(frame, [start, start + 16], [scaleFrom, 1], {
					...clamp,
					easing: easeOut,
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
				} as any),
				rotate: `${tilt}deg`,
			}}
		>
			<Img src={src} style={{width, height, filter: shadow}} />
		</div>
	);
};

/** Heavy condensed display copy that assembles word by word, Vox-style. */
export const Assemble: React.FC<{
	words: string[];
	start: number;
	perWord?: number;
	size: number;
	left: number;
	top: number;
	width?: number;
	color?: string;
	align?: 'left' | 'center';
	lineHeight?: number;
	letterSpacing?: number;
}> = ({
	words,
	start,
	perWord = 5,
	size,
	left,
	top,
	width,
	color = C.ink,
	align = 'left',
	lineHeight = 0.94,
	letterSpacing = -1,
}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				width,
				display: 'flex',
				flexWrap: 'wrap',
				gap: `0px ${Math.round(size * 0.22)}px`,
				justifyContent: align === 'center' ? 'center' : 'flex-start',
				fontFamily: display,
				fontSize: size,
				lineHeight,
				letterSpacing,
				color,
				textTransform: 'uppercase',
			}}
		>
			{words.map((w, i) => {
				const s = start + i * perWord;
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							opacity: fade(frame, s, 6),
							translate: `0px ${interpolate(frame, [s, s + 10], [16, 0], {...clamp, easing: easeOut})}px`,
						}}
					>
						{w}
					</span>
				);
			})}
		</div>
	);
};

/** Yellow highlighter rectangle that wipes in behind text, rough-edged. */
export const Highlight: React.FC<{
	children: React.ReactNode;
	start: number;
	left: number;
	top: number;
	size: number;
	color?: string;
	ink?: string;
	padX?: number;
	padY?: number;
	tilt?: number;
}> = ({children, start, left, top, size, color = C.amber, ink = C.ink, padX = 22, padY = 6, tilt = -1.2}) => {
	const frame = useCurrentFrame();
	const w = interpolate(frame, [start, start + 11], [0, 1], {...clamp, easing: easeOut});
	return (
		<div style={{position: 'absolute', left, top, rotate: `${tilt}deg`}}>
			<div style={{position: 'relative', display: 'inline-block', padding: `${padY}px ${padX}px`}}>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: color,
						scale: `${w} 1`,
						transformOrigin: 'left center',
						borderRadius: 3,
					}}
				/>
				<span
					style={{
						position: 'relative',
						fontFamily: display,
						fontSize: size,
						letterSpacing: -1,
						color: ink,
						opacity: fade(frame, start + 4, 6),
					}}
				>
					{children}
				</span>
			</div>
		</div>
	);
};

/** Thin dashed leader line that draws on from a label toward its subject. */
export const Leader: React.FC<{
	d: string;
	start: number;
	dur?: number;
	color?: string;
	width?: number;
}> = ({d, start, dur = 16, color = C.ink, width = 3}) => {
	const frame = useCurrentFrame();
	const LEN = 1400;
	const drawn = interpolate(frame, [start, start + dur], [LEN, 0], {...clamp, easing: easeOut});
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<path
				d={d}
				fill="none"
				stroke={color}
				strokeWidth={width}
				strokeDasharray={`14 12`}
				strokeLinecap="round"
				style={{strokeDashoffset: drawn, opacity: fade(frame, start, 4)}}
				pathLength={LEN}
			/>
		</svg>
	);
};

/** Small caps label, the thing a leader line points from. */
export const Label: React.FC<{
	text: string;
	start: number;
	left: number;
	top: number;
	size?: number;
	color?: string;
	align?: 'left' | 'right' | 'center';
}> = ({text, start, left, top, size = 34, color = C.ink, align = 'left'}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				fontFamily: display,
				fontSize: size,
				letterSpacing: 1.5,
				color,
				textTransform: 'uppercase',
				opacity: fade(frame, start, 7),
				translate: `0px ${interpolate(frame, [start, start + 10], [10, 0], {...clamp, easing: easeOut})}px`,
				textAlign: align,
				whiteSpace: 'pre',
			}}
		>
			{text}
		</div>
	);
};

/** The Vox hero number: huge figure, small caps caption underneath. */
export const HeroNumber: React.FC<{
	value: string;
	caption: string;
	start: number;
	left: number;
	top: number;
	size?: number;
	capSize?: number;
	color?: string;
}> = ({value, caption, start, left, top, size = 190, capSize = 40, color = C.ink}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left, top, width: 1080 - left * 2, textAlign: 'center'}}>
			<div
				style={{
					fontFamily: display,
					fontSize: size,
					lineHeight: 0.88,
					letterSpacing: -4,
					color,
					opacity: fade(frame, start, 6),
					translate: `0px ${interpolate(frame, [start, start + 12], [22, 0], {...clamp, easing: easeOut})}px`,
				}}
			>
				{value}
			</div>
			<div
				style={{
					fontFamily: display,
					fontSize: capSize,
					letterSpacing: 2,
					color,
					textTransform: 'uppercase',
					marginTop: 10,
					opacity: fade(frame, start + 5, 7),
				}}
			>
				{caption}
			</div>
		</div>
	);
};

/**
 * The VO transcript line. Vox anchors this to the very bottom; our reel-text
 * safe-zone rule forbids bottom-anchored baked text (Instagram covers it), so
 * it sits just above the lower third instead.
 */
export const Subtitle: React.FC<{text: string; start: number; end: number; top: number}> = ({
	text,
	start,
	end,
	top,
}) => {
	const frame = useCurrentFrame();
	const o = Math.min(fade(frame, start, 5), interpolate(frame, [end - 5, end], [1, 0], clamp));
	return (
		<div
			style={{
				position: 'absolute',
				left: 110,
				top,
				width: 860,
				textAlign: 'center',
				fontFamily: sans,
				fontWeight: 500,
				fontSize: 36,
				lineHeight: 1.32,
				color: C.ink,
				opacity: o,
			}}
		>
			{text}
		</div>
	);
};
