import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {asset, C, clamp, EASE, FPS, H, sans, serif, W} from './theme';
import {FilmGrain, flicker, Reveal, Vignette} from './effects';
import {VO} from './vo-timings';

type Key = keyof typeof VO;

const ORDER: Key[] = ['hook', 'rice', 'jaggery', 'besan', 'cardamom', 'cashew', 'cta'];
const dur = (k: Key) => Math.round(VO[k].duration * FPS);
const STARTS: Record<Key, number> = {} as never;
{
	let acc = 0;
	for (const k of ORDER) {
		STARTS[k] = acc;
		acc += dur(k);
	}
}
export const REEL_FRAMES = STARTS[ORDER[ORDER.length - 1]] + dur(ORDER[ORDER.length - 1]);
const CTA_START = STARTS.cta;

// frame of the Nth spoken word in a line, relative to that line's start
const wf = (k: Key, i: number) => Math.round((VO[k].words[Math.min(i, VO[k].words.length - 1)]?.start ?? 0) * FPS);

const CENTER = {x: 540, y: 988};

type Pack = {key: Exclude<Key, 'hook' | 'cta'>; file: string; h: number; x: number; y: number; role: string; name: string};
// pentagon around the central flame, in clockwise visiting order (top -> UR -> LR -> LL -> UL)
const PACKS: Pack[] = [
	{key: 'rice', file: 'rice.png', h: 360, x: 540, y: 556, role: 'BHOG', name: 'White Basmati'},
	{key: 'jaggery', file: 'jaggery.png', h: 388, x: 842, y: 792, role: 'PRASAD', name: 'Jaggery Cube'},
	{key: 'besan', file: 'besan.png', h: 384, x: 724, y: 1232, role: 'LADDOO', name: 'Besan'},
	{key: 'cardamom', file: 'cardamom.png', h: 356, x: 356, y: 1232, role: 'ELAICHI', name: 'Green Cardamom'},
	{key: 'cashew', file: 'cashew.png', h: 392, x: 238, y: 792, role: 'OFFERING', name: 'Raw Cashew'},
];

// pool anchor per beat (hook + cta rest on the central flame)
const POOL: {x: number; y: number}[] = [
	CENTER,
	...PACKS.map((p) => ({x: p.x, y: p.y})),
	CENTER,
];
const MOVE = 16; // frames the travelling light takes between corners

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const poolAt = (frame: number) => {
	let i = ORDER.length - 1;
	for (let j = 0; j < ORDER.length; j++) {
		if (frame < STARTS[ORDER[j]] + dur(ORDER[j])) {
			i = j;
			break;
		}
	}
	const s = STARTS[ORDER[i]];
	const prev = POOL[Math.max(0, i - 1)];
	const cur = POOL[i];
	const t = interpolate(frame - s, [0, MOVE], [0, 1], EASE);
	const bloom = i === ORDER.length - 1 ? interpolate(frame - CTA_START, [0, 26], [0, 1], EASE) : 0;
	return {
		x: lerp(prev.x, cur.x, t),
		y: lerp(prev.y, cur.y, t),
		r: lerp(360, 820, bloom),
	};
};

// ---- continuous layers (read the global frame) ----

const Backdrop: React.FC = () => {
	const f = useCurrentFrame();
	const scale = interpolate(f, [0, REEL_FRAMES], [1.015, 1.06], clamp); // slow, near-locked drift
	return (
		<AbsoluteFill>
			<Img src={asset('bg/backdrop.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 55% at 50% 52%, rgba(20,13,4,0) 42%, rgba(12,7,1,0.74) 100%)'}} />
		</AbsoluteFill>
	);
};

const LightPool: React.FC = () => {
	const f = useCurrentFrame();
	const p = poolAt(f);
	const fl = flicker(f);
	const ignite = interpolate(f, [0, 22], [0, 1], EASE);
	const r = p.r * fl;
	return (
		<div
			style={{
				position: 'absolute',
				left: p.x - r,
				top: p.y - r,
				width: r * 2,
				height: r * 2,
				borderRadius: '50%',
				background: `radial-gradient(circle, rgba(247,215,154,${0.5 * ignite}) 0%, rgba(230,178,74,${0.3 * ignite}) 32%, rgba(200,145,47,0) 70%)`,
				mixBlendMode: 'screen',
				pointerEvents: 'none',
			}}
		/>
	);
};

