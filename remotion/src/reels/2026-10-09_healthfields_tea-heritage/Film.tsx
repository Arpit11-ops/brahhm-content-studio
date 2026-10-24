import {CameraMotionBlur} from '@remotion/motion-blur';
import {getLength, getPointAtLength} from '@remotion/paths';
import {Highlight} from '@remotion/rough-notation';
import React from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import type {AssetName} from './assets';
import {Burst, Cut, DashPath, Kinetic, Leak, Note, Pack, type PackName, Stamp, Stroke, Tag, dims, packH} from './Kit';
import {accel, camera, expoOut, float, lerp, pop, ramp} from './motion';
import {C, T, art, display, hand, sans, wd} from './theme';

const on = (f: number, a: number, b: number) => f >= a && f < b;

/** Camera rig: push / rotate / pan a whole shot around an origin. */
const Cam: React.FC<{children: React.ReactNode; f: number; a: number; b: number; s?: [number, number]; r?: [number, number]; origin?: string}> = ({
	children,
	f,
	a,
	b,
	s = [1, 1],
	r = [0, 0],
	origin = '540px 960px',
}) => (
	<AbsoluteFill style={{transformOrigin: origin, scale: `${lerp(f, a, b, s[0], s[1], camera)}`, rotate: `${lerp(f, a, b, r[0], r[1], camera)}deg`}}>{children}</AbsoluteFill>
);

/** A layer pushed sideways/vertically by page turns. */
const Slide: React.FC<{children: React.ReactNode; x?: number; y?: number; opacity?: number}> = ({children, x = 0, y = 0, opacity = 1}) => (
	<AbsoluteFill style={{translate: `${x}px ${y}px`, opacity}}>{children}</AbsoluteFill>
);

/* Page-turn progress for each tea. Each new page slides in from the right and pushes the old one out. */
const page = (f: number, at: number) => ramp(f, at - 12, at + 6, camera);
const Et = (f: number) => page(f, T.tulsi);
const Eu = (f: number) => page(f, T.tummy);
const lidClose = (f: number) => ramp(f, T.liv - 18, T.liv - 6, expoOut);
const livR = (f: number) => lerp(f, T.liv - 6, T.liv + 14, 0, 2300, camera);
const lift = (f: number) => ramp(f, T.total - 10, T.total + 10, accel);
const fourR = (f: number) => lerp(f, T.four - 8, T.four + 16, 0, 2400, camera);
const expand = (f: number) => ramp(f, T.dream - 12, T.dream + 8, camera);

const DABBA = {x: 540, y: 1010};
const PATH_END: [number, number] = [930, 1240];

/* ================================================================== */
/* Colour pages: the tinted sheets each tea lives on (multiply over paper) */
/* ================================================================== */
const Tint: React.FC<{color: string; style?: React.CSSProperties}> = ({color, style}) => {
	const left = typeof style?.left === 'number' ? style.left : 0;
	return (
		<div style={{position: 'absolute', top: 0, height: 1920, left: 0, width: 1080, overflow: 'hidden', isolation: 'isolate', ...style}}>
			{/* the page is its own sheet of paper, dyed with the tea's colour */}
			<Img src={art('bg_paper.jpg')} style={{position: 'absolute', left: -90 - left, top: -160, width: 1260, height: 2240, objectFit: 'cover'}} />
			<div style={{position: 'absolute', inset: 0, background: color, mixBlendMode: 'multiply'}} />
		</div>
	);
};

const Pages: React.FC<{f: number}> = ({f}) => {
	const e = expand(f);
	const R = fourR(f);
	const panels: [string, number][] = [
		[C.dream, 0],
		[C.tulsi, 1],
		[C.tummy, 2],
		[C.liv, 3],
	];
	return (
		<AbsoluteFill>
			{on(f, T.four - 8, T.liv + 16) ? (
				<AbsoluteFill style={{clipPath: `circle(${R}px at ${PATH_END[0]}px ${PATH_END[1]}px)`}}>
					{panels.map(([c, i]) => (
						<Tint key={c} color={c} style={{left: i === 0 ? 0 : 270 * i + 1080 * e, width: i === 0 ? 270 + 810 * e : 270}} />
					))}
					{/* hairline seams between the four panels */}
					{e < 0.02
						? [1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 270 * i - 1, top: 0, width: 2, height: 1920, background: 'rgba(18,58,49,0.12)'}} />)
						: null}
				</AbsoluteFill>
			) : null}
			{on(f, T.tulsi - 12, T.liv + 16) ? <Tint color={C.tulsi} style={{left: 1080 * (1 - Et(f)), boxShadow: '-24px 0 40px rgba(18,58,49,0.18)'}} /> : null}
			{on(f, T.tummy - 12, T.liv + 16) ? <Tint color={C.tummy} style={{left: 1080 * (1 - Eu(f)), boxShadow: '-24px 0 40px rgba(18,58,49,0.18)'}} /> : null}
			{on(f, T.liv - 6, T.total + 12) ? (
				<Tint color={C.liv} style={{clipPath: `circle(${livR(f)}px at ${DABBA.x}px ${DABBA.y}px)`, translate: `0 ${-2000 * lift(f)}px`}} />
			) : null}
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 1 · HOOK — the Dream box lands, two more flank it, look at the logo  */
/* ================================================================== */
const HOOK_PACK = {x: 540, y: 1000, w: 470};
const hookTop = HOOK_PACK.y - packH('dream', HOOK_PACK.w) / 2;
const STAMP_EDGE: [number, number] = [HOOK_PACK.x + HOOK_PACK.w * 0.27, hookTop + packH('dream', HOOK_PACK.w) * 0.24];

