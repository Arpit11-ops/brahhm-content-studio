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
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

const {fontFamily: CARD} = loadMontserrat('normal', {weights: ['800'], subsets: ['latin']});
const {fontFamily: SERIF} = loadPlayfair('normal', {weights: ['700'], subsets: ['latin']});
const {fontFamily: SANS} = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']});

// ---- Health Fields palette (Brand Bible v2) ----
const TEAL = '#1A6B5A';
const DEEP_TEAL = '#003C32';
const CREAM = '#F5F2E8';
const GOLD = '#E2B44A'; // matches the gold SHILAJIT wordmark on the jar
const WHITE = '#FFFFFF';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-11-17_healthfields_shilajit-guardians/${p}`);
const CLIP_SEC = 4.0;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---- VO: Gemini "Algenib", one narration take sliced into 15 lines (durations in s) ----
const VO = {
	l01: 3.87, l02: 1.54, l03: 1.17, l04: 2.43, l05: 4.2, l06: 3.1, l07: 3.32, l08: 3.6,
	l09: 3.92, l10: 3.61, l11: 5.19, l12: 2.45, l13: 0.7, l14: 5.84, l15: 1.98,
} as const;
type LineKey = keyof typeof VO;

// Hinglish captions, chunk by chunk (NO DOTS rule: no full stops on screen)
const CAPTIONS: Record<LineKey, string[]> = {
	l01: ['Aisi jagah', 'jahaan kuch zinda', 'nahi rehta'],
	l02: ['Wahin se', 'nikalta hai'],
	l03: ['Shilajit'],
	l04: ['Himalaya ki', 'oonchi chattaanon se'],
	l05: ['Par jaisa nikalta hai', 'waisa kisi dabbe mein', 'nahi ja sakta'],
	l06: ['Raw shilajit mein', 'impurities', 'hoti hain'],
	l07: ['Isliye uske saath', 'chaar pehredaar'],
	l08: ['Pehla', 'jo har impurity ko', 'alag karta hai'],
	l09: ['Doosra', 'jo dabba bharne ke liye', 'kuch bhi milaane', 'nahi deta'],
	l10: ['Teesra', 'jab sab chhan jaata hai', 'sirf resin', 'aage chalta hai'],
	l11: ['Aur chautha', 'jo andar reh jaata hai', 'Fulvic acid', 'Trace minerals'],
	l12: ['Chaar pehredaar', 'Ek shilajit'],
	l13: ['Ek dabba'],
	l14: ['Health Fields', 'Himalayan Shilajit', 'matar ke daane jitna', 'gunguna paani ya doodh mein', 'khaane ke baad'],
	l15: ['Milega healthfields.in par'],
};

// ---- Beats: one muted Flow clip each (s15 = end card). Lines play back to back inside a beat ----
type Card = {top: string; bottom: string};
// skyText: jar beats keep captions + card in the clear sky so nothing sits on the label
type Def = {id: string; clip?: string; lines: LineKey[]; lead: number; gap?: number; tail: number; card?: Card; skyText?: boolean; sfx?: [string, number, number][]};
const DEF: Def[] = [
	{id: 's01', clip: 's01_cliff', lines: ['l01'], lead: 0.6, tail: 0.3, sfx: [['thunder', 0, 0.75]]},
	{id: 's02', clip: 's02_seep', lines: ['l02'], lead: 0.2, tail: 0.45, sfx: [['drip', 1.6, 0.6]]},
	{id: 's03', clip: 's03_shilajit_giant', lines: ['l03', 'l04'], lead: 0.35, gap: 0.3, tail: 0.35, card: {top: 'SHILAJIT', bottom: 'HIMALAYAN'}, sfx: [['boom', 0.05, 0.85], ['thunder', 1.2, 0.3]]},
	{id: 's04', clip: 's04_giant_face', lines: ['l05'], lead: 0.2, tail: 0.25, sfx: [['glint', 0.4, 0.35]]},
	{id: 's05', clip: 's05_raw_palm', lines: ['l06'], lead: 0.2, tail: 0.25, sfx: [['dust', 0.8, 0.5]]},
	{id: 's06', clip: 's06_summit_four', lines: ['l07'], lead: 0.2, tail: 0.3, sfx: [['whoosh_up', 1.8, 0.45]]},
	{id: 's07', clip: 's07_ice_giant', lines: ['l08'], lead: 0.3, tail: 0.25, card: {top: 'PURIFIED', bottom: 'IMPURITIES BAAHAR'}, sfx: [['boom', 0.05, 0.7]]},
	{id: 's08', clip: 's08_stone_giant', lines: ['l09'], lead: 0.3, tail: 0.25, card: {top: 'NO FILLERS', bottom: 'NO ADDITIVES'}, sfx: [['boom', 0.05, 0.7], ['thud', 1.0, 0.6]]},
	{id: 's09', clip: 's09_mesh_giant', lines: ['l10'], lead: 0.3, tail: 0.25, card: {top: 'FILTERED', bottom: 'SIRF RESIN'}, sfx: [['boom', 0.05, 0.7], ['whoosh', 0.9, 0.4]]},
	{id: 's10', clip: 's10_amber_giant', lines: ['l11'], lead: 0.3, tail: 0.3, card: {top: 'FULVIC ACID', bottom: 'TRACE MINERALS'}, sfx: [['boom', 0.05, 0.7], ['glint', 1.2, 0.4]]},
	{id: 's11', clip: 's11_five_walk', lines: ['l12'], lead: 0.2, tail: 0.3, sfx: [['thud', 0.4, 0.5], ['thud', 1.5, 0.5]]},
	{id: 's12', clip: 's12_merge', lines: [], lead: 0, tail: 2.1, sfx: [['riser', 0, 0.6]]},
	{id: 's13', clip: 's13_jar_hero', lines: ['l13'], lead: 0.35, tail: 1.0, skyText: true, sfx: [['boom', 0, 0.75], ['glint', 0.5, 0.45]]},
	{id: 's14', clip: 's14_spatula_bead', lines: ['l14'], lead: 0.25, tail: 0.35, card: {top: 'HEALTH FIELDS', bottom: 'HIMALAYAN SHILAJIT'}, skyText: true, sfx: [['drip', 3.4, 0.5]]},
	{id: 's15', lines: ['l15'], lead: 0.5, tail: 1.8, sfx: [['whoosh', 0, 0.45], ['tick', 0.7, 0.25]]},
];

let acc = 0;
const BEATS = DEF.map((d) => {
	const lineStarts: number[] = [];
	let t = d.lead;
	d.lines.forEach((k, i) => {
		lineStarts.push(t);
		t += VO[k] + (i < d.lines.length - 1 ? d.gap ?? 0.25 : 0);
	});
	const durSec = t + d.tail;
	const dur = s(durSec);
	const rate = d.clip ? Math.max(0.62, Math.min(1, CLIP_SEC / durSec)) : 1;
	const beat = {...d, from: acc, dur, rate, lineStarts};
	acc += dur;
	return beat;
});
export const REEL_FRAMES = acc;
const VO_WINDOWS = BEATS.flatMap((b) => b.lines.map((k, i) => [b.from + s(b.lineStarts[i]), b.from + s(b.lineStarts[i] + VO[k])] as const));
const MERGE = BEATS.find((b) => b.id === 's12')!;

const SHADOW = `0 0 18px rgba(0,30,25,0.75), 0 2px 6px rgba(0,30,25,0.85), 0 0 2px rgba(0,0,0,0.9)`;

// ---- Clip with the Flow watermark cropped out (1.16x zoom anchored to the top) ----
const Clip: React.FC<{src: string; rate: number}> = ({src, rate}) => (
	<AbsoluteFill style={{overflow: 'hidden'}}>
		<div style={{width: '100%', height: '100%', transform: 'scale(1.16)', transformOrigin: '50% 0%'}}>
			<Video src={src} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.06) saturate(1.05)'}} />
		</div>
	</AbsoluteFill>
);

// Gentle vignette so white type survives the snow
const Vignette: React.FC = () => (
	<AbsoluteFill
		style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,25,22,0.32) 100%), linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,30,26,0.38) 82%, rgba(0,30,26,0.2) 100%)'}}
	/>
);

// ---- Two-line guardian title card (white line + gold line), Kapiva-style ----
const TitleCard: React.FC<{card: Card; start: number; end: number; sky?: boolean}> = ({card, start, end, sky}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [start, start + 9, end - 8, end], [0, 1, 1, 0], clamp);
	const blur = interpolate(f, [start, start + 10], [10, 0], {...clamp, easing: EASE});
	const sc = interpolate(f, [start, end], [1.04, 1.0], clamp);
	return (
		<AbsoluteFill style={sky ? {alignItems: 'center', paddingTop: 250} : {justifyContent: 'center', alignItems: 'center', paddingBottom: 120}}>
			<div style={{opacity: o, filter: `blur(${blur}px)`, transform: `scale(${sc})`, textAlign: 'center', fontFamily: CARD, lineHeight: 1.0}}>
				<div style={{color: WHITE, fontSize: 96, fontWeight: 800, letterSpacing: 2, textShadow: SHADOW}}>{card.top}</div>
				<div style={{color: GOLD, fontSize: 60, fontWeight: 800, letterSpacing: 3, marginTop: 10, textShadow: SHADOW}}>{card.bottom}</div>
			</div>
		</AbsoluteFill>
	);
};

// ---- Captions: chunks timed by character share of the spoken line ----
const Caption: React.FC<{text: string; start: number; end: number; top: number}> = ({text, start, end, top}) => {
	const f = useCurrentFrame();
	if (f < start || f >= end) return null;
	const o = interpolate(f, [start, start + 4], [0, 1], clamp);
	const y = interpolate(f, [start, start + 6], [10, 0], {...clamp, easing: EASE});
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', top}}>
			<div style={{opacity: o, transform: `translateY(${y}px)`, maxWidth: 860, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 64, color: WHITE, textShadow: SHADOW, lineHeight: 1.15}}>
				{text}
			</div>
		</AbsoluteFill>
	);
};

const LineCaptions: React.FC<{k: LineKey; at: number; top: number}> = ({k, at, top}) => {
	const chunks = CAPTIONS[k];
	const total = chunks.reduce((n, c) => n + c.length + 6, 0);
	let t = at;
	const span = s(VO[k]);
	return (
		<>
			{chunks.map((c, i) => {
				const len = Math.round((span * (c.length + 6)) / total);
				const start = t;
				const end = i === chunks.length - 1 ? at + span + 6 : t + len;
				t += len;
				return <Caption key={i} text={c} start={start} end={end} top={top} />;
			})}
		</>
	);
};

// ---- End card: HF teal world, white card with logo + typed search bar, quiet CTA ----
const EndCard: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const cardIn = interpolate(f, [0, 12], [0, 1], {...clamp, easing: EASE});
	const url = 'healthfields.in';
	const typed = Math.floor(interpolate(f, [16, 16 + url.length * 2.2], [0, url.length], clamp));
	const caret = Math.floor(f / 8) % 2 === 0 && typed < url.length + 1;
	const ctaO = interpolate(f, [34, 46], [0, 1], clamp);
	const fadeOut = interpolate(f, [dur - 10, dur], [1, 0], clamp);
	return (
		<AbsoluteFill style={{opacity: fadeOut}}>
			<Img src={file('stills/s13_jar_hero.png')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(26px) brightness(0.9)', transform: 'scale(1.15)'}} />
			<AbsoluteFill style={{background: `linear-gradient(160deg, ${TEAL}EE 0%, ${DEEP_TEAL}F2 100%)`}} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 140}}>
				<div
					style={{
						opacity: cardIn,
						transform: `translateY(${(1 - cardIn) * 40}px)`,
						width: 820,
						background: CREAM,
						borderRadius: 34,
						padding: '56px 60px 60px',
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
					}}
				>
					<Img src={file('logo.png')} style={{width: 520}} />
					<div
						style={{
							marginTop: 44,
							width: '100%',
							height: 104,
							borderRadius: 52,
							background: WHITE,
							border: `3px solid ${TEAL}`,
							display: 'flex',
							alignItems: 'center',
							padding: '0 36px',
							gap: 22,
						}}
					>
						<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={TEAL} strokeWidth="2.6" strokeLinecap="round">
							<circle cx="10.5" cy="10.5" r="6.5" />
							<line x1="15.5" y1="15.5" x2="21" y2="21" />
						</svg>
						<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 50, color: DEEP_TEAL, letterSpacing: 0.5}}>
							{url.slice(0, typed)}
							<span style={{opacity: caret ? 1 : 0, color: TEAL}}>|</span>
						</div>
					</div>
				</div>
				<div style={{opacity: ctaO, marginTop: 48, fontFamily: SANS, fontWeight: 500, fontSize: 44, color: CREAM, letterSpacing: 1}}>
					Shop now on healthfields.in
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---- Music: duck under every VO line, swell into the merge, fade at the end ----
const musicGain = (f: number) => {
	let duck = 1;
	for (const [a, b] of VO_WINDOWS) {
		const d = interpolate(f, [a - 6, a, b, b + 8], [1, 0, 0, 1], clamp);
		duck = Math.min(duck, d);
	}
	const base = interpolate(duck, [0, 1], [0.3, 0.55]);
	const swell = interpolate(f, [MERGE.from - 6, MERGE.from + 10, MERGE.from + MERGE.dur, MERGE.from + MERGE.dur + 20], [0, 0.35, 0.35, 0], clamp);
	const outro = interpolate(f, [REEL_FRAMES - s(1.4), REEL_FRAMES], [1, 0], clamp);
	return (base + swell) * outro;
};

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: DEEP_TEAL}}>
			{BEATS.map((b) => (
				<Sequence key={b.id} from={b.from} durationInFrames={b.dur}>
					{b.clip ? <Clip src={file(`clips/${b.clip}.mp4`)} rate={b.rate} /> : <EndCard dur={b.dur} />}
					{b.clip && <Vignette />}
					{b.card && <TitleCard card={b.card} start={s(b.lineStarts[0]) - 4} end={b.dur} sky={b.skyText} />}
					{b.clip && b.lines.map((k, i) => <LineCaptions key={k} k={k} at={s(b.lineStarts[i])} top={b.skyText ? (b.card ? 520 : 330) : 1300} />)}
					{b.lines.map((k, i) => (
						<Sequence key={k} from={s(b.lineStarts[i])} layout="none">
							<Audio src={file(`vo/${k}.wav`)} />
						</Sequence>
					))}
					{(b.sfx ?? []).map(([name, at, vol], i) => (
						<Sequence key={`${name}${i}`} from={s(at)} layout="none">
							<Audio src={file(`sfx/${name}.wav`)} volume={vol} />
						</Sequence>
					))}
				</Sequence>
			))}
			<Audio src={file('audio/epic-trailer.mp3')} volume={musicGain} />
		</AbsoluteFill>
	);
};
