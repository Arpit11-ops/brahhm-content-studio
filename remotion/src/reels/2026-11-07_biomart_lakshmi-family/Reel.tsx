import {Audio, Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {asset, C, clamp, FPS, serif, tight} from './theme';
import {FilmGrain, LightLeak, Reveal, Vignette} from './effects';
import {VO} from './vo-timings';

type VoKey = keyof typeof VO; // '1'..'7'

const vf = (k: VoKey) => Math.round(VO[k].duration * FPS);
const ORDER: VoKey[] = ['1', '2', '3', '4', '5', '6', '7'];
const VOSTART: Record<string, number> = {};
(() => {
	let a = 0;
	for (const k of ORDER) {
		VOSTART[k] = a;
		a += vf(k);
	}
})();
const VO_END = VOSTART['7'] + vf('7');
const TAIL = 26;
export const REEL_FRAMES = VO_END + TAIL;

const FAMILY_DUR = 80; // family wide holds the first ~2.7s of VO7, then cut to end card

// ---------- text atoms (placed in the lower-third safe zone) ----------
const Scrim: React.FC = () => (
	<AbsoluteFill
		style={{
			background:
				'linear-gradient(0deg, rgba(8,20,10,0.62) 0%, rgba(8,20,10,0.30) 16%, rgba(8,20,10,0) 34%)',
			pointerEvents: 'none',
		}}
	/>
);

const SerifLine: React.FC<{children: React.ReactNode; size?: number; italic?: boolean; color?: string}> = ({
	children,
	size = 78,
	italic = false,
	color = C.ivory,
}) => (
	<div
		style={{
			fontFamily: serif,
			fontStyle: italic ? 'italic' : 'normal',
			fontSize: size,
			lineHeight: 1.02,
			color,
			letterSpacing: 0.5,
			textShadow: '0 2px 24px rgba(0,0,0,0.55)',
		}}
	>
		{children}
	</div>
);

const CapsLine: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({
	children,
	size = 44,
	color = C.goldWarm,
}) => (
	<div
		style={{
			fontFamily: tight,
			fontWeight: 800,
			fontSize: size,
			letterSpacing: 5,
			textTransform: 'uppercase',
			color,
			textShadow: '0 2px 18px rgba(0,0,0,0.6)',
		}}
	>
		{children}
	</div>
);

// text container anchored to the lower third, left-aligned, inside safe zone
const LowerLeft: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', left: 72, right: 150, bottom: 452}}>{children}</div>
);

// ---------- one clip beat ----------
const ClipBeat: React.FC<{clip: string; leak?: boolean; children: React.ReactNode}> = ({clip, leak, children}) => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<Video src={asset(`clips/${clip}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		<Scrim />
		<LowerLeft>{children}</LowerLeft>
		{leak ? <LightLeak from={2} /> : null}
		<FilmGrain opacity={0.04} />
	</AbsoluteFill>
);

// ---------- end card (static pack hero + CTA) ----------
const EndCard: React.FC = () => {
	const f = useCurrentFrame();
	const scale = interpolate(f, [0, 117], [1.02, 1.08], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: '#1a0f06'}}>
			<Img
				src={asset('endcard.png')}
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`}}
			/>
			{/* soft dark glow behind the CTA for legibility on the wood */}
			<AbsoluteFill
				style={{
					background: 'radial-gradient(60% 24% at 50% 78%, rgba(10,6,2,0.66) 0%, rgba(10,6,2,0) 70%)',
					pointerEvents: 'none',
				}}
			/>
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 300, textAlign: 'center'}}>
				<Reveal delay={6}>
					<div style={{fontFamily: tight, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.goldWarm, textTransform: 'uppercase'}}>
						One shelf · the whole puja
					</div>
				</Reveal>
				<div style={{height: 22}} />
				<Reveal delay={16}>
					<div style={{fontFamily: tight, fontWeight: 800, fontSize: 54, letterSpacing: 1, color: C.goldSoft}}>
						Shop now on biomart<span style={{color: C.white}}>.in</span>
					</div>
				</Reveal>
			</div>
			<FilmGrain opacity={0.04} />
		</AbsoluteFill>
	);
};

export const LakshmiFamilyReel: React.FC = () => {
	const f = useCurrentFrame();
	const fadeIn = interpolate(f, [0, 10], [1, 0], clamp);
	const fadeOut = interpolate(f, [REEL_FRAMES - 16, REEL_FRAMES], [0, 1], clamp);

	const endStart = VOSTART['7'] + FAMILY_DUR;

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* ---- visuals ---- */}
			<Sequence from={VOSTART['1']} durationInFrames={vf('1')}>
				<ClipBeat clip="01_hook.mp4" leak>
					<Reveal delay={8}>
						<SerifLine size={82}>Light finds</SerifLine>
					</Reveal>
					<Reveal delay={15}>
						<SerifLine size={82}>every corner</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			<Sequence from={VOSTART['2']} durationInFrames={vf('2')}>
				<ClipBeat clip="02_hallway.mp4">
					<Reveal delay={6}>
						<SerifLine size={64} italic>
							corner by corner
						</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			<Sequence from={VOSTART['3']} durationInFrames={vf('3')}>
				<ClipBeat clip="03_rice.mp4">
					<Reveal delay={6}>
						<CapsLine size={42}>The puja shelf</CapsLine>
					</Reveal>
					<div style={{height: 10}} />
					<Reveal delay={13}>
						<SerifLine size={66}>already set</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			<Sequence from={VOSTART['4']} durationInFrames={vf('4')}>
				<ClipBeat clip="04_laddoo.mp4">
					<Reveal delay={6}>
						<CapsLine size={46}>Bhog · Prasad · Laddoo</CapsLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			<Sequence from={VOSTART['5']} durationInFrames={vf('5')}>
				<ClipBeat clip="05_kheer.mp4">
					<Reveal delay={6}>
						<SerifLine size={66} italic>
							a little sweetness
						</SerifLine>
					</Reveal>
					<div style={{height: 10}} />
					<Reveal delay={13}>
						<CapsLine size={34} color={C.goldSoft}>
							Cardamom · Cashews · Organic
						</CapsLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			<Sequence from={VOSTART['6']} durationInFrames={vf('6')}>
				<ClipBeat clip="06_gather.mp4">
					<Reveal delay={6}>
						<SerifLine size={74}>Every corner ready</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			<Sequence from={VOSTART['7']} durationInFrames={FAMILY_DUR}>
				<ClipBeat clip="07_family.mp4" leak>
					<Reveal delay={6}>
						<SerifLine size={84} color={C.goldWarm}>
							Happy Diwali
						</SerifLine>
					</Reveal>
				</ClipBeat>
			</Sequence>

			<Sequence from={endStart} durationInFrames={REEL_FRAMES - endStart}>
				<EndCard />
			</Sequence>

			{/* ---- voiceover (decoupled so line 7 spans family + end card) ---- */}
			{ORDER.map((k) => (
				<Sequence key={`vo-${k}`} from={VOSTART[k]} durationInFrames={vf(k)}>
					<Audio src={asset(`vo/${k}.wav`)} />
				</Sequence>
			))}

			{/* ---- ducked music bed ---- */}
			<Audio
				src={asset('audio/music.mp3')}
				volume={(ff) =>
					interpolate(ff, [0, 18, REEL_FRAMES - 22, REEL_FRAMES], [0, 0.14, 0.14, 0], clamp)
				}
			/>

			{/* ---- global grade ---- */}
			<Vignette intensity={0.3} />
			<AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(fadeIn, fadeOut), pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