const Hook: React.FC<{f: number}> = ({f}) => {
	if (!on(f, 0, wd('years', 4) + 24)) return null;
	const notesOut = 1 - ramp(f, T.years - 2, T.years + 8);
	return (
		<Cam f={f} a={0} b={T.years} s={[1, 1.05]} origin={`${HOOK_PACK.x}px 840px`}>
			<CameraMotionBlur samples={5} shutterAngle={180}>
				<HookPacks />
			</CameraMotionBlur>
			<AbsoluteFill style={{opacity: notesOut}}>
				<Note text="look here" start={wd('hook', 3) - 2} x={700} y={470} size={70} rotate={-7} />
				<Stroke d={`M 800 575 C 840 640, 760 690, ${STAMP_EDGE[0] + 18} ${STAMP_EDGE[1] + 6}`} start={wd('hook', 3) + 6} dur={14} end={[STAMP_EDGE[0] + 18, STAMP_EDGE[1] + 6]} color={C.red} />
				<Tag text="on every box" start={wd('hook', 5)} x={90} y={470} size={38} rotate={-2} />
			</AbsoluteFill>
		</Cam>
	);
};

/** Fast movers in the hook — reads its own frame so motion blur gets real sub-frames. */
const HookPacks: React.FC = () => {
	const f = useCurrentFrame();
	const land = pop(f, 8, {damping: 12, stiffness: 150, mass: 0.8});
	const recede = ramp(f, T.years - 4, T.years + 14, camera);
	const sink = ramp(f, wd('years', 3), wd('years', 4) + 16, accel);
	const flank = pop(f, wd('hook', 5) - 4, {damping: 14});
	const away = ramp(f, T.years + 4, T.years + 20, accel);
	return (
		<>
			{/* flanking boxes: "any Health Fields box" */}
			<Pack p="tulsi" x={interpolate(flank, [0, 1], [-260, 200]) - away * 500} y={1080} width={250} rotate={interpolate(flank, [0, 1], [-30, -8])} opacity={ramp(f, wd('hook', 5) - 4, wd('hook', 5) + 2)} />
			<Pack p="tummy" x={interpolate(flank, [0, 1], [1340, 880]) + away * 500} y={1080} width={240} rotate={interpolate(flank, [0, 1], [30, 8])} opacity={ramp(f, wd('hook', 5) - 2, wd('hook', 5) + 4)} />
			<Pack
				p="dream"
				x={HOOK_PACK.x}
				y={interpolate(land, [0, 1], [-560, HOOK_PACK.y]) + recede * 120 + sink * 1300}
				width={HOOK_PACK.w}
				scale={1 - recede * 0.3}
				rotate={interpolate(land, [0, 1], [-7, 0]) + sink * 10}
				shineAt={wd('hook', 6)}
				opacity={ramp(f, 6, 10)}
			/>
		</>
	);
};

/* ================================================================== */
/* 2 · YEARS — 2003 becomes the start of a journey line to 2026         */
/* ================================================================== */
const YEAR_PATH = 'M 150 830 C 470 690, 690 1000, 560 1060 C 430 1120, 480 1300, 930 1240';
const YEAR_LEN = getLength(YEAR_PATH);
const yearProgress = (f: number) => lerp(f, wd('years', 4), wd('years', 9) + 6, 0, 1, (t) => 1 - Math.pow(1 - t, 2.2));
const MILESTONES = [2010, 2015, 2020];

