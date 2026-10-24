import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {
	BaseBg,
	BigNumber,
	Diya,
	Drizzle,
	Grain,
	GrainKind,
	Kinetic,
	MorphBlob,
	Orbit,
	Pack,
	Petals,
	Pill,
	Rise,
	Sweep,
	Toran,
	Underline,
} from './Kit';
import {C, PackKey, asset} from './theme';
import {VO} from './vo-timings';

// EDUCATE countdown, Biomart curation voice — "5 things every Navratri kitchen runs out of".
// v3: real BIO MART logo, text lifted clear of the pack silhouettes (soft scrims), and VO
// respelled phonetically for the Hindi terms (TTS input only; on-screen text stays correct).
// Concept, SKUs, copy, beat order, NO DOTS, baked biomart.in CTA, brand world, VO-only and the
// no-pack-pulse rule all unchanged. Motion layer from v2 kept.

const fps = 30;
// Clamp the word index: names-only VO lines can have fewer words than a reveal references,
// so index past the last word falls back to the last word (and empty → frame 0).
const w = (k: keyof typeof VO, i: number) => {
	const ws = VO[k].words;
	const j = Math.max(0, Math.min(i, ws.length - 1));
	return Math.round(ws[j].start * fps);
};

const BEATS = [
	{key: 'hook' as const, len: 136},
	{key: 'item5' as const, len: 110},
	{key: 'item4' as const, len: 122},
	{key: 'item3' as const, len: 95},
	{key: 'item2' as const, len: 108},
	{key: 'item1' as const, len: 128},
	{key: 'cta' as const, len: 138},
];
const START: Record<string, number> = {};
let _acc = 0;
for (const b of BEATS) {
	START[b.key] = _acc;
	_acc += b.len;
}
export const NAVRATRI_5_DURATION = _acc; // 837

// Festive folk-acoustic bed (Pixabay, royalty-free) ducked under each spoken VO line.
// Windows are [startFrame, endFrame] of each names-only VO line, measured from the wavs.
const MUSIC_WINDOWS: [number, number][] = [
	[0, 130], // hook
	[136, 177], // item5
	[246, 285], // item4
	[368, 393], // item3
	[463, 492], // item2
	[571, 604], // item1
	[699, 821], // cta
];
const BED = 0.42;
const DUCK = 0.18;
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const musicVol = (f: number) => {
	let v = BED;
	for (const [s, e] of MUSIC_WINDOWS) {
		if (f >= s - 6 && f <= e + 10) {
			const rampIn = interpolate(f, [s - 6, s], [BED, DUCK], clamp);
			const rampOut = interpolate(f, [e, e + 10], [DUCK, BED], clamp);
			v = Math.min(v, rampIn, rampOut);
		}
	}
	const fadeIn = interpolate(f, [0, 24], [0, 1], clamp);
	const fadeOut = interpolate(f, [NAVRATRI_5_DURATION - 30, NAVRATRI_5_DURATION], [1, 0], clamp);
	return v * fadeIn * fadeOut;
};

const LOGO_RATIO = 186 / 57;
// Real BIO MART lockup on a quiet rounded ivory chip (keeps the dark "MART" legible on dark beats).
const Logo: React.FC<{h?: number}> = ({h = 46}) => (
	<div
		style={{
			position: 'absolute',
			left: 52,
			top: 60,
			zIndex: 60,
			background: 'rgba(251,245,230,0.94)',
			borderRadius: 14,
			padding: '10px 16px',
			boxShadow: '0 5px 16px rgba(0,0,0,0.14)',
		}}
	>
		<Img src={asset('logo.png')} style={{display: 'block', height: h, width: h * LOGO_RATIO}} />
	</div>
);

// Soft radial scrim that lifts the caption block off the pack edge / petals / ingredients.
const CaptionScrim: React.FC<{tone: 'light' | 'dark'}> = ({tone}) => (
	<div
		style={{
			position: 'absolute',
			left: 0,
			right: 0,
			top: 1240,
			height: 360,
			background: `radial-gradient(85% 72% at 50% 42%, ${tone === 'light' ? 'rgba(251,245,230,0.62)' : 'rgba(4,26,13,0.52)'} 0%, transparent 72%)`,
			filter: 'blur(10px)',
			pointerEvents: 'none',
		}}
	/>
);

