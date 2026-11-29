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
const {fontFamily: SANS} = loadInter('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin']});

// ---- greendipz canonical palette (Brand Bible v2) ----
const GREEN = '#1FAD10';
const RED = '#CC2229';
const MINT = '#E9F9E6';
const CHARCOAL = '#1A1A1A';
const WHITE = '#FFFFFF';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-11-17_greendipz_arrabbiata-weeknight/${p}`);
const CLIP_SEC = 4.0; // every Flow clip is ~4.03s

// ---- Beats: one muted Flow clip (or a placeholder still) each, length driven by the Gemini VO ----
type Def = {key: keyof typeof VO; clip?: string; still?: string; trimBefore: number; tail: number};
const DEF: Def[] = [
	{key: 'b1', clip: 'beat1', trimBefore: 0.1, tail: 4}, // situation: app open, 40 min
	{key: 'b2', clip: 'beat2', trimBefore: 0.15, tail: 4}, // penne into salted boil
	{key: 'b3', clip: 'beat3', trimBefore: 0.1, tail: 4}, // garlic + chilli base (Flow re-run)
	{key: 'b4', clip: 'beat4', trimBefore: 0.1, tail: 6}, // whole jar spooned in
	{key: 'b5', clip: 'beat5', trimBefore: 0.15, tail: 4}, // penne + pasta water toss
	{key: 'b6', clip: 'beat6', trimBefore: 0.1, tail: 8}, // plated reveal + punchline (Flow re-run)
	{key: 'b7', clip: 'beat7', trimBefore: 0, tail: s(1.6)}, // jar end card + CTA hold
];

let acc = 0;
const BEATS = DEF.map((d) => {
	const dur = Math.round(VO[d.key].duration * FPS) + d.tail;
	const avail = CLIP_SEC - d.trimBefore;
	// stretch a clip gently only if the beat outlasts it (end card)
	const rate = d.clip ? Math.min(1, avail / (dur / FPS)) : 1;
	const beat = {...d, from: acc, dur, rate};
	acc += dur;
	return beat;
});
export const REEL_FRAMES = acc;
const B = Object.fromEntries(BEATS.map((b) => [b.key, b])) as Record<keyof typeof VO, (typeof BEATS)[number]>;

const SHADOW = '0 3px 22px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.55)';
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const rise = (frame: number, delay: number, dist = 26) => ({
	opacity: interpolate(frame, [delay, delay + 10], [0, 1], {...clamp, easing: EASE}),
	transform: `translateY(${interpolate(frame, [delay, delay + 13], [dist, 0], {...clamp, easing: EASE})}px)`,
});

// Soft dark wash over the busy top of every frame so type always reads
const TopScrim: React.FC<{strength?: number}> = ({strength = 0.55}) => (
	<AbsoluteFill
		style={{background: `linear-gradient(to bottom, rgba(10,14,10,${strength}) 0%, rgba(10,14,10,${strength * 0.6}) 22%, rgba(0,0,0,0) 42%)`}}
	/>
);

// ---- Takeaway ETA pill: persists b1 → b6, counts 40 → 12, flips to the punchline on b6 ----
const EtaPill: React.FC = () => {
	const f = useCurrentFrame();
	const mins = Math.round(interpolate(f, [B.b2.from, B.b6.from], [40, 12], clamp));
	const flip = f >= B.b6.from;
	const local = f - B.b6.from;
	const pop = flip ? interpolate(local, [0, 5, 10], [1, 1.12, 1], clamp) : 1;
	const inO = interpolate(f, [2, 10], [0, 1], clamp);
	const outO = interpolate(f, [B.b7.from - 6, B.b7.from], [1, 0], clamp);
	const dot = 0.55 + 0.45 * Math.abs(Math.sin(f / 9));
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'flex-start', paddingTop: 206, paddingLeft: 60}}>
			<div
				style={{
					opacity: inO * outO,
					transform: `scale(${pop})`,
					transformOrigin: 'left center',
					display: 'flex',
					alignItems: 'center',
					gap: 18,
					padding: '14px 30px 14px 24px',
					borderRadius: 999,
					background: 'rgba(18,18,18,0.62)',
					border: `2px solid ${flip ? RED : 'rgba(255,255,255,0.18)'}`,
					boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
				}}
			>
				<div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: dot}} />
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: 3, color: MINT, textTransform: 'uppercase'}}>
					{flip ? 'Rider still' : 'Takeaway ETA'}
				</div>
				<div style={{fontFamily: DISPLAY, fontSize: 46, lineHeight: 1, color: WHITE}}>
					{mins} <span style={{fontSize: 30, color: flip ? '#FF6B6B' : MINT}}>{flip ? 'MIN AWAY' : 'MIN'}</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---- Hook (b1) ----
const HookText: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'flex-start', paddingTop: 330, paddingLeft: 60, paddingRight: 150}}>
			<div style={{...rise(f, 3)}}>
				<div style={{fontFamily: DISPLAY, fontSize: 132, lineHeight: 0.98, color: WHITE, textShadow: SHADOW, textTransform: 'uppercase'}}>
					Back to real
				</div>
			</div>
			<div style={{...rise(f, 8)}}>
				<div style={{fontFamily: DISPLAY, fontSize: 132, lineHeight: 0.98, color: GREEN, WebkitTextStroke: '3px #0B2E07', paintOrder: 'stroke fill', textShadow: SHADOW, textTransform: 'uppercase'}}>
					weeknights
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---- Recipe kicker (b2–b6): step title + exact quantities ----
const Kicker: React.FC<{title: string; detail: string}> = ({title, detail}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'flex-start', paddingTop: 318, paddingLeft: 60, paddingRight: 150}}>
			<div style={{...rise(f, 2)}}>
				<div style={{width: 74, height: 6, background: RED, borderRadius: 3, marginBottom: 14, boxShadow: SHADOW}} />
				<div style={{fontFamily: DISPLAY, fontSize: 96, lineHeight: 1, color: WHITE, textShadow: SHADOW, textTransform: 'uppercase'}}>
					{title}
				</div>
			</div>
			<div style={{...rise(f, 7, 18), marginTop: 12}}>
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 38, lineHeight: 1.25, color: MINT, textShadow: SHADOW}}>{detail}</div>
			</div>
		</AbsoluteFill>
	);
};

// ---- End card (b7): logo + line + clean-label + CTA, all in the clear top zone so the jar stays visible ----
const EndCard: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 210}}>
			<Img src={file('logo.png')} style={{...rise(f, 2), width: 300, filter: 'drop-shadow(0 8px 22px rgba(0,0,0,0.5))'}} />
			<div style={{...rise(f, 9), marginTop: 26, textAlign: 'center'}}>
				<div style={{fontFamily: DISPLAY, fontSize: 104, lineHeight: 0.98, color: WHITE, textShadow: SHADOW, textTransform: 'uppercase'}}>
					Restaurant plate
				</div>
				<div style={{fontFamily: DISPLAY, fontSize: 104, lineHeight: 0.98, color: GREEN, WebkitTextStroke: '3px #0B2E07', paintOrder: 'stroke fill', textShadow: SHADOW, textTransform: 'uppercase'}}>
					your kitchen
				</div>
			</div>
			<div style={{...rise(f, 16, 14), marginTop: 22, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 1, color: MINT, textShadow: SHADOW}}>
				No artificial colour · No artificial flavour
			</div>
			<div style={{...rise(f, s(VO.b7.words[4].start), 14), marginTop: 34, padding: '14px 34px', borderRadius: 999, background: 'rgba(18,18,18,0.6)'}}>
				<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: WHITE}}>Shop now on </span>
				<span style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, color: GREEN}}>biomart.in</span>
			</div>
		</AbsoluteFill>
	);
};

// Placeholder for beats whose Flow clip drifted: the approved still with a slow push-in
const StillBeat: React.FC<{src: string; dur: number}> = ({src, dur}) => {
	const f = useCurrentFrame();
	const sc = interpolate(f, [0, dur], [1.0, 1.07], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${sc})`, transformOrigin: '50% 60%'}} />
		</AbsoluteFill>
	);
};

