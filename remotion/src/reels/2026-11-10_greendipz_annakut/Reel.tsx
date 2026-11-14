import {Audio, Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {anton, asset, C, clamp, FPS, tight} from './theme';
import {Counter, FilmGrain, Reveal, Screen, Vignette, DrawRule} from './effects';
import {VO} from './vo-timings';

// ---- beat timeline (frames @ 30fps) ----
const D = {
	hook: 90,
	setup: 112,
	salsa: 66,
	schezwan: 66,
	manchurian: 66,
	kungpao: 66,
	chili: 66,
	biryani: 66,
	paneer: 72,
	payoff: 90,
	cta: 108,
} as const;
type Key = keyof typeof D;
const ORDER: Key[] = ['hook', 'setup', 'salsa', 'schezwan', 'manchurian', 'kungpao', 'chili', 'biryani', 'paneer', 'payoff', 'cta'];
const START: Record<Key, number> = {} as Record<Key, number>;
(() => {
	let a = 0;
	for (const k of ORDER) {
		START[k] = a;
		a += D[k];
	}
})();
export const REEL_FRAMES = START.cta + D.cta;

const CLIP: Record<string, string> = {
	hook: 'hook.mp4',
	setup: 'empty.mp4',
	salsa: 'salsa.mp4',
	schezwan: 'schezwan.mp4',
	manchurian: 'manchurian.mp4',
	kungpao: 'kungpao_stable.mp4',
	chili: 'chili.mp4',
	biryani: 'biryani.mp4',
	paneer: 'paneer.mp4',
	payoff: 'payoff.mp4',
};
const DISHES: {key: Key; name: string; index: number}[] = [
	{key: 'salsa', name: 'SALSA', index: 1},
	{key: 'schezwan', name: 'SCHEZWAN', index: 2},
	{key: 'manchurian', name: 'MANCHURIAN', index: 3},
	{key: 'kungpao', name: 'KUNG PAO', index: 4},
	{key: 'chili', name: 'CHILLI PANEER', index: 5},
	{key: 'biryani', name: 'VEG BIRYANI', index: 6},
	{key: 'paneer', name: 'PANEER MAKHANI', index: 7},
];

// ---- atoms ----
const ClipBg: React.FC<{clip: string}> = ({clip}) => (
	<Video src={asset(`clips/${clip}`)} volume={0} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
);

const BottomScrim: React.FC<{strong?: boolean}> = ({strong}) => (
	<AbsoluteFill
		style={{
			background: strong
				? 'linear-gradient(0deg, rgba(5,20,5,0.82) 0%, rgba(5,20,5,0.4) 22%, rgba(5,20,5,0) 46%)'
				: 'linear-gradient(0deg, rgba(5,20,5,0.72) 0%, rgba(5,20,5,0.32) 18%, rgba(5,20,5,0) 38%)',
			pointerEvents: 'none',
		}}
	/>
);

const LowerLeft: React.FC<{bottom?: number; children: React.ReactNode}> = ({bottom = 470, children}) => (
	<div style={{position: 'absolute', left: 74, right: 150, bottom}}>{children}</div>
);

const AntonLine: React.FC<{size: number; color?: string; children: React.ReactNode}> = ({size, color = C.cream, children}) => (
	<div style={{fontFamily: anton, fontSize: size, lineHeight: 0.98, letterSpacing: 1, color, textShadow: '0 3px 26px rgba(0,0,0,0.6)'}}>
		{children}
	</div>
);

// ---- beats ----
const HookBeat: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<ClipBg clip={CLIP.hook} />
		<BottomScrim />
		<Screen src="overlays/asset_bokeh.png" opacity={0.3} hold={D.hook} />
		<LowerLeft bottom={500}>
			<Reveal delay={6}>
				<div style={{fontFamily: tight, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: C.green, marginBottom: 10}}>
					GOVARDHAN
				</div>
			</Reveal>
			<Reveal delay={12}>
				<AntonLine size={168} color={C.white}>ANNAKUT</AntonLine>
			</Reveal>
			<div style={{height: 14}} />
			<Reveal delay={22}>
				<div style={{fontFamily: tight, fontWeight: 600, fontSize: 52, color: C.mint, letterSpacing: 0.5}}>
					means a mountain of food
				</div>
			</Reveal>
		</LowerLeft>
		<FilmGrain opacity={0.045} />
	</AbsoluteFill>
);

const SetupBeat: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<ClipBg clip={CLIP.setup} />
		<BottomScrim />
		<LowerLeft bottom={560}>
			<Reveal delay={6}>
				<div style={{fontFamily: tight, fontWeight: 800, fontSize: 44, letterSpacing: 3, color: C.green}}>ONE SHELF</div>
			</Reveal>
			<div style={{height: 10}} />
			<Reveal delay={14}>
				<AntonLine size={92} color={C.cream}>
					NO ALL-DAY<br />COOKING
				</AntonLine>
			</Reveal>
		</LowerLeft>
		<FilmGrain opacity={0.045} />
	</AbsoluteFill>
);

