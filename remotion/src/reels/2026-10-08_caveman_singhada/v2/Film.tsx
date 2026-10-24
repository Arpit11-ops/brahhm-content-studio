import {CameraMotionBlur} from '@remotion/motion-blur';
import {Highlight, StrikeThrough} from '@remotion/rough-notation';
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {A, type AssetName} from './assets';
import {Burst, Cut, Kinetic, Leak, Note, Pack, Ripples, Stamp, Stopwatch, Stroke, Tag} from './Kit';
import {accel, camera, expoOut, float, glide, lerp, life, pop, ramp} from './motion';
import {C, T, WORD, art, display, sans} from './theme';

/** Size helper: give a width, get the asset's true-aspect height. */
const dims = (name: AssetName, w: number) => ({w, h: Math.round((w * A[name].h) / A[name].w)});

/** Camera rig: push / rotate / pan a whole shot around an origin. */
const Cam: React.FC<{
	children: React.ReactNode;
	f: number;
	a: number;
	b: number;
	s?: [number, number];
	r?: [number, number];
	x?: [number, number];
	y?: [number, number];
	origin?: string;
	ease?: (t: number) => number;
}> = ({children, f, a, b, s = [1, 1], r = [0, 0], x = [0, 0], y = [0, 0], origin = '540px 960px', ease = camera}) => (
	<AbsoluteFill
		style={{
			transformOrigin: origin,
			scale: `${lerp(f, a, b, s[0], s[1], ease)}`,
			rotate: `${lerp(f, a, b, r[0], r[1], ease)}deg`,
			translate: `${lerp(f, a, b, x[0], x[1], ease)}px ${lerp(f, a, b, y[0], y[1], ease)}px`,
		}}
	>
		{children}
	</AbsoluteFill>
);

const on = (f: number, a: number, b: number) => f >= a && f < b;

/* ================================================================== */
/* 1 · HOOK — the pack, the clock, the burst                           */
/* ================================================================== */
const Hook: React.FC<{f: number}> = ({f}) => {
	if (!on(f, 0, 112)) return null;
	return (
		<Cam f={f} a={0} b={104} s={[1, 1.07]}>
			<Stopwatch x={540} y={560} r={168} start={WORD.four} dur={40} collapseAt={86} fallTo={1010} />
			{/* the numeral inside the clock */}
			<div
				style={{
					position: 'absolute',
					left: 540,
					top: 560,
					translate: '-50% -54%',
					fontFamily: display,
					fontWeight: 900,
					fontSize: 250,
					color: C.bone,
					lineHeight: 1,
					scale: `${pop(f, WORD.four, {damping: 10})}`,
					opacity: 1 - ramp(f, 82, 88),
				}}
			>
				4
			</div>
			<AbsoluteFill style={{opacity: 1 - ramp(f, 82, 88)}}>
				<Tag text="seconds" start={WORD.seconds} x={448} y={668} size={38} bg={C.red} />
			</AbsoluteFill>
			<CameraMotionBlur samples={6} shutterAngle={200}>
				<HookMovers />
			</CameraMotionBlur>
		</Cam>
	);
};

/** Fast movers in the hook — reads its own frame so motion blur gets real sub-frames. */
const HookMovers: React.FC = () => {
	const f = useCurrentFrame();
	const cookieDims = dims('cookie_top', 250);
	// pack falls in on a spring, then sinks away as the clock's drop takes over
	const drop = pop(f, 40, {damping: 12, stiffness: 160, mass: 0.8});
	const packY = interpolate(drop, [0, 1], [-420, 1010]) + lerp(f, 88, 104, 0, 900, accel);
	return (
		<>
				<PackLayer y={packY} f={f} />
				{/* two cookies burst up out of the opened pack */}
				{f >= WORD.cookies - 2 ? (
					<>
						<Cut
							src={art('cookie_top.png')}
							{...cookieDims}
							x={lerp(f, WORD.cookies, 104, 470, 120, (t) => t)}
							y={lerp(f, WORD.cookies, WORD.cookies + 16, 960, 420, expoOut) + lerp(f, WORD.cookies + 10, 104, 0, -760, accel)}
							rotate={lerp(f, WORD.cookies, 104, -10, -260)}
							scale={lerp(f, WORD.cookies, WORD.cookies + 10, 0.4, 1)}
							seed={3}
						/>
						<Cut
							src={art('cookie_top.png')}
							{...cookieDims}
							x={lerp(f, WORD.cookies + 3, 104, 610, 980, (t) => t)}
							y={lerp(f, WORD.cookies + 3, WORD.cookies + 19, 960, 380, expoOut) + lerp(f, WORD.cookies + 13, 104, 0, -760, accel)}
							rotate={lerp(f, WORD.cookies, 104, 12, 280)}
							scale={lerp(f, WORD.cookies + 3, WORD.cookies + 13, 0.4, 0.9)}
							seed={9}
						/>
					</>
				) : null}
		</>
	);
};