const Years: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.years - 2, T.four + 18)) return null;
	const out = 1 - ramp(f, T.four + 2, T.four + 14);
	const p = yearProgress(f);
	const pt = getPointAtLength(YEAR_PATH, YEAR_LEN * p) ?? {x: 150, y: 830};
	const year = 2003 + Math.round(23 * p);
	// "2003" lands big, then shrinks onto the start of the line
	const m = ramp(f, wd('years', 4) - 6, wd('years', 4) + 12, camera);
	const rise = lerp(f, wd('years', 1) - 2, wd('years', 1) + 12, 100, 0);
	const bloom = ramp(f, T.four - 8, T.four + 6, expoOut);
	return (
		<AbsoluteFill style={{opacity: out}}>
			<Kinetic text="Since" start={wd('years', 0) - 2} x={90} y={250} size={140} color={C.teal} exitAt={wd('years', 4) - 4} />
			<div style={{position: 'absolute', left: 90 + m * (60 - 90), top: 380 + m * (720 - 380), overflow: 'hidden', paddingBottom: 10}}>
				<div
					style={{
						fontFamily: display,
						fontWeight: 900,
						fontSize: 330 + m * (84 - 330),
						lineHeight: 0.88,
						letterSpacing: -4 + m * 3,
						color: C.ink,
						translate: `0 ${rise}%`,
					}}
				>
					2003
				</div>
			</div>
			<Kinetic text="23 years" start={wd('years', 4) + 2} x={90} y={250} size={200} color={C.ink} />
			<div style={{position: 'absolute', left: 96, top: 470, opacity: ramp(f, wd('years', 7) - 2, wd('years', 7) + 4)}}>
				<Highlight color={C.sky} iterations={2} seed={3} progress={lerp(f, wd('years', 8), wd('years', 9) + 6, 0, 1)} padding={{left: 14, right: 14, top: 2, bottom: 2}}>
					<span style={{fontFamily: display, fontWeight: 800, fontSize: 74, color: C.ink, letterSpacing: 1, padding: '0 6px'}}>IN ORGANIC FOOD</span>
				</Highlight>
			</div>
			<DashPath id="years" d={YEAR_PATH} progress={p} width={7} />
			{MILESTONES.map((y, i) => {
				const at = (y - 2003) / 23;
				const q = getPointAtLength(YEAR_PATH, YEAR_LEN * at) ?? {x: 0, y: 0};
				const reached = p >= at;
				const s = reached ? pop(f, wd('years', 4) + Math.round(at * (wd('years', 9) - wd('years', 4)) * 0.75)) : 0;
				return (
					<React.Fragment key={y}>
						<div style={{position: 'absolute', left: q.x - 9, top: q.y - 9, width: 18, height: 18, borderRadius: '50%', background: C.paper, border: `5px solid ${C.teal}`, scale: `${s}`}} />
						<div style={{position: 'absolute', left: q.x + (i % 2 ? 22 : -112), top: q.y - 18, fontFamily: sans, fontWeight: 700, fontSize: 30, color: C.teal, opacity: s}}>{y}</div>
					</React.Fragment>
				);
			})}
			{/* the travelling dot + year pill */}
			{p > 0 ? (
				<>
					<div style={{position: 'absolute', left: pt.x - 20, top: pt.y - 20, width: 40, height: 40, borderRadius: '50%', background: C.red, scale: `${1 + bloom * 3}`, opacity: 1 - bloom}} />
					<div
						style={{
							position: 'absolute',
							left: pt.x,
							top: pt.y - 96,
							translate: '-50% 0',
							padding: '6px 18px 2px',
							borderRadius: 12,
							background: C.ink,
							color: C.paper,
							fontFamily: display,
							fontWeight: 900,
							fontSize: 54,
							fontVariantNumeric: 'tabular-nums',
							opacity: 1 - ramp(f, T.four - 10, T.four - 2),
						}}
					>
						{year}
					</div>
				</>
			) : null}
			<Tag text="today" start={wd('years', 9) + 4} x={PATH_END[0] - 150} y={PATH_END[1] + 40} size={36} bg={C.red} />
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 3 · FOUR — four panels, four boxes                                   */
/* ================================================================== */
const ROW: [PackName, number][] = [
	['dream', 135],
	['tulsi', 405],
	['tummy', 675],
	['liv', 945],
];
const DREAM_POS = {x: 290, y: 1010, w: 380};

const Four: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.four - 4, T.dream + 12)) return null;
	const e = expand(f);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: 1 - ramp(f, T.dream - 14, T.dream - 4)}}>
				<Kinetic text="Four very different teas" start={wd('four', 5) - 2} x={90} y={240} size={130} width={900} />
			</AbsoluteFill>
			{ROW.map(([p, x], i) => {
				const s = pop(f, wd('four', 2) + i * 5, {damping: 13, stiffness: 160});
				const yLand = interpolate(s, [0, 1], [-520, 1000]);
				if (p === 'dream') {
					// the Dream box rides the panel expansion into its own beat
					return (
						<Pack
							key={p}
							p={p}
							x={x + e * (DREAM_POS.x - x)}
							y={yLand + e * (DREAM_POS.y - 1000)}
							width={220 + e * (DREAM_POS.w - 220)}
							rotate={interpolate(s, [0, 1], [-9, 0])}
							opacity={ramp(f, wd('four', 2), wd('four', 2) + 3)}
							shineAt={wd('four', 7)}
						/>
					);
				}
				return <Pack key={p} p={p} x={x + 1080 * e} y={yLand} width={220} rotate={interpolate(s, [0, 1], [i % 2 ? 9 : -9, 0])} opacity={ramp(f, wd('four', 2) + i * 5, wd('four', 2) + i * 5 + 3)} />;
			})}
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 4 · DREAM — chamomile, ashwagandha, brahmi fly out on dashed paths   */
/* ================================================================== */
type Flyer = {name: AssetName; word: number; w: number; to: [number, number]; label: string; tag: [number, number]; rot: number};

