import {Audio} from '@remotion/media';
import {CameraMotionBlur} from '@remotion/motion-blur';
import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {Amla, Bibhitaki, Doodle, Haritaki, Iris, MoringaSprig, Pack, Pinwheel, Pop, Root, WaveWipe} from './Kit';
import {C, H, KEYS, PackKey, W, asset, clamp, easeIn, easeInOut, easeOut, font, pop, t01} from './theme';
import {VO} from './vo-timings';

// Timeline (30 fps), built on the Pluckk "nine flavours" grammar:
// ring zoom intro → tilted fly-ins + letter-pop claim → giant-pack swoop → wave wipe →
// block-panel wipe + trio on a band that squeezes into a text strip → marching row on a
// horizon + echo-stack type → pinwheels + doodles → iris → radial ring that pulls out into
// a sunburst → iris → range grid → letter-spacing blow-out → logo end card.
//
// Locked to audio/music.wav ("Upbeat Joy", 125 BPM): one beat = 14.4 frames, first
// downbeat at frame 3.2, kick on every downbeat (every 4 beats). Every scene change lands on
// a downbeat, every VO line's first word lands on a beat, and the on-screen words pop as
// they are spoken (word timings from vo-timings.ts). Packs move smoothly, with no per-beat scale bumps.

const BEAT = 14.4;
const B0 = 3.2;
const b = (x: number) => Math.round(B0 + x * BEAT); // beat x → frame

type VoKey = keyof typeof VO;
// VO line → the beat its first word lands on
const VO_BEAT: Record<VoKey, number> = {
	hook: 1,
	add: 9,
	fill: 17,
	org: 26,
	triphala: 32,
	amla: 34,
	bibhitaki: 35,
	haritaki: 36,
	moringa: 39,
	ashwa: 42,
	stir: 47,
	blend: 49,
	sip: 51,
	end: 54.5,
	cta: 58,
};
const VO_AT = Object.fromEntries(
	(Object.keys(VO_BEAT) as VoKey[]).map((k) => [k, b(VO_BEAT[k]) - Math.round(VO[k].words[0].start * 30)]),
) as Record<VoKey, number>;
const w = (k: VoKey, i: number) => VO_AT[k] + Math.round(VO[k].words[i].start * 30);
export const HF_POWDER_COLLECTION_DURATION = 905;

const Bg: React.FC<{c: string}> = ({c}) => <AbsoluteFill style={{background: c}} />;
const lerp = (p: number, a: number, c: number) => a + (c - a) * p;

/* 1 · RING ZOOM INTRO (beat 0–8) --------------------------------------- */

const RINGS = [C.sage, C.butter, C.sky, C.sage, C.butter, C.peach]; // outer → inner

const Intro: React.FC = () => {
	const f = useCurrentFrame();
	const s = 0.03 * Math.pow(7 / 0.03, t01(f, b(0), b(4), (x) => x));
	const spin = -14 + f * 0.15;
	const out = t01(f, b(6), b(8), easeIn);
	const h = lerp(out, Math.min(300 * s, 880), 720);
	return (
		<AbsoluteFill>
			<Bg c={C.mint} />
			<div style={{position: 'absolute', left: 540, top: 1000, transform: `rotate(${spin}deg) scale(${s})`}}>
				{RINGS.map((c, i) => {
					const k = RINGS.length - 1 - i;
					const rw = 360 + k * 140;
					const rh = 560 + k * 140;
					return (
						<div
							key={i}
							style={{position: 'absolute', left: -rw / 2, top: -rh / 2, width: rw, height: rh, borderRadius: '46%', background: c}}
						/>
					);
				})}
			</div>
			<Pack k="moringa" x={lerp(out, 540, 820)} y={lerp(out, 1000, 1780)} h={h} rot={spin + interpolate(f, [b(2), b(4)], [0, 26], clamp) + out * 20} />
			<Pop
				f={f}
				y={330}
				size={104}
				outAt={b(7)}
				lines={[
					{text: 'THREE NEW', at: w('hook', 0)},
					{text: 'POWDERS', at: w('hook', 2)},
				]}
			/>
		</AbsoluteFill>
	);
};