const PackLayer: React.FC<{y: number; f: number}> = ({y, f}) =>
	f >= 38 ? <Pack x={540} y={y} width={720} shineAt={56} rotate={lerp(f, 40, 60, -6, -1.5)} /> : null;

/* ================================================================== */
/* 2 · POND — the drop lands in water                                  */
/* ================================================================== */
const Pond: React.FC<{f: number}> = ({f}) => {
	if (!on(f, 98, 200)) return null;
	const plant = dims('plant', 720);
	const enter = glide(f, 110);
	// carry: freeze the spin, then dive onto the rosette's bottom fruit and fly it
	// to exactly where shot 3's nut lands — a match-cut through the zoom.
	const dive = ramp(f, 172, 194, camera);
	const fz = Math.min(f, 172);
	const rot = lerp(fz, 110, 172, -18, 4, (t) => t);
	const fl = float(fz, 6, 70);
	const th = (rot * Math.PI) / 180;
	const k = 720 / A.plant.w; // display / native scale of plant.png
	const nx = 540 + (-41 * Math.cos(th) - 279 * Math.sin(th)) * k; // bottom fruit of the rosette
	const ny = 1000 + fl + (-41 * Math.sin(th) + 279 * Math.cos(th)) * k;
	// screen target (540, 840) mapped back through this shot's camera end state
	const cs = 1.05;
	const cr = (-1.5 * Math.PI) / 180;
	const tx = 540 + (Math.cos(cr) * 0 - Math.sin(cr) * (840 - 960)) / cs;
	const ty = 960 + (Math.sin(cr) * 0 + Math.cos(cr) * (840 - 960)) / cs;
	return (
		<Cam f={f} a={T.pond} b={172} s={[1, 1.05]} r={[-1.5, 1.5]}>
			<AbsoluteFill
				style={{
					transformOrigin: `${nx}px ${ny}px`,
					translate: `${(tx - nx) * dive}px ${(ty - ny) * dive}px`,
					scale: `${1 + dive * 9}`,
					opacity: 1 - ramp(f, 188, 195),
				}}
			>
				<Ripples x={540} y={980} start={104} rings={6} maxR={620} />
				<Burst x={540} y={975} start={104} count={26} spread={6} up={13} gravity={0.7} life={26} colors={[C.bone, '#CFE3E0']} size={[4, 9]} seed={21} />
				<Cut
					src={art('plant.png')}
					{...plant}
					x={540}
					y={1000 + fl}
					scale={interpolate(enter, [0, 1], [0.55, 1])}
					rotate={rot}
					opacity={ramp(f, 110, 120)}
					edgeWidth={6}
					seed={12}
				/>
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: 1 - ramp(f, 170, 178)}}>
			<Kinetic text="A pond" start={WORD.pond - 6} x={90} y={250} size={200} />
			<div style={{position: 'absolute', left: 96, top: 470, display: 'flex', gap: 26, alignItems: 'baseline'}}>
				<span style={{fontFamily: display, fontWeight: 800, fontSize: 96, color: C.bone, opacity: ramp(f, WORD.not, WORD.not + 6)}}>NOT A</span>
				<StrikeThrough color={C.red} strokeWidth={9} iterations={2} seed={4} progress={lerp(f, WORD.field + 8, WORD.field + 22, 0, 1)}>
					<span style={{fontFamily: display, fontWeight: 900, fontSize: 96, color: C.bone, opacity: ramp(f, WORD.field - 2, WORD.field + 4)}}>FIELD</span>
				</StrikeThrough>
			</div>
			</AbsoluteFill>
		</Cam>
	);
};