const Fly: React.FC<{f: number; from: [number, number]; it: Flyer; id: string}> = ({f, from, it, id}) => {
	const d = `M ${from[0]} ${from[1]} Q ${(from[0] + it.to[0]) / 2} ${Math.min(from[1], it.to[1]) - 220} ${it.to[0]} ${it.to[1]}`;
	const len = getLength(d);
	const t = lerp(f, it.word - 8, it.word + 8, 0, 1, expoOut);
	const pt = getPointAtLength(d, len * t) ?? {x: it.to[0], y: it.to[1]};
	return (
		<>
			<DashPath id={id} d={d} progress={lerp(f, it.word - 10, it.word + 4, 0, 1)} width={5} dash="3 13" opacity={0.75} />
			<Cut name={it.name} w={it.w} x={pt.x} y={pt.y + float(f, 4, 70, it.word)} scale={interpolate(t, [0, 1], [0.25, 1])} rotate={interpolate(t, [0, 1], [it.rot - 40, it.rot]) + float(f, 1.5, 90, it.word)} opacity={ramp(f, it.word - 8, it.word - 4)} />
			<Tag text={it.label} start={it.word + 6} x={it.tag[0]} y={it.tag[1]} size={32} rotate={-2} />
		</>
	);
};

const DREAM_ITEMS: () => Flyer[] = () => [
	{name: 'cham_big', word: wd('dream', 3), w: 300, to: [810, 580], label: 'chamomile', tag: [600, 700], rot: 6},
	{name: 'ashwagandha', word: wd('dream', 4), w: 250, to: [820, 900], label: 'ashwagandha', tag: [560, 1040], rot: -8},
	{name: 'brahmi', word: wd('dream', 6), w: 260, to: [800, 1230], label: 'brahmi', tag: [610, 1370], rot: 4},
];

const Dream: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.dream - 12, T.tulsi + 8)) return null;
	const push = Et(f);
	const items = DREAM_ITEMS();
	return (
		<Slide x={-1080 * push}>
			<Cam f={f} a={T.dream} b={T.tulsi - 12} s={[1, 1.04]} origin="540px 1000px">
				<Kinetic text="Dream Infusion" start={T.dream - 2} x={90} y={230} size={124} width={940} />
				{f >= T.dream + 8 ? (
					<Pack p="dream" x={DREAM_POS.x} y={DREAM_POS.y + float(f, 5, 110)} width={DREAM_POS.w} rotate={float(f, 0.8, 140)} />
				) : null}
				{items.map((it, i) => (
					<Fly key={it.name} f={f} from={[DREAM_POS.x + 150, 820 + i * 60]} it={it} id={`dream-${i}`} />
				))}
				<Stamp text="CAFFEINE FREE" start={wd('dream', 7)} x={300} y={470} size={64} rotate={-6} />
				<Burst x={810} y={580} start={wd('dream', 3) + 6} count={14} spread={5} up={4} gravity={0.18} life={26} colors={['#FFFFFF', '#F6D43C']} size={[6, 12]} seed={11} shape="petal" />
			</Cam>
		</Slide>
	);
};

/* ================================================================== */
/* 5 · TULSI — three tulsis, named as they're spoken                    */
/* ================================================================== */
const SPRIGS: {name: AssetName; idx: number; x: number; label: string}[] = [
	{name: 'vana', idx: 6, x: 200, label: 'vana'},
	{name: 'rama', idx: 7, x: 540, label: 'rama'},
	{name: 'krishna', idx: 9, x: 880, label: 'krishna'},
];

