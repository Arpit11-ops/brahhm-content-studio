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
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {VO} from './vo-timings';

const {fontFamily: DISPLAY} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: SANS} = loadInter('normal', {weights: ['600', '700'], subsets: ['latin']});

// ---- Biomart canonical palette (Brand Bible v2) ----
const CREAM = '#FBF5E6';
const GOLD = '#D9B86A';
const DEEPGREEN = '#0E2A18';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-11-20_biomart_wedding-gifting-hamper/${p}`);
const BIOMART_LOGO = staticFile('reels/2026-11-20_biomart_wedding-gifting-hamper/biomart-logo.png');
const CLIP_SEC = 4.0;

// Each beat = one muted, watermark-cleaned (ffmpeg delogo) Flow clip, shown full-frame (no zoom).
// Baked top text survives; on b8 the baked bottom CTA overlaps the delogo patch, so it is re-drawn clean.
type Def = {key: keyof typeof VO; clip: string; trimBefore: number; tail: number};
const DEF: Def[] = [
	{key: 'b1', clip: 's1_hook', trimBefore: 0.0, tail: 0.2},
	{key: 'b2', clip: 's2_reveal', trimBefore: 0.0, tail: 0.2},
	{key: 'b3', clip: 's3_honey', trimBefore: 0.0, tail: 0.2},
	{key: 'b4', clip: 's4_sesame', trimBefore: 0.0, tail: 0.2},
	{key: 'b5', clip: 's5_cardamom', trimBefore: 0.0, tail: 0.2},
	{key: 'b6', clip: 's6_cookies', trimBefore: 0.0, tail: 0.25},
	{key: 'b7', clip: 's7_herhealth', trimBefore: 0.0, tail: 0.25},
	{key: 'b8', clip: 's8_close', trimBefore: 0.0, tail: 0.45},
];

let acc = 0;
const BEATS = DEF.map((d) => {
	const dur = s(VO[d.key].duration + d.tail);
	const avail = CLIP_SEC - d.trimBefore;
	const rate = Math.min(1, avail / (dur / FPS));
	const beat = {...d, from: acc, dur, rate};
	acc += dur;
	return beat;
});
export const REEL_FRAMES = acc;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const SHADOW = '0 2px 16px rgba(6,24,14,0.6), 0 1px 3px rgba(6,24,14,0.5)';

const rise = (frame: number, delay: number, dist = 22) => ({
	opacity: interpolate(frame, [delay, delay + 12], [0, 1], {...clamp, easing: EASE}),
	transform: `translateY(${interpolate(frame, [delay, delay + 16], [dist, 0], {...clamp, easing: EASE})}px)`,
});

const ClipBeat: React.FC<{clip: string; trimBefore: number; rate: number}> = ({clip, trimBefore, rate}) => {
	const f = useCurrentFrame();
	const fade = interpolate(f, [0, 6], [0, 1], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: DEEPGREEN, opacity: fade}}>
			<Video
				src={file(`clips_clean/${clip}.mp4`)}
				trimBefore={s(trimBefore)}
				playbackRate={rate}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover'}}
			/>
		</AbsoluteFill>
	);
};

// S8 end card: re-draw the CTA cleanly (the delogo patch lands on the baked "ORDER").
const EndCard: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<AbsoluteFill
				style={{
					background: `linear-gradient(to bottom, rgba(14,42,24,0) 46%, rgba(14,42,24,0.75) 62%, rgba(14,42,24,1) 76%, rgba(14,42,24,1) 100%)`,
				}}
			/>
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 440}}>
				<Img
					src={BIOMART_LOGO}
					style={{width: 360, height: 'auto', objectFit: 'contain', marginBottom: 52, ...rise(f, 0, 18)}}
				/>
				<div
					style={{
						...rise(f, 4),
						fontFamily: DISPLAY,
						fontSize: 78,
						lineHeight: 1,
						letterSpacing: 1,
						color: CREAM,
						textShadow: SHADOW,
						textTransform: 'uppercase',
						textAlign: 'center',
					}}
				>
					One hamper · one order
				</div>
				<div style={{...rise(f, 12, 16), marginTop: 22, textAlign: 'center'}}>
					<span style={{fontFamily: SANS, fontWeight: 600, fontSize: 44, color: CREAM, textShadow: SHADOW}}>Shop now on </span>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: GOLD, textShadow: SHADOW}}>biomart.in</span>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const musicGain = (f: number) =>
	0.1 *
	interpolate(f, [0, 24], [0, 1], clamp) *
	interpolate(f, [REEL_FRAMES - 40, REEL_FRAMES], [1, 0], clamp);

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: DEEPGREEN}}>
			{BEATS.map((b) => (
				<Sequence key={b.key} from={b.from} durationInFrames={b.dur}>
					<ClipBeat clip={b.clip} trimBefore={b.trimBefore} rate={b.rate} />
					{b.key === 'b8' && <EndCard />}
					<Audio src={file(`vo/${b.key}.wav`)} />
				</Sequence>
			))}
			<Audio src={file('audio/music.mp3')} volume={musicGain} />
		</AbsoluteFill>
	);
};
