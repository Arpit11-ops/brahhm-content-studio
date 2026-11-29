/**
 * Caveman Bakkit Jeera — "Chai's new plus-one" studio-commercial motion reel (2026-11-28).
 *
 * Six Codex-rendered, text-free photo plates (Cave Red set, hard window light, embossed JEERA wall)
 * animated in code: punch-in + shake on the snap, seeded crumb/seed/salt particles, a levitating
 * cookie column built from a cut-out, the REAL pack cut-out landing on the stack with motion blur,
 * live Anton/Inter type synced to the Gemini Sulafat VO, light leaks on three cuts, grain + vignette,
 * and a ducked funk bed. Pack is never AI-rendered: it is the catalogue photo, scaled uniformly.
 */
import {Audio} from '@remotion/media';
import {HtmlInCanvasMotionBlur} from '@remotion/motion-blur';
import {TransitionSeries} from '@remotion/transitions';
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Riser, WordRise} from '../../kit/motion';
import {Burst, Drift, ease, GrainVignette, LeakOverlay, shake} from './fx';
import {asset, BEATS, BeatKey, C, COOKIE, display, DURATION, PACK, SAFE, sans, sec, SPEECH, TYPE_SHADOW, wordAt} from './theme';

export const JEERA_DURATION = DURATION;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* ---------------- shared pieces ---------------- */

const Plate: React.FC<{src: string; from?: number; to?: number; rotate?: [number, number]; translate?: string}> = ({src, from = 1, to = 1.06, rotate = [0, 0], translate}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	return (
		<AbsoluteFill style={{translate}}>
			<Img
				src={asset(`plates/${src}`)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					scale: String(interpolate(frame, [0, durationInFrames], [from, to], {...clamp, easing: ease})),
					rotate: `${interpolate(frame, [0, durationInFrames], rotate, clamp)}deg`,
				}}
			/>
		</AbsoluteFill>
	);
};

const VoLines: React.FC<{k: BeatKey}> = ({k}) => {
	const {fps} = useVideoConfig();
	return (
		<>
			{BEATS[k].lines.map((l, i) => (
				<Sequence key={l} from={BEATS[k].voStarts[i]} layout="none">
					<Audio src={asset(`vo/${l}.wav`)} premountFor={fps} />
				</Sequence>
			))}
		</>
	);
};

const Sfx: React.FC<{at: number; name: 'whoosh' | 'pop' | 'thump'; volume?: number}> = ({at, name, volume = 0.5}) => {
	const {fps} = useVideoConfig();
	return (
		<Sequence from={Math.max(0, at)} layout="none">
			<Audio src={asset(`audio/${name}.wav`)} volume={volume} premountFor={fps} />
		</Sequence>
	);
};

const H: React.CSSProperties = {fontFamily: display, color: C.cream, textTransform: 'uppercase', lineHeight: 0.92, letterSpacing: '0.005em', textShadow: TYPE_SHADOW, margin: 0};