const Tulsi: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.tulsi - 12, T.tummy + 8)) return null;
	const x = 1080 * (1 - Et(f)) - 1080 * Eu(f);
	const three = wd('tulsi', 4);
	return (
		<Slide x={x}>
			<Kinetic text="Tulsi green tea" start={T.tulsi + 2} x={90} y={230} size={118} width={640} />
			<Pack p="tulsi" x={860} y={560 + float(f, 4, 100)} width={250} rotate={3 + float(f, 0.7, 130)} shineAt={T.tulsi + 14} />
			<Cut name="greentea" w={150} x={650} y={700 + float(f, 5, 80)} scale={pop(f, wd('tulsi', 1), {damping: 12})} rotate={-14} />
			<Cut name="lemon" w={92} x={1000} y={840 + float(f, 5, 76, 30)} scale={pop(f, wd('tulsi', 2), {damping: 12})} rotate={18} />
			{/* hero number: 3 */}
			<div
				style={{
					position: 'absolute',
					left: 90,
					top: 470,
					fontFamily: display,
					fontWeight: 900,
					fontSize: 300,
					lineHeight: 0.85,
					color: C.leaf,
					scale: `${interpolate(pop(f, three, {damping: 10}), [0, 1], [0.4, 1])}`,
					opacity: ramp(f, three - 1, three + 3),
					transformOrigin: 'left bottom',
				}}
			>
				3
			</div>
			<Tag text="tulsis" start={wd('tulsi', 5)} x={250} y={650} size={46} bg={C.ink} rotate={-3} />
			{SPRIGS.map((s, i) => {
				const at = wd('tulsi', s.idx);
				const grow = pop(f, at - 3, {damping: 12, stiffness: 120});
				const d = dims(s.name, 250);
				return (
					<React.Fragment key={s.name}>
						<Cut name={s.name} w={d.w} x={s.x} y={1090 + interpolate(grow, [0, 1], [180, 0]) + float(f, 3, 90, i * 20)} scale={interpolate(grow, [0, 1], [0.3, 1])} rotate={float(f, 1.6, 100, i * 33)} opacity={ramp(f, at - 3, at + 2)} />
						<Tag text={s.label} start={at + 3} x={s.x - (s.label.length * 19 + 30) / 2} y={1318} size={38} bg={i === 2 ? '#5B2D57' : C.leaf} />
					</React.Fragment>
				);
			})}
		</Slide>
	);
};

/* Ginger carry: rolls out of the Tulsi page and lands in the Tummy Relax spice box. */
const GingerCarry: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.tummy - 34, T.liv - 16)) return null;
	const rollIn = ramp(f, T.tummy - 34, T.tummy - 18, expoOut);
	const rollOut = ramp(f, T.tummy - 16, T.tummy + 2, accel);
	const inBowl = f >= wd('tummy', 10) - 8;
	if (!inBowl) {
		if (f > T.tummy + 4) return null;
		const x = interpolate(rollIn, [0, 1], [860, 560]) + rollOut * 700;
		return (
			<>
				<Cut name="ginger" w={190} x={x} y={860 - Math.abs(Math.sin(f / 4)) * 16} rotate={-(x - 860) * 0.9} opacity={ramp(f, T.tummy - 34, T.tummy - 28)} />
			</>
		);
	}
	return null; // inside the dabba the ginger is drawn by the Tummy scene (it rotates with the box)
};

/* ================================================================== */
/* 6 · TUMMY — a top-down spice box fills on the spoken words           */
/* ================================================================== */
const BOWLS: {name: AssetName; idx: number; dx: number; dy: number; w: number; label: string}[] = [
	{name: 'fennel', idx: 7, dx: -170, dy: -170, w: 250, label: 'fennel'},
	{name: 'cumin', idx: 8, dx: 170, dy: -170, w: 250, label: 'cumin'},
	{name: 'ajwain', idx: 9, dx: -170, dy: 170, w: 240, label: 'ajwain'},
	{name: 'ginger', idx: 10, dx: 170, dy: 170, w: 220, label: 'ginger'},
];