// ---------------------------------------------------------------- HOOK
const Hook: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<BaseBg c1={C.deepForest} c2="#062c14" />
			<MorphBlob f={f} cx={540} cy={1180} r={560} color={C.forest} op={0.42} seedA={1.1} seedB={3.7} />
			<Toran f={f} />
			<Diya f={f} x={190} y={1620} r={160} />
			<Diya f={f} x={900} y={1660} r={150} />
			<Petals f={f} op={0.6} front={false} />
			<Logo />
			<Rise f={f} at={6} y={360} text="A BIOMART NAVRATRI CHECKLIST" size={30} color={C.marigold} weight={700} spacing={0.14} />
			<Kinetic f={f} at={w('hook', 2)} y={468} text="5 things every" size={116} color={C.ivory} />
			<Kinetic f={f} at={w('hook', 2) + 5} y={610} text="Navratri kitchen" size={116} color={C.ivory} keyWord="Navratri" keyColor={C.marigold} />
			<Underline f={f} at={w('hook', 3) + 10} cx={540} y={742} wdt={560} color={C.marigold} sw={13} />
			<Kinetic f={f} at={w('hook', 2) + 12} y={770} text="runs out of" size={116} color={C.ivory} />
			<Rise f={f} at={92} y={1000} text="and one of them sells out first" size={44} color={C.mint} weight={600} />
			<Petals f={f} op={0.6} front={true} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- ITEM
type ItemCfg = {
	voKey: 'item5' | 'item4' | 'item3' | 'item2' | 'item1';
	digit: string;
	pack: PackKey;
	packH: number;
	packCy: number;
	fromX: number;
	enterRot: number;
	name: string;
	nameSize: number;
	keyWord: string;
	sub?: string;
	use: string;
	kicker?: string;
	trust: string;
	brand: string;
	c1: string;
	c2: string;
	blob: string;
	blobOp: number;
	numColor: string;
	accent: string;
	nameColor: string;
	useColor: string;
	grain: GrainKind;
	scrim: 'light' | 'dark';
	drizzle?: boolean;
};

