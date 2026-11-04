import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Burst, Flash, Grain, Halftone, LetterWord, LogoPill, PopWords, Rays, SlamNumber, Stamp, Wipe, WhipPack, easeOut, shake} from './FX';
import {SpriteSet} from './sprites';
import {BIOMART, PackKey, World, WORLDS, asset, clamp, packH, tight} from './theme';
import {VO} from './vo-timings';

type Line = keyof typeof VO;
const f = (s: number) => Math.round(s * 30);

type Count = {
	line: Line;
	pack: PackKey;
	world: World;
	sprite: SpriteSet;
	num: string;
	product: string;
	numWord: number;
	productWord: number;
	reason: {text: string; i: number}[];
	hi: number;
};

const COUNTS: Count[] = [
	{line: 'six', pack: 'peanut', world: WORLDS.peanut, sprite: 'peanuts', num: '06', product: 'PEANUTS', numWord: 0, productWord: 1, hi: 4, reason: [{text: 'for', i: 2}, {text: 'roasting', i: 3}, {text: 'and', i: 4}, {text: 'for', i: 5}, {text: 'laddoos', i: 6}]},
	{line: 'five', pack: 'jaggery', world: WORLDS.jaggery, sprite: 'gur', num: '05', product: 'JAGGERY POWDER', numWord: 0, productWord: 1, hi: 3, reason: [{text: 'cooked', i: 3}, {text: 'in', i: 4}, {text: 'open', i: 5}, {text: 'iron', i: 6}, {text: 'pans', i: 7}]},
	{line: 'four', pack: 'cinnamon', world: WORLDS.cinnamon, sprite: 'cinnamon', num: '04', product: 'CINNAMON STICK', numWord: 0, productWord: 1, hi: 0, reason: []},
	{line: 'three', pack: 'clove', world: WORLDS.clove, sprite: 'clove', num: '03', product: 'CLOVES', numWord: 0, productWord: 1, hi: 2, reason: [{text: 'for', i: 2}, {text: 'the', i: 3}, {text: 'chai', i: 4}]},
	{line: 'two', pack: 'pepper', world: WORLDS.pepper, sprite: 'pepper', num: '02', product: 'BLACK PEPPER', numWord: 0, productWord: 2, hi: 0, reason: [{text: 'Crush', i: 4}, {text: 'it', i: 5}, {text: 'as', i: 6}, {text: 'you', i: 7}, {text: 'need', i: 8}, {text: 'it', i: 9}]},
	{line: 'one', pack: 'corn', world: WORLDS.corn, sprite: 'corn', num: '01', product: 'MAKKI ATTA', numWord: 1, productWord: 2, hi: 5, reason: [{text: 'because', i: 4}, {text: 'makki', i: 5}, {text: 'roti', i: 6}, {text: 'season', i: 7}, {text: 'starts', i: 8}, {text: 'now', i: 9}]},
];

// ---- Timeline, derived from the VO so a regenerated voice re-times the reel.
const LEAD = 10; // frames from a beat's wipe to its first spoken word
const HOLD = 22; // frames held after the last word before the next wipe
const HOOK_END = 6 + f(VO.hook.duration) + 15;

const BEATS = (() => {
	let t = HOOK_END;
	return COUNTS.map((c) => {
		const start = t;
		const len = Math.max(92, LEAD + f(VO[c.line].duration) + HOLD);
		t += len;
		return {...c, start, end: t, lineAt: start + LEAD};
	});
})();

const CTA_START = BEATS[BEATS.length - 1].end;
const CTA_LINE = CTA_START + 30;
export const OCTOBER_RESTOCK_V2_DURATION = CTA_LINE + f(VO.cta.duration) + 16;

const LINE_AT: Record<Line, number> = {
	hook: 6,
	...Object.fromEntries(BEATS.map((b) => [b.line, b.lineAt])),
	cta: CTA_LINE,
} as Record<Line, number>;

const word = (l: Line, i: number) => {
	const ws = VO[l].words;
	return LINE_AT[l] + f(ws[Math.min(i, ws.length - 1)].start);
};

const inRange = (fr: number, a: number, b: number) => fr >= a && fr < b;