const DishBeat: React.FC<{clip: string; name: string; index: number}> = ({clip, name, index}) => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<ClipBg clip={clip} />
		<BottomScrim />
		<Counter index={index} />
		<LowerLeft bottom={480}>
			<Reveal delay={4}>
				<div style={{fontFamily: tight, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: C.green, marginBottom: 8}}>
					{index === 1 ? 'STRAIGHT FROM THE JAR' : 'ONE JAR'}
				</div>
			</Reveal>
			<Reveal delay={9}>
				<AntonLine size={name.length > 10 ? 104 : 128} color={C.white}>{name}</AntonLine>
			</Reveal>
		</LowerLeft>
		<FilmGrain opacity={0.045} />
	</AbsoluteFill>
);

const PayoffBeat: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<ClipBg clip={CLIP.payoff} />
		<BottomScrim strong />
		<Screen src="overlays/asset_bokeh.png" opacity={0.32} hold={D.payoff} />
		<Screen src="overlays/asset_sparkle.png" opacity={0.3} hold={D.payoff} />
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 560, textAlign: 'center'}}>
			<Reveal delay={6}>
				<AntonLine size={150} color={C.white}>SEVEN DISHES</AntonLine>
			</Reveal>
			<Reveal delay={16}>
				<AntonLine size={150} color={C.green}>ONE SHELF</AntonLine>
			</Reveal>
		</div>
		<FilmGrain opacity={0.045} />
	</AbsoluteFill>
);

const CtaBeat: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: C.greenDeep}}>
		<Img src={asset('stills/hook_spread_v2.png')} style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5}} />
		<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(5,24,5,0.9) 0%, rgba(5,24,5,0.55) 50%, rgba(5,24,5,0.85) 100%)'}} />
		<Screen src="overlays/asset_bokeh.png" opacity={0.26} hold={D.cta} />
		<Screen src="overlays/asset_petals.png" opacity={0.1} drift={70} hold={D.cta} />
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
			<Reveal delay={6}>
				<Img src={asset('logo.png')} style={{width: 500, height: 'auto', filter: 'drop-shadow(0 4px 24px rgba(0,0,0,0.55))'}} />
			</Reveal>
			<div style={{height: 24}} />
			<Reveal delay={16}>
				<div style={{fontFamily: tight, fontWeight: 600, fontSize: 46, color: C.mint, letterSpacing: 0.5, textAlign: 'center'}}>
					the whole table, from one shelf
				</div>
			</Reveal>
			<div style={{height: 40}} />
			<Reveal delay={30}>
				<div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
					<DrawRule delay={36} width={150} color={C.green} />
					<div style={{fontFamily: tight, fontWeight: 800, fontSize: 56, letterSpacing: 1, color: C.cream}}>
						Order at biomart<span style={{color: C.green}}>.in</span>
					</div>
				</div>
			</Reveal>
		</AbsoluteFill>
		<FilmGrain opacity={0.045} />
	</AbsoluteFill>
);

// ---- assembly ----
export const AnnakutReel: React.FC = () => {
	const f = useCurrentFrame();
	const fadeIn = interpolate(f, [0, 10], [1, 0], clamp);
	const fadeOut = interpolate(f, [REEL_FRAMES - 16, REEL_FRAMES], [0, 1], clamp);

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Sequence from={START.hook} durationInFrames={D.hook}>
				<HookBeat />
			</Sequence>
			<Sequence from={START.setup} durationInFrames={D.setup}>
				<SetupBeat />
			</Sequence>
			{DISHES.map((d) => (
				<Sequence key={d.key} from={START[d.key]} durationInFrames={D[d.key]}>
					<DishBeat clip={CLIP[d.key]} name={d.name} index={d.index} />
				</Sequence>
			))}
			<Sequence from={START.payoff} durationInFrames={D.payoff}>
				<PayoffBeat />
			</Sequence>
			<Sequence from={START.cta} durationInFrames={D.cta}>
				<CtaBeat />
			</Sequence>

			{/* voiceover: one WAV per beat at its start (dominant channel) */}
			{ORDER.map((k) => (
				<Sequence key={`vo-${k}`} from={START[k]} durationInFrames={Math.max(D[k], Math.round(VO[k].duration * 30) + 2)}>
					<Audio src={asset(`vo/${k}.wav`)} />
				</Sequence>
			))}

			{/* festive music bed (Pixabay "Indian Festive" / JonasBlakewood, no attribution), ducked under VO */}
			<Audio
				src={asset('audio/music.mp3')}
				trimBefore={Math.round(2 * FPS)}
				volume={(ff) => interpolate(ff, [0, 18, REEL_FRAMES - 22, REEL_FRAMES], [0, 0.14, 0.14, 0], clamp)}
			/>

			<Vignette intensity={0.3} />
			<AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(fadeIn, fadeOut), pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