/* 2 · NO ADDITIVES (beat 8–16) ------------------------------------------ */

const FLY: {k: PackKey; from: [number, number]; to: [number, number]; h: number; rot: number; d: number}[] = [
	{k: 'triphala', from: [-420, 2500], to: [310, 1400], h: 880, rot: 52, d: 0},
	{k: 'moringa', from: [-420, 760], to: [230, 400], h: 380, rot: 48, d: 3},
	{k: 'ashwagandha', from: [1500, 760], to: [880, 390], h: 360, rot: -40, d: 5},
	{k: 'moringa', from: [1500, 2350], to: [880, 1560], h: 440, rot: -48, d: 7},
];

const FlyPacks: React.FC = () => {
	const f = useCurrentFrame();
	const land = b(8);
	const swoop = t01(f, b(14), b(16) - 2, easeInOut);
	return (
		<AbsoluteFill>
			{FLY.map((p, i) => {
				const q = t01(f, land - 16 + p.d, land + p.d, easeOut);
				const drift = Math.max(0, f - land) * 0.6;
				return (
					<Pack
						key={i}
						k={p.k}
						x={lerp(q, p.from[0], p.to[0]) + drift * (p.rot > 0 ? 1 : -0.6)}
						y={lerp(q, p.from[1], p.to[1]) - drift * 0.7}
						h={p.h}
						rot={p.rot + (1 - q) * 30}
					/>
				);
			})}
			{f >= b(14) && f <= b(16) ? <Pack k="moringa" x={lerp(swoop, -800, 1800)} y={lerp(swoop, 2700, -800)} h={2700} rot={50} /> : null}
		</AbsoluteFill>
	);
};

const NoAdditives: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Bg c={C.peach} />
			<Pop f={f} y={740} size={118} lines={[{text: 'NO', at: w('add', 0)}, {text: 'ADDITIVES', at: w('add', 1)}]} />
			<CameraMotionBlur samples={6} shutterAngle={200}>
				<FlyPacks />
			</CameraMotionBlur>
		</AbsoluteFill>
	);
};

/* 3 · NO FILLERS (beat 16–22) ------------------------------------------- */

const NoFillers: React.FC = () => {
	const f = useCurrentFrame();
	const slide = (at: number) => t01(f, at, at + 14, pop);
	const bob = (o: number) => Math.sin((f + o) / 12) * 7;
	return (
		<AbsoluteFill>
			<Bg c={C.butter} />
			<Pack k="ashwagandha" x={lerp(slide(b(16)), -420, 210)} y={1160 + bob(0)} h={640} rot={-4} />
			<Pack k="moringa" x={lerp(slide(b(16.5)), 1400, 880)} y={440 + bob(8)} h={420} rot={6} />
			<Pack k="triphala" x={lerp(slide(b(17)), 1400, 880)} y={1430 + bob(16)} h={360} rot={-6} />
			<Pop f={f} x={580} y={800} size={130} lines={[{text: 'NO', at: w('fill', 0)}, {text: 'FILLERS', at: w('fill', 1)}]} />
		</AbsoluteFill>
	);
};

/* 4 · BLOCK PANELS → TRIO → BAND SQUEEZE → CERTIFIED ORGANIC (beat 22–30) */

