import {Audio, Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {asset, C, clamp, FPS, serif, tight} from './theme';
import {DrawRule, FilmGrain, LightLeak, Reveal, Vignette} from './effects';
import {VO} from './vo-timings';

type VoKey = keyof typeof VO;

const vf = (k: VoKey) => Math.round(VO[k].duration * FPS);
const ORDER: VoKey[] = ['hook', 'calm', 'welcome', 'sweets', 'night', 'close'];
const VOSTART: Record<string, number> = {};
(() => {
	let a = 0;
	for (const k of ORDER) {
		VOSTART[k] = a;
		a += vf(k);
	}
})();
const TAIL = 20; // hold on the pack lineup + CTA after the VO ends
export const REEL_FRAMES = VOSTART['close'] + vf('close') + TAIL;

const CLIP: Record<string, string> = {
	hook: 'beat1.mp4',
	calm: 'beat2.mp4',
	welcome: 'beat3.mp4',
	sweets: 'beat4.mp4',
	night: 'beat5.mp4',
	close: 'beat6.mp4',
};

// ---------- text atoms ----------
const BottomScrim: React.FC = () => (
	<AbsoluteFill
		style={{
			background:
				'linear-gradient(0deg, rgba(6,22,18,0.68) 0%, rgba(6,22,18,0.34) 15%, rgba(6,22,18,0) 34%)',
			pointerEvents: 'none',
		}}
	/>
);

const SerifLine: React.FC<{children: React.ReactNode; size?: number; italic?: boolean; color?: string}> = ({
	children,
	size = 76,
	italic = false,
	color = C.ivory,
}) => (
	<div
		style={{
			fontFamily: serif,
			fontStyle: italic ? 'italic' : 'normal',
			fontSize: size,
			lineHeight: 1.04,
			color,
			letterSpacing: 0.5,
			textShadow: '0 2px 26px rgba(0,0,0,0.6)',
		}}
	>
		{children}
	</div>
);

// text container anchored to the lower third, left-aligned, inside the safe zone
const LowerLeft: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', left: 72, right: 150, bottom: 470}}>{children}</div>
);

// ---------- one lifestyle clip beat ----------
const ClipBeat: React.FC<{clip: string; leak?: boolean; children: React.ReactNode}> = ({clip, leak, children}) => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<Video src={asset(`clips/${clip}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		<BottomScrim />
		<LowerLeft>{children}</LowerLeft>
		{leak ? <LightLeak from={2} /> : null}
		<FilmGrain opacity={0.04} />
	</AbsoluteFill>
);

// ---------- close beat: pack lineup + CTA ----------
const CloseBeat: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<Video src={asset('clips/beat6.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		{/* soft teal scrims top + bottom for legibility */}
		<AbsoluteFill
			style={{
				background:
					'linear-gradient(180deg, rgba(6,24,20,0.55) 0%, rgba(6,24,20,0) 26%), linear-gradient(0deg, rgba(6,24,20,0.6) 0%, rgba(6,24,20,0) 24%)',
				pointerEvents: 'none',
			}}
		/>
		{/* top: HF logo + headline */}
		<div style={{position: 'absolute', left: 0, right: 0, top: 196, textAlign: 'center'}}>
			<Reveal delay={6}>
				<Img src={asset('logo.png')} style={{width: 300, height: 'auto', filter: 'drop-shadow(0 3px 18px rgba(0,0,0,0.45))'}} />
			</Reveal>
			<div style={{height: 34}} />
			<Reveal delay={16}>
				<SerifLine size={82} color={C.white}>
					A cup for every hour
				</SerifLine>
			</Reveal>
		</div>
		{/* bottom: CTA (no trailing dot) */}
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 360, textAlign: 'center'}}>
			<Reveal delay={70}>
				<div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
					<DrawRule delay={76} width={120} color={C.goldWarm} />
					<div style={{fontFamily: tight, fontWeight: 800, fontSize: 52, letterSpacing: 1, color: C.ivory}}>
						Available on healthfields<span style={{color: C.mint}}>.in</span>
					</div>
				</div>
			</Reveal>
		</div>
		<LightLeak from={4} />
		<FilmGrain opacity={0.04} />
	</AbsoluteFill>
);

export const DiwaliTeaReel: React.FC = () => {
	const f = useCurrentFrame();
	const fadeIn = interpolate(f, [0, 10], [1, 0], clamp);
	const fadeOut = interpolate(f, [REEL_FRAMES - 16, REEL_FRAMES], [0, 1], clamp);

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* ---- beat 1: hook ---- */}
			<Sequence from={VOSTART['hook']} durationInFrames={vf('hook')}>
				<ClipBeat clip={CLIP.hook} leak>
					<Reveal delay={6}>
						<SerifLine size={86} color={C.white}>
							One Diwali
						</SerifLine>
					</Reveal>
					<div style={{height: 8}} />
					<Reveal delay={16}>
						<SerifLine size={54} italic>
							every hour has its cup
						</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			{/* ---- beat 2: the quiet minute ---- */}
			<Sequence from={VOSTART['calm']} durationInFrames={vf('calm')}>
				<ClipBeat clip={CLIP.calm}>
					<Reveal delay={4}>
						<SerifLine size={72} italic>
							the quiet minute
						</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			{/* ---- beat 3: the welcome ---- */}
			<Sequence from={VOSTART['welcome']} durationInFrames={vf('welcome')}>
				<ClipBeat clip={CLIP.welcome}>
					<Reveal delay={4}>
						<SerifLine size={72} italic>
							the welcome
						</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			{/* ---- beat 4: after the sweets ---- */}
			<Sequence from={VOSTART['sweets']} durationInFrames={vf('sweets')}>
				<ClipBeat clip={CLIP.sweets}>
					<Reveal delay={4}>
						<SerifLine size={72} italic>
							after the sweets
						</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			{/* ---- beat 5: the slow end of the night ---- */}
			<Sequence from={VOSTART['night']} durationInFrames={vf('night')}>
				<ClipBeat clip={CLIP.night} leak>
					<Reveal delay={4}>
						<SerifLine size={60} italic>
							the slow end of the night
						</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			{/* ---- beat 6: close (pack lineup + CTA) ---- */}
			<Sequence from={VOSTART['close']} durationInFrames={vf('close') + TAIL}>
				<CloseBeat />
			</Sequence>

			{/* ---- voiceover: one WAV per line at its beat start ---- */}
			{ORDER.map((k) => (
				<Sequence key={`vo-${k}`} from={VOSTART[k]} durationInFrames={vf(k)}>
					<Audio src={asset(`vo/${k}.wav`)} />
				</Sequence>
			))}

			{/* ---- ducked festive music bed (VO stays dominant) ---- */}
			<Audio
				src={asset('audio/music.mp3')}
				trimBefore={Math.round(2.0 * FPS)}
				volume={(ff) =>
					interpolate(ff, [0, 20, REEL_FRAMES - 26, REEL_FRAMES], [0, 0.15, 0.15, 0], clamp)
				}
			/>

			{/* ---- global grade ---- */}
			<Vignette intensity={0.28} />
			<AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(fadeIn, fadeOut), pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
