import {CameraMotionBlur} from '@remotion/motion-blur';
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import type {AssetName} from './assets';
import {Burst, Cut, Kinetic, Leak, Note, Pack, type PackName, Stamp, Tag} from './Kit';
import {Drop, Flood, PourStream, Ripple} from './Liquid';
import {camera, expoOut, float, lerp, pop, ramp} from './motion';
import {C, T, display, sans, wd} from './theme';

const on = (f: number, a: number, b: number) => f >= a && f < b;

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

/* Oil palettes: soft body (legible under text) + rich surface/stream colour. */
const OIL = {
	ground: {body: C.ground, rich: C.oilGround, pack: 'groundnut' as PackName, heap: 'peanuts' as AssetName},
	sun: {body: C.sun, rich: '#D9B84A', pack: 'sunflower' as PackName, heap: 'sunseeds' as AssetName},
	sesame: {body: C.sesame, rich: C.oilSesame, pack: 'sesame' as PackName, heap: 'sesame' as AssetName},
	mustard: {body: C.mustard, rich: C.oilMustard, pack: 'mustard' as PackName, heap: 'mustardseeds' as AssetName},
};

/* ================================================================== */
/* OIL FLOODS — the whole film's transitions are vertical liquid fills. */
/* Each new oil floods over the previous; a paper flood clears at single.*/
/* ================================================================== */
const Floods: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		{on(f, T.ground - 12, T.single + 6) ? <Flood body={OIL.ground.body} surface={OIL.ground.rich} riseStart={T.ground - 10} riseDur={18} amp={16} phase={0} /> : null}
		{on(f, T.sun - 12, T.single + 6) ? <Flood body={OIL.sun.body} surface={OIL.sun.rich} riseStart={T.sun - 10} riseDur={16} amp={14} phase={1.3} /> : null}
		{on(f, T.sesame - 12, T.single + 6) ? <Flood body={OIL.sesame.body} surface={OIL.sesame.rich} riseStart={T.sesame - 10} riseDur={16} amp={15} phase={2.1} /> : null}
		{on(f, T.mustard - 12, T.single + 6) ? <Flood body={OIL.mustard.body} surface={OIL.mustard.rich} riseStart={T.mustard - 10} riseDur={16} amp={14} phase={0.7} /> : null}
		{/* clear back to paper for the single + close beats */}
		{f >= T.single - 10 ? <Flood body={C.paper} surface={C.cream} riseStart={T.single - 8} riseDur={16} amp={10} phase={1.0} /> : null}
	</AbsoluteFill>
);

/* ================================================================== */
/* 1 · HOOK — a drop lands, ripples, and the two words surface           */
/* ================================================================== */
const markNoteY = 430;