const Organic: React.FC = () => {
	const f = useCurrentFrame();
	const t0 = b(22);
	const topY = interpolate(f, [t0 - 14, t0 - 2], [-520, 0], {...clamp, easing: easeOut});
	const skyY = interpolate(f, [t0 - 10, t0, b(23.5), b(24.5)], [H, 1440, 1440, H], {...clamp, easing: easeInOut});
	const midX = interpolate(f, [t0 - 8, t0 + 4], [-W, 0], {...clamp, easing: easeOut});
	// band: 480–1440, squeezes to a strip on beat 26, collapses onto the horizon by beat 30
	const sq = t01(f, b(25), b(26), easeInOut);
	const gone = t01(f, b(29), b(30), easeInOut);
	const bandH = lerp(gone, lerp(sq, 960, 270), 0);
	const bandC = lerp(gone, 960, 1100);
	const bandTop = bandC - bandH / 2;
	// hero can rises on beat 22, shrinks on 23, two more land on 24, trio exits on 25
	const rise = t01(f, t0, b(23), easeOut);
	const shrink = t01(f, b(23), b(24), easeInOut);
	const side = t01(f, b(23.5), b(24), pop);
	const exit = t01(f, b(25), b(26), easeIn) * 1400;
	const heroH = lerp(shrink, 1100, 560);
	return (
		<AbsoluteFill>
			{f >= t0 ? <Bg c={C.sage} /> : null}
			<div style={{position: 'absolute', left: 0, top: topY, width: W, height: bandTop - topY, background: C.sand}} />
			<div style={{position: 'absolute', left: midX, top: bandTop, width: W, height: bandH, background: C.clay, overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: exit, top: 480 - bandTop, width: W, height: 960}}>
					<Pack k="moringa" x={lerp(side, 540, 300)} y={480} h={520 * side} rot={-14} op={side} />
					<Pack k="ashwagandha" x={lerp(side, 540, 780)} y={480} h={520 * side} rot={14} op={side} />
					<Pack k="triphala" x={540} y={lerp(rise, 1500, 480)} h={heroH} />
				</div>
				<div style={{position: 'absolute', left: 0, top: 960 - bandTop, width: W, height: 0}}>
					<Pop f={f} y={0} size={88} lh={1.0} lines={[{text: 'CERTIFIED', at: w('org', 0)}, {text: 'ORGANIC', at: w('org', 1)}]} />
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, top: skyY, width: W, height: 480, background: C.sky}} />
		</AbsoluteFill>
	);
};

/* 5 · HORIZON MARCH → TRIPHALA: AMLA · BIBHITAKI · HARITAKI (beat 30–38) */

const horizonPath = (y: number, amp: number, ph: number) => {
	let d = `M 0 ${H} L 0 ${y}`;
	for (let x = 0; x <= W; x += 40) d += ` L ${x} ${y + amp * Math.sin((x / W) * Math.PI * 2 + ph)}`;
	return d + ` L ${W} ${H} Z`;
};

const ECHO = [0.5, 0.3, 0.16, 0.07];

