import {Audio, Video} from '@remotion/media';
import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	Sequence,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadFraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {VO} from './vo-timings';

const {fontFamily: DISPLAY} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: SERIF} = loadFraunces('normal', {weights: ['400', '500', '600'], subsets: ['latin']});
const {fontFamily: SANS} = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']});

// ---- Health Fields canonical palette (Brand Bible v2) ----
const CREAM = '#F5F2E8';
const RED = '#C0392B';
const WHITE = '#FFFFFF';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-11-21_healthfields_tulsi-vivah-aangan/${p}`);
const CLIP_SEC = 4.03;

// ---- Beats: a muted Flow clip (or the pack still) each, length driven by the Gemini VO ----
type Def = {key: keyof typeof VO; clip?: string; still?: string; trimBefore: number; tail: number};
const DEF: Def[] = [
	{key: 'b1', clip: 'clip1', trimBefore: 0.1, tail: 0.5}, // dawn aangan
	{key: 'b2', clip: 'clip2', trimBefore: 0.15, tail: 0.5}, // hands tending tulsi
	{key: 'b3', clip: 'clip3', trimBefore: 0.1, tail: 0.3}, // tulsi dressed (Vivah)
	{key: 'b4', clip: 'clip4', trimBefore: 0.1, tail: 0.8}, // the cup
	{key: 'b5', still: 'pack', trimBefore: 0, tail: 0.5}, // pack hero
	{key: 'b6', still: 'pack', trimBefore: 0, tail: 1.3}, // CTA hold on pack
];

let acc = 0;
const BEATS = DEF.map((d) => {
	const dur = s(VO[d.key].duration + d.tail);
	const avail = CLIP_SEC - d.trimBefore;
	const rate = d.clip ? Math.min(1, avail / (dur / FPS)) : 1; // slow a clip only if the beat outlasts it
	const beat = {...d, from: acc, dur, rate};
	acc += dur;
	return beat;
});
export const REEL_FRAMES = acc;

const SHADOW = '0 2px 18px rgba(8,30,24,0.55), 0 1px 3px rgba(8,30,24,0.4)';
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const rise = (frame: number, delay: number, dist = 24) => ({
	opacity: interpolate(frame, [delay, delay + 11], [0, 1], {...clamp, easing: EASE}),
	transform: `translateY(${interpolate(frame, [delay, delay + 14], [dist, 0], {...clamp, easing: EASE})}px)`,
});

// soft top + bottom wash so type always reads over the bright footage
const Scrim: React.FC<{top?: number; bottom?: number}> = ({top = 0.5, bottom = 0.28}) => (
	<AbsoluteFill
		style={{
			background: `linear-gradient(to bottom, rgba(10,28,22,${top}) 0%, rgba(10,28,22,${top * 0.5}) 20%, rgba(0,0,0,0) 42%, rgba(0,0,0,0) 66%, rgba(10,28,22,${bottom}) 100%)`,
		}}
	/>
);

const word = (b: keyof typeof VO, i: number) => s(VO[b].words[Math.min(i, VO[b].words.length - 1)].start);

// ---- b1 hook ----
const Hook: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 300}}>
			<div style={{...rise(f, 2), fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: CREAM, textShadow: SHADOW}}>
				HEALTH FIELDS
			</div>
			<div style={{...rise(f, 6), marginTop: 10, fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: 5, color: '#CBB46B', textShadow: SHADOW}}>
				SINCE 2003
			</div>
			<div style={{...rise(f, word('b1', 0) + 4, 30), marginTop: 150, textAlign: 'center'}}>
				<div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 112, lineHeight: 1.02, color: WHITE, textShadow: SHADOW}}>Every courtyard</div>
			</div>
			<div style={{...rise(f, word('b1', 3) + 2, 30), textAlign: 'center'}}>
				<div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 112, lineHeight: 1.04, color: WHITE, textShadow: SHADOW}}>had one plant</div>
			</div>
		</AbsoluteFill>
	);
};

// ---- small kicker beat (b2) ----
const Kicker: React.FC<{line: string; sub: string}> = ({line, sub}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 1060}}>
			<div style={{...rise(f, 3), width: 66, height: 5, background: RED, borderRadius: 3, marginBottom: 20, boxShadow: SHADOW}} />
			<div style={{...rise(f, 5), fontFamily: DISPLAY, fontSize: 70, lineHeight: 1, color: CREAM, letterSpacing: 2, textShadow: SHADOW, textTransform: 'uppercase', textAlign: 'center'}}>
				{line}
			</div>
			<div style={{...rise(f, 12, 16), marginTop: 16, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 40, color: WHITE, textShadow: SHADOW}}>
				{sub}
			</div>
		</AbsoluteFill>
	);
};

// ---- b3 festival ----
const Festival: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 300}}>
			<div style={{...rise(f, 4), fontFamily: DISPLAY, fontSize: 128, lineHeight: 0.96, color: WHITE, letterSpacing: 2, textShadow: SHADOW, textTransform: 'uppercase', textAlign: 'center'}}>
				Tulsi
			</div>
			<div style={{...rise(f, 9), fontFamily: DISPLAY, fontSize: 128, lineHeight: 0.98, color: '#F0C45A', letterSpacing: 2, textShadow: SHADOW, textTransform: 'uppercase', textAlign: 'center'}}>
				Vivah
			</div>
			<div style={{...rise(f, word('b3', 2) + 2, 16), marginTop: 22, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 42, color: CREAM, textShadow: SHADOW, textAlign: 'center'}}>
				dressed, and married
			</div>
		</AbsoluteFill>
	);
};

// ---- b4 bridge ----
const Bridge: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
			<div style={{...rise(f, word('b4', 4) + 2, 28), textAlign: 'center'}}>
				<div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 118, lineHeight: 1.02, color: WHITE, textShadow: SHADOW}}>now,</div>
				<div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 118, lineHeight: 1.04, color: CREAM, textShadow: SHADOW}}>your cup</div>
			</div>
		</AbsoluteFill>
	);
};

// ---- b5 product ----
const Product: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 250}}>
			<div style={{...rise(f, 4), width: 66, height: 5, background: RED, borderRadius: 3, marginBottom: 20, boxShadow: SHADOW}} />
			<div style={{...rise(f, 6), fontFamily: DISPLAY, fontSize: 72, lineHeight: 1.02, color: WHITE, letterSpacing: 1, textShadow: SHADOW, textTransform: 'uppercase', textAlign: 'center'}}>
				Organic Tulsi
			</div>
			<div style={{...rise(f, 9), fontFamily: DISPLAY, fontSize: 72, lineHeight: 1.02, color: CREAM, letterSpacing: 1, textShadow: SHADOW, textTransform: 'uppercase', textAlign: 'center'}}>
				Green Tea
			</div>
			<div style={{...rise(f, word('b5', 6) + 2, 16), marginTop: 20, fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: 2, color: '#CBB46B', textShadow: SHADOW}}>
				CERTIFIED ORGANIC · SINCE 2003
			</div>
		</AbsoluteFill>
	);
};

// ---- b6 CTA end card ----
const EndCard: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 300}}>
			<div style={{...rise(f, 2), padding: '20px 44px', borderRadius: 999, background: 'rgba(10,36,28,0.6)', border: '2px solid rgba(245,242,232,0.25)', textAlign: 'center'}}>
				<span style={{fontFamily: SANS, fontWeight: 600, fontSize: 46, color: CREAM}}>Shop now on </span>
				<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, color: '#7FD1B6'}}>healthfields.in</span>
			</div>
		</AbsoluteFill>
	);
};

// pack still with a gentle, pack-safe Ken Burns zoom (label never warps)
const StillBeat: React.FC<{src: string; dur: number}> = ({src, dur}) => {
	const f = useCurrentFrame();
	const sc = interpolate(f, [0, dur], [1.02, 1.08], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: CREAM}}>
			<Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${sc})`, transformOrigin: '50% 50%'}} />
		</AbsoluteFill>
	);
};