const KICKERS: Partial<Record<keyof typeof VO, {title: string; detail: string}>> = {
	b2: {title: 'Water on', detail: '200 g penne · salted water · 10 min'},
	b3: {title: 'The base', detail: 'Olive oil · 2 garlic cloves · chilli flakes'},
	b4: {title: 'Whole jar in', detail: 'greendipz Arrabbiata · 325 g'},
	b5: {title: 'Toss it through', detail: 'Penne in · a splash of pasta water'},
	b6: {title: 'To finish', detail: 'Basil · parmesan'},
};

// Funk bed under a near-continuous VO, faded in and out
const musicGain = (f: number) =>
	0.13 * interpolate(f, [0, 15], [0, 1], clamp) * interpolate(f, [REEL_FRAMES - 30, REEL_FRAMES], [1, 0], clamp);

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: CHARCOAL}}>
			{BEATS.map((b) => (
				<Sequence key={b.key} from={b.from} durationInFrames={b.dur}>
					{b.clip ? (
						<Video
							src={file(`clips/${b.clip}.mp4`)}
							trimBefore={s(b.trimBefore)}
							playbackRate={b.rate}
							muted
							style={{width: '100%', height: '100%', objectFit: 'cover'}}
						/>
					) : (
						<StillBeat src={file(`stills/${b.still}.png`)} dur={b.dur} />
					)}
					<TopScrim strength={b.key === 'b7' ? 0.72 : 0.55} />
					{b.key === 'b1' && <HookText />}
					{KICKERS[b.key] && <Kicker {...(KICKERS[b.key] as {title: string; detail: string})} />}
					{b.key === 'b7' && <EndCard />}
					{/* Gemini (Sulafat) VO, sliced per beat — the dominant channel */}
					<Audio src={file(`vo/${b.key}.wav`)} />
				</Sequence>
			))}
			<EtaPill />
			<Audio src={file('audio/music.mp3')} volume={musicGain} />
		</AbsoluteFill>
	);
};
