import {Video} from '@remotion/media';
import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Easing,
	Img,
	interpolate,
	Sequence,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {loadFont as loadFraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

const {fontFamily: DISPLAY} = loadFraunces('normal', {weights: ['600', '900'], subsets: ['latin']});
const {fontFamily: SANS} = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']});

// ---- Biomart canonical palette (Brand Bible v2 / remotion-reels SKILL) ----
const GREEN = '#1B8A3E';
const GOLD = '#C79A3E'; // lifted from the #8B6427 base so it reads at feed scale on dark scrims
const MINT = '#E8F5EC';
const IVORY = '#FBF5E6';
const WHITE = '#FFFFFF';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-10-24_biomart_festival-cart/${p}`);

type Beat = {key: string; clip: string; from: number; dur: number};

// Per-beat durations measured from the Flow clips' baked VO/SFX (energy VAD, Oct 24):
// content runs to s1 9.2 / s2 9.2 / s3 8.1 / s4 9.3 / s5 8.0 / s6 8.9s. Each beat is trimmed
// just past its active end, into the clip's quiet tail, so no spoken line (or the CTA) is cut.
const SECS: Record<string, number> = {hook: 9.4, chai: 9.4, tray: 8.4, nuts: 9.5, fry: 8.3, cta: 9.2};
const ORDER: {key: string; clip: string}[] = [
	{key: 'hook', clip: 's1'},
	{key: 'chai', clip: 's2'},
	{key: 'tray', clip: 's3'},
	{key: 'nuts', clip: 's4'},
	{key: 'fry', clip: 's5'},
	{key: 'cta', clip: 's6'},
];
let _acc = 0;
const BEATS: Beat[] = ORDER.map((o) => {
	const dur = s(SECS[o.key]);
	const beat = {...o, from: _acc, dur};
	_acc += dur;
	return beat;
});

export const FESTIVAL_CART_DURATION = _acc; // ~54.2s / 1626 frames

// v2+: low festive bed (Pixabay "Indian Festive" by JonasBlakewood) under the Flow-baked VO.
const HAS_MUSIC = true;

// Clip audio (baked VO + SFX) carries the reel. 2-frame edge fades so joins don't click
// without eating the spoken line (the CTA word on the final clip must survive).
const clipVol = (dur: number) => (f: number) =>
	Math.max(
		0,
		Math.min(
			interpolate(f, [0, 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
			interpolate(f, [dur - 2, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
		),
	);

// Warm festive bed under the baked VO. Fades in, floors low, fades out at the end.
const musicGain = (f: number) => {
	const base = 0.1;
	const inF = interpolate(f, [0, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const outF = interpolate(f, [FESTIVAL_CART_DURATION - 30, FESTIVAL_CART_DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return base * inF * outF;
};

const SHADOW = '0 4px 30px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.55)';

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

// Soft scrim so warm type stays legible over bright plates.
const BottomScrim: React.FC<{dur: number; strength?: number}> = ({dur, strength = 0.6}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [0, 16, dur - 14, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill
			style={{
				opacity: o,
				background: `linear-gradient(to bottom, rgba(10,8,4,0) 50%, rgba(10,8,4,${0.55 * strength}) 78%, rgba(10,8,4,${0.8 * strength}) 100%)`,
			}}
		/>
	);
};

// Soft scrim at the TOP so light type reads over the cream festival wall.
const TopScrim: React.FC<{strength?: number}> = ({strength = 0.75}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [0, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill
			style={{
				opacity: o,
				background: `linear-gradient(to bottom, rgba(10,8,4,${0.74 * strength}) 0%, rgba(10,8,4,${0.42 * strength}) 32%, rgba(10,8,4,0) 58%)`,
			}}
		/>
	);
};

// Animated "Shop now" pill button: springs in, then a gentle breathing pulse + nudging arrow.
const ShopButton: React.FC<{delay: number}> = ({delay}) => {
	const f = useCurrentFrame();
	const t = f - delay;
	const o = interpolate(t, [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const pop = interpolate(t, [0, 16], [0.82, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
	const pulse = t > 16 ? 1 + 0.028 * Math.sin((t - 16) / 8) : 1;
	const arrow = t > 16 ? 7 * Math.max(0, Math.sin((t - 16) / 7)) : 0;
	return (
		<div
			style={{
				opacity: o,
				transform: `scale(${pop * pulse})`,
				background: GREEN,
				borderRadius: 999,
				padding: '28px 56px',
				display: 'flex',
				alignItems: 'center',
				gap: 16,
				boxShadow: '0 14px 46px rgba(0,0,0,0.5), 0 0 0 4px rgba(255,255,255,0.16)',
			}}
		>
			<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, color: WHITE, letterSpacing: 0.5}}>Shop now on biomart.in</span>
			<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, color: WHITE, transform: `translateX(${arrow}px)`}}>→</span>
		</div>
	);
};

// Small round counter tick, top-left (below IG top safe zone).
const Tick: React.FC<{n: string}> = ({n}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'flex-start', paddingTop: 170, paddingLeft: 70}}>
			<div
				style={{
					...rise(f, 4),
					width: 84,
					height: 84,
					borderRadius: 42,
					background: GREEN,
					color: IVORY,
					fontFamily: DISPLAY,
					fontWeight: 900,
					fontSize: 46,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					boxShadow: SHADOW,
				}}
			>
				{n}
			</div>
		</AbsoluteFill>
	);
};

const HookText: React.FC = () => {
	const f = useCurrentFrame();
	// Anchored to the TOP third over a scrim, clear of the green market bag (which sits lower-centre).
	return (
		<>
			<TopScrim strength={0.85} />
			<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 205, paddingLeft: 70, paddingRight: 70}}>
				<div style={{...rise(f, 6), textAlign: 'center'}}>
					<div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 92, lineHeight: 1.04, color: IVORY, textShadow: SHADOW, letterSpacing: 1}}>Three weekends</div>
					<div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 92, lineHeight: 1.06, color: IVORY, textShadow: SHADOW, letterSpacing: 1}}>of guests</div>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 118, lineHeight: 1.02, color: GOLD, textShadow: '0 0 2px rgba(0,0,0,0.5), 0 6px 30px rgba(0,0,0,0.6)', letterSpacing: 1, marginTop: 16}}>ONE CART</div>
				</div>
			</AbsoluteFill>
		</>
	);
};

const JobText: React.FC<{dur: number; n: string; eyebrow: string; name: string}> = ({dur, n, eyebrow, name}) => {
	const f = useCurrentFrame();
	return (
		<>
			<BottomScrim dur={dur} />
			<Tick n={n} />
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 460, padding: 80}}>
				<div style={{...rise(f, 5), textAlign: 'center'}}>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 58, letterSpacing: 2, color: GOLD, textShadow: SHADOW}}>{eyebrow}</div>
					<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 60, lineHeight: 1.05, color: WHITE, textShadow: SHADOW, marginTop: 14}}>{name}</div>
				</div>
			</AbsoluteFill>
		</>
	);
};

const CtaText: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	return (
		<>
			<TopScrim strength={1} />
			<BottomScrim dur={dur} strength={0.95} />
			{/* Biomart logo + headline + total price, upper */}
			<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 150, paddingLeft: 70, paddingRight: 70}}>
				<Img src={file('biomart-logo-cut.png')} style={{width: 430, height: 'auto', ...rise(f, 2)}} />
				<div style={{...rise(f, 10), textAlign: 'center', marginTop: 24}}>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 84, lineHeight: 1.0, color: IVORY, textShadow: SHADOW, letterSpacing: 1}}>ONE CART</div>
					<div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 58, lineHeight: 1.05, color: MINT, textShadow: SHADOW, marginTop: 4}}>three weeks sorted</div>
				</div>
				<div style={{...rise(f, 18), marginTop: 22, display: 'flex', alignItems: 'baseline', gap: 14}}>
					<span style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: WHITE, textShadow: SHADOW}}>All four</span>
					<span style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 66, color: GOLD, textShadow: SHADOW}}>₹1,308</span>
				</div>
			</AbsoluteFill>
			{/* animated Shop-now button, above IG safe zone */}
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 370}}>
				<ShopButton delay={s(1.4)} />
			</AbsoluteFill>
		</>
	);
};

const TEXT_FOR: Record<string, React.FC<{dur: number}>> = {
	hook: () => <HookText />,
	chai: ({dur}) => <JobText dur={dur} n="1" eyebrow="FOR THE CHAI AT THE DOOR" name="Tulsi Green Tea" />,
	tray: ({dur}) => <JobText dur={dur} n="2" eyebrow="FOR THE COOKIE TRAY" name="Cashew & Pista Cookies" />,
	nuts: ({dur}) => <JobText dur={dur} n="3" eyebrow="FOR THE NIBBLES BOWL" name="Roasted Cashews" />,
	fry: ({dur}) => <JobText dur={dur} n="4" eyebrow="FOR THE BIG FRY-UP" name="Cold-Pressed Groundnut Oil" />,
	cta: ({dur}) => <CtaText dur={dur} />,
};

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: '#0A0804'}}>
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

			{/* Warm festive bed (Pixabay, royalty-free — ask Puran before download), under the baked VO */}
			{HAS_MUSIC && <Audio src={file('audio/music.mp3')} volume={musicGain} loop />}
		</AbsoluteFill>
	);
};
