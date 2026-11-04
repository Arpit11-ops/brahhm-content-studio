import {Audio, Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {asset, C, clamp, FPS, serif, tight} from './theme';
import {DrawRule, FilmGrain, LightLeak, Reveal, Vignette} from './effects';
import {VO} from './vo-timings';

type VoKey = keyof typeof VO;

type Beat = {
	key: VoKey;
	kind: 'card' | 'clip' | 'cta';
	clip?: string;
	kicker?: string;
	title?: string[];
};

const BEATS: Beat[] = [
	{key: 'hook', kind: 'card', kicker: 'DIWALI, BE HONEST', title: ['MOST GIFT BOXES', 'ARE JUST SUGAR']},
	{key: 'turn', kind: 'card', kicker: 'THE BIOMART BOX', title: ["HERE'S THE ONE", "I'D ACTUALLY SEND"]},
	{key: 'oil', kind: 'clip', clip: '01_oil.mp4', kicker: 'COLD-PRESSED', title: ['SESAME OIL']},
	{key: 'rice', kind: 'clip', clip: '02_rice.mp4', kicker: 'THE SHOWPIECE THAT COOKS', title: ['BLACK RICE']},
	{key: 'cardamom', kind: 'clip', clip: '03_cardamom.mp4', kicker: 'FOR THE KHEER', title: ['GREEN CARDAMOM']},
	{key: 'tea', kind: 'clip', clip: '04_tea.mp4', kicker: 'AFTER THE FEAST', title: ['A CALM CUP']},
	{key: 'cookies', kind: 'clip', clip: '05_cookies.mp4', kicker: 'NO MAIDA', title: ['STILL A COOKIE']},
	{key: 'cta', kind: 'cta', kicker: 'Shop now on biomart.in', title: ['A BOX THAT', 'GETS USED']},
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

// --- festive background for the card beats (Codex stills) ---------------------
const CardBg: React.FC<{variant: 'open' | 'close'}> = ({variant}) => {
	const f = useCurrentFrame();
	const scale = interpolate(f, [0, 150], [1.05, 1.12], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: C.greenDeep, overflow: 'hidden'}}>
			<Img
				src={asset(`bg/${variant}.png`)}
				style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`}}
			/>
			<AbsoluteFill
				style={{background: `linear-gradient(100deg, rgba(10,45,22,0.74) 0%, rgba(10,45,22,0.4) 36%, rgba(10,45,22,0) 60%)`}}
			/>
		</AbsoluteFill>
	);
};

const TopScrim: React.FC = () => (
	<AbsoluteFill
		style={{
			background: `linear-gradient(180deg, rgba(14,59,30,0.68) 0%, rgba(14,59,30,0.28) 30%, rgba(14,59,30,0) 48%)`,
		}}
	/>
);

const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.goldSoft}) => (
	<div
		style={{
			fontFamily: tight,
			fontWeight: 800,
			fontSize: 38,
			letterSpacing: 6,
			color,
			textTransform: 'uppercase',
			marginBottom: 14,
		}}
	>
		{children}
	</div>
);

const Title: React.FC<{lines: string[]; size?: number; color?: string}> = ({lines, size = 118, color = C.white}) => (
	<div style={{fontFamily: tight, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: -2, color, textTransform: 'uppercase'}}>
		{lines.map((l, i) => (
			<div key={i}>{l}</div>
		))}
	</div>
);

// --- one beat ----------------------------------------------------------------
const BeatView: React.FC<{beat: Beat}> = ({beat}) => {
	if (beat.kind === 'clip') {
		return (
			<AbsoluteFill style={{backgroundColor: C.greenDeep}}>
				<Video src={asset(`clips/${beat.clip}`)} loop style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				<TopScrim />
				<div style={{position: 'absolute', top: 168, left: 70, right: 150}}>
					<Reveal delay={2}>
						<Kicker>{beat.kicker}</Kicker>
					</Reveal>
					{beat.title!.map((l, i) => (
						<Reveal key={i} delay={9 + i * 7}>
							<Title lines={[l]} />
						</Reveal>
					))}
				</div>
				<FilmGrain opacity={0.045} />
				<Audio src={asset(`vo/${beat.key}.wav`)} />
			</AbsoluteFill>
		);
	}

	// card + cta — richer kinetic reveal, grain, light-leak
	const isCta = beat.kind === 'cta';
	return (
		<AbsoluteFill>
			<CardBg variant={isCta ? 'close' : 'open'} />
			<AbsoluteFill
				style={{
					justifyContent: isCta ? 'flex-start' : 'center',
					alignItems: 'flex-start',
					padding: isCta ? '170px 80px 0' : '0 80px',
				}}
			>
				<div>
					<Reveal delay={2}>
						<Kicker>{isCta ? 'THE BIOMART GIFT BOX' : beat.kicker}</Kicker>
					</Reveal>
					<Reveal delay={7}>
						<DrawRule color={C.goldSoft} width={150} />
					</Reveal>
					<div style={{height: 26}} />
					{!isCta &&
						beat.title!.map((l, i) => (
							<Reveal key={i} delay={12 + i * 7}>
								<Title lines={[l]} size={128} />
							</Reveal>
						))}
					{isCta && (
						<>
							{beat.title!.map((l, i) => (
								<Reveal key={i} delay={12 + i * 7}>
									<div style={{fontFamily: serif, fontSize: 108, lineHeight: 1.0, color: C.ivory}}>{l}</div>
								</Reveal>
							))}
							<div style={{height: 34}} />
							<Reveal delay={30}>
								<div style={{fontFamily: tight, fontWeight: 800, fontSize: 46, letterSpacing: 1, color: C.goldSoft}}>
									Shop now on biomart<span style={{color: C.white}}>.in</span>
								</div>
							</Reveal>
						</>
					)}
				</div>
			</AbsoluteFill>
			<LightLeak from={4} />
			<FilmGrain opacity={0.05} />
			<Audio src={asset(`vo/${beat.key}.wav`)} />
		</AbsoluteFill>
	);
};

export const GiftingReel: React.FC = () => {
	const f = useCurrentFrame();
	const fadeIn = interpolate(f, [0, 10], [1, 0], clamp);
	const fadeOut = interpolate(f, [REEL_FRAMES - 14, REEL_FRAMES], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: C.greenDeep}}>
			{BEATS.map((b, i) => (
				<Sequence key={b.key} from={STARTS[i]} durationInFrames={frames(b.key)}>
					<BeatView beat={b} />
				</Sequence>
			))}
			<Vignette intensity={0.32} />
			<AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(fadeIn, fadeOut), pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