const Triphala: React.FC = () => {
	const f = useCurrentFrame();
	const t0 = b(30);
	const lift = t01(f, b(31), b(32), easeInOut);
	const hy = lerp(lift, 1100, 1560);
	const amp = lerp(lift, 0, 30) + Math.sin(f / 9) * 4 * lift;
	// each name pops as it is spoken; the echoes ripple on the quarter beats after HARITAKI
	const stack: {txt: string; at: number; o: number}[] = [
		{txt: 'AMLA', at: w('amla', 0), o: 1},
		{txt: 'BIBHITAKI', at: w('bibhitaki', 0), o: 1},
		{txt: 'HARITAKI', at: w('haritaki', 0), o: 1},
		...ECHO.map((o, i) => ({txt: 'HARITAKI', at: b(36.25 + i * 0.25), o})),
	];
	return (
		<AbsoluteFill>
			<Bg c={C.sand} />
			{/* marching row, steps on every beat */}
			{Array.from({length: 14}).map((_, i) => {
				const x = 60 + i * 150 - (f - t0) * 16;
				const gone = t01(f, b(31) + i * 0.8, b(31) + 12 + i * 0.8, easeIn);
				if (x < -120 || x > 1250 || gone >= 1) return null;
				return <Pack key={i} k={KEYS[i % 3]} x={x} y={1100 - 105 - gone * 120} h={210 * (1 - gone)} rot={gone * 40} shadow={false} />;
			})}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<path d={horizonPath(hy, amp, f * 0.08)} fill={C.sage} />
			</svg>
			{/* each fruit drops in on its own name */}
			{[
				{C: Amla, x: 900, y: 620, s: 190, at: w('amla', 0) - 4},
				{C: Bibhitaki, x: 920, y: 920, s: 150, at: w('bibhitaki', 0) - 4},
				{C: Haritaki, x: 170, y: 1360, s: 160, at: w('haritaki', 0) - 4},
			].map(({C: Fruit, x, y, s, at}, i) => {
				const p = t01(f, at, at + 12, pop);
				return <Fruit key={i} x={x} y={lerp(p, -300, y) + Math.sin((f + i * 20) / 11) * 8} s={s} rot={(1 - p) * 90 + Math.sin(f / 15 + i) * 8} />;
			})}
			<Pack k="triphala" x={880} y={lerp(t01(f, w('triphala', 0) - 6, w('triphala', 0) + 10, pop), 2300, 1320)} h={400} rot={12} />
			<Pop f={f} x={410} y={420} size={62} lines={[{text: 'TRIPHALA', at: w('triphala', 0)}]} color={C.teal} />
			<div style={{position: 'absolute', left: 0, top: 500, width: 820, textAlign: 'center', fontFamily: font, fontWeight: 900, fontSize: 104, lineHeight: 1.08, color: C.ink}}>
				{stack.map(({txt, at, o}, i) => {
					const p = t01(f, at, at + 8, easeOut);
					return (
						<div key={i} style={{opacity: p * o, transform: `translateY(${(1 - p) * 60}px)`}}>
							{txt}
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

/* 6 · PINWHEELS + DOODLES → MORINGA LEAF / ASHWAGANDHA ROOT (beat 38–46) */

const Herb: React.FC = () => {
	const f = useCurrentFrame();
	const t0 = b(38);
	const sIn = (at: number) => t01(f, at, at + 12, pop);
	const switchAt = w('ashwa', 0);
	const doodles = [
		{d: 'M 60 1000 C 200 900 260 1120 420 1040 S 600 900 700 980', at: b(38.5), color: C.teal},
		{d: 'M 1020 560 C 900 640 980 760 860 820 S 760 960 820 1040', at: b(40), color: C.red},
		{d: 'M 120 360 C 260 300 300 460 440 420', at: b(41.5), color: C.leaf},
		{d: 'M 640 1560 C 760 1480 840 1640 1000 1540', at: b(43), color: C.teal},
		{d: 'M 980 260 C 900 200 820 320 720 260', at: b(44.5), color: C.red},
	];
	// pinwheels spin smoothly (one full turn every 4 bars)
	const tick = (dir: number) => dir * ((f - B0) / BEAT) * 22.5;
	return (
		<AbsoluteFill>
			<Bg c={C.sage} />
			{doodles.map((d, i) => (
				<Doodle key={i} f={f} {...d} />
			))}
			<Pinwheel x={540} y={720} h={250 * sIn(t0)} rot={tick(1)} />
			<Pinwheel x={180} y={330} h={84 * sIn(t0 + 4)} rot={tick(-1.5)} keys={['ashwagandha', 'moringa', 'triphala', 'moringa']} />
			<Pinwheel x={900} y={300} h={96 * sIn(t0 + 8)} rot={tick(1.3)} />
			<Pinwheel x={170} y={1620} h={110 * sIn(t0 + 12)} rot={tick(1.2)} keys={['triphala', 'ashwagandha', 'moringa', 'ashwagandha']} />
			<Pinwheel x={900} y={1640} h={120 * sIn(t0 + 16)} rot={tick(-1)} />
			<MoringaSprig x={250} y={1390} s={230 * t01(f, w('moringa', 1) - 4, w('moringa', 1) + 8, pop)} rot={-18 + Math.sin(f / 10) * 6} />
			<Root x={830} y={1390} s={230 * t01(f, w('ashwa', 1) - 4, w('ashwa', 1) + 8, pop)} rot={14 + Math.sin(f / 11) * 6} />
			<Pop f={f} y={1150} size={118} outAt={switchAt - 10} lines={[{text: 'MORINGA', at: w('moringa', 0)}, {text: 'LEAF', at: w('moringa', 1)}]} />
			<Pop f={f} y={1150} size={98} rot={-4} lines={[{text: 'ASHWAGANDHA', at: w('ashwa', 0)}, {text: 'ROOT', at: w('ashwa', 1)}]} />
		</AbsoluteFill>
	);
};

/* 7 · RADIAL RING → STIR / BLEND / SIP → SUNBURST (beat 46–54) ---------- */

const Ring: React.FC<{n: number; r: number; h: number; spin: number; offset?: number}> = ({n, r, h, spin, offset = 0}) => (
	<>
		{Array.from({length: n}).map((_, i) => {
			const a = (i / n) * 360 + spin + offset;
			const rad = (a * Math.PI) / 180;
			return <Pack key={i} k={KEYS[(i + Math.round(offset)) % 3]} x={540 + Math.cos(rad) * r} y={960 + Math.sin(rad) * r} h={h} rot={a - 90} shadow={false} />;
		})}
	</>
);

const Stir: React.FC = () => {
	const f = useCurrentFrame();
	const t0 = b(46);
	const fly = t01(f, t0, t0 + 14, easeOut);
	const burst = t01(f, b(52), b(54), easeInOut);
	const zoom = lerp(burst, 1, 0.32);
	const spin = (f - t0) * 0.6;
	return (
		<AbsoluteFill>
			<Bg c={C.butter} />
			<div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 960px'}}>
				<Ring n={10} r={lerp(fly, 1200, 470)} h={250} spin={spin} />
				<Ring n={16} r={lerp(t01(f, b(52), b(53), easeOut), 2400, 900)} h={330} spin={-spin * 0.6} offset={11} />
				<Ring n={22} r={lerp(t01(f, b(52.5), b(53.5), easeOut), 3600, 1450)} h={420} spin={spin * 0.4} offset={5} />
				<Pop
					f={f}
					y={960}
					size={112}
					lh={1.04}
					lines={[
						{text: 'STIR', at: w('stir', 0)},
						{text: 'BLEND', at: w('blend', 0)},
						{text: 'SIP', at: w('sip', 0)},
					]}
				/>
			</div>
		</AbsoluteFill>
	);
};

/* 8 · RANGE GRID → LOGO END CARD (beat 54–end) -------------------------- */

const EndCard: React.FC = () => {
	const f = useCurrentFrame();
	const move = t01(f, b(57.5), b(58.5), easeInOut);
	const cta = t01(f, w('cta', 0) - 4, w('cta', 0) + 10, easeOut);
	return (
		<AbsoluteFill>
			<Bg c={C.cream} />
			<Pop
				f={f}
				y={470}
				size={76}
				outAt={b(57.5)}
				lines={[
					{text: 'THE NEW POWDER', at: w('end', 0)},
					{text: 'COLLECTION', at: w('end', 3)},
				]}
			/>
			{KEYS.map((k, i) => {
				const p = t01(f, b(55 + i * 0.5), b(55 + i * 0.5) + 14, pop);
				return (
					<Pack
						key={k}
						k={k}
						x={540 + (i - 1) * lerp(move, 305, 250)}
						y={lerp(move, 1000, 1160)}
						h={lerp(move, 480, 360) * p}
						op={Math.min(1, p * 1.5)}
					/>
				);
			})}
			<div
				style={{
					position: 'absolute',
					left: 0,
					width: W,
					top: 1420,
					textAlign: 'center',
					fontFamily: font,
					fontWeight: 700,
					fontSize: 50,
					color: C.ink,
					opacity: cta,
					transform: `translateY(${(1 - cta) * 30}px)`,
				}}
			>
				Shop now on healthfields.in
			</div>
		</AbsoluteFill>
	);
};

/* Persistent logo: small top-left mark, moves to centre on the end card */

const Logo: React.FC = () => {
	const f = useCurrentFrame();
	const m = t01(f, b(57.5), b(58.5), easeInOut);
	const lw = lerp(m, 170, 400);
	const lh = (lw * 130) / 233;
	return (
		<Img
			src={asset('logo.png')}
			style={{position: 'absolute', left: lerp(m, 56, 540 - lw / 2), top: lerp(m, 70, 690 - lh / 2), width: lw, height: lh}}
		/>
	);
};

/* Root -------------------------------------------------------------------- */

// whoosh peaks 8 frames in, so it starts 8 frames before the downbeat it hits
const SFX: {at: number; s: string; v: number}[] = [
	{at: b(8) - 8, s: 'whoosh', v: 0.35},
	{at: b(16) - 8, s: 'whoosh', v: 0.45},
	{at: b(22) - 8, s: 'whoosh', v: 0.35},
	{at: b(26) - 8, s: 'whoosh', v: 0.25},
	{at: b(38) - 8, s: 'whoosh', v: 0.3},
	{at: b(38.5), s: 'scribble', v: 0.2},
	{at: b(46) - 8, s: 'whoosh', v: 0.35},
	{at: b(53) - 8, s: 'whoosh', v: 0.4},
	{at: b(54) - 8, s: 'whoosh', v: 0.3},
	{at: b(55), s: 'pop', v: 0.3},
	{at: b(55.5), s: 'pop', v: 0.3},
	{at: b(56), s: 'pop', v: 0.3},
];

export const Reel: React.FC = () => {
	const f = useCurrentFrame();
	const voOn = (fr: number) => (Object.keys(VO_AT) as VoKey[]).some((k) => fr >= VO_AT[k] - 3 && fr <= VO_AT[k] + VO[k].duration * 30 + 3);
	return (
		<AbsoluteFill style={{background: C.cream}}>
			{f < b(8) + 2 && <Intro />}
			{f >= b(8) - 16 && f < b(16) + 4 && <NoAdditives />}
			{f >= b(16) && f < b(22) + 4 && <NoFillers />}
			{f >= b(22) - 14 && f < b(30) + 2 && <Organic />}
			{f >= b(30) - 2 && f < b(38) + 2 && <Triphala />}
			<WaveWipe f={f} start={b(16) - 14} dur={14} body={C.butter} stripes={[C.white, C.sage]} />
			<WaveWipe f={f} start={b(38) - 14} dur={14} body={C.sage} stripes={[C.white, C.butter]} />
			{f >= b(38) && f < b(46) + 2 && <Herb />}
			<Iris f={f} start={b(46) - 16} dur={16} colors={[C.butter, C.sage, C.butter, C.sky, C.butter]} />
			{f >= b(46) && f < b(54) + 2 && <Stir />}
			<Iris f={f} start={b(54) - 16} dur={16} colors={[C.cream, C.sky, C.cream, C.sage, C.cream]} />
			{f >= b(54) && <EndCard />}
			<Logo />

			{(Object.keys(VO_AT) as VoKey[]).map((k) => (
				<Sequence key={k} from={VO_AT[k]} layout="none">
					<Audio src={asset(`vo/${k}.wav`)} volume={1} />
				</Sequence>
			))}
			{SFX.map((s, i) => (
				<Sequence key={i} from={s.at} layout="none">
					<Audio src={asset(`sfx/${s.s}.wav`)} volume={s.v} />
				</Sequence>
			))}
			<Audio src={asset('audio/music.wav')} volume={(fr) => (voOn(fr) ? 0.32 : 0.62) * interpolate(fr, [0, 4, 880, 902], [0, 1, 1, 0], clamp)} />
		</AbsoluteFill>
	);
};