// Flow clip: top-anchored 1.16 zoom crops the bottom-right Flow watermark; gentle fade-in on cut
const ClipBeat: React.FC<{clip: string; trimBefore: number; rate: number}> = ({clip, trimBefore, rate}) => {
	const f = useCurrentFrame();
	const fade = interpolate(f, [0, 7], [0, 1], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#0A1C16', opacity: fade}}>
			<Video
				src={file(`clips/${clip}.mp4`)}
				trimBefore={s(trimBefore)}
				playbackRate={rate}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.16)', transformOrigin: '50% 0%'}}
			/>
		</AbsoluteFill>
	);
};

// acoustic bed, ducked well under the VO, faded in and out
const musicGain = (f: number) =>
	0.1 * interpolate(f, [0, 20], [0, 1], clamp) * interpolate(f, [REEL_FRAMES - 36, REEL_FRAMES], [1, 0], clamp);

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: CREAM}}>
			{BEATS.map((b) => (
				<Sequence key={b.key} from={b.from} durationInFrames={b.dur}>
					{b.clip ? (
						<ClipBeat clip={b.clip} trimBefore={b.trimBefore} rate={b.rate} />
					) : (
						<StillBeat src={file(`${b.still}.png`)} dur={b.dur} />
					)}
					<Scrim top={b.key === 'b1' || b.key === 'b3' ? 0.5 : 0.42} bottom={b.key === 'b2' ? 0.5 : 0.26} />
					{b.key === 'b1' && <Hook />}
					{b.key === 'b2' && <Kicker line="Watered at first light" sub="the morning ritual" />}
					{b.key === 'b3' && <Festival />}
					{b.key === 'b4' && <Bridge />}
					{b.key === 'b5' && <Product />}
					{b.key === 'b6' && <EndCard />}
					{/* Gemini (Sulafat) VO — the dominant channel, sliced per beat */}
					<Audio src={file(`vo/${b.key}.wav`)} />
				</Sequence>
			))}
			<Audio src={file('audio/music.mp3')} volume={musicGain} />
		</AbsoluteFill>
	);
};
