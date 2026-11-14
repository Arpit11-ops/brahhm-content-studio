import {Audio, Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {asset, C, clamp, display, FPS, serif, tight} from './theme';
import {DrawRule, FilmGrain, LightLeak, Reveal, Vignette} from './effects';
import {VO} from './vo-timings';

type VoKey = keyof typeof VO;
const vf = (k: VoKey) => Math.round(VO[k].duration * FPS);
const ORDER: VoKey[] = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'];
const VOSTART: Record<string, number> = {};
(() => {
	let a = 0;
	for (const k of ORDER) {
		VOSTART[k] = a;
		a += vf(k);
	}
})();
const TAIL = 26;
export const REEL_FRAMES = VOSTART['l6'] + vf('l6') + TAIL;

const CLIP: Record<string, string> = {l1: 'c1.mp4', l2: 'c2.mp4', l3: 'c3.mp4', l4: 'c4.mp4'};

// ---------- kinetic word reveal ----------
const WordRise: React.FC<{delay: number; children: React.ReactNode}> = ({delay, children}) => {
	const f = useCurrentFrame() - delay;
	const ease = {...clamp, easing: Easing.out(Easing.cubic)} as const;
	const op = interpolate(f, [0, 9], [0, 1], clamp);
	const y = interpolate(f, [0, 14], [34, 0], ease);
	const blur = interpolate(f, [0, 8], [7, 0], clamp);
	return (
		<span style={{display: 'inline-block', opacity: op, transform: `translateY(${y}px)`, filter: `blur(${blur}px)`}}>
			{children}
		</span>
	);
};

const HeroSerif: React.FC<{text: string; size: number; color?: string; startDelay?: number}> = ({
	text,
	size,
	color = C.ivory,
	startDelay = 14,
}) => (
	<div style={{fontFamily: serif, fontSize: size, lineHeight: 1.02, color, letterSpacing: 0.3, textShadow: '0 3px 30px rgba(0,0,0,0.55)'}}>
		{text.split(' ').map((w, i) => (
			<React.Fragment key={i}>
				<WordRise delay={startDelay + i * 4}>{w}</WordRise>{' '}
			</React.Fragment>
		))}
	</div>
);

// numeral + kicker label + drawn rule
const KickerLockup: React.FC<{num: string; label: string}> = ({num, label}) => (
	<div>
		<div style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 14}}>
			<Reveal delay={2}>
				<span style={{fontFamily: display, fontSize: 58, color: C.amber, lineHeight: 1, textShadow: '0 2px 18px rgba(0,0,0,0.5)'}}>{num}</span>
			</Reveal>
			<div style={{width: 2, height: 42, background: 'rgba(245,239,226,0.5)'}} />
			<Reveal delay={7}>
				<span style={{fontFamily: tight, fontWeight: 700, fontSize: 25, letterSpacing: 5, color: C.cream}}>{label}</span>
			</Reveal>
		</div>
		<DrawRule delay={10} width={96} color={C.amber} />
		<div style={{height: 22}} />
	</div>
);

const BottomScrim: React.FC = () => (
	<AbsoluteFill
		style={{
			background: 'linear-gradient(0deg, rgba(18,11,3,0.8) 0%, rgba(18,11,3,0.4) 20%, rgba(18,11,3,0) 42%)',
			pointerEvents: 'none',
		}}
	/>
);

const LowerLeft: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', left: 78, right: 150, bottom: 410}}>{children}</div>
);

const ClipBeat: React.FC<{clip: string; leak?: boolean; num: string; kicker: string; hero: string; heroSize: number}> = ({
	clip,
	leak,
	num,
	kicker,
	hero,
	heroSize,
}) => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		{/* scale up + anchor to top so the Flow sparkle watermark (bottom-right) is cropped off-frame */}
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<Video src={asset(`clips/${clip}`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.16)', transformOrigin: 'top center'}} muted />
		</AbsoluteFill>
		<BottomScrim />
		<LowerLeft>
			<KickerLockup num={num} label={kicker} />
			<HeroSerif text={hero} size={heroSize} startDelay={18} />
		</LowerLeft>
		{leak ? <LightLeak from={2} /> : null}
		<FilmGrain opacity={0.045} />
	</AbsoluteFill>
);

