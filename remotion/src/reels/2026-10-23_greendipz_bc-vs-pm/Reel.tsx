import {Video} from '@remotion/media';
import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Easing,
	interpolate,
	Sequence,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

const {fontFamily: DISPLAY} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: SANS} = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']});

// ---- greendipz canonical palette (Brand Bible v2) ----
const GREEN = '#1FAD10';
const RED = '#CC2229';
const MINT = '#E9F9E6';
const WHITE = '#FFFFFF';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-10-23_greendipz_bc-vs-pm/${p}`);

type Beat = {key: string; clip: string; from: number; dur: number};

// trimBefore = 0 on every clip so the Flow-baked VO (which starts near the head) plays in full.
// Durations are sized to the measured VO extent per clip (silencedetect): s1 VO ends ~7.85s,
// s2 ~9.3s, s3 ~7.0s, s4 ~8.3s, s7 runs to the clip end. Each beat fully contains its line.
const BEATS: Beat[] = [
	{key: 'hook', clip: 's1', from: 0, dur: s(8.2)},
	{key: 'bc', clip: 's2', from: s(8.2), dur: s(9.5)},
	{key: 'pm', clip: 's3', from: s(17.7), dur: s(7.4)},
	{key: 'vs', clip: 's4', from: s(25.1), dur: s(9.0)},
	{key: 'cta', clip: 's7', from: s(34.1), dur: s(10.0)},
];

export const BC_VS_PM_DURATION = s(44.1); // 1323 frames

// Clip audio (baked VO + SFX) carries the reel. Short 2-frame edge fades so joins don't click
// without eating the start or end of the spoken line (the CTA word on the final clip must survive).
const clipVol = (dur: number) => (f: number) =>
	Math.max(
		0,
		Math.min(
			interpolate(f, [0, 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
			interpolate(f, [dur - 2, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
		),
	);

// Low unifying music bed under the baked VO. Fades in, floors low, fades out at the end.
const musicGain = (f: number) => {
	const base = 0.11;
	const inF = interpolate(f, [0, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const outF = interpolate(f, [BC_VS_PM_DURATION - 34, BC_VS_PM_DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return base * inF * outF;
};

const SHADOW = '0 4px 30px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.55)';
const RED_GLOW = `0 0 2px ${RED}, 0 4px 30px rgba(0,0,0,0.6)`;

const rise = (frame: number, delay: number) => {
	const o = interpolate(frame, [delay, delay + 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.16, 1, 0.3, 1),
	});
	const y = interpolate(frame, [delay, delay + 14], [28, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.16, 1, 0.3, 1),
	});
	return {opacity: o, transform: `translateY(${y}px)`};
};

// Soft scrim so white type stays legible over bright plates.
const BottomScrim: React.FC<{dur: number; strength?: number}> = ({dur, strength = 0.6}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [0, 16, dur - 14, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill
			style={{
				opacity: o,
				background: `linear-gradient(to bottom, rgba(10,10,10,0) 52%, rgba(10,10,10,${0.55 * strength}) 78%, rgba(10,10,10,${0.78 * strength}) 100%)`,
			}}
		/>
	);
};

const HookText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 80}}>
			<div style={{...rise(f, 6), textAlign: 'center'}}>
				<div style={{fontFamily: DISPLAY, fontSize: 170, lineHeight: 0.92, color: WHITE, textShadow: RED_GLOW, letterSpacing: 2}}>PICK</div>
				<div style={{fontFamily: DISPLAY, fontSize: 170, lineHeight: 0.96, color: RED, textShadow: SHADOW, letterSpacing: 2}}>A SIDE</div>
			</div>
		</AbsoluteFill>
	);
};

const RoundText: React.FC<{dur: number; team: string; line: string; accent: string}> = ({dur, team, line, accent}) => {
	const f = useCurrentFrame();
	return (
		<>
			<BottomScrim dur={dur} />
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 470, padding: 80}}>
				<div style={{...rise(f, 5), textAlign: 'center'}}>
					<div style={{fontFamily: DISPLAY, fontSize: 60, letterSpacing: 4, color: accent, textShadow: SHADOW}}>{team}</div>
					<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 86, lineHeight: 1.0, color: WHITE, textShadow: SHADOW, marginTop: 10}}>{line}</div>
				</div>
			</AbsoluteFill>
		</>
	);
};

const FaceOffText: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const vsScale = interpolate(f, [4, 20], [0.7, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
	const vsO = interpolate(f, [4, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			{/* comment prompt, top (below safe zone) */}
			<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 220, padding: 70}}>
				<div style={{...rise(f, 6), textAlign: 'center'}}>
					<div style={{fontFamily: DISPLAY, fontSize: 70, color: WHITE, textShadow: SHADOW, letterSpacing: 1}}>WHICH SIDE ARE YOU</div>
					<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, letterSpacing: 2, color: MINT, textShadow: SHADOW, marginTop: 8}}>tell us in the comments</div>
				</div>
			</AbsoluteFill>
			{/* giant VS, dead centre over the seam */}
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div style={{opacity: vsO, transform: `scale(${vsScale})`, fontFamily: DISPLAY, fontSize: 250, color: RED, textShadow: `0 0 3px ${WHITE}, 0 6px 34px rgba(0,0,0,0.7)`, letterSpacing: 4}}>VS</div>
			</AbsoluteFill>
			{/* pack labels low left / right */}
			<AbsoluteFill style={{justifyContent: 'flex-end', paddingBottom: 430}}>
				<div style={{...rise(f, s(0.8)), display: 'flex', justifyContent: 'space-between', paddingLeft: 70, paddingRight: 70}}>
					<div style={{textAlign: 'center'}}>
						<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: WHITE, textShadow: SHADOW}}>Butter Chicken</div>
						<div style={{width: 120, height: 6, background: RED, margin: '10px auto 0', borderRadius: 3}} />
					</div>
					<div style={{textAlign: 'center'}}>
						<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: WHITE, textShadow: SHADOW}}>Paneer Makhani</div>
						<div style={{width: 120, height: 6, background: GREEN, margin: '10px auto 0', borderRadius: 3}} />
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const CtaText: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	return (
		<>
			<BottomScrim dur={dur} strength={0.85} />
			{/* headline upper */}
			<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 250, padding: 70}}>
				<div style={{...rise(f, 6), textAlign: 'center'}}>
					<div style={{fontFamily: DISPLAY, fontSize: 92, lineHeight: 0.98, color: WHITE, textShadow: SHADOW, letterSpacing: 1}}>ONE JAR</div>
					<div style={{fontFamily: DISPLAY, fontSize: 92, lineHeight: 1.0, color: MINT, textShadow: SHADOW, letterSpacing: 1}}>EITHER WAY</div>
				</div>
			</AbsoluteFill>
			{/* CTA bottom, above IG safe zone */}
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 420}}>
				<div style={{...rise(f, s(1.6))}}>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 50, color: WHITE, textShadow: SHADOW}}>Shop now on </span>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 50, color: GREEN, textShadow: SHADOW}}>biomart.in</span>
				</div>
			</AbsoluteFill>
		</>
	);
};

const TEXT_FOR: Record<string, React.FC<{dur: number}>> = {
	hook: () => <HookText />,
	bc: ({dur}) => <RoundText dur={dur} team="TEAM BUTTER CHICKEN" line="Smoky and buttery" accent={RED} />,
	pm: ({dur}) => <RoundText dur={dur} team="TEAM PANEER MAKHANI" line="Creamy and mellow" accent={GREEN} />,
	vs: ({dur}) => <FaceOffText dur={dur} />,
	cta: ({dur}) => <CtaText dur={dur} />,
};

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: '#0A0A0A'}}>
			{BEATS.map((b) => {
				const Text = TEXT_FOR[b.key];
				return (
					<Sequence key={b.key} from={b.from} durationInFrames={b.dur}>
						<Video
							src={file(`clips_clean/${b.clip}.mp4`)}
							trimBefore={0}
							trimAfter={b.dur}
							volume={clipVol(b.dur)}
							style={{width: '100%', height: '100%', objectFit: 'cover'}}
						/>
						<Text dur={b.dur} />
					</Sequence>
				);
			})}

			{/* Low funk bed (Pixabay, royalty-free), looped across the reel, under the baked VO */}
			<Audio src={file('audio/music.mp3')} volume={musicGain} loop />
		</AbsoluteFill>
	);
};