/* ================================================================== */
/* 3 · WHAT — name it, split it, place it                              */
/* ================================================================== */
const What: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.what - 4, T.flour + 2)) return null;
	const whole = dims('nut_whole', 600);
	const half = dims('nut_half', 380);
	const split = glide(f, 250);
	const land = glide(f, T.what);
	// carry: the white flesh of the halved nut swells to fill the frame
	const swell = ramp(f, 340, 363, camera);
	return (
		<Cam f={f} a={T.what} b={290} s={[1.04, 1]}>
			<AbsoluteFill style={{opacity: 1 - ramp(f, 338, 350)}}>
				<Kinetic text="Singhada" start={T.what + 2} x={90} y={250} size={210} color={C.red} />
				<Tag text="the water chestnut" start={WORD.waterChestnut} x={96} y={478} size={40} />
				<Stroke d="M 470 540 C 520 600, 470 660, 400 700" start={WORD.waterChestnut + 8} dur={14} end={[400, 700]} />
				<Cut
					src={art('nut_whole.png')}
					{...whole}
					x={interpolate(split, [0, 1], [540, 360])}
					y={840 + float(f, 5, 80)}
					scale={interpolate(land, [0, 1], [1.35, 1]) * interpolate(split, [0, 1], [1, 0.82])}
					rotate={interpolate(land, [0, 1], [40, 0]) + interpolate(split, [0, 1], [0, -8])}
					opacity={ramp(f, T.what - 2, T.what + 6)}
					seed={5}
				/>
				<div style={{position: 'absolute', left: 0, top: 1060, width: 1080, display: 'flex', justifyContent: 'center', opacity: ramp(f, WORD.north - 2, WORD.north + 4)}}>
					<Highlight color={C.red} iterations={2} seed={8} progress={lerp(f, WORD.north + 2, WORD.north + 16, 0, 1)} padding={{left: 18, right: 18, top: 2, bottom: 2}}>
						<span style={{fontFamily: display, fontWeight: 900, fontSize: 118, color: C.bone, letterSpacing: 1, padding: '0 10px'}}>NORTH INDIA</span>
					</Highlight>
				</div>
				<Note text="harvested from standing water" start={WORD.standing - 6} x={120} y={1226} size={52} rotate={-3} dur={22} />
			</AbsoluteFill>
			{/* the half is drawn last so its flesh can carry into the next shot */}
			<Cut
				src={art('nut_half.png')}
				{...half}
				x={interpolate(split, [0, 1], [560, 770]) + swell * (540 - 770)}
				y={850 + float(f, 5, 80, 20) + swell * 60}
				scale={interpolate(split, [0, 1], [0.6, 1]) * (1 + swell * 9)}
				rotate={interpolate(split, [0, 1], [10, 6]) * (1 - swell)}
				opacity={ramp(f, 252, 258)}
				torn={false}
				edgeWidth={swell > 0.05 ? 0 : 8}
				seed={6}
			/>
		</Cam>
	);
};

/* ================================================================== */
/* 4 · FLOUR — dried, milled                                           */
/* ================================================================== */
const Flour: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.flour - 2, T.blend + 4)) return null;
	const nut = dims('nut_whole', 330);
	return (
		<>
			{/* the white flash from the halved nut resolves into the shot */}
			<AbsoluteFill style={{backgroundColor: C.bone, opacity: 1 - ramp(f, T.flour, T.flour + 16)}} />
			<Kinetic text="Dried" start={WORD.dried - 2} x={90} y={250} size={170} exitAt={448} />
			<Kinetic text="Milled" start={WORD.milled - 2} x={90} y={410} size={170} color={C.red} exitAt={448} />
			<Cam f={f} a={380} b={450} x={[0, -150]}>
				<Cut
					src={art('nut_whole.png')}
					{...nut}
					x={300}
					y={900 + float(f, 4, 60)}
					scale={pop(f, WORD.dried - 4, {damping: 14})}
					rotate={-6}
					opacity={1 - ramp(f, 432, 446)}
					seed={5}
				/>
				{/* drying: the nut loses colour as the word lands */}
				<div style={{position: 'absolute', left: 300, top: 900, translate: '-50% -50%', width: 300, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(232,160,80,0.45), rgba(0,0,0,0) 70%)', opacity: life(f, WORD.dried, WORD.milled, 6, 10), mixBlendMode: 'screen'}} />
				<Stroke d="M 470 900 C 520 870, 560 870, 610 900" start={WORD.milled - 4} dur={12} end={[612, 902]} width={7} />
				<Note text="pale + fine" start={411} x={640} y={650} size={56} rotate={-6} />
			</Cam>
		</>
	);
};

