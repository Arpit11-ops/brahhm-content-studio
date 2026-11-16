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
import {loadFont as loadFraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {VO} from './vo-timings';

const {fontFamily: SERIF} = loadFraunces('normal', {weights: ['600', '900'], subsets: ['latin']});
const {fontFamily: SANS} = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']});

// ---- Pusht canonical palette (Brand Bible v2) ----
const FOREST = '#1A5C1A';
const CREAM = '#F5F0D0';
const WHITE = '#FFFFFF';
const GOLD = '#EADF8C';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-11-16_pusht_rajma-cookalong/${p}`);

// ---- Beats: one Flow clip each (muted), length driven by the aligned Gemini VO ----
type Def = {key: keyof typeof VO; clip: string; trimBefore: number; tail: number};
const DEF: Def[] = [
	{key: 'b1', clip: 'beat1', trimBefore: s(0.3), tail: 3}, // soak (hook)
	{key: 'b2', clip: 'beat2', trimBefore: s(0.8), tail: 3}, // pressure cook
	{key: 'b3', clip: 'beat3', trimBefore: s(1.2), tail: 3}, // onions
	{key: 'b4', clip: 'beat4', trimBefore: s(1.0), tail: 3}, // tomatoes + spices
	{key: 'b5', clip: 'beat5', trimBefore: s(0.6), tail: 3}, // rajma folded in
	{key: 'b6', clip: 'beat6', trimBefore: s(0.8), tail: 3}, // simmer + tadka
	{key: 'b7', clip: 'beat7', trimBefore: s(0.5), tail: 3}, // pack + rice hero
	{key: 'b8', clip: 'beat8', trimBefore: s(0.8), tail: 10}, // plated result + CTA
];

let acc = 0;
const BEATS = DEF.map((d) => {
	const dur = Math.round(VO[d.key].duration * FPS) + d.tail;
	const beat = {...d, from: acc, dur};
	acc += dur;
	return beat;
});
export const REEL_FRAMES = acc; // ~1032 frames (~34.4s)

// Warm acoustic bed, low under the near-continuous VO, with fade in/out.
const musicGain = (f: number) => {
	let g = 0.15;
	g *= interpolate(f, [0, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	g *= interpolate(f, [REEL_FRAMES - 32, REEL_FRAMES], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return g;
};

const SHADOW = '0 3px 24px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.5)';

const rise = (frame: number, delay: number) => {
	const o = interpolate(frame, [delay, delay + 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.16, 1, 0.3, 1),
	});
	const y = interpolate(frame, [delay, delay + 14], [24, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.16, 1, 0.3, 1),
	});
	return {opacity: o, transform: `translateY(${y}px)`};
};

// ---- Hook (beat 1) ----
const HookText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 90}}>
			<div style={{...rise(f, 6), textAlign: 'center'}}>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 108, lineHeight: 1.02, color: WHITE, textShadow: SHADOW}}>
					Some Sundays,
				</div>
				<div style={{fontFamily: SERIF, fontWeight: 600, fontStyle: 'italic', fontSize: 58, lineHeight: 1.1, color: CREAM, textShadow: SHADOW, marginTop: 10}}>
					you don't reach for a recipe
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---- Small top-left kicker (beats 2-6) ----
const Kicker: React.FC<{text: string}> = ({text}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'flex-start', paddingTop: 210, paddingLeft: 70}}>
			<div style={{...rise(f, 5)}}>
				<div style={{width: 70, height: 4, background: GOLD, borderRadius: 2, marginBottom: 16, boxShadow: SHADOW}} />
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 38, letterSpacing: 5, color: CREAM, textShadow: SHADOW, textTransform: 'uppercase'}}>
					{text}
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---- Pack hero eyebrow (beat 7) ----
const PackText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 196}}>
			<div style={{...rise(f, 6), textAlign: 'center'}}>
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, letterSpacing: 8, color: WHITE, textShadow: SHADOW, textTransform: 'uppercase'}}>
					Organic Rajma
				</div>
				<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 4, color: CREAM, textShadow: SHADOW, textTransform: 'uppercase', marginTop: 14, opacity: 0.95}}>
					Certified organic · No additives
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---- End card CTA (beat 8) ----
const CtaText: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const scrim = interpolate(f, [0, 22, dur - 16, dur], [0, 1, 1, 0.85], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<AbsoluteFill
				style={{
					opacity: scrim,
					background: 'linear-gradient(to bottom, rgba(0,0,0,0) 54%, rgba(8,20,8,0.40) 78%, rgba(8,20,8,0.66) 100%)',
				}}
			/>
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 448}}>
				<Img
					src={file('logo/pusht_logo.png')}
					style={{
						...rise(f, s(0.8)),
						width: 156,
						height: 156,
						marginBottom: 22,
						filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.55))',
					}}
				/>
				<div style={{...rise(f, s(1.4)), fontFamily: SERIF, fontWeight: 600, fontStyle: 'italic', fontSize: 50, color: CREAM, textShadow: SHADOW, textAlign: 'center'}}>
					a Sunday worth sitting down for
				</div>
				<div style={{...rise(f, s(3.5)), marginTop: 26}}>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 52, letterSpacing: 1, color: WHITE, textShadow: SHADOW}}>Order at </span>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 52, letterSpacing: 1, color: GOLD, textShadow: SHADOW}}>pusht.in</span>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const KICKERS: Partial<Record<keyof typeof VO, string>> = {
	b2: 'The night before',
	b3: 'Low and golden',
	b4: 'Built by memory',
	b5: 'It comes together',
	b6: 'The slow simmer',
};

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: FOREST}}>
			{BEATS.map((b) => (
				<Sequence key={b.key} from={b.from} durationInFrames={b.dur}>
					<Video
						src={file(`clips/${b.clip}.mp4`)}
						trimBefore={b.trimBefore}
						trimAfter={b.trimBefore + b.dur}
						muted
						style={{width: '100%', height: '100%', objectFit: 'cover'}}
					/>
					{b.key === 'b1' && <HookText />}
					{KICKERS[b.key] && <Kicker text={KICKERS[b.key] as string} />}
					{b.key === 'b7' && <PackText />}
					{b.key === 'b8' && <CtaText dur={b.dur} />}
					{/* Per-beat Gemini (Sulafat) VO, dominant channel */}
					<Audio src={file(`vo/${b.key}.wav`)} />
				</Sequence>
			))}

			{/* Warm acoustic bed (reused licensed Pixabay track), low under the VO */}
			<Audio src={file('audio/acoustic-guitar-sunrise-travel.mp3')} volume={musicGain} />
		</AbsoluteFill>
	);
};
