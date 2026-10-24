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
	useVideoConfig,
} from 'remotion';
import {loadFont as loadFraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

const {fontFamily: SERIF} = loadFraunces('normal', {weights: ['600', '900'], subsets: ['latin']});
const {fontFamily: SANS} = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']});

// ---- Pusht canonical palette (Brand Bible v2) ----
const FOREST = '#1A5C1A';
const CREAM = '#F5F0D0';
const WHITE = '#FFFFFF';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-10-21_pusht_arhar-dal/${p}`);

// ---- Beat timeline (frames @30fps). Each clip is 10s / 24fps; trims pick the VO window. ----
type Beat = {
	key: string;
	clip: string;
	from: number; // absolute start on the reel
	dur: number; // beat length
	trimBefore: number; // source in-point (frames)
	trimAfter: number; // source out-point (frames)
};

const BEATS: Beat[] = [
	{key: 'hook', clip: 'beat1_hook', from: 0, dur: s(3.0), trimBefore: s(0.0), trimAfter: s(3.0)},
	{key: 'thali', clip: 'beat2_thali', from: s(3.0), dur: s(3.2), trimBefore: s(0.6), trimAfter: s(3.8)},
	{key: 'field', clip: 'beat3_field', from: s(6.2), dur: s(4.2), trimBefore: s(1.4), trimAfter: s(5.6)},
	{key: 'rawdal', clip: 'beat4_rawdal', from: s(10.4), dur: s(4.2), trimBefore: s(1.4), trimAfter: s(5.6)},
	{key: 'pack', clip: 'beat5_pack', from: s(14.6), dur: s(8.0), trimBefore: s(0.0), trimAfter: s(8.0)},
];

export const ARHAR_DAL_DURATION = s(22.6); // 678 frames

// Absolute frames where the Flow VO is actually speaking (for music ducking).
const SPEECH: [number, number][] = [
	[s(0.0), s(2.0)], // hook
	[s(3.4), s(5.0)], // thali
	[s(6.8), s(9.3)], // field
	[s(11.0), s(14.0)], // raw dal
	[s(14.6), s(22.1)], // pack (both closing lines)
];

const DUCK_RAMP = 10;
const musicGain = (f: number) => {
	let g = 0.24;
	g *= interpolate(f, [0, 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	g *= interpolate(f, [ARHAR_DAL_DURATION - 26, ARHAR_DAL_DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	let duck = 0;
	for (const [a, b] of SPEECH) {
		const d = Math.min(
			interpolate(f, [a - DUCK_RAMP, a], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
			interpolate(f, [b, b + DUCK_RAMP], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
		);
		duck = Math.max(duck, d);
	}
	return g * (1 - 0.55 * duck); // duck music to ~45% under speech
};

// Gentle fade on each clip's own audio so cuts don't click.
const clipVol = (dur: number) => (f: number) =>
	Math.max(
		0,
		Math.min(
			interpolate(f, [0, 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
			interpolate(f, [dur - 4, dur - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
		),
	);

// ---- Animated caption block ----
const rise = (frame: number, delay: number) => {
	const o = interpolate(frame, [delay, delay + 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.16, 1, 0.3, 1),
	});
	const y = interpolate(frame, [delay, delay + 14], [26, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.16, 1, 0.3, 1),
	});
	return {opacity: o, transform: `translateY(${y}px)`};
};

const SHADOW = '0 3px 26px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.5)';

const HookText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 80}}>
			<div style={{...rise(f, 6), textAlign: 'center'}}>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 118, lineHeight: 1.02, color: WHITE, textShadow: SHADOW}}>
					You cook this
				</div>
				<div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 92, lineHeight: 1.05, color: CREAM, fontStyle: 'italic', textShadow: SHADOW, marginTop: 6}}>
					without thinking
				</div>
			</div>
		</AbsoluteFill>
	);
};

const ThaliText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 300}}>
			<div style={{...rise(f, 4), textAlign: 'center'}}>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 104, color: WHITE, textShadow: SHADOW}}>Dal, again</div>
				<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, letterSpacing: 2, color: CREAM, textShadow: SHADOW, marginTop: 10}}>
					like every other day
				</div>
			</div>
		</AbsoluteFill>
	);
};

const FieldText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 230, padding: 80}}>
			<div style={{...rise(f, 6), textAlign: 'center'}}>
				<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 44, letterSpacing: 1, color: CREAM, textShadow: SHADOW}}>But this one started on a</div>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 90, lineHeight: 1.05, color: WHITE, textShadow: SHADOW, marginTop: 8}}>
					certified organic farm
				</div>
			</div>
		</AbsoluteFill>
	);
};

const RawDalText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 540, padding: 80}}>
			<div style={{...rise(f, 6), textAlign: 'center'}}>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: WHITE, textShadow: SHADOW}}>No chemicals</div>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: CREAM, textShadow: SHADOW, marginTop: 2}}>no pesticides</div>
			</div>
		</AbsoluteFill>
	);
};

const PackText: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	// scrim fades in to seat the lower text, out at the very end
	const scrim = interpolate(f, [0, 20, dur - 18, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			{/* eyebrow above the pack */}
			<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 210}}>
				<div style={{...rise(f, 8), fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: 6, color: CREAM, textShadow: SHADOW, textTransform: 'uppercase'}}>
					Pusht Organic Arhar Dal
				</div>
			</AbsoluteFill>
			{/* lower scrim for legibility */}
			<AbsoluteFill
				style={{
					opacity: scrim,
					background: 'linear-gradient(to bottom, rgba(0,0,0,0) 58%, rgba(10,20,8,0.42) 80%, rgba(10,20,8,0.62) 100%)',
				}}
			/>
			{/* certification logos + CTA, kept above the IG bottom safe zone */}
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 400}}>
				<div style={{...rise(f, s(1.0)), display: 'flex', gap: 28, alignItems: 'center'}}>
					{['jaivik-bharat.png', 'pgs-india.png', 'india-organic.webp'].map((l) => (
						<div
							key={l}
							style={{
								width: 150,
								height: 150,
								borderRadius: 30,
								background: '#FBFAF3',
								border: '3px solid rgba(255,255,255,0.9)',
								boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								padding: 20,
							}}
						>
							<Img src={file(`logos/${l}`)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
						</div>
					))}
				</div>
				<div style={{...rise(f, s(5.6)), marginTop: 36}}>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, letterSpacing: 1, color: WHITE, textShadow: SHADOW}}>Order at{' '}</span>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, letterSpacing: 1, color: '#EADF8C', textShadow: SHADOW}}>pusht.in</span>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const TEXT_FOR: Record<string, React.FC<{dur: number}>> = {
	hook: () => <HookText />,
	thali: () => <ThaliText />,
	field: () => <FieldText />,
	rawdal: () => <RawDalText />,
	pack: ({dur}) => <PackText dur={dur} />,
};

export const Reel: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: FOREST}}>
			{BEATS.map((b) => {
				const Text = TEXT_FOR[b.key];
				return (
					<Sequence key={b.key} from={b.from} durationInFrames={b.dur}>
						<Video
							src={file(`clips_clean/${b.clip}.mp4`)}
							trimBefore={b.trimBefore}
							trimAfter={b.trimAfter}
							volume={clipVol(b.dur)}
							style={{width: '100%', height: '100%', objectFit: 'cover'}}
						/>
						<Text dur={b.dur} />
					</Sequence>
				);
			})}

			{/* Warm acoustic bed (reused licensed Pixabay track), ducked under the Flow VO */}
			<Audio src={file('audio/acoustic-guitar-sunrise-travel.mp3')} volume={musicGain} premountFor={fps} />
		</AbsoluteFill>
	);
};