/** Flour is a carry layer: it lands in shot 4 and travels into shot 5. */
const FlourCarry: React.FC<{f: number}> = ({f}) => {
	if (!on(f, WORD.milled + 2, 548)) return null;
	const fl = dims('flour', 520);
	const rise = pop(f, WORD.milled + 6, {damping: 13});
	// shot 4 framing (camera pans -150) → shot 5 left slot → gathers to centre
	const pan = lerp(f, 380, 450, 0, -150);
	const x4 = 790 + pan;
	const x = f < T.blend ? x4 : lerp(f, T.blend, T.blend + 22, 640, 300) + lerp(f, 524, 542, 0, 240, accel);
	const y = f < T.blend ? 930 + interpolate(rise, [0, 1], [240, 0]) : lerp(f, T.blend, T.blend + 22, 930, 880);
	const s = f < T.blend ? rise : lerp(f, T.blend, T.blend + 22, 1, 0.72) * (1 - ramp(f, 528, 544, accel));
	return (
		<>
			<Cut src={art('flour.png')} {...fl} x={x} y={y + float(f, 4, 70)} scale={s} seed={14} edgeWidth={0} torn={false} shadow={0.75} />
			<Burst x={790 - 150} y={900} start={WORD.milled + 10} count={80} spread={7} up={9} gravity={0.22} life={44} colors={[C.bone, '#FFFFFF', '#E9DFCF']} size={[3, 9]} seed={33} blur={1} />
		</>
	);
};

/* ================================================================== */
/* 5 · BLEND — two flours become one cookie                            */
/* ================================================================== */
const Blend: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.blend - 2, T.seeds + 2)) return null;
	const sor = dims('sorghum', 360);
	const gather = ramp(f, 524, 544, accel);
	return (
		<Cam f={f} a={T.blend} b={548} s={[1, 1.06]}>
			<AbsoluteFill style={{opacity: 1 - ramp(f, 574, 584)}}>
				<Kinetic text="Two flours" start={T.blend + 4} x={90} y={250} size={170} exitAt={522} />
				<Tag text="water chestnut" start={476} x={110} y={1080} size={36} />
				<Tag text="sorghum millet" start={WORD.sorghum + 2} x={600} y={1080} size={36} />
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - gather}}>
					<path d="M 540 830 L 540 930 M 490 880 L 590 880" stroke={C.red} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lerp(f, 480, 492, 0, 1)} fill="none" />
				</svg>
				<Cut
					src={art('sorghum.png')}
					{...sor}
					x={lerp(f, 524, 542, 790, 540, accel)}
					y={880 + float(f, 4, 66, 30)}
					scale={pop(f, 498, {damping: 12}) * (1 - gather)}
					rotate={8}
					seed={18}
				/>
				<Burst x={540} y={880} start={540} count={46} spread={10} up={8} gravity={0.3} life={30} colors={[C.bone, '#E8D9B5', '#D9C39A']} size={[3, 8]} seed={44} />
			</AbsoluteFill>
			<Stamp text="NO GLUTEN" start={WORD.gluten} x={540} y={440} size={150} />
		</Cam>
	);
};

/** The cookie is born in shot 5, carries through 6, and steps left in 7 to make room for the butter. */
const CookieCarry: React.FC<{f: number}> = ({f}) => {
	if (!on(f, 536, 822)) return null;
	const born = pop(f, 538, {damping: 10});
	const base = dims('cookie_top', 440);
	// shot 7: slide left and shrink a little; then everything gathers into the pack
	const left = ramp(f, 704, 728, camera);
	const gather = ramp(f, 806, 818, accel);
	const x = interpolate(left, [0, 1], [540, 330]) + gather * (540 - 330);
	const y = interpolate(left, [0, 1], [900, 930]) + gather * 60;
	const s = born * interpolate(left, [0, 1], [1, 0.78]) * (1 - gather);
	return (
		<Cut
			src={art('cookie_top.png')}
			{...base}
			x={x}
			y={y + float(f, 4, 80)}
			scale={s}
			rotate={lerp(f, 538, 806, -20, 30, (t) => t)}
			seed={2}
			edgeWidth={10}
		/>
	);
};