const Cookie: React.FC<{x: number; y: number; w: number; rot?: number; blur?: number; style?: React.CSSProperties}> = ({x, y, w, rot = 0, blur = 0, style}) => {
	const h = (w * COOKIE.h) / COOKIE.w;
	return (
		<Img
			src={asset('cutouts/cookie.png')}
			style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${rot}deg`, filter: `drop-shadow(0 26px 30px rgba(60,0,0,.45))${blur ? ` blur(${blur}px)` : ''}`, ...style}}
		/>
	);
};

/* ---------------- beats ---------------- */

const SnapBeat: React.FC = () => {
	const frame = useCurrentFrame();
	// impact punch-in: lands hard, then a slow push
	const punch = interpolate(frame, [0, 7, BEATS.snap.frames], [1.16, 1.03, 1.08], {...clamp, easing: ease});
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{scale: String(punch), translate: shake(frame, 0, 16, 10)}}>
				<Plate src="plate1.png" from={1} to={1} />
			</AbsoluteFill>
			<Burst x={540} y={1020} start={0} count={54} seed={11} />
			<div style={{position: 'absolute', top: SAFE.top + 80, left: 0, right: 0, textAlign: 'center'}}>
				<Riser delay={3} dur={14} style={{...H, fontSize: 270}}>4:30 PM</Riser>
			</div>
			<VoLines k="snap" />
			<Sfx at={0} name="whoosh" volume={0.55} />
		</AbsoluteFill>
	);
};

const ChaiBeat: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const punchAt = wordAt('chai', 0, 3); // "The" of "The biscuit isn't"
	const pop = spring({frame: frame - punchAt, fps, durationInFrames: 14, config: {damping: 11, stiffness: 160}});
	return (
		<AbsoluteFill>
			<Plate src="plate2.png" from={1.09} to={1.0} />
			<div style={{position: 'absolute', top: SAFE.top + 70, left: 60, right: 60, textAlign: 'center'}}>
				<Riser delay={BEATS.chai.voStarts[0]} dur={14} style={{...H, fontSize: 132}}>The chai&apos;s ready</Riser>
				<div style={{marginTop: 18, scale: String(interpolate(pop, [0, 1], [0.6, 1])), opacity: interpolate(frame, [punchAt, punchAt + 3], [0, 1], clamp)}}>
					<span style={{...H, fontSize: 132, display: 'block'}}>
						The biscuit <span style={{color: C.honey}}>isn&apos;t</span>
					</span>
				</div>
			</div>
			<VoLines k="chai" />
			<Sfx at={punchAt} name="pop" volume={0.45} />
		</AbsoluteFill>
	);
};

const LEVITATE = [
	{x: 600, y: 560, w: 330, rot: -14, blur: 2.5, d: 0},
	{x: 450, y: 760, w: 430, rot: 9, blur: 0, d: 3},
	{x: 640, y: 960, w: 400, rot: -6, blur: 0, d: 6},
	{x: 470, y: 1135, w: 360, rot: 15, blur: 0, d: 9},
];

const MilletBeat: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill>
			<Plate src="plate3.png" from={1.0} to={1.07} />
			<Drift kind="seed" count={16} seed={5} fall={0.25} area={[140, 380, 800, 900]} />
			{LEVITATE.map((c, i) => {
				const s = spring({frame: frame - c.d, fps, durationInFrames: 22, config: {damping: 14, stiffness: 110}});
				const bob = Math.sin((frame + i * 9) / 13) * 12;
				return <Cookie key={i} x={c.x + Math.sin((frame + i * 20) / 30) * 10} y={c.y + (1 - s) * 900 + bob} w={c.w} rot={c.rot + frame * (i % 2 ? 0.35 : -0.3)} blur={c.blur} />;
			})}
			<div style={{position: 'absolute', top: 1270, left: 60, right: 60, textAlign: 'center'}}>
				<Riser delay={BEATS.millet.voStarts[0]} dur={14} style={{...H, fontSize: 118}}>Sorghum millet</Riser>
				<Riser delay={wordAt('millet', 0, 3)} dur={14} style={{...H, fontSize: 118, color: C.honey}}>Jeera</Riser>
			</div>
			<VoLines k="millet" />
			<Sfx at={0} name="whoosh" volume={0.4} />
		</AbsoluteFill>
	);
};

const HoneyBeat: React.FC = () => (
	<AbsoluteFill>
		<Plate src="plate4.png" from={1.0} to={1.1} rotate={[0, 1.2]} />
		<Drift kind="salt" count={14} seed={9} fall={2.2} area={[180, 200, 720, 600]} />
		<div style={{position: 'absolute', top: 1330, left: 50, right: 50, textAlign: 'center'}}>
			<WordRise
				text="Honey · Black salt"
				start={BEATS.honey.voStarts[0]}
				stagger={5}
				style={{...H, fontSize: 112, justifyContent: 'center'}}
				wordStyle={(w) => (w === '·' ? {color: C.honey} : undefined)}
			/>
		</div>
		<VoLines k="honey" />
	</AbsoluteFill>
);

/** The real pack drops onto the cookie stack — wrapped in motion blur, uniform scale only. */
const PackDrop: React.FC<{land: number; x: number; bottom: number; w: number}> = ({land, x, bottom, w}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const h = (w * PACK.h) / PACK.w;
	const s = spring({frame: frame - (land - 9), fps, config: {damping: 9, stiffness: 120, mass: 0.9}});
	const y = interpolate(s, [0, 1], [-h - 200, bottom - h]);
	const tilt = interpolate(s, [0, 1], [-8, 0]);
	return (
		<Img
			src={asset('packs/bakkit-jeera-cookies.png')}
			style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, rotate: `${tilt}deg`, filter: 'drop-shadow(0 30px 34px rgba(50,0,0,.5))'}}
		/>
	);
};

const PackBeat: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const land = BEATS.pack.voStarts[0] + 4;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{translate: shake(frame, land, 9, 8)}}>
				<Plate src="plate5.png" from={1.0} to={1.05} />
			</AbsoluteFill>
			<div style={{position: 'absolute', top: SAFE.top + 40, left: 0, right: 0, textAlign: 'center'}}>
				<Riser delay={2} dur={14} style={{...H, fontSize: 210}}>Bakkit</Riser>
				<Riser delay={6} dur={14} style={{...H, fontSize: 210, color: C.honey}}>Jeera</Riser>
			</div>
			<Cookie x={170} y={1180} w={200} rot={frame * 0.5} blur={3} style={{opacity: interpolate(frame, [land, land + 8], [0, 1], clamp), translate: `0px ${-frame * 0.6}px`}} />
			<Cookie x={900} y={640} w={170} rot={-frame * 0.6} blur={1.5} style={{opacity: interpolate(frame, [land, land + 8], [0, 1], clamp), translate: `0px ${-frame * 0.4}px`}} />
			<HtmlInCanvasMotionBlur width={width} height={height} samples={10} shutterAngle={200}>
				<PackDrop land={land} x={540} bottom={STACK_TOP} w={640} />
			</HtmlInCanvasMotionBlur>
			<VoLines k="pack" />
			<Sfx at={land - 8} name="whoosh" volume={0.4} />
			<Sfx at={land} name="thump" volume={0.6} />
		</AbsoluteFill>
	);
};
// y (px, 1080x1920 frame) of the top cookie in plate5 — the pack rests here
const STACK_TOP = 985;

const DunkBeat: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const packIn = spring({frame: frame - 4, fps, durationInFrames: 20, config: {damping: 15, stiffness: 120}});
	const letAt = wordAt('dunk', 0, 7); // "let"
	const ctaAt = BEATS.dunk.voStarts[1];
	const pw = 450;
	const ph = (pw * PACK.h) / PACK.w;
	return (
		<AbsoluteFill>
			<Plate src="plate6.png" from={1.0} to={1.06} />
			<div style={{position: 'absolute', top: SAFE.top + 60, left: 50, right: 50, textAlign: 'center'}}>
				<Riser delay={letAt} dur={14} style={{...H, fontSize: 124}}>Let the jeera</Riser>
				<Riser delay={letAt + 5} dur={14} style={{...H, fontSize: 124, color: C.honey}}>do its thing</Riser>
			</div>
			<Img
				src={asset('packs/bakkit-jeera-cookies.png')}
				style={{position: 'absolute', left: 64 + (1 - packIn) * -560, top: 1150, width: pw, height: ph, filter: 'drop-shadow(0 22px 26px rgba(50,0,0,.5))'}}
			/>
			<div style={{position: 'absolute', top: 1418, left: 0, right: 0, textAlign: 'center', fontFamily: sans, fontWeight: 600, fontSize: 46, color: C.cream, textShadow: TYPE_SHADOW, letterSpacing: '0.01em', opacity: interpolate(frame, [ctaAt - 2, ctaAt + 8], [0, 1], clamp), translate: `0px ${interpolate(frame, [ctaAt - 2, ctaAt + 10], [24, 0], {...clamp, easing: ease})}px`}}>
				Shop now on caveman.co.in
			</div>
			<VoLines k="dunk" />
			<Sfx at={2} name="whoosh" volume={0.35} />
		</AbsoluteFill>
	);
};

/* ---------------- master ---------------- */

const musicVolume = (f: number) => {
	const speaking = SPEECH.some(([s, e]) => f >= s - 4 && f <= e + 4);
	const base = speaking ? 0.16 : 0.42;
	const fadeIn = interpolate(f, [0, 8], [0, 1], clamp);
	const fadeOut = interpolate(f, [DURATION - sec(1.1), DURATION - 1], [1, 0], clamp);
	return base * fadeIn * fadeOut;
};

const LEAK = 22;

export const CavemanJeeraReel: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: C.crimson}}>
			<TransitionSeries>
				<TransitionSeries.Sequence name="Snap · 4:30 PM" durationInFrames={BEATS.snap.frames} premountFor={fps}>
					<SnapBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Overlay durationInFrames={LEAK} premountFor={fps}>
					<LeakOverlay seed={2} />
				</TransitionSeries.Overlay>
				<TransitionSeries.Sequence name="Chai alone" durationInFrames={BEATS.chai.frames} premountFor={fps}>
					<ChaiBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="Levitating millet + jeera" durationInFrames={BEATS.millet.frames} premountFor={fps}>
					<MilletBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Overlay durationInFrames={LEAK} premountFor={fps}>
					<LeakOverlay seed={5} />
				</TransitionSeries.Overlay>
				<TransitionSeries.Sequence name="Honey + black salt" durationInFrames={BEATS.honey.frames} premountFor={fps}>
					<HoneyBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="Pack lands" durationInFrames={BEATS.pack.frames} premountFor={fps}>
					<PackBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Overlay durationInFrames={LEAK} premountFor={fps}>
					<LeakOverlay seed={9} />
				</TransitionSeries.Overlay>
				<TransitionSeries.Sequence name="Dunk + CTA" durationInFrames={BEATS.dunk.frames} premountFor={fps}>
					<DunkBeat />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			<GrainVignette />
			<Audio src={asset('audio/super-funky-groove.mp3')} volume={musicVolume} premountFor={fps} />
		</AbsoluteFill>
	);
};