const Hook: React.FC<{f: number}> = ({f}) => {
	if (!on(f, 0, T.years + 6)) return null;
	const out = 1 - ramp(f, T.years - 4, T.years + 4);
	const land = wd('hook', 9); // "Cold"
	const reveal = pop(f, land, {damping: 12, stiffness: 150});
	const bottleY = interpolate(pop(f, 10, {damping: 13, stiffness: 120}), [0, 1], [1360, 1120]);
	return (
		<AbsoluteFill style={{opacity: out}}>
			<CameraMotionBlur samples={4} shutterAngle={160}>
				<Drop x={540} y0={-40} y1={690} start={land - 22} dur={22} r={20} color={C.oilGround} />
			</CameraMotionBlur>
			<Ripple x={540} y={690} start={land} color={C.oilGround} max={300} />
			{/* the real groundnut bottle, supporting the claim */}
			<Pack p="groundnut" x={540} y={bottleY + float(f, 4, 120)} width={236} rotate={float(f, 0.6, 150)} opacity={1 - ramp(f, land + 10, land + 22) * 0.35} shineAt={land + 4} />
			<Note text="the same two words" start={wd('hook', 6)} x={96} y={markNoteY} size={58} rotate={-4} />
			<Tag text="on every bottle" start={wd('hook', 3)} x={720} y={markNoteY + 30} size={32} rotate={2} />
			{/* COLD PRESSED surfaces from the ripple — scale + settle, not letter-rise */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 560,
					width: 1080,
					textAlign: 'center',
					fontFamily: display,
					fontWeight: 900,
					fontSize: 150,
					letterSpacing: -2,
					lineHeight: 0.9,
					color: C.ink,
					textTransform: 'uppercase',
					opacity: ramp(f, land, land + 6),
					scale: `${interpolate(reveal, [0, 1], [0.55, 1])}`,
					filter: `blur(${interpolate(reveal, [0, 1], [10, 0])}px)`,
				}}
			>
				Cold
				<br />
				Pressed
			</div>
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 2 · YEARS — a glass gauge fills with oil from 2003 to 2026            */
/* ================================================================== */
const GAUGE = {x: 170, w: 150, top: 360, h: 1010};

const Years: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.years - 2, T.four + 14)) return null;
	const out = 1 - ramp(f, T.four + 2, T.four + 12);
	const fillT = ramp(f, wd('years', 4), wd('years', 8) + 8, expoOut);
	const fillH = fillT * (GAUGE.h - 16);
	const year = 2003 + Math.round(23 * fillT);
	const meniscusY = GAUGE.top + GAUGE.h - 8 - fillH;
	return (
		<AbsoluteFill style={{opacity: out}}>
			<div style={{position: 'absolute', left: 92, top: 210, fontFamily: display, fontWeight: 800, fontSize: 60, letterSpacing: 3, color: C.forest}}>SINCE 2003</div>
			{/* glass column */}
			<div style={{position: 'absolute', left: GAUGE.x, top: GAUGE.top, width: GAUGE.w, height: GAUGE.h, borderRadius: 78, border: `7px solid rgba(19,52,15,0.28)`, background: 'rgba(255,255,255,0.14)', overflow: 'hidden', boxShadow: 'inset 0 0 30px rgba(19,52,15,0.12)'}}>
				<div style={{position: 'absolute', bottom: 0, left: 0, width: '100%', height: fillH, background: `linear-gradient(180deg, ${C.oilGround} 0%, #B9832A 100%)`}}>
					<div style={{position: 'absolute', top: 0, left: 0, width: '100%', height: 10, background: 'rgba(255,255,255,0.5)'}} />
				</div>
			</div>
			{/* base + top markers */}
			<div style={{position: 'absolute', left: GAUGE.x + GAUGE.w + 18, top: GAUGE.top + GAUGE.h - 44, fontFamily: sans, fontWeight: 700, fontSize: 30, color: C.forest}}>2003</div>
			<div style={{position: 'absolute', left: GAUGE.x + GAUGE.w + 18, top: GAUGE.top + 6, fontFamily: sans, fontWeight: 700, fontSize: 30, color: C.forest, opacity: ramp(f, wd('years', 7), wd('years', 8))}}>2026</div>
			{/* travelling year pill at the meniscus */}
			{fillT > 0.02 ? (
				<div style={{position: 'absolute', left: GAUGE.x + GAUGE.w - 6, top: meniscusY - 30, padding: '4px 14px 2px', borderRadius: 10, background: C.ink, color: C.paper, fontFamily: display, fontWeight: 900, fontSize: 44, fontVariantNumeric: 'tabular-nums'}}>{year}</div>
			) : null}
			{/* 23 YEARS hero, lands as the gauge tops out */}
			<div style={{position: 'absolute', left: 470, top: 600, fontFamily: display, fontWeight: 900, fontSize: 300, lineHeight: 0.82, color: C.ink, fontVariantNumeric: 'tabular-nums', scale: `${interpolate(pop(f, wd('years', 6), {damping: 11}), [0, 1], [0.6, 1])}`, opacity: ramp(f, wd('years', 6) - 2, wd('years', 6) + 4), transformOrigin: 'left top'}}>23</div>
			<div style={{position: 'absolute', left: 476, top: 892, fontFamily: display, fontWeight: 800, fontSize: 78, letterSpacing: 8, color: C.ink, opacity: ramp(f, wd('years', 8), wd('years', 8) + 4)}}>YEARS</div>
			<Tag text="in organic food" start={wd('years', 10)} x={478} y={1000} size={40} bg={C.forest} />
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 3 · FOUR — four oil columns pour down and fill, four bottles land     */
/* ================================================================== */
const COLS: ['ground' | 'sun' | 'sesame' | 'mustard', number][] = [
	['ground', 0],
	['sun', 1],
	['sesame', 2],
	['mustard', 3],
];
const CW = 270;

const Four: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.four - 6, T.ground + 10)) return null;
	const out = 1 - ramp(f, T.ground - 10, T.ground - 2);
	return (
		<AbsoluteFill style={{opacity: out}}>
			{COLS.map(([k, i]) => {
				const start = T.four + 4 + i * 7;
				const fillT = ramp(f, start, start + 16, expoOut);
				const o = OIL[k];
				return (
					<React.Fragment key={k}>
						<div style={{position: 'absolute', left: i * CW, bottom: 0, width: CW, height: fillT * 1920, background: o.body, overflow: 'hidden'}}>
							<div style={{position: 'absolute', top: 0, left: 0, width: '100%', height: 8, background: o.rich}} />
						</div>
						<PourStream from={[i * CW + CW / 2, -30]} to={[i * CW + CW / 2, 1920 - fillT * 1920 + 40]} start={start - 4} dur={14} color={o.rich} width={22} curve={0} />
						<Pack p={o.pack} x={i * CW + CW / 2} y={interpolate(pop(f, start + 6, {damping: 13, stiffness: 150}), [0, 1], [-460, 1040])} width={190} rotate={interpolate(pop(f, start + 6), [0, 1], [i % 2 ? 8 : -8, 0])} opacity={ramp(f, start + 4, start + 8)} />
					</React.Fragment>
				);
			})}
			<div style={{position: 'absolute', left: 0, top: 240, width: 1080, textAlign: 'center', fontFamily: display, fontWeight: 900, fontSize: 118, color: C.ink, textTransform: 'uppercase', opacity: ramp(f, T.four + 2, T.four + 10)}}>Four oils</div>
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* OIL PAGE — flood is drawn by <Floods>; here: bottle, cold-press       */
/* extraction (squeeze → drop → pour), title, label.                     */
/* ================================================================== */
const OilPage: React.FC<{f: number; k: 'ground' | 'sun' | 'sesame' | 'mustard'; title: string; note?: string; extra?: {name: AssetName; w: number; x: number; y: number; rot: number; at: number}; children?: React.ReactNode}> = ({
	f,
	k,
	title,
	note,
	extra,
	children,
}) => {
	const o = OIL[k];
	const bx = 790;
	const by = 1030;
	const bw = 286;
	const heapX = 320;
	const heapY = 1070;
	const press = wd(k, 1); // "pressed" / second word — the squeeze
	// squeeze: the seeds compress briefly, then release
	const squeeze = interpolate(f, [press - 4, press + 2, press + 12], [1, 0.72, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const appear = ramp(f, T[k] - 4, T[k] + 2);
	return (
		<AbsoluteFill style={{opacity: appear}}>
			<Kinetic text={title} start={T[k] + 2} x={90} y={228} size={116} width={760} color={C.ink} />
			{note ? <Note text={note} start={wd(k, 2)} x={96} y={372} size={56} rotate={-4} /> : null}
			{f >= T[k] + 4 ? <Pack p={o.pack} x={bx} y={by + float(f, 5, 110)} width={bw} rotate={float(f, 0.6, 140)} shineAt={T[k] + 12} /> : null}
			{extra ? <ExtraCut f={f} it={extra} /> : null}
			{/* the seeds, squeezed by the press */}
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${heapX}px ${heapY + 60}px`, scale: `1 ${squeeze}`}}>
				<Cut name={o.heap} w={330} x={heapX} y={heapY + float(f, 3, 95)} scale={interpolate(pop(f, T[k], {damping: 12}), [0, 1], [0.4, 1])} rotate={float(f, 1.1, 110)} opacity={ramp(f, T[k], T[k] + 4)} />
			</div>
			{/* a press bar descends on the squeeze */}
			<div style={{position: 'absolute', left: heapX - 140, top: heapY - 150 + interpolate(f, [press - 6, press], [-60, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), width: 280, height: 26, borderRadius: 8, background: C.soil, opacity: ramp(f, press - 6, press - 2) * (1 - ramp(f, press + 10, press + 18)), boxShadow: '0 8px 16px rgba(19,52,15,0.3)'}} />
			{/* extraction: a drop forms under the seeds and falls into a pour */}
			<Drop x={heapX} y0={heapY + 70} y1={heapY + 190} start={press + 4} dur={12} r={15} color={o.rich} />
			<PourStream from={[heapX, heapY + 110]} to={[heapX + 30, heapY + 320]} start={press + 8} dur={16} color={o.rich} width={22} curve={40} />
			<Burst x={heapX} y={heapY + 40} start={press} count={12} spread={6} up={5} gravity={0.3} life={22} colors={[o.rich, C.soil]} size={[4, 8]} seed={T[k]} />
			<Tag text={title} start={wd(k, 0) + 6} x={90} y={1360} size={38} bg={C.forest} />
			{children}
		</AbsoluteFill>
	);
};

const ExtraCut: React.FC<{f: number; it: {name: AssetName; w: number; x: number; y: number; rot: number; at: number}}> = ({f, it}) => {
	const g = pop(f, it.at - 2, {damping: 12, stiffness: 120});
	return <Cut name={it.name} w={it.w} x={it.x} y={it.y + interpolate(g, [0, 1], [120, 0]) + float(f, 3, 95)} scale={interpolate(g, [0, 1], [0.3, 1])} rotate={it.rot + float(f, 1.3, 100)} opacity={ramp(f, it.at - 2, it.at + 2)} />;
};

const Ground: React.FC<{f: number}> = ({f}) => (on(f, T.ground - 6, T.sun - 2) ? <OilPage f={f} k="ground" title="Groundnut" /> : null);
const Sun: React.FC<{f: number}> = ({f}) =>
	on(f, T.sun - 6, T.sesame - 2) ? <OilPage f={f} k="sun" title="Sunflower" note="the pale gold one" extra={{name: 'sunflower', w: 280, x: 300, y: 760, rot: -6, at: wd('sun', 0) + 4}} /> : null;
const Sesame: React.FC<{f: number}> = ({f}) => (on(f, T.sesame - 6, T.mustard - 2) ? <OilPage f={f} k="sesame" title="White sesame" /> : null);
const Mustard: React.FC<{f: number}> = ({f}) =>
	on(f, T.mustard - 6, T.single - 2) ? (
		<OilPage f={f} k="mustard" title="Black mustard" note="the pungent one" extra={{name: 'mustardflower', w: 230, x: 250, y: 780, rot: -10, at: wd('mustard', 2) + 4}}>
			<Stamp text="FREE FROM ARGEMONE OIL" start={wd('mustard', 9)} x={560} y={560} size={50} rotate={-6} />
		</OilPage>
	) : null;

/* ================================================================== */
/* 8 · SINGLE — one seed, one oil: four streams, none mixing            */
/* ================================================================== */
const SLOT_X = [160, 420, 680, 940];
const HEAPS: {k: 'ground' | 'sun' | 'sesame' | 'mustard'}[] = [{k: 'ground'}, {k: 'sun'}, {k: 'sesame'}, {k: 'mustard'}];

const Single: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.single - 2, T.cta + 8)) return null;
	const out = 1 - ramp(f, T.cta - 2, T.cta + 6);
	return (
		<AbsoluteFill style={{opacity: out}}>
			<div style={{position: 'absolute', left: 0, top: 300, width: 1080, textAlign: 'center', fontFamily: display, fontWeight: 900, fontSize: 150, color: C.ink, textTransform: 'uppercase', opacity: ramp(f, T.single + 1, T.single + 7)}}>One seed</div>
			<Tag text="one oil, nothing blended in" start={wd('single', 2)} x={300} y={470} size={40} bg={C.forest} />
			{HEAPS.map(({k}, i) => {
				const o = OIL[k];
				const at = T.single + 4 + i * 5;
				const s = pop(f, at, {damping: 13, stiffness: 150});
				const cx = SLOT_X[i];
				return (
					<React.Fragment key={k}>
						<Pack p={o.pack} x={cx} y={720 + float(f, 3, 120, i * 30)} width={118} scale={interpolate(s, [0, 1], [0.5, 1])} opacity={ramp(f, at, at + 3)} />
						{/* one stream, one colour, into one bottle — never mixing */}
						<PourStream from={[cx, 560]} to={[cx, 700]} start={at + 2} dur={12} color={o.rich} width={16} curve={0} />
						<Cut name={o.heap} w={150} x={cx} y={1130 + float(f, 3, 90, i * 24)} scale={interpolate(s, [0, 1], [0.3, 1])} rotate={i % 2 ? 6 : -6} opacity={ramp(f, at, at + 3)} />
						<div style={{position: 'absolute', left: cx - 120, top: 1270, width: 240, textAlign: 'center', fontFamily: sans, fontWeight: 700, fontSize: 22, letterSpacing: 1, textTransform: 'uppercase', color: C.ink, opacity: ramp(f, at + 2, at + 6)}}>one oil</div>
					</React.Fragment>
				);
			})}
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 9 · CLOSE — four streams braid into one, the bottles, the CTA        */
/* ================================================================== */
const Close: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.cta - 4, T.end + 1)) return null;
	const braid = ramp(f, T.cta - 2, T.cta + 16, expoOut);
	return (
		<Cam f={f} a={T.cta} b={T.end} s={[1.05, 1]}>
			{/* four streams converge and braid into one gold ribbon */}
			{[C.oilGround, '#D9B84A', C.oilSesame, C.oilMustard].map((c, i) => (
				<PourStream key={i} from={[SLOT_X[i], 360]} to={[540 + (1 - braid) * (SLOT_X[i] - 540), 640]} start={T.cta - 2 + i * 2} dur={14} color={c} width={16} curve={(540 - SLOT_X[i]) * 0.1} />
			))}
			<div style={{position: 'absolute', left: 0, top: 300, width: 1080, textAlign: 'center', fontFamily: display, fontWeight: 900, fontSize: 118, color: C.ink, textTransform: 'uppercase', opacity: ramp(f, T.cta, T.cta + 8)}}>Cold pressed</div>
			<div style={{position: 'absolute', left: 0, top: 428, width: 1080, textAlign: 'center', fontFamily: display, fontWeight: 800, fontSize: 52, letterSpacing: 3, color: C.forest, opacity: ramp(f, T.cta + 6, T.cta + 14)}}>SINCE 2003</div>
			{COLS.map(([k], i) => {
				const o = OIL[k];
				const s = pop(f, T.cta - 2 + i * 4, {damping: 13, stiffness: 150});
				return (
					<Pack key={k} p={o.pack} x={SLOT_X[i]} y={interpolate(s, [0, 1], [1280, 1010]) + float(f, 3, 120, i * 30)} width={196} scale={interpolate(s, [0, 1], [0.6, 1])} opacity={ramp(f, T.cta - 2 + i * 4, T.cta + 2 + i * 4)} shineAt={wd('cta', 1) + i * 4} />
				);
			})}
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 1320,
					width: 1080,
					textAlign: 'center',
					fontFamily: sans,
					fontWeight: 700,
					fontSize: 52,
					color: C.ink,
					clipPath: `inset(0 ${100 - lerp(f, wd('cta', 8), wd('cta', 8) + 22, 0, 100)}% 0 0)`,
				}}
			>
				Order at pusht.in
			</div>
		</Cam>
	);
};

export const Film: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Floods f={f} />
			<Hook f={f} />
			<Years f={f} />
			<Four f={f} />
			<Ground f={f} />
			<Sun f={f} />
			<Sesame f={f} />
			<Mustard f={f} />
			<Single f={f} />
			<Close f={f} />
			<Leak at={T.four - 6} dur={24} from={[1100, 1300]} to={[0, 400]} strength={0.4} />
			<Leak at={T.single - 8} dur={22} from={[-150, 1500]} to={[1000, 300]} strength={0.4} />
			<Leak at={T.cta - 4} dur={24} from={[-200, 1600]} to={[900, 400]} strength={0.45} />
		</AbsoluteFill>
	);
};