const Tummy: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.tummy - 12, T.liv + 14)) return null;
	const x = 1080 * (1 - Eu(f));
	const ring = lerp(f, wd('tummy', 5) - 6, wd('tummy', 6) + 6, 0, 1);
	const spin = lerp(f, wd('tummy', 5), T.liv - 6, -6, 10, (t) => t);
	const lid = lidClose(f);
	return (
		<Slide x={x}>
			<Kinetic text="Tummy Relax" start={T.tummy + 2} x={90} y={230} size={130} width={940} />
			<Note text="a spice box" start={wd('tummy', 5)} x={96} y={372} size={74} rotate={-4} color={C.red} />
			<Note text="ginger · in 3 of 4 boxes" start={wd('tummy', 10) + 6} x={100} y={468} size={52} rotate={-3} color={C.teal} />
			<Pack p="tummy" x={925} y={430 + float(f, 4, 100)} width={180} rotate={4 + float(f, 0.7, 130)} shineAt={T.tummy + 14} />
			<AbsoluteFill style={{transformOrigin: `${DABBA.x}px ${DABBA.y}px`, rotate: `${spin}deg`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
					<circle cx={DABBA.x} cy={DABBA.y} r={402} fill="rgba(251,247,238,0.55)" opacity={ring} />
					<circle cx={DABBA.x} cy={DABBA.y} r={402} fill="none" stroke={C.teal} strokeWidth={10} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} transform={`rotate(-90 ${DABBA.x} ${DABBA.y})`} />
					<circle cx={DABBA.x} cy={DABBA.y} r={384} fill="none" stroke={C.teal} strokeOpacity={0.4} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} />
					{BOWLS.map((b, i) => {
						const s = pop(f, wd('tummy', 6) + i * 3, {damping: 13});
						return (
							<g key={b.name} transform={`translate(${DABBA.x + b.dx} ${DABBA.y + b.dy}) scale(${s})`}>
								<circle r={150} fill="rgba(255,255,255,0.7)" stroke={C.teal} strokeWidth={6} />
								<circle r={136} fill="none" stroke="rgba(18,58,49,0.12)" strokeWidth={10} />
							</g>
						);
					})}
				</svg>
				{BOWLS.map((b, i) => {
					const at = wd('tummy', b.idx);
					const drop = pop(f, at - 6, {damping: 12, stiffness: 150});
					return (
						<React.Fragment key={`${b.name}-fill`}>
							<Cut name={b.name} w={b.w} x={DABBA.x + b.dx} y={DABBA.y + b.dy + interpolate(drop, [0, 1], [-520, 0])} scale={interpolate(drop, [0, 1], [1.3, 1])} rotate={i * 23 - 20} opacity={ramp(f, at - 6, at - 2)} sticker={b.name === 'ginger'} />
							<Burst x={DABBA.x + b.dx} y={DABBA.y + b.dy} start={at + 1} count={12} spread={5} up={5} gravity={0.35} life={18} colors={b.name === 'fennel' ? ['#8C9A5B', '#B5B98A'] : b.name === 'cumin' ? ['#7A5230', '#9C6B3E'] : b.name === 'ajwain' ? ['#8C7B5E', '#A99673'] : ['#D9B77A', '#C49A57']} size={[4, 8]} seed={at} />
							<Tag text={b.label} start={at + 4} x={DABBA.x + b.dx - (b.label.length * 17 + 26) / 2} y={DABBA.y + b.dy + (b.dy < 0 ? -205 : 152)} size={34} bg={C.ink} />
						</React.Fragment>
					);
				})}
				{/* the lid spins shut: carry into Liv Detox */}
				{lid > 0 ? (
					<div
						style={{
							position: 'absolute',
							left: DABBA.x - 410,
							top: DABBA.y - 410,
							width: 820,
							height: 820,
							borderRadius: '50%',
							background: `radial-gradient(circle at 40% 35%, #D7E2F6, ${C.tummy} 60%, #9FB5E0)`,
							border: `10px solid ${C.teal}`,
							boxShadow: '0 24px 50px rgba(18,58,49,0.3)',
							scale: `${lid}`,
							rotate: `${(1 - lid) * -140}deg`,
						}}
					>
						<div style={{position: 'absolute', left: '50%', top: '50%', width: 90, height: 90, marginLeft: -45, marginTop: -45, borderRadius: '50%', background: C.teal}} />
					</div>
				) : null}
			</AbsoluteFill>
		</Slide>
	);
};

/* ================================================================== */
/* 7 · LIV — dandelion and milk thistle bloom open                      */
/* ================================================================== */
const Liv: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.liv - 4, T.total + 12)) return null;
	const up = lift(f);
	const dan = pop(f, wd('liv', 4) - 4, {damping: 11, stiffness: 110});
	const thi = pop(f, wd('liv', 6) - 4, {damping: 11, stiffness: 110});
	const bh = pop(f, wd('liv', 2) - 2, {damping: 13});
	return (
		<Slide y={-1700 * up} opacity={1 - ramp(f, T.total + 2, T.total + 12)}>
			<AbsoluteFill style={{clipPath: `circle(${livR(f)}px at ${DABBA.x}px ${DABBA.y}px)`}}>
				<Kinetic text="Liv Detox" start={T.liv + 2} x={90} y={230} size={150} width={700} />
				<Pack p="liv" x={880} y={520 + float(f, 4, 100)} width={200} rotate={4 + float(f, 0.7, 130)} shineAt={T.liv + 14} />
				<Cut name="bhumi" w={210} x={190} y={560 + float(f, 4, 80)} scale={bh} rotate={-10} />
				<Tag text="bhumiamlaki" start={wd('liv', 2) + 4} x={70} y={680} size={30} />
				<Cut name="dandelion" w={380} x={320} y={980 + float(f, 5, 90)} scale={interpolate(dan, [0, 1], [0.15, 1])} rotate={interpolate(dan, [0, 1], [-40, -4])} opacity={ramp(f, wd('liv', 4) - 4, wd('liv', 4))} />
				<Cut name="thistle" w={380} x={770} y={1060 + float(f, 5, 90, 40)} scale={interpolate(thi, [0, 1], [0.15, 1])} rotate={interpolate(thi, [0, 1], [40, 5])} opacity={ramp(f, wd('liv', 6) - 4, wd('liv', 6))} />
				<Tag text="dandelion" start={wd('liv', 4) + 6} x={150} y={1268} size={38} />
				<Tag text="milk thistle" start={wd('liv', 7) + 4} x={600} y={1340} size={38} bg="#6B2E66" />
				<Burst x={320} y={900} start={wd('liv', 4) + 2} count={18} spread={7} up={7} gravity={0.2} life={30} colors={['#F7C531', '#FFE27A']} size={[7, 13]} seed={41} shape="petal" />
				<Burst x={770} y={960} start={wd('liv', 6) + 2} count={18} spread={7} up={7} gravity={0.2} life={30} colors={['#C356C9', '#E28CE6']} size={[5, 12]} seed={42} shape="petal" />
			</AbsoluteFill>
		</Slide>
	);
};