/* ================================================================== */
/* 6 · SEEDS — four piles fly in on four words                         */
/* ================================================================== */
const SEEDS: {name: AssetName; word: number; from: [number, number]; to: [number, number]; tag: [number, number]; label: string; stroke: string; end: [number, number]; colors: string[]}[] = [
	{name: 'sesame', word: WORD.sesame, from: [-200, 300], to: [190, 640], tag: [80, 500], label: 'sesame', stroke: 'M 280 660 C 330 700, 360 740, 380 780', end: [382, 782], colors: ['#F2EBDD', '#1A1612']},
	{name: 'sunflower', word: WORD.sunflower, from: [1280, 300], to: [890, 640], tag: [736, 500], label: 'sunflower', stroke: 'M 800 660 C 750 700, 720 740, 700 780', end: [698, 782], colors: ['#D9D4CA', '#B8B1A4']},
	{name: 'watermelon', word: WORD.watermelon, from: [-200, 1500], to: [190, 1160], tag: [70, 1262], label: 'watermelon', stroke: 'M 280 1140 C 330 1100, 360 1060, 380 1020', end: [382, 1018], colors: ['#141210', '#2A2420']},
	{name: 'pumpkin', word: WORD.pumpkin, from: [1280, 1500], to: [890, 1160], tag: [770, 1262], label: 'pumpkin', stroke: 'M 800 1140 C 750 1100, 720 1060, 700 1020', end: [698, 1018], colors: ['#7E9A4E', '#5F7A3A']},
];

const SeedMovers: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
					{SEEDS.map((s) => {
						const d = dims(s.name, 220);
						const t = ramp(f, s.word - 6, s.word + 8, expoOut);
						return (
							<Cut
								key={s.name}
								src={art(`${s.name}.png`)}
								{...d}
								x={interpolate(t, [0, 1], [s.from[0], s.to[0]])}
								y={interpolate(t, [0, 1], [s.from[1], s.to[1]]) + float(f, 3, 60, s.word)}
								rotate={interpolate(t, [0, 1], [s.from[0] < 540 ? -40 : 40, 0])}
								scale={pop(f, s.word - 6, {damping: 13})}
								seed={s.word}
								edgeWidth={7}
							/>
						);
					})}
		</>
	);
};

const Seeds: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.seeds - 2, T.butter + 2)) return null;
	const gone = ramp(f, 700, 714);
	return (
		<Cam f={f} a={T.seeds} b={700} s={[1, 1.05]} r={[0, 2]}>
			<AbsoluteFill style={{opacity: 1 - gone}}>
				<Kinetic text="Four seeds" start={WORD.fourSeeds - 2} x={90} y={250} size={170} exitAt={698} />
				<CameraMotionBlur samples={5} shutterAngle={200}>
					<SeedMovers />
				</CameraMotionBlur>
				{SEEDS.map((s) => (
					<React.Fragment key={`${s.name}-l`}>
						<Tag text={s.label} start={s.word + 4} x={s.tag[0]} y={s.tag[1]} size={34} bg={C.red} />
						<Stroke d={s.stroke} start={s.word + 6} dur={10} end={s.end} width={5} />
						<Burst x={s.to[0] + (540 - s.to[0]) * 0.35} y={s.to[1] + (900 - s.to[1]) * 0.35} start={s.word + 12} count={14} spread={3} up={2} gravity={0.15} life={22} colors={s.colors} size={[5, 9]} seed={s.word * 3} shape="seed" />
					</React.Fragment>
				))}
			</AbsoluteFill>
		</Cam>
	);
};