const LightThread: React.FC = () => {
	const f = useCurrentFrame();
	// draw a travelling gold filament during each corner-to-corner move
	let i = -1;
	for (let j = 1; j <= PACKS.length; j++) {
		const s = STARTS[ORDER[j]];
		if (f >= s && f < s + MOVE + 10) {
			i = j;
			break;
		}
	}
	if (i < 0) return null;
	const s = STARTS[ORDER[i]];
	const a = POOL[i - 1];
	const b = POOL[i];
	const t = interpolate(f - s, [0, MOVE], [0, 1], EASE);
	const fade = interpolate(f - s, [0, 4, MOVE, MOVE + 10], [0, 0.9, 0.7, 0], clamp);
	const hx = lerp(a.x, b.x, t);
	const hy = lerp(a.y, b.y, t);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', pointerEvents: 'none'}}>
			<defs>
				<linearGradient id="thread" x1={a.x} y1={a.y} x2={b.x} y2={b.y} gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor={C.goldDeep} stopOpacity="0" />
					<stop offset="0.5" stopColor={C.goldBright} stopOpacity="0.8" />
					<stop offset="1" stopColor={C.goldDeep} stopOpacity="0" />
				</linearGradient>
			</defs>
			<line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="url(#thread)" strokeWidth={3} opacity={fade} strokeLinecap="round" />
			<circle cx={hx} cy={hy} r={9} fill={C.goldBright} opacity={fade} />
			<circle cx={hx} cy={hy} r={26} fill={C.gold} opacity={fade * 0.4} />
		</svg>
	);
};

const Diya: React.FC = () => {
	const f = useCurrentFrame();
	const fl = flicker(f, 1.2);
	const in_ = interpolate(f, [2, 24], [0, 1], EASE);
	const grow = interpolate(f, [CTA_START, CTA_START + 26], [0, 1], EASE);
	const h = lerp(262, 324, grow) * (0.98 + 0.03 * fl);
	return (
		<>
			{/* hearth glow */}
			<div
				style={{
					position: 'absolute',
					left: CENTER.x - 400,
					top: CENTER.y - 400,
					width: 800,
					height: 800,
					borderRadius: '50%',
					background: `radial-gradient(circle, rgba(230,178,74,${0.34 * in_ * fl}) 0%, rgba(200,145,47,0) 68%)`,
					mixBlendMode: 'screen',
				}}
			/>
			<Img
				src={asset('bg/diya.png')}
				style={{
					position: 'absolute',
					left: CENTER.x,
					top: CENTER.y + 18,
					width: 'auto',
					height: h,
					transform: 'translate(-50%, -50%)',
					opacity: in_,
					mixBlendMode: 'screen',
					filter: `brightness(${0.9 + 0.2 * fl})`,
				}}
			/>
		</>
	);
};