/* Petal lift: the Liv page flies up and sheds petals into the botanical grid. */
const PetalLift: React.FC = () => (
	<>
		<Burst x={320} y={980} start={T.total - 10} count={34} spread={9} up={16} gravity={-0.05} life={40} colors={['#F7C531', '#FFE27A', '#FFFFFF']} size={[8, 16]} seed={71} shape="petal" />
		<Burst x={770} y={1060} start={T.total - 8} count={34} spread={9} up={16} gravity={-0.05} life={40} colors={['#C356C9', '#E28CE6', '#2E8B57']} size={[7, 15]} seed={72} shape="petal" />
	</>
);

/* ================================================================== */
/* 8 · TOTAL — 22 botanicals, counted card by card                      */
/* ================================================================== */
const BOTANICALS: [string, AssetName | null][] = [
	['chamomile', 'cham_big'],
	['ashwagandha', 'ashwagandha'],
	['shankhpushpi', null],
	['peppermint', 'mint'],
	['licorice', null],
	['brahmi', 'brahmi'],
	['valerian root', null],
	['green tea', 'greentea'],
	['vana tulsi', 'vana'],
	['ginger', 'ginger'],
	['rama tulsi', 'rama'],
	['krishna tulsi', 'krishna'],
	['lemon peel', 'lemon'],
	['fennel', 'fennel'],
	['cumin', 'cumin'],
	['cinnamon', null],
	['ajwain', 'ajwain'],
	['black pepper', null],
	['turmeric', null],
	['dandelion', 'dandelion'],
	['milk thistle', 'thistle'],
	['bhumiamlaki', 'bhumi'],
];
const GRID = {cols: 6, cw: 150, ch: 168, gap: 10, x0: 65, y0: 640};
const cellAt = (i: number) => T.total + 2 + Math.round(i * 1.75);
const cellPos = (i: number) => ({
	x: GRID.x0 + (i % GRID.cols) * (GRID.cw + GRID.gap),
	y: GRID.y0 + Math.floor(i / GRID.cols) * (GRID.ch + GRID.gap),
});
const SLOT_X = [150, 410, 670, 930];