// ---- Music: Pumpupthemind "Explainer Background" (Pixabay, see audio/LICENSE-music.txt).
// 120 BPM. Start on the 17.2s beat where the full section kicks in; the section
// decays into its break at ~49.7s, which is where a 32.3s reel ends.
const MUSIC_START_S = 17.2;
const SPEECH: [number, number][] = (Object.keys(VO) as Line[]).map((k) => [LINE_AT[k], LINE_AT[k] + f(VO[k].duration)]);

/** Bed sits at 0.32 between lines and ducks to 0.13 under every VO line. */
const musicVolume = (fr: number) => {
	const RAMP = 5;
	let duck = 0;
	for (const [a, b] of SPEECH) {
		duck = Math.max(duck, interpolate(fr, [a - RAMP, a, b, b + RAMP], [0, 1, 1, 0], clamp));
	}
	const bed = 0.32 - duck * (0.32 - 0.13);
	const fadeIn = interpolate(fr, [0, 4], [0, 1], clamp);
	const fadeOut = interpolate(fr, [OCTOBER_RESTOCK_V2_DURATION - 20, OCTOBER_RESTOCK_V2_DURATION - 1], [1, 0], clamp);
	return bed * fadeIn * fadeOut;
};

const productSize = (s: string) => Math.min(158, Math.round(880 / (s.length * 0.64)));

/* ------------------------------- HOOK ------------------------------- */

const HOOK_PACKS: PackKey[] = ['peanut', 'jaggery', 'cinnamon', 'clove', 'pepper', 'corn'];

const Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sixAt = word('hook', 5);
	const theseAt = word('hook', 11);
	const s = shake(frame, [sixAt], 18);
	const w = (i: number) => word('hook', i);
	return (
		<AbsoluteFill style={{background: BIOMART.green}}>
			<Halftone color={BIOMART.greenDeep} />
			<Rays color="rgba(231,181,78,0.16)" cx={540} cy={760} start={0} />
			<AbsoluteFill style={{translate: `${s.x}px ${s.y}px`}}>
				<PopWords top={300} size={112} color={BIOMART.ivory} words={[{text: 'IF', at: w(0)}, {text: 'I', at: w(1)}, {text: 'COULD', at: w(2)}]} />
				<PopWords
					top={430}
					size={112}
					color={BIOMART.ivory}
					hiColor={BIOMART.goldBright}
					highlight={1}
					words={[{text: 'RESTOCK', at: w(3)}, {text: 'ONLY', at: w(4)}]}
				/>
				<div style={{position: 'absolute', left: 0, top: 560, width: 1080, display: 'flex', justifyContent: 'center'}}>
					<div style={{position: 'relative', width: 760, height: 420}}>
						<SlamNumber text="SIX" at={sixAt} color={BIOMART.goldBright} shadow={BIOMART.greenDeep} left={20} top={0} size={430} />
					</div>
				</div>
				<PopWords top={985} size={92} color={BIOMART.ivory} words={[{text: 'THINGS', at: w(6)}, {text: 'THIS', at: w(7)}]} />
				<PopWords top={1080} size={136} color={BIOMART.goldBright} words={[{text: 'OCTOBER', at: w(8)}]} />
				{HOOK_PACKS.map((k, i) => {
					const at = theseAt + i * 2;
					if (frame < at) return null;
					const sp = spring({frame: frame - at, fps, config: {damping: 11, stiffness: 200, mass: 0.6}});
					const width = 150;
					const left = 75 + i * 155;
					const top = 1478 - packH(k, width);
					return (
						<Img
							key={k}
							src={asset(`packs/${k}.png`)}
							style={{
								position: 'absolute',
								left,
								top,
								width,
								height: packH(k, width),
								translate: `0px ${(1 - sp) * 500}px`,
								rotate: `${(i % 2 ? 6 : -6) * (0.4 + 0.6 * sp)}deg`,
								filter: 'drop-shadow(0 6px 0 #FBF5E6) drop-shadow(0 -6px 0 #FBF5E6) drop-shadow(6px 0 0 #FBF5E6) drop-shadow(-6px 0 0 #FBF5E6)',
							}}
						/>
					);
				})}
			</AbsoluteFill>
			<Flash at={sixAt} />
		</AbsoluteFill>
	);
};

