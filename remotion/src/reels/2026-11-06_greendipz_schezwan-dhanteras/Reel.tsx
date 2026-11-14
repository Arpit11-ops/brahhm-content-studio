import {Audio, Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {asset, body, C, clamp, display, FPS} from './theme';
import {DrawRule, FilmGrain, Reveal, Scrim, Vignette} from './effects';
import {VO} from './vo-timings';

type VoKey = keyof typeof VO;

type Beat = {
	key: VoKey;
	clip: string;
	kind: 'hook' | 'label' | 'payoff' | 'cta';
	num?: string;
	label?: string;
	lines?: string[];
};

const BEATS: Beat[] = [
	{key: 'l1_hook', clip: '01_hook_panic.mp4', kind: 'hook', lines: ['DOORBELL IN', '10 MINUTES', 'FRIDGE ALMOST EMPTY']},
	{key: 'l2_jar', clip: '02_one_jar.mp4', kind: 'label', label: 'ONE JAR'},
	{key: 'l3_dip', clip: '03_bowl_one_dip.mp4', kind: 'label', num: '01', label: 'THE DIP'},
	{key: 'l4_creamy', clip: '04_bowl_two_creamy.mp4', kind: 'label', num: '02', label: 'THE CREAMY ONE'},
	{key: 'l5_toss', clip: '05_bowl_three_toss.mp4', kind: 'label', num: '03', label: 'THE TOSS'},
	{key: 'l6_payoff', clip: '06_payoff_guests.mp4', kind: 'payoff', lines: ['THREE BOWLS', 'ONE JAR']},
	{key: 'l7_cta', clip: '07_end_hero.mp4', kind: 'cta'},
];

const frames = (k: VoKey) => Math.round(VO[k].duration * FPS);
const STARTS: number[] = [];
(() => {
	let acc = 0;
	for (const b of BEATS) {
		STARTS.push(acc);
		acc += frames(b.key);
	}
})();
export const REEL_FRAMES = STARTS[STARTS.length - 1] + frames(BEATS[BEATS.length - 1].key);

// frame offset of the Nth spoken word in this beat's VO line (for kinetic sync)
const wordFrame = (k: VoKey, i: number) => {
	const w = VO[k].words[Math.min(i, VO[k].words.length - 1)];
	return Math.round((w?.start ?? 0) * FPS);
};

const Clip: React.FC<{src: string}> = ({src}) => {
	const f = useCurrentFrame();
	const scale = interpolate(f, [0, 120], [1.04, 1.1], clamp); // slow push-in
	return (
		<Video
			src={asset(`clips_clean/${src}`)}
			volume={0}
			style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`}}
		/>
	);
};

const shadow = '0 4px 28px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.5)';

const Headline: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({children, size = 128, color = C.white}) => (
	<div style={{fontFamily: display, fontSize: size, lineHeight: 0.9, letterSpacing: 1, color, textShadow: shadow, textTransform: 'uppercase'}}>
		{children}
	</div>
);

const BeatView: React.FC<{beat: Beat}> = ({beat}) => {
	if (beat.kind === 'hook') {
		// panic hook — centred, lines land as spoken
		return (
			<AbsoluteFill>
				<Clip src={beat.clip} />
				<Scrim side="full" />
				<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '0 80px', textAlign: 'center'}}>
					<div>
						<Reveal delay={wordFrame(beat.key, 0)}>
							<Headline size={124}>{beat.lines![0]}</Headline>
						</Reveal>
						<Reveal delay={wordFrame(beat.key, 2)}>
							<Headline size={146} color={C.red}>
								{beat.lines![1]}
							</Headline>
						</Reveal>
						<div style={{height: 26}} />
						<Reveal delay={wordFrame(beat.key, 4)}>
							<div style={{fontFamily: body, fontWeight: 800, fontSize: 52, letterSpacing: 2, color: C.white, textShadow: shadow}}>
								{beat.lines![2]}
							</div>
						</Reveal>
					</div>
				</AbsoluteFill>
				<FilmGrain opacity={0.05} />
				<Audio src={asset(`vo/${beat.key}.wav`)} />
			</AbsoluteFill>
		);
	}

	if (beat.kind === 'payoff') {
		return (
			<AbsoluteFill>
				<Clip src={beat.clip} />
				<Scrim side="full" />
				<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '0 70px', textAlign: 'center'}}>
					<div>
						<Reveal delay={2}>
							<Headline size={150}>{beat.lines![0]}</Headline>
						</Reveal>
						<div style={{height: 10}} />
						<Reveal delay={wordFrame(beat.key, 2)}>
							<Headline size={150} color={C.green}>
								{beat.lines![1]}
							</Headline>
						</Reveal>
					</div>
				</AbsoluteFill>
				<FilmGrain opacity={0.05} />
				<Audio src={asset(`vo/${beat.key}.wav`)} />
			</AbsoluteFill>
		);
	}

	if (beat.kind === 'cta') {
		return (
			<AbsoluteFill>
				<Clip src={beat.clip} />
				<Scrim side="bottom" />
				<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', padding: '0 70px 620px'}}>
					<div style={{textAlign: 'center'}}>
						<Reveal delay={2}>
							<Img
								src={asset('greendipz-logo.png')}
								style={{width: 470, height: 'auto', filter: 'drop-shadow(0 6px 24px rgba(0,0,0,0.55))'}}
							/>
						</Reveal>
						<div style={{height: 24}} />
						<Reveal delay={16}>
							<div style={{fontFamily: body, fontWeight: 800, fontSize: 46, letterSpacing: 1, color: C.white, textShadow: shadow}}>
								Shop now on <span style={{color: C.green}}>biomart</span>.in
							</div>
						</Reveal>
					</div>
				</AbsoluteFill>
				<FilmGrain opacity={0.05} />
				<Audio src={asset(`vo/${beat.key}.wav`)} />
			</AbsoluteFill>
		);
	}

	// label beat (one jar / the dip / the creamy one / the toss)
	return (
		<AbsoluteFill>
			<Clip src={beat.clip} />
			<Scrim side="bottom" />
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'flex-start', padding: '0 70px 300px'}}>
				<div>
					{beat.num && (
						<Reveal delay={2}>
							<div style={{fontFamily: display, fontSize: 64, color: C.red, letterSpacing: 2, textShadow: shadow}}>{beat.num}</div>
						</Reveal>
					)}
					<Reveal delay={6}>
						<DrawRule delay={6} width={120} color={C.green} />
					</Reveal>
					<div style={{height: 14}} />
					<Reveal delay={10}>
						<Headline size={beat.label === 'ONE JAR' ? 160 : 130}>{beat.label}</Headline>
					</Reveal>
				</div>
			</AbsoluteFill>
			<FilmGrain opacity={0.05} />
			<Audio src={asset(`vo/${beat.key}.wav`)} />
		</AbsoluteFill>
	);
};

export const GreendipzSchezwanReel: React.FC = () => {
	const f = useCurrentFrame();
	const fadeIn = interpolate(f, [0, 8], [1, 0], clamp);
	const fadeOut = interpolate(f, [REEL_FRAMES - 12, REEL_FRAMES], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: C.greenDeep}}>
			<Audio
				src={asset('audio/music.mp3')}
				trimBefore={Math.round(24.66 * FPS)}
				volume={(mf) => {
					const fin = interpolate(mf, [0, 10], [0, 1], clamp);
					const fout = interpolate(mf, [REEL_FRAMES - 22, REEL_FRAMES], [1, 0], clamp);
					return 0.16 * Math.min(fin, fout); // low bed under the dominant VO
				}}
			/>
			{BEATS.map((b, i) => (
				<Sequence key={b.key} from={STARTS[i]} durationInFrames={frames(b.key)}>
					<BeatView beat={b} />
				</Sequence>
			))}
			<Vignette intensity={0.3} />
			<AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(fadeIn, fadeOut), pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