const Total: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.total - 4, T.cta + 10)) return null;
	const shown = BOTANICALS.filter((_, i) => f >= cellAt(i)).length;
	const gather = ramp(f, T.cta - 14, T.cta + 2, accel);
	const bag = pop(f, wd('total', 5) - 4, {damping: 11, stiffness: 160});
	const dim = ramp(f, wd('total', 5) - 4, wd('total', 5) + 4);
	return (
		<AbsoluteFill style={{opacity: 1 - ramp(f, T.cta - 2, T.cta + 8)}}>
			<div style={{position: 'absolute', left: 0, top: 210, width: 1080, textAlign: 'center', fontFamily: display, fontWeight: 900, fontSize: 280, lineHeight: 0.85, color: C.ink, fontVariantNumeric: 'tabular-nums', scale: `${interpolate(pop(f, T.total), [0, 1], [0.7, 1])}`, opacity: ramp(f, T.total - 2, T.total + 4) * (1 - gather)}}>
				{shown}
			</div>
			<div style={{position: 'absolute', left: 0, top: 470, width: 1080, display: 'flex', justifyContent: 'center', opacity: ramp(f, wd('total', 2) - 2, wd('total', 2) + 4) * (1 - gather)}}>
				<Highlight color={C.sky} iterations={2} seed={6} progress={lerp(f, wd('total', 3), wd('total', 3) + 14, 0, 1)} padding={{left: 14, right: 14, top: 2, bottom: 2}}>
					<span style={{fontFamily: display, fontWeight: 800, fontSize: 76, color: C.ink, letterSpacing: 1, padding: '0 8px'}}>ORGANIC BOTANICALS</span>
				</Highlight>
			</div>
			<div style={{position: 'absolute', left: 0, top: 568, width: 1080, textAlign: 'center', fontFamily: sans, fontWeight: 600, fontSize: 30, color: C.teal, opacity: ramp(f, wd('total', 3) + 8, wd('total', 3) + 14) * (1 - gather)}}>
				across the four boxes, every one listed as organic on the label
			</div>
			{BOTANICALS.map(([label, img], i) => {
				const at = cellAt(i);
				if (f < at) return null;
				const s = pop(f, at, {damping: 12, stiffness: 180});
				const p = cellPos(i);
				const cx = p.x + GRID.cw / 2;
				const cy = p.y + GRID.ch / 2;
				const tx = SLOT_X[i % 4];
				const ty = 1000;
				return (
					<div
						key={label}
						style={{
							position: 'absolute',
							left: p.x + gather * (tx - cx),
							top: p.y + gather * (ty - cy),
							width: GRID.cw,
							height: GRID.ch,
							scale: `${s * (1 - gather)}`,
							rotate: `${((i * 37) % 9) - 4}deg`,
							opacity: 1 - dim * 0.65,
							background: C.paper,
							borderRadius: 14,
							boxShadow: '0 8px 18px rgba(18,58,49,0.16)',
							border: '2px solid rgba(26,107,90,0.18)',
							overflow: 'hidden',
						}}
					>
						{img ? (
							<div style={{position: 'absolute', left: 0, top: 6, width: GRID.cw, height: 116}}>
								<Cut name={img} w={dims(img, 124).h > 108 ? Math.round((124 * 108) / dims(img, 124).h) : 124} x={GRID.cw / 2} y={58} sticker={false} shadow={0.15} />
							</div>
						) : (
							<div style={{position: 'absolute', left: 8, right: 8, top: 18, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: hand, fontWeight: 700, fontSize: label.length > 10 ? 34 : 42, lineHeight: 0.95, color: C.teal}}>{label}</div>
						)}
						<div style={{position: 'absolute', left: 0, bottom: 10, width: GRID.cw, textAlign: 'center', fontFamily: sans, fontWeight: 700, fontSize: 16, letterSpacing: 1.2, textTransform: 'uppercase', color: C.ink}}>{label}</div>
					</div>
				);
			})}
			<Cut name="teabag" w={380} x={540} y={960 + float(f, 5, 80)} scale={bag * (1 - gather)} rotate={interpolate(bag, [0, 1], [-25, -5])} shadow={0.3} />
			<Tag text="unbleached paper bags" start={wd('total', 6)} x={250} y={1210} size={42} bg={C.red} rotate={-2} />
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 9 · CLOSE — the four boxes, the stamp, the quiet CTA                 */
/* ================================================================== */
const Close: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.cta - 4, T.end + 1)) return null;
	return (
		<Cam f={f} a={T.cta} b={T.end} s={[1.05, 1]}>
			<Kinetic text="Since 2003" start={T.cta - 2} x={0} y={360} size={150} width={1080} align="center" color={C.teal} />
			{ROW.map(([p], i) => {
				const s = pop(f, T.cta - 4 + i * 4, {damping: 13, stiffness: 150});
				return (
					<Pack
						key={p}
						p={p}
						x={SLOT_X[i]}
						y={interpolate(s, [0, 1], [1220, 960]) + float(f, 3, 120, i * 30)}
						width={p === 'tulsi' ? 232 : 214}
						scale={interpolate(s, [0, 1], [0.6, 1])}
						opacity={ramp(f, T.cta - 4 + i * 4, T.cta + i * 4)}
						shineAt={wd('cta', 3) + i * 4}
					/>
				);
			})}
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 1210,
					width: 1080,
					textAlign: 'center',
					fontFamily: sans,
					fontWeight: 700,
					fontSize: 52,
					letterSpacing: 0.5,
					color: C.ink,
					clipPath: `inset(0 ${100 - lerp(f, wd('cta', 0), wd('cta', 0) + 22, 0, 100)}% 0 0)`,
				}}
			>
				Shop now on healthfields.in
			</div>
		</Cam>
	);
};


export const Film: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Pages f={f} />
			<Hook f={f} />
			<Years f={f} />
			<Four f={f} />
			<Dream f={f} />
			<Tulsi f={f} />
			<GingerCarry f={f} />
			<Tummy f={f} />
			<Liv f={f} />
			<PetalLift />
			<Total f={f} />
			<Close f={f} />
			<Leak at={T.four - 6} dur={24} from={[1100, 1300]} to={[0, 400]} strength={0.45} />
			<Leak at={T.total - 10} dur={22} from={[-150, 1500]} to={[1000, 300]} strength={0.4} />
			<Leak at={T.cta - 4} dur={24} from={[-200, 1600]} to={[900, 400]} strength={0.45} />
		</AbsoluteFill>
	);
};