const PackView: React.FC<{p: Pack}> = ({p}) => {
	const f = useCurrentFrame();
	const s = STARTS[p.key];
	const e = s + dur(p.key);
	if (f < s - 2) return null;
	const enter = interpolate(f, [s, s + 20], [0, 1], EASE);
	const afterBeat = interpolate(f, [e, e + 24], [1, 0.32], EASE);
	const payoff = interpolate(f, [CTA_START, CTA_START + 26], [0, 1], EASE);
	const focus = f < e ? 1 : lerp(afterBeat, 0.95, payoff);
	const op = (0.5 + 0.5 * focus) * enter;
	const yOff = (1 - enter) * 44;
	const bright = 0.6 + 0.5 * focus;
	const sat = 0.82 + 0.18 * focus;
	const glow = 320 * (p.h / 380);
	return (
		<div style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, calc(-50% + ${yOff}px))`, opacity: op}}>
			{/* gold aura */}
			<div
				style={{
					position: 'absolute',
					left: -glow / 2,
					top: -glow / 2 + 10,
					width: glow,
					height: glow,
					borderRadius: '50%',
					background: `radial-gradient(circle, rgba(247,215,154,${0.5 * focus}) 0%, rgba(230,178,74,${0.26 * focus}) 36%, rgba(200,145,47,0) 70%)`,
					mixBlendMode: 'screen',
				}}
			/>
			{/* contact shadow */}
			<div
				style={{
					position: 'absolute',
					left: '50%',
					bottom: -18,
					width: p.h * 0.62,
					height: 34,
					transform: 'translateX(-50%)',
					background: 'radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 72%)',
				}}
			/>
			<Img src={asset(`packs/${p.file}`)} style={{height: p.h, width: 'auto', display: 'block', filter: `brightness(${bright}) saturate(${sat}) drop-shadow(0 10px 22px rgba(0,0,0,0.55))`}} />
		</div>
	);
};

// ---- text blocks (inside Sequences, so Reveal is relative) ----

const kicker = (t: string, size = 30) => (
	<div style={{fontFamily: sans, fontWeight: 700, fontSize: size, letterSpacing: 8, color: C.gold, textTransform: 'uppercase'}}>{t}</div>
);
const shadow = '0 6px 30px rgba(0,0,0,0.75), 0 2px 5px rgba(0,0,0,0.6)';

const HookText: React.FC = () => (
	<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 300, textAlign: 'center'}}>
		<div>
			<Reveal delay={wf('hook', 0)}>{kicker('Lakshmi Puja')}</Reveal>
			<div style={{height: 20}} />
			<Reveal delay={wf('hook', 4)}>
				<div style={{fontFamily: serif, fontWeight: 600, fontSize: 118, lineHeight: 0.98, color: C.cream, textShadow: shadow}}>Light finds</div>
			</Reveal>
			<Reveal delay={wf('hook', 5)}>
				<div style={{fontFamily: serif, fontWeight: 800, fontStyle: 'italic', fontSize: 118, lineHeight: 1.02, color: C.goldBright, textShadow: shadow}}>every corner</div>
			</Reveal>
		</div>
	</AbsoluteFill>
);

const Caption: React.FC<{role: string; name: string}> = ({role, name}) => (
	<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 196, textAlign: 'center'}}>
		<div>
			<Reveal delay={2} dist={30}>
				<div style={{fontFamily: serif, fontWeight: 700, fontSize: 84, letterSpacing: 4, color: C.goldBright, textTransform: 'uppercase', textShadow: shadow}}>{role}</div>
			</Reveal>
			<Reveal delay={8} dist={20}>
				<div style={{fontFamily: sans, fontWeight: 600, fontSize: 32, letterSpacing: 3, color: C.cream, textTransform: 'uppercase', marginTop: 8, opacity: 0.92}}>{name}</div>
			</Reveal>
		</div>
	</AbsoluteFill>
);

const CtaText: React.FC = () => {
	const f = useCurrentFrame();
	const payoutOut = interpolate(f, [wf('cta', 6) - 14, wf('cta', 6)], [1, 0], clamp);
	return (
		<AbsoluteFill>
			{/* payoff line, top */}
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 230, textAlign: 'center', opacity: payoutOut}}>
				<div>
					<Reveal delay={wf('cta', 0)}>
						<div style={{fontFamily: serif, fontWeight: 600, fontSize: 96, lineHeight: 1.0, color: C.cream, textShadow: shadow}}>Every corner</div>
					</Reveal>
					<Reveal delay={wf('cta', 3)}>
						<div style={{fontFamily: serif, fontWeight: 800, fontStyle: 'italic', fontSize: 96, color: C.goldBright, textShadow: shadow}}>ready</div>
					</Reveal>
				</div>
			</AbsoluteFill>
			{/* CTA, bottom */}
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 360, height: 320, background: 'radial-gradient(ellipse 60% 100% at 50% 100%, rgba(10,6,0,0.72) 0%, rgba(10,6,0,0) 72%)'}} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 436}}>
				<Reveal delay={wf('cta', 6)}>
					<div style={{fontFamily: sans, fontWeight: 700, fontSize: 46, letterSpacing: 1, color: C.cream, textShadow: shadow}}>
						Shop now on <span style={{color: C.goldBright}}>biomart</span>.in
					</div>
				</Reveal>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const BiomartLakshmiReel: React.FC = () => {
	const f = useCurrentFrame();
	const fadeIn = interpolate(f, [0, 10], [1, 0], clamp);
	const fadeOut = interpolate(f, [REEL_FRAMES - 14, REEL_FRAMES], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: C.charcoal}}>
			<Backdrop />
			<Diya />
			<LightPool />
			{PACKS.map((p) => (
				<PackView key={p.key} p={p} />
			))}
			<LightThread />

			{/* per-line voiceover */}
			{ORDER.map((k) => (
				<Sequence key={k} from={STARTS[k]} durationInFrames={dur(k)} layout="none">
					<Audio src={asset(`vo/${k}.wav`)} />
				</Sequence>
			))}

			{/* type */}
			<Sequence from={STARTS.hook} durationInFrames={dur('hook')} layout="none">
				<HookText />
			</Sequence>
			{PACKS.map((p) => (
				<Sequence key={p.key} from={STARTS[p.key]} durationInFrames={dur(p.key)} layout="none">
					<Caption role={p.role} name={p.name} />
				</Sequence>
			))}
			<Sequence from={STARTS.cta} durationInFrames={dur('cta')} layout="none">
				<CtaText />
			</Sequence>

			<Vignette intensity={0.5} />
			<FilmGrain opacity={0.045} />
			<AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(fadeIn, fadeOut), pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
