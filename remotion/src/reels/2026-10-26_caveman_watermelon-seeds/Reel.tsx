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

const {fontFamily: DISPLAY} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: SANS} = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']});

// ---- Caveman canonical palette (Brand Bible v2 / remotion-reels SKILL) ----
// Cave Red lifted slightly from #BE1A1A so it pops at feed scale over the dark footage.
const RED = '#E0271D';
const IVORY = '#F6F0E7';
const WHITE = '#FFFFFF';
const MUTE = '#CDC2B2'; // muted cream for eyebrows / supporting lines

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-10-26_caveman_watermelon-seeds/${p}`);

type Beat = {key: string; clip: string; from: number; dur: number};

// Per-beat durations = each clip's VO length + a ~0.3s breath (no dead air). VO ends measured
// per clip (silencedetect/RMS, Oct 26): s1 ~6.0 / s3 ~6.8 / s4 ~6.3 / s5 ~6.2s; s2 is the Kokoro
// re-voice (6.57s from a 0.35s offset → ends ~6.9s). 2-frame edge fades keep the cuts from clicking.
const SECS: Record<string, number> = {hook: 6.3, char: 7.1, reveal: 7.0, crunch: 6.9, cta: 6.6};
const ORDER: {key: string; clip: string}[] = [
	{key: 'hook', clip: 's1'},
	{key: 'char', clip: 's2'},
	{key: 'reveal', clip: 's3'},
	{key: 'crunch', clip: 's4'},
	{key: 'cta', clip: 's5'},
];
let _acc = 0;
const BEATS: Beat[] = ORDER.map((o) => {
	const dur = s(SECS[o.key]);
	const beat = {...o, from: _acc, dur};
	_acc += dur;
	return beat;
});

export const WATERMELON_DURATION = _acc; // ~44.5s / 1335 frames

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

const SHADOW = '0 4px 30px rgba(0,0,0,0.75), 0 1px 5px rgba(0,0,0,0.7)';
const RED_GLOW = '0 0 2px rgba(0,0,0,0.6), 0 6px 34px rgba(0,0,0,0.7)';

const rise = (frame: number, delay: number) => {
	const o = interpolate(frame, [delay, delay + 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.16, 1, 0.3, 1),
	});
	const y = interpolate(frame, [delay, delay + 14], [30, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.16, 1, 0.3, 1),
	});
	return {opacity: o, transform: `translateY(${y}px)`};
};

// Dark scrim at the TOP so light type reads over the Cave-Red smoke / stone.
const TopScrim: React.FC<{strength?: number}> = ({strength = 0.8}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [0, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill
			style={{
				opacity: o,
				background: `linear-gradient(to bottom, rgba(8,4,3,${0.8 * strength}) 0%, rgba(8,4,3,${0.45 * strength}) 34%, rgba(8,4,3,0) 60%)`,
			}}
		/>
	);
};

// Dark scrim at the BOTTOM so type reads over the seed bed / stone.
const BottomScrim: React.FC<{dur: number; strength?: number}> = ({dur, strength = 0.8}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [0, 16, dur - 14, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill
			style={{
				opacity: o,
				background: `linear-gradient(to bottom, rgba(8,4,3,0) 46%, rgba(8,4,3,${0.6 * strength}) 74%, rgba(8,4,3,${0.88 * strength}) 100%)`,
			}}
		/>
	);
};

// Beat 1 — Hook. No product (ATTACK rule). Headline top third over the dark smoke.
const HookText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<TopScrim strength={0.95} />
			<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 210, paddingLeft: 70, paddingRight: 70}}>
				<div style={{...rise(f, 6), textAlign: 'center'}}>
					<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 48, letterSpacing: 8, color: MUTE, textShadow: SHADOW}}>LONG BEFORE CHIPS</div>
					<div style={{fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.98, color: IVORY, textShadow: SHADOW, letterSpacing: 1, marginTop: 20}}>THE ORIGINAL</div>
					<div style={{fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.98, color: RED, textShadow: RED_GLOW, letterSpacing: 1}}>CRUNCH</div>
				</div>
			</AbsoluteFill>
		</>
	);
};

// Beat 2 — the seed, named plainly (watermelon seeds). Still no product. Recognition top third.
const CharText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<TopScrim strength={0.95} />
			<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 210, paddingLeft: 70, paddingRight: 70}}>
				<div style={{...rise(f, 6), textAlign: 'center'}}>
					<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 50, letterSpacing: 6, color: MUTE, textShadow: SHADOW}}>YOU'VE ALWAYS KNOWN</div>
					<div style={{fontFamily: DISPLAY, fontSize: 158, lineHeight: 0.94, color: RED, textShadow: RED_GLOW, letterSpacing: 1, marginTop: 16}}>WATERMELON</div>
					<div style={{fontFamily: DISPLAY, fontSize: 158, lineHeight: 0.94, color: RED, textShadow: RED_GLOW, letterSpacing: 1}}>SEEDS</div>
				</div>
			</AbsoluteFill>
		</>
	);
};

// Beats 3 & 4 — product beats. Eyebrow + line in the bottom third (clear of the jar label).
const JobText: React.FC<{dur: number; eyebrow: string; name: string}> = ({dur, eyebrow, name}) => {
	const f = useCurrentFrame();
	return (
		<>
			<BottomScrim dur={dur} />
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 300, paddingLeft: 70, paddingRight: 70}}>
				<div style={{...rise(f, 5), textAlign: 'center'}}>
					<div style={{fontFamily: DISPLAY, fontSize: 56, letterSpacing: 3, color: RED, textShadow: RED_GLOW}}>{eyebrow}</div>
					<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 68, lineHeight: 1.04, color: WHITE, textShadow: SHADOW, marginTop: 14}}>{name}</div>
				</div>
			</AbsoluteFill>
		</>
	);
};

// Cave Red "Shop now" pill with the price: springs in, then a gentle breathing pulse + nudging arrow.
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
				background: RED,
				borderRadius: 999,
				padding: '26px 52px',
				display: 'flex',
				alignItems: 'center',
				gap: 20,
				boxShadow: '0 16px 50px rgba(0,0,0,0.6), 0 0 0 4px rgba(255,255,255,0.14)',
			}}
		>
			<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 50, color: WHITE, letterSpacing: 0.5}}>Shop now</span>
			<span style={{width: 2, height: 48, background: 'rgba(255,255,255,0.45)'}} />
			<span style={{fontFamily: DISPLAY, fontSize: 60, color: WHITE, letterSpacing: 1}}>₹390</span>
			<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 50, color: WHITE, transform: `translateX(${arrow}px)`}}>→</span>
		</div>
	);
};

// Beat 5 — CTA. Caveman logo + "EAT LIKE A CAVEMAN" + Shop-now pill with price + website line.
const CtaText: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	return (
		<>
			<TopScrim strength={1} />
			<BottomScrim dur={dur} strength={0.98} />
			<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 150, paddingLeft: 70, paddingRight: 70}}>
				<Img src={file('logo1-1.png')} style={{width: 300, height: 'auto', ...rise(f, 2)}} />
				<div style={{...rise(f, 10), textAlign: 'center', marginTop: 20}}>
					<div style={{fontFamily: DISPLAY, fontSize: 112, lineHeight: 0.98, color: IVORY, textShadow: SHADOW, letterSpacing: 1}}>EAT LIKE</div>
					<div style={{fontFamily: DISPLAY, fontSize: 112, lineHeight: 0.98, color: RED, textShadow: RED_GLOW, letterSpacing: 1}}>A CAVEMAN</div>
				</div>
			</AbsoluteFill>
			{/* CTA button with price + quiet website line — bottom third, above IG safe zone (Protocol 10) */}
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 330}}>
				<ShopButton delay={s(1.2)} />
				<div style={{...rise(f, s(1.8)), marginTop: 22, fontFamily: SANS, fontWeight: 700, fontSize: 46, color: RED, textShadow: RED_GLOW, letterSpacing: 1}}>caveman.co.in</div>
			</AbsoluteFill>
		</>
	);
};

const TEXT_FOR: Record<string, React.FC<{dur: number}>> = {
	hook: () => <HookText />,
	char: () => <CharText />,
	reveal: ({dur}) => <JobText dur={dur} eyebrow="ROASTED · READY · ONE INGREDIENT" name="Roasted Watermelon Seeds" />,
	crunch: ({dur}) => <JobText dur={dur} eyebrow="STRAIGHT FROM THE PACK" name="Guilt-free crunch" />,
	cta: ({dur}) => <CtaText dur={dur} />,
};

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: '#080403'}}>
			{BEATS.map((b) => {
				const Text = TEXT_FOR[b.key];
				return (
					<Sequence key={b.key} from={b.from} durationInFrames={b.dur}>
						{/* beat 2's baked Flow VO mispronounced the seed name — muted and re-voiced with Kokoro below */}
						<Video
							src={file(`clips_clean/${b.clip}.mp4`)}
							trimBefore={0}
							trimAfter={b.dur}
							volume={b.key === 'char' ? 0 : clipVol(b.dur)}
							style={{width: '100%', height: '100%', objectFit: 'cover'}}
						/>
						{b.key === 'char' && (
							<Sequence from={s(0.35)} durationInFrames={b.dur - s(0.35)} layout="none">
								<Audio src={file('vo/s2.wav')} volume={1} />
							</Sequence>
						)}
						<Text dur={b.dur} />
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};