/* ----------------------------- COUNTDOWN ----------------------------- */

const CountBeat: React.FC<{b: (typeof BEATS)[number]}> = ({b}) => {
	const frame = useCurrentFrame();
	const numAt = word(b.line, b.numWord) - 2;
	const prodAt = word(b.line, b.productWord);
	const s = shake(frame, [numAt, prodAt], 16);
	const W = 430;
	const H = packH(b.pack, W);
	const left = 560;
	const top = 1212 - H;
	const cx = left + W / 2;
	const cy = top + H / 2;
	const reasonSize = b.reason.length > 5 ? 48 : 62;
	return (
		<AbsoluteFill style={{background: b.world.bg}}>
			<Halftone color={b.world.dots} />
			<Rays color={b.world.rays} cx={cx} cy={cy} start={b.start} />
			<AbsoluteFill style={{translate: `${s.x}px ${s.y}px`}}>
				<SlamNumber text={b.num} at={numAt} color={b.world.accent} shadow="rgba(0,0,0,0.3)" left={34} top={236} size={560} />
				<Burst set={b.sprite} at={b.start + 12} cx={cx} cy={cy} count={12} layer="back" seed={b.start} avoidY={1230} />
				<WhipPack k={b.pack} width={W} left={left} top={top} at={b.start + 5} />
				<Burst set={b.sprite} at={b.start + 14} cx={cx} cy={cy} count={7} layer="front" seed={b.start + 7} spread={1.15} avoidY={1230} />
				<LetterWord text={b.product} at={prodAt} size={productSize(b.product)} top={1244} color={b.world.onAccent} band={b.world.accent} />
				<PopWords
					top={1416}
					size={reasonSize}
					color={b.world.text}
					hiColor={b.world.accent}
					highlight={b.hi}
					words={b.reason.map((r) => ({text: r.text, at: word(b.line, r.i)}))}
				/>
			</AbsoluteFill>
			<Flash at={numAt} strength={0.45} />
		</AbsoluteFill>
	);
};

/* -------------------------------- CLOSE -------------------------------- */

const SHELF_PACKS: {k: PackKey; col: number; row: number}[] = [
	{k: 'peanut', col: 0, row: 0},
	{k: 'jaggery', col: 1, row: 0},
	{k: 'corn', col: 2, row: 0},
	{k: 'cinnamon', col: 0, row: 1},
	{k: 'clove', col: 1, row: 1},
	{k: 'pepper', col: 2, row: 1},
];
const SHELF_Y = [966, 1336];
const COL_X = [100, 430, 760];

