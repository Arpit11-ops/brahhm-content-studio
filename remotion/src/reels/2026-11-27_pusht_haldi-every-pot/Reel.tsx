import {Audio, Video} from '@remotion/media';
import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {loadFont as loadFraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {VO} from './vo-timings';

const {fontFamily: SERIF} = loadFraunces('normal', {weights: ['600', '700', '900'], subsets: ['latin']});
const {fontFamily: SANS} = loadInter('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin']});

// ---- Pusht canonical palette (Brand Bible v2) ----
const GOLD = '#F0B840'; // bright wheat-gold for legibility on video
const CREAM = '#F7F1DC';
const WHITE = '#FFFFFF';
const DARK = '#140D05';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const file = (p: string) => staticFile(`reels/2026-11-27_pusht_haldi-every-pot/${p}`);
const TR = 14; // crossfade length between beats
const CLIP_SEC = 4.0;
const PRICE = '₹135 · 200g';

type Def = {key: keyof typeof VO; clip: string; kicker: string; head: string; cta?: boolean};
const DEF: Def[] = [
	{key: 'l1', clip: 'clip1_hook_clean', kicker: 'ONE PINCH OF HALDI', head: 'The whole pot turns gold'},
	{key: 'l2', clip: 'clip2_dal_clean', kicker: 'EVERY DAY, EVERY POT', head: 'In the morning dal'},
	{key: 'l3', clip: 'clip3_marinade_clean', kicker: 'EVERY DAY, EVERY POT', head: 'In tonight’s marinade'},
	{key: 'l4', clip: 'clip4_glass_clean', kicker: 'EVERY DAY, EVERY POT', head: 'In the bedtime glass'},
	{key: 'l5', clip: 'clip5_pack_clean', kicker: 'ONE HONEST JAR', head: 'Organically grown turmeric', cta: true},
];

const TAIL: Record<string, number> = {l1: s(0.6), l2: s(0.5), l3: s(0.5), l4: s(0.6), l5: s(2.0)};
const BEATS = DEF.map((d) => {
	const dur = Math.round(VO[d.key].duration * FPS) + TAIL[d.key];
	const rate = Math.min(1, (CLIP_SEC - 0.1) / (dur / FPS)); // slow a clip to fill a beat that outlasts it
	return {...d, dur, rate};
});
export const REEL_FRAMES = BEATS.reduce((a, b) => a + b.dur, 0) - (BEATS.length - 1) * TR;

const SHADOW = '0 3px 22px rgba(0,0,0,0.62), 0 1px 4px rgba(0,0,0,0.55)';
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const rise = (frame: number, delay: number, dist = 26) => ({
	opacity: interpolate(frame, [delay, delay + 11], [0, 1], {...clamp, easing: EASE}),
	transform: `translateY(${interpolate(frame, [delay, delay + 15], [dist, 0], {...clamp, easing: EASE})}px)`,
});

const BottomScrim: React.FC<{strength?: number}> = ({strength = 0.74}) => (
	<AbsoluteFill
		style={{
			background: `linear-gradient(to top, rgba(10,7,2,${strength}) 0%, rgba(10,7,2,${strength * 0.5}) 24%, rgba(0,0,0,0) 48%)`,
		}}
	/>
);

// Full-frame clean clip (watermark removed by ffmpeg delogo — no crop)
const Clip: React.FC<{src: string; rate: number}> = ({src, rate}) => (
	<AbsoluteFill style={{backgroundColor: DARK}}>
		<Video src={src} muted trimBefore={s(0.1)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
	</AbsoluteFill>
);

const Caption: React.FC<{kicker: string; head: string}> = ({kicker, head}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 452, paddingLeft: 72, paddingRight: 72}}>
			<div style={{...rise(f, 3), display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18}}>
				<div style={{width: 40, height: 4, background: GOLD, borderRadius: 3, boxShadow: SHADOW}} />
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 29, letterSpacing: 5, color: GOLD, textShadow: SHADOW}}>{kicker}</div>
				<div style={{width: 40, height: 4, background: GOLD, borderRadius: 3, boxShadow: SHADOW}} />
			</div>
			<div style={{...rise(f, 9, 20), textAlign: 'center'}}>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 96, lineHeight: 1.02, color: CREAM, textShadow: SHADOW}}>{head}</div>
			</div>
		</AbsoluteFill>
	);
};

// End-card CTA: price pill + logo + website, revealed as the VO lands the website line
const EndCard: React.FC<{voKey: keyof typeof VO}> = ({voKey}) => {
	const f = useCurrentFrame();
	const words = VO[voKey].words;
	const reveal = Math.round((words[Math.max(0, words.length - 4)]?.start ?? VO[voKey].duration * 0.5) * FPS);
	return (
		<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 250}}>
			<div
				style={{
					...rise(f, reveal - 10, 14),
					padding: '8px 24px',
					borderRadius: 999,
					background: 'rgba(16,12,4,0.55)',
					border: `2px solid rgba(240,184,64,0.55)`,
					marginBottom: 22,
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 34,
					letterSpacing: 1,
					color: GOLD,
					textShadow: SHADOW,
				}}
			>
				{PRICE}
			</div>
			<div style={{...rise(f, reveal, 16), display: 'flex', alignItems: 'center', gap: 20}}>
				<Img src={file('pusht_logo.png')} style={{width: 92, height: 92, objectFit: 'contain', filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.5))'}} />
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 42, color: WHITE, textShadow: SHADOW}}>
					Shop now on <span style={{fontWeight: 800, color: GOLD}}>pusht.in</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};

const musicGain = (f: number) =>
	0.12 * interpolate(f, [0, 16], [0, 1], clamp) * interpolate(f, [REEL_FRAMES - 34, REEL_FRAMES], [1, 0], clamp);

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: DARK}}>
			<TransitionSeries>
				{BEATS.map((b, i) => (
					<React.Fragment key={b.key}>
						{i > 0 && <TransitionSeries.Transition timing={linearTiming({durationInFrames: TR})} presentation={fade()} />}
						<TransitionSeries.Sequence durationInFrames={b.dur}>
							<Clip src={file(`clips/${b.clip}.mp4`)} rate={b.rate} />
							<BottomScrim strength={b.cta ? 0.82 : 0.74} />
							<Caption kicker={b.kicker} head={b.head} />
							{b.cta && <EndCard voKey={b.key} />}
							<Audio src={file(`vo/${b.key}.wav`)} />
						</TransitionSeries.Sequence>
					</React.Fragment>
				))}
			</TransitionSeries>
			<Audio src={file('audio/bed.mp3')} volume={musicGain} />
		</AbsoluteFill>
	);
};