const Item: React.FC<{cfg: ItemCfg}> = ({cfg: p}) => {
	const f = useCurrentFrame();
	const nameAt = w(p.voKey, 2);
	const cx = 575;
	const cy = p.packCy;
	const lightBg = p.c1 === C.ivory || p.c1 === C.mint || p.c1 === C.marigold;
	const nameY = 1285;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<BaseBg c1={p.c1} c2={p.c2} />
			<MorphBlob f={f} cx={cx} cy={cy} r={470} color={p.blob} op={p.blobOp} seedA={p.digit.charCodeAt(0) * 0.3} seedB={p.digit.charCodeAt(0) * 0.3 + 2.4} />
			<Toran f={f} color={p.accent} accent={lightBg ? C.forest : C.marigold} />
			<Petals f={f} op={lightBg ? 0.34 : 0.5} front={false} />
			<Logo />
			<Rise f={f} at={4} y={226} text="NAVRATRI KITCHEN CHECKLIST" size={27} color={p.accent} weight={700} spacing={0.12} />
			<Rise f={f} at={8} y={296} text={p.brand} size={28} color={p.accent} weight={700} spacing={0.1} upper />
			<BigNumber f={f} at={2} digit={p.digit} x={300} y={612} size={330} color={p.numColor} />
			{/* orbiting ingredients behind the pack */}
			<Orbit f={f} cx={cx} cy={cy} rx={360} ry={520} count={11} kind={p.grain} seed={p.digit.charCodeAt(0)} show="back" />
			{p.drizzle ? <Drizzle f={f} at={14} /> : null}
			<Pack f={f} at={0} k={p.pack} x={cx} y={cy} h={p.packH} fromX={p.fromX} fromY={320} enterRot={p.enterRot} />
			{/* a few ingredients + petals pass in FRONT of the pack for z-depth (still behind the text) */}
			<Orbit f={f} cx={cx} cy={cy} rx={360} ry={520} count={11} kind={p.grain} seed={p.digit.charCodeAt(0)} show="front" />
			<Petals f={f} op={lightBg ? 0.3 : 0.45} front={true} />
			{/* caption block — scrim first, then text on top, always clear of the pack */}
			<CaptionScrim tone={p.scrim} />
			<Kinetic f={f} at={nameAt} y={nameY} text={p.name} size={p.nameSize} color={p.nameColor} keyWord={p.keyWord} keyColor={p.accent} />
			{p.sub ? (
				<Rise f={f} at={nameAt + 4} y={nameY + 84} text={p.sub} size={28} color={p.useColor} weight={600} spacing={0.08} />
			) : (
				<Underline f={f} at={nameAt + 12} cx={540} y={nameY + 107} wdt={Math.min(560, p.name.length * 42)} color={p.accent} sw={11} />
			)}
			<Rise f={f} at={nameAt + 14} y={p.sub ? 1424 : 1416} text={p.use} size={p.sub ? 44 : 46} color={p.useColor} weight={600} />
			{p.kicker ? (
				<Rise f={f} at={nameAt + 24} y={1484} text={p.kicker} size={34} color={p.accent} weight={700} />
			) : (
				<Pill f={f} at={nameAt + 20} y={1474} text={p.trust} color={p.accent} />
			)}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- CTA
const CTA: React.FC = () => {
	const f = useCurrentFrame();
	const packs: {k: PackKey; x: number; rot: number}[] = [
		{k: 'barnyard', x: 170, rot: -8},
		{k: 'besan', x: 350, rot: 5},
		{k: 'chana', x: 540, rot: -4},
		{k: 'mustard', x: 730, rot: 6},
		{k: 'sona', x: 910, rot: -7},
	];
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<BaseBg c1={C.ivory} c2="#F1E4C6" />
			<MorphBlob f={f} cx={540} cy={1040} r={520} color={C.mint} op={0.7} seedA={0.6} seedB={2.9} />
			<Toran f={f} color={C.marigold} accent={C.forest} />
			<Diya f={f} x={150} y={980} r={150} />
			<Diya f={f} x={930} y={1000} r={150} />
			<Petals f={f} op={0.34} front={false} />
			<Logo />
			<Rise f={f} at={4} y={292} text="YOUR NAVRATRI SHELF" size={30} color={C.gold} weight={700} spacing={0.12} />
			<Kinetic f={f} at={10} y={356} text="Already sorted" size={108} color={C.forest} keyWord="sorted" keyColor={C.marigold} />
			<Underline f={f} at={30} cx={540} y={500} wdt={560} color={C.marigold} sw={13} />
			{packs.map((pk, i) => (
				<Pack key={pk.k} f={f} at={18 + i * 6} k={pk.k} x={pk.x} y={1030} h={330} fromX={0} fromY={240} enterRot={pk.rot} />
			))}
			<Rise f={f} at={w('cta', 2)} y={1320} text="Five staples · certified organic · one order" size={40} color={C.charcoal} weight={600} />
			<Kinetic f={f} at={w('cta', 2) + 14} y={1398} text="Shop now on biomart.in" size={54} color={C.forest} weight={800} />
			<Petals f={f} op={0.3} front={true} />
		</AbsoluteFill>
	);
};