/* ================================================================== */
/* 7 · BUTTER — real butter in, palm oil struck out                    */
/* ================================================================== */
const Butter: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.butter - 20, T.cta + 2)) return null;
	const b = dims('butter', 400);
	const gather = ramp(f, 806, 818, accel);
	const out = 1 - ramp(f, 800, 812);
	return (
		<Cam f={f} a={T.butter} b={806} s={[1, 1.05]}>
			<AbsoluteFill style={{opacity: out}}>
				<Kinetic text="Real butter" start={WORD.real - 3} x={90} y={250} size={180} exitAt={798} />
				<Tag text="first ingredient on the label" start={WORD.butter + 6} x={96} y={470} size={34} bg={C.red} />
				<div style={{position: 'absolute', left: 0, top: 1150, width: 1080, display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'baseline', opacity: ramp(f, WORD.noPalm - 2, WORD.noPalm + 4)}}>
					<span style={{fontFamily: display, fontWeight: 800, fontSize: 92, color: C.bone}}>NO</span>
					<StrikeThrough color={C.red} strokeWidth={10} iterations={2} seed={11} progress={lerp(f, WORD.oil, WORD.oil + 14, 0, 1)}>
						<span style={{fontFamily: display, fontWeight: 900, fontSize: 112, color: C.bone}}>PALM OIL</span>
					</StrikeThrough>
				</div>
			</AbsoluteFill>
			<Cut
				src={art('butter.png')}
				{...b}
				x={interpolate(gather, [0, 1], [770, 540])}
				y={920 + float(f, 4, 72, 15) + gather * 80}
				scale={pop(f, WORD.butter - 4, {damping: 12}) * (1 - gather)}
				rotate={interpolate(pop(f, WORD.butter - 4, {damping: 12}), [0, 1], [18, 4])}
				seed={8}
				edgeWidth={9}
			/>
			<Burst x={770} y={900} start={WORD.butter + 2} count={18} spread={6} up={6} gravity={0.25} life={24} colors={['#F6D66A', '#FFF1B8']} size={[4, 8]} seed={77} />
		</Cam>
	);
};

/* ================================================================== */
/* 8 · CLOSE — real pack, swinging price tag, quiet CTA                 */
/* ================================================================== */
const Close: React.FC<{f: number}> = ({f}) => {
	if (!on(f, T.cta - 4, T.end)) return null;
	const land = pop(f, T.cta, {damping: 13, stiffness: 150, mass: 0.9});
	const t = Math.max(0, f - WORD.sixtyTwo);
	const swing = 22 * Math.exp(-t / 16) * Math.cos(t / 3.4);
	const tagIn = pop(f, WORD.sixtyTwo, {damping: 12});
	return (
		<Cam f={f} a={T.cta} b={T.end} s={[1.06, 1]}>
			<Pack x={540} y={interpolate(land, [0, 1], [1500, 980])} width={880} scale={interpolate(land, [0, 1], [0.86, 1])} rotate={interpolate(land, [0, 1], [5, -1.2])} shineAt={WORD.rupees} opacity={ramp(f, T.cta, T.cta + 5)} />
			{/* price tag hanging from a pin, swinging to rest */}
			<div style={{position: 'absolute', left: 540, top: 300, translate: '-50% 0', rotate: `${swing}deg`, transformOrigin: '50% 0%', opacity: tagIn, scale: `${interpolate(tagIn, [0, 1], [0.6, 1])}`}}>
				<div style={{width: 4, height: 90, margin: '0 auto', background: 'rgba(243,234,219,0.6)'}} />
				<div
					style={{
						position: 'relative',
						padding: '22px 58px 18px',
						background: C.red,
						clipPath: 'polygon(14% 0%, 86% 0%, 100% 24%, 98% 70%, 100% 100%, 64% 97%, 33% 100%, 0% 98%, 2% 50%, 0% 24%)',
						boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
						fontFamily: display,
						fontWeight: 900,
						fontSize: 170,
						lineHeight: 1,
						color: C.bone,
						letterSpacing: -2,
					}}
				>
					₹62
					<div style={{position: 'absolute', left: '50%', top: 16, width: 22, height: 22, marginLeft: -11, borderRadius: '50%', background: C.ink}} />
				</div>
			</div>
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 1268,
					width: 1080,
					textAlign: 'center',
					fontFamily: sans,
					fontWeight: 600,
					fontSize: 44,
					letterSpacing: 0.5,
					color: C.bone,
					clipPath: `inset(0 ${100 - lerp(f, WORD.shop, WORD.shop + 20, 0, 100)}% 0 0)`,
				}}
			>
				Shop now on caveman.co.in
			</div>
		</Cam>
	);
};

export const Film: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Hook f={f} />
			<Pond f={f} />
			<What f={f} />
			<Flour f={f} />
			<FlourCarry f={f} />
			<Blend f={f} />
			<CookieCarry f={f} />
			<Seeds f={f} />
			<Butter f={f} />
			<Close f={f} />
			{/* warm leaks on the three big turns: the dive, the cookie's birth, the pack */}
			<Leak at={182} dur={22} from={[-150, 600]} to={[1000, 1300]} />
			<Leak at={530} dur={20} from={[1100, 300]} to={[0, 1300]} strength={0.45} />
			<Leak at={812} dur={24} from={[-200, 1600]} to={[900, 400]} strength={0.5} />
		</AbsoluteFill>
	);
};