const Close: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const lands = SHELF_PACKS.map((_, i) => CTA_START + 8 + i * 4);
	const s = shake(frame, lands.map((l) => l + 5), 7);
	const stampAt = word('cta', 3);
	const shopAt = word('cta', 7);
	return (
		<AbsoluteFill style={{background: BIOMART.green}}>
			<Halftone color={BIOMART.greenDeep} />
			<Rays color="rgba(231,181,78,0.14)" cx={540} cy={1000} start={CTA_START} />
			{(['peanuts', 'gur', 'cinnamon', 'clove', 'pepper', 'corn'] as SpriteSet[]).map((set, i) => (
				<Burst key={set} set={set} at={CTA_START + 4} cx={540} cy={1000} count={4} layer="back" seed={900 + i * 13} spread={1.6} scale={0.9} />
			))}
			<AbsoluteFill style={{translate: `${s.x}px ${s.y}px`}}>
				<LetterWord text="ALL SIX" at={word('cta', 0)} size={150} top={196} color={BIOMART.greenDeep} band={BIOMART.goldBright} />
				{SHELF_Y.map((y, r) => {
					const p = interpolate(frame, [CTA_START + 2 + r * 3, CTA_START + 14 + r * 3], [0, 1], {...clamp, easing: easeOut});
					return (
						<div
							key={y}
							style={{
								position: 'absolute',
								left: 70,
								top: y,
								width: 940 * p,
								height: 18,
								borderRadius: 6,
								background: BIOMART.ivory,
								boxShadow: `0 12px 0 ${BIOMART.gold}`,
							}}
						/>
					);
				})}
				{SHELF_PACKS.map((p, i) => {
					const at = lands[i];
					if (frame < at) return null;
					const sp = spring({frame: frame - at, fps, config: {damping: 12, stiffness: 220, mass: 0.7}});
					const width = 220;
					const h = packH(p.k, width);
					return (
						<Img
							key={p.k}
							src={asset(`packs/${p.k}.png`)}
							style={{
								position: 'absolute',
								left: COL_X[p.col],
								top: SHELF_Y[p.row] - h,
								width,
								height: h,
								translate: `0px ${(1 - sp) * -700}px`,
								filter: 'drop-shadow(0 6px 0 #FBF5E6) drop-shadow(0 -6px 0 #FBF5E6) drop-shadow(6px 0 0 #FBF5E6) drop-shadow(-6px 0 0 #FBF5E6) drop-shadow(10px 14px 0 rgba(0,0,0,0.22))',
							}}
						/>
					);
				})}
				<Stamp at={stampAt} left={56} top={372} size={276} color={BIOMART.goldBright} fill={BIOMART.greenDeep} lines={['CERTIFIED ORGANIC', '6 / 6']} />
				<div
					style={{
						position: 'absolute',
						left: 0,
						top: 1418,
						width: 1080,
						display: 'flex',
						justifyContent: 'center',
						opacity: interpolate(frame, [shopAt, shopAt + 8], [0, 1], clamp),
						translate: `0px ${interpolate(frame, [shopAt, shopAt + 10], [24, 0], {...clamp, easing: easeOut})}px`,
					}}
				>
					<div style={{fontFamily: tight, fontWeight: 800, fontSize: 56, color: BIOMART.ivory, borderBottom: `7px solid ${BIOMART.goldBright}`, paddingBottom: 6}}>
						Shop now on biomart.in
					</div>
				</div>
			</AbsoluteFill>
			<Flash at={stampAt} strength={0.35} />
		</AbsoluteFill>
	);
};

/* -------------------------------- REEL -------------------------------- */

export const Reel: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const WIPE = 9;
	return (
		<AbsoluteFill style={{background: BIOMART.green, fontFamily: tight}}>
			{inRange(frame, 0, HOOK_END + WIPE) ? <Hook /> : null}
			{BEATS.map((b) =>
				inRange(frame, b.start, b.end + WIPE) ? (
					<Wipe key={b.line} at={b.start} dur={WIPE}>
						<CountBeat b={b} />
					</Wipe>
				) : null,
			)}
			{frame >= CTA_START ? (
				<Wipe at={CTA_START} dur={WIPE}>
					<Close />
				</Wipe>
			) : null}

			<LogoPill />
			<Grain />

			{/* ---------- music bed ---------- */}
			<Audio src={asset('audio/explainer-background.mp3')} trimBefore={Math.round(MUSIC_START_S * fps)} volume={musicVolume} />

			{/* ---------- voiceover ---------- */}
			{(Object.keys(LINE_AT) as Line[]).map((k) => (
				<Sequence key={k} from={LINE_AT[k]} premountFor={fps}>
					<Audio src={asset(`vo2/${k}.wav`)} />
				</Sequence>
			))}

			{/* ---------- sfx ---------- */}
			{[...BEATS.map((b) => b.start), CTA_START].map((at) => (
				<Sequence key={`w${at}`} from={Math.max(0, at - 3)} premountFor={fps}>
					<Audio src={asset('sfx/whoosh.wav')} volume={0.4} />
				</Sequence>
			))}
			{[word('hook', 5), ...BEATS.map((b) => word(b.line, b.numWord) - 2), word('cta', 3)].map((at) => (
				<Sequence key={`t${at}`} from={at} premountFor={fps}>
					<Audio src={asset('sfx/thud.wav')} volume={0.55} />
				</Sequence>
			))}
			{[...BEATS.map((b) => b.start + 5), ...SHELF_PACKS.map((_, i) => CTA_START + 13 + i * 4)].map((at) => (
				<Sequence key={`p${at}`} from={at} premountFor={fps}>
					<Audio src={asset('sfx/pop.wav')} volume={0.4} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