// item configs (packCy/packH tuned so the pack bottom clears the caption block)
const ITEMS: Record<string, ItemCfg> = {
	item5: {
		voKey: 'item5', digit: '5', pack: 'sona', packH: 760, packCy: 815, fromX: -560, enterRot: -8,
		brand: 'Pusht Organic', name: 'Sona Masoori Rice', nameSize: 88, keyWord: 'Rice', use: 'prasad & everyday bhog', trust: 'Certified organic',
		c1: C.ivory, c2: '#F1E4C6', blob: C.mint, blobOp: 0.75, numColor: 'rgba(27,138,62,0.16)', accent: C.forest, nameColor: C.forest, useColor: C.gold, grain: 'rice', scrim: 'light',
	},
	item4: {
		voKey: 'item4', digit: '4', pack: 'mustard', packH: 880, packCy: 790, fromX: 560, enterRot: 7,
		brand: 'Health Fields', name: 'Black Mustard Oil', nameSize: 88, keyWord: 'Mustard', use: 'for the festive tadka', trust: 'Cold-pressed · organic',
		c1: C.forest, c2: C.deepForest, blob: '#0a3f1c', blobOp: 0.55, numColor: 'rgba(255,255,255,0.18)', accent: C.marigold, nameColor: C.white, useColor: C.mint, grain: 'mustard', scrim: 'dark', drizzle: true,
	},
	item3: {
		voKey: 'item3', digit: '3', pack: 'besan', packH: 780, packCy: 815, fromX: -560, enterRot: 7,
		brand: 'Pusht Organic', name: 'Besan', nameSize: 88, keyWord: 'Besan', use: 'kadhi & all the farsan', trust: 'Certified organic',
		c1: C.mint, c2: '#CDE8D6', blob: C.white, blobOp: 0.8, numColor: 'rgba(27,138,62,0.18)', accent: C.forest, nameColor: C.forest, useColor: C.gold, grain: 'besan', scrim: 'light',
	},
	item2: {
		voKey: 'item2', digit: '2', pack: 'chana', packH: 770, packCy: 815, fromX: 560, enterRot: -7,
		brand: 'Pusht Organic', name: 'Kala Chana', nameSize: 88, keyWord: 'Chana', use: 'the Ashtami kanjak prasad', trust: 'Certified organic',
		c1: C.marigold, c2: '#D4901C', blob: 'rgba(255,255,255,0.65)', blobOp: 0.6, numColor: 'rgba(26,26,26,0.14)', accent: C.deepForest, nameColor: C.charcoal, useColor: C.deepForest, grain: 'chana', scrim: 'dark',
	},
	item1: {
		voKey: 'item1', digit: '1', pack: 'barnyard', packH: 760, packCy: 808, fromX: 560, enterRot: 7,
		brand: 'Health Fields', name: 'Samak Millet', nameSize: 82, keyWord: 'Samak', sub: 'barnyard · sanwa', use: 'the vrat grain', kicker: 'this is the one that sells out first', trust: 'Naturally gluten-free',
		c1: C.deepForest, c2: '#052a12', blob: C.forest, blobOp: 0.5, numColor: 'rgba(232,167,44,0.32)', accent: C.marigold, nameColor: C.ivory, useColor: C.mint, grain: 'millet', scrim: 'dark',
	},
};

const BeatView: React.FC<{k: string}> = ({k}) => {
	if (k === 'hook') return <Hook />;
	if (k === 'cta') return <CTA />;
	return <Item cfg={ITEMS[k]} />;
};

const SWEEPS: {at: number; color: string; mode: 'diagL' | 'diagR' | 'radial'}[] = [
	{at: START.item5 - 10, color: C.forest, mode: 'diagL'},
	{at: START.item4 - 10, color: C.marigold, mode: 'diagR'},
	{at: START.item3 - 10, color: C.forest, mode: 'radial'},
	{at: START.item2 - 10, color: C.deepForest, mode: 'diagL'},
	{at: START.item1 - 10, color: C.marigold, mode: 'radial'},
	{at: START.cta - 10, color: C.forest, mode: 'diagR'},
];

export const Reel: React.FC = () => {
	const gf = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: C.ivory}}>
			<Audio src={asset('audio/folk-acoustic-upbeat.mp3')} volume={(f) => musicVol(f)} />
			{BEATS.map((b) => (
				<Sequence key={b.key} from={START[b.key]} durationInFrames={b.len} layout="none">
					<AbsoluteFill>
						<BeatView k={b.key} />
					</AbsoluteFill>
					<Audio src={asset(`vo/${b.key}.wav`)} volume={1} />
				</Sequence>
			))}
			{SWEEPS.map((s, i) => (
				<Sweep key={i} f={gf} at={s.at} color={s.color} mode={s.mode} />
			))}
			<Grain f={gf} op={0.05} />
		</AbsoluteFill>
	);
};