// ---------- reveal + CTA beat ----------
const RevealBeat: React.FC = () => {
	const f = useCurrentFrame();
	const ease = {...clamp, easing: Easing.out(Easing.cubic)} as const;
	const packY = interpolate(f, [4, 30], [120, 0], ease);
	const packScale = interpolate(f, [4, 34], [0.94, 1.0], ease);
	const packOp = interpolate(f, [4, 22], [0, 1], clamp);
	const ctaStart = vf('l5');
	return (
		<AbsoluteFill style={{backgroundColor: C.cream}}>
			<Img src={asset('bg/bg.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(245,239,226,0.6) 0%, rgba(245,239,226,0) 26%)', pointerEvents: 'none'}} />

			{/* top headline lockup — HF badge logo as the brand crest */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center'}}>
				<Reveal delay={4}>
					<Img src={asset('logo.png')} style={{width: 252, height: 'auto', filter: 'drop-shadow(0 3px 16px rgba(60,42,20,0.22))'}} />
				</Reveal>
				<div style={{height: 22}} />
				<Reveal delay={12}>
					<div style={{fontFamily: serif, fontSize: 82, color: C.ink, lineHeight: 1.0}}>Organic Ashwagandha</div>
				</Reveal>
				<Reveal delay={18}>
					<div style={{fontFamily: display, fontSize: 48, color: C.teal, letterSpacing: 14, marginTop: 6}}>POWDER</div>
				</Reveal>
				<div style={{display: 'flex', justifyContent: 'center', marginTop: 18}}>
					<DrawRule delay={24} width={130} color={C.amber} />
				</div>
			</div>

			{/* pack hero */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 540, display: 'flex', justifyContent: 'center'}}>
				<div style={{transform: `translateY(${packY}px) scale(${packScale})`, opacity: packOp, transformOrigin: 'bottom center'}}>
					<div style={{position: 'absolute', left: '50%', bottom: -18, width: 330, height: 54, transform: 'translateX(-50%)', background: 'radial-gradient(ellipse at center, rgba(70,50,24,0.32) 0%, rgba(70,50,24,0) 70%)', filter: 'blur(6px)'}} />
					<Img src={asset('packs/pack.png')} style={{height: 820, width: 'auto', filter: 'drop-shadow(0 20px 40px rgba(60,42,20,0.28))'}} />
				</div>
			</div>

			{/* CTA */}
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 452, textAlign: 'center'}}>
				<Sequence from={ctaStart} layout="none">
					<Reveal delay={4}>
						<div style={{fontFamily: tight, fontWeight: 700, fontSize: 44, letterSpacing: 0.5, color: C.ink}}>
							Available on healthfields<span style={{color: C.teal}}>.in</span>
						</div>
					</Reveal>
				</Sequence>
			</div>

			<LightLeak from={6} />
			<FilmGrain opacity={0.04} />
		</AbsoluteFill>
	);
};

export const AshwagandhaOriginReel: React.FC = () => {
	const f = useCurrentFrame();
	const fadeIn = interpolate(f, [0, 10], [1, 0], clamp);
	const fadeOut = interpolate(f, [REEL_FRAMES - 16, REEL_FRAMES], [0, 1], clamp);

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Sequence from={VOSTART['l1']} durationInFrames={vf('l1')}>
				<ClipBeat clip={CLIP.l1} leak num="01" kicker="FROM THE SOIL" hero="It begins as a root" heroSize={94} />
			</Sequence>
			<Sequence from={VOSTART['l2']} durationInFrames={vf('l2')}>
				<ClipBeat clip={CLIP.l2} num="02" kicker="THE PLANT" hero="Grown, not formulated" heroSize={90} />
			</Sequence>
			<Sequence from={VOSTART['l3']} durationInFrames={vf('l3')}>
				<ClipBeat clip={CLIP.l3} num="03" kicker="THE PROCESS" hero="Cleaned and slowly dried" heroSize={88} />
			</Sequence>
			<Sequence from={VOSTART['l4']} durationInFrames={vf('l4')}>
				<ClipBeat clip={CLIP.l4} leak num="04" kicker="THE GRIND" hero="Ground to a fine powder" heroSize={88} />
			</Sequence>

			<Sequence from={VOSTART['l5']} durationInFrames={vf('l5') + vf('l6') + TAIL}>
				<RevealBeat />
			</Sequence>

			{ORDER.map((k) => (
				<Sequence key={`vo-${k}`} from={VOSTART[k]} durationInFrames={vf(k)}>
					<Audio src={asset(`vo/${k}.wav`)} />
				</Sequence>
			))}

			{/* soft acoustic bed, trimmed to where the guitar enters (7s), ducked under the VO */}
			<Audio
				src={asset('audio/music.mp3')}
				trimBefore={Math.round(7.0 * FPS)}
				volume={(ff) => interpolate(ff, [0, 20, REEL_FRAMES - 28, REEL_FRAMES], [0, 0.12, 0.12, 0], clamp)}
			/>

			<Vignette intensity={0.3} />
			<AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(fadeIn, fadeOut), pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
