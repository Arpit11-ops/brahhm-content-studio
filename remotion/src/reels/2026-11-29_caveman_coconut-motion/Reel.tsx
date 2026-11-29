/**
 * Caveman Bakkit Coconut — "When life gives you coconuts" hybrid motion reel (2026-11-29).
 *
 * Built frame-by-frame from three references Puran supplied:
 *  Ref 1 (Bazana)    — 3D ingredient fly-through on a painterly gradient; the pack emerges from depth.
 *  Ref 2 (Mad Chef)  — screen fills with the hero ingredient, parts into a frame, slam headline with burst
 *                      lines, organic splash wipe, orbiting hero, iris close to a logo on black.
 *  Ref 3 (Foodstrong)— one-word beats that slide in with motion smear, ingredients framing the corners,
 *                      hand-drawn arrow callouts round the pack, a giant pass-by before the CTA.
 * Every ingredient is a Codex cut-out sprite; the pack is the real catalogue photo (uniform scale, never cropped).
 */
import {Audio} from '@remotion/media';
import {HtmlInCanvasMotionBlur} from '@remotion/motion-blur';
import {TransitionSeries} from '@remotion/transitions';
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {seededRandom} from '../../kit/timing';
import {BurstLines, clamp, CreamWorld, DrawArrow, EASE_IN, EASE_OUT, GrainVignette, Piece, RedWorld, SlideWord, SplashWipe} from './parts';
import {asset, BEATS, BeatKey, C, display, DURATION, LOGO, PACK, S, sans, sec, SPEECH, TYPE_SHADOW, wordAt} from './theme';

export const COCONUT_DURATION = DURATION;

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

const Sfx: React.FC<{at: number; name: 'whoosh' | 'pop' | 'thump'; volume?: number}> = ({at, name, volume = 0.45}) => {
	const {fps} = useVideoConfig();
	return (
		<Sequence from={Math.max(0, Math.round(at))} layout="none">
			<Audio src={asset(`audio/${name}.wav`)} volume={volume} premountFor={fps} />
		</Sequence>
	);
};

/** Slam-in line (Ref 2): lands big, settles, with a quick flash of scale. */
const Slam: React.FC<{at: number; size: number; color?: string; children: React.ReactNode}> = ({at, size, color = C.cream, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < at) return null;
	const p = spring({frame: frame - at, fps, durationInFrames: 10, config: {damping: 12, stiffness: 220}});
	return (
		<div style={{fontFamily: display, fontSize: size, color, textTransform: 'uppercase', lineHeight: 0.95, textShadow: TYPE_SHADOW, scale: String(interpolate(p, [0, 1], [1.45, 1])), opacity: interpolate(frame - at, [0, 2], [0, 1], clamp)}}>
			{children}
		</div>
	);
};

/* ============ Beat 1 — Ref 1 fly-through ============ */

const FLY_POOL = [S.coconutHalfA, S.cookieTiltA, S.curlA, S.chunkA, S.cookieFlat, S.curlB, S.milletPinch, S.coconutHalfB, S.cookieTiltB, S.curlC, S.chunkB, S.honeyDrop, S.cookieHalfL, S.honeyDropSmall, S.cookieHalfR, S.milletHeap];

const FlyField: React.FC<{count?: number; speed?: number; seed?: number; cx?: number; cy?: number; fadeOut?: [number, number]}> = ({count = 46, speed = 0.05, seed = 21, cx = 540, cy = 900, fadeOut}) => {
	const frame = useCurrentFrame();
	const r = seededRandom(seed);
	// Ref 1 density: the frame is full from the first frame, big pieces rush past the lens.
	const parts = Array.from({length: count}, (_, i) => ({
		s: FLY_POOL[i % FLY_POOL.length],
		a: r() * Math.PI * 2,
		spread: 0.22 + r() * 1.0,
		z0: 0.55 + r() * 3.6,
		spin: (r() - 0.5) * 3,
		rot0: r() * 360,
		base: 0.42 + r() * 0.26,
	}));
	const fo = fadeOut ? interpolate(frame, fadeOut, [1, 0], clamp) : 1;
	// recycle: a piece that passes the lens respawns far away, so the field never empties
	const NEAR = 0.32;
	const RANGE = 4.0;
	const placed = parts
		.map((p) => {
			const d = (((p.z0 - NEAR - frame * speed) % RANGE) + RANGE) % RANGE;
			return {...p, z: NEAR + d};
		})
		.sort((a, b) => b.z - a.z);
	return (
		<AbsoluteFill>
			{placed.map((p, i) => {
				const k = 1 / p.z;
				const scale = p.base * k;
				const x = cx + Math.cos(p.a) * p.spread * 620 * k;
				const y = cy + Math.sin(p.a) * p.spread * 820 * k;
				const blur = scale > 0.75 ? Math.min(22, (scale - 0.75) * 26) : scale < 0.12 ? 1.5 : 0;
				const fadeIn = interpolate(p.z, [4.4, 5.2], [1, 0], clamp);
				return <Piece key={i} s={p.s} x={x} y={y} scale={scale} rot={p.rot0 + p.spin * frame} blur={blur} opacity={fadeIn * fo} />;
			})}
		</AbsoluteFill>
	);
};

const FlyBeat: React.FC = () => {
	const k = 'fly';
	return (
		<AbsoluteFill>
			<RedWorld />
			<FlyField />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', paddingBottom: 80}}>
				<Slam at={wordAt(k, 0, 0)} size={150}>When life</Slam>
				<Slam at={wordAt(k, 0, 2)} size={150}>gives you</Slam>
				<Slam at={wordAt(k, 0, 4)} size={196} color={C.honey}>Coconuts</Slam>
			</AbsoluteFill>
			<BurstLines x={540} y={1040} at={wordAt(k, 0, 4)} r0={420} r1={560} color={C.honey} />
			<VoLines k={k} />
			<Sfx at={0} name="whoosh" volume={0.5} />
		</AbsoluteFill>
	);
};

/* ============ Beat 2 — Ref 2 screen fill that parts into a frame ============ */

const FillBeat: React.FC = () => {
	const frame = useCurrentFrame();
	const r = seededRandom(7);
	const cols = 4;
	const rows = 7;
	const cell = 300;
	const tiles = Array.from({length: cols * rows}, (_, i) => {
		const c = i % cols;
		const row = Math.floor(i / cols);
		return {
			s: [S.cookieFlat, S.cookieTiltA, S.cookieTiltB][Math.floor(r() * 3)],
			x: 120 + c * 280 + (row % 2) * 70 - 35,
			y: 40 + row * 290,
			rot: r() * 360,
			d: Math.floor(r() * 8) + row,
		};
	});
	const partStart = 14;
	const part = interpolate(frame, [partStart, partStart + 12], [0, 1], {...clamp, easing: EASE_OUT});
	const cx = 540;
	const cy = 960;
	const at = BEATS.fill.voStarts[0];
	return (
		<AbsoluteFill>
			<RedWorld drift={80} />
			{tiles.map((t, i) => {
				const drop = interpolate(frame, [t.d - 6, t.d + 4], [-1400, 0], {...clamp, easing: EASE_OUT});
				// push every tile out to an elliptical ring (rx 360, ry 600) so the centre opens up
				const dx = t.x - cx;
				const dy = t.y - cy;
				const e = Math.sqrt((dx / 360) ** 2 + (dy / 600) ** 2) || 0.01;
				const push = e < 1.25 ? (1.25 / e - 1) : 0;
				const x = t.x + dx * push * part;
				const y = t.y + dy * push * part;
				return <Piece key={i} s={t.s} x={x} y={y + drop} scale={cell / 440} rot={t.rot + frame * 0.4} />;
			})}
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
				<Slam at={wordAt('fill', 0, 0)} size={180}>Make</Slam>
				<Slam at={wordAt('fill', 0, 1)} size={220} color={C.honey}>Cookies</Slam>
			</AbsoluteFill>
			<BurstLines x={540} y={1040} at={wordAt('fill', 0, 1)} r0={360} r1={470} />
			<VoLines k="fill" />
			<Sfx at={at + 4} name="pop" volume={0.5} />
		</AbsoluteFill>
	);
};

/* ============ Beat 3 — Ref 3 one-word beats with corner ingredients ============ */

const Corner: React.FC<{s: {src: string; w: number; h: number}; at: number; out: number; from: [number, number]; to: [number, number]; scale: number; rot?: number}> = ({s, at, out, from, to, scale, rot = 0}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < at - 2 || frame > out + 10) return null;
	const p = spring({frame: frame - at, fps, durationInFrames: 14, config: {damping: 16, stiffness: 140}});
	const q = interpolate(frame, [out, out + 8], [0, 1], {...clamp, easing: EASE_IN});
	const x = from[0] + (to[0] - from[0]) * p + (from[0] - to[0]) * q;
	const y = from[1] + (to[1] - from[1]) * p + (from[1] - to[1]) * q + Math.sin(frame / 14) * 8;
	return <Piece s={s} x={x} y={y} scale={scale} rot={rot + Math.sin(frame / 20) * 4} />;
};

const WordsBeat: React.FC = () => {
	const frame = useCurrentFrame();
	const [a, b, c] = BEATS.words.voStarts;
	const end = BEATS.words.frames;
	const word = (txt: [string, string]) => (
		<div style={{fontFamily: display, color: C.red, textTransform: 'uppercase', fontSize: 190, lineHeight: 0.92, textAlign: 'center', textShadow: '0 6px 18px rgba(190,26,26,.18)'}}>
			{txt[0]}
			<br />
			<span style={{color: C.crimson}}>{txt[1]}</span>
		</div>
	);
	// honey drop falls into the crown on the third beat
	const dropY = interpolate(frame, [c, c + 16], [-200, 1330], {...clamp, easing: EASE_IN});
	const crownP = interpolate(frame, [c + 15, c + 24], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<AbsoluteFill>
			<CreamWorld />
			<Corner s={S.milletHeap} at={a} out={b - 4} from={[-300, 1700]} to={[230, 1420]} scale={1.15} />
			<Corner s={S.milletPinch} at={a + 3} out={b - 4} from={[1300, 180]} to={[860, 420]} scale={1.1} rot={-12} />
			<Corner s={S.coconutHalfA} at={b} out={c - 4} from={[1350, 1750]} to={[820, 1420]} scale={1.05} rot={-10} />
			<Corner s={S.chunkB} at={b + 3} out={c - 4} from={[-260, 200]} to={[220, 430]} scale={0.95} rot={14} />
			<Corner s={S.desiccated} at={b + 6} out={c - 4} from={[-300, 1500]} to={[230, 1470]} scale={0.85} />
			{frame >= c ? <Piece s={S.honeyDropBig} x={540} y={dropY} scale={0.55} shadow={false} opacity={interpolate(frame, [c + 14, c + 17], [1, 0], clamp)} /> : null}
			{crownP > 0 ? <Piece s={S.honeyCrown} x={540} y={1400} scale={interpolate(crownP, [0, 1], [0.3, 1.25])} shadow={false} opacity={interpolate(frame, [end - 8, end], [1, 0], clamp)} /> : null}
			<Corner s={S.honeyDrop} at={c + 4} out={end + 20} from={[1250, 300]} to={[880, 430]} scale={0.55} rot={18} />
			<Corner s={S.honeyDropSmall} at={c + 7} out={end + 20} from={[-150, 520]} to={[190, 560]} scale={0.8} rot={-14} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div style={{position: 'absolute'}}>
					<SlideWord at={a} from="left" out={b - 3}>{word(['Sorghum', 'millet'])}</SlideWord>
				</div>
				<div style={{position: 'absolute'}}>
					<SlideWord at={b} from="right" out={c - 3}>{word(['Real', 'coconut'])}</SlideWord>
				</div>
				<div style={{position: 'absolute'}}>
					<SlideWord at={c} from="bottom">{word(['A little', 'honey'])}</SlideWord>
				</div>
			</AbsoluteFill>
			<VoLines k="words" />
			<Sfx at={a} name="whoosh" volume={0.3} />
			<Sfx at={b} name="whoosh" volume={0.3} />
			<Sfx at={c} name="whoosh" volume={0.3} />
			<Sfx at={c + 15} name="pop" volume={0.35} />
		</AbsoluteFill>
	);
};

/* ============ Beat 4 — Ref 1 emergence + Ref 2 orbit + Ref 3 callouts ============ */

const PACK_W = 800;
const PACK_H = (PACK_W * PACK.h) / PACK.w;
const PCX = 540;
const PCY = 990;

const ORBIT = [S.coconutHalfB, S.cookieTiltA, S.curlB, S.chunkA, S.cookieFlat, S.honeyDrop, S.milletPinch, S.cookieTiltB];

const HeroBeat: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const k = 'hero';
	const land = 20;
	const e = spring({frame: frame - 2, fps, durationInFrames: 24, config: {damping: 13, stiffness: 95}});
	const scale = interpolate(e, [0, 1], [0.05, 1]);
	const rot = interpolate(e, [0, 1], [-24, 0]);
	const calloutAt = BEATS.hero.voStarts[1];
	const orbitFade = interpolate(frame, [calloutAt - 6, calloutAt + 8], [1, 0], clamp);
	const headerOut = interpolate(frame, [calloutAt - 4, calloutAt + 6], [1, 0], clamp);
	const orbit = ORBIT.map((s, i) => {
		const ang = (i / ORBIT.length) * Math.PI * 2 + frame * 0.018;
		const depth = Math.sin(ang); // >0 = in front
		return {s, x: PCX + Math.cos(ang) * 470, y: PCY + depth * 560, sc: 0.62 + depth * 0.22, depth, rot: frame * (i % 2 ? 0.8 : -0.7) + i * 40};
	});
	const inP = interpolate(frame, [land - 4, land + 10], [0, 1], clamp) * orbitFade;
	const behind = orbit.filter((o) => o.depth <= 0);
	const front = orbit.filter((o) => o.depth > 0);
	const bob = Math.sin(frame / 18) * 8 * Math.min(1, frame / 30);
	const w = PACK_W * scale;
	const h = PACK_H * scale;
	const l7 = (i: number) => wordAt(k, 1, i);
	const label: React.CSSProperties = {position: 'absolute', fontFamily: sans, fontWeight: 800, fontSize: 44, lineHeight: 1.05, letterSpacing: '0.02em', color: C.cream, textTransform: 'uppercase', textShadow: TYPE_SHADOW, maxWidth: 400};
	const lab = (at: number) => ({opacity: interpolate(frame, [at, at + 6], [0, 1], clamp), translate: `0px ${interpolate(frame, [at, at + 10], [18, 0], {...clamp, easing: EASE_OUT})}px`});
	return (
		<AbsoluteFill>
			<RedWorld drift={160} />
			{frame < 26 ? <FlyField count={14} speed={0.09} seed={33} cy={PCY} fadeOut={[16, 26]} /> : null}
			{behind.map((o, i) => (
				<Piece key={`b${i}`} s={o.s} x={o.x} y={o.y} scale={o.sc} rot={o.rot} blur={2.5} opacity={inP} />
			))}
			<Img
				src={asset('packs/bakkit-coconut-cookies.png')}
				style={{position: 'absolute', left: PCX - w / 2, top: PCY - h / 2 + bob, width: w, height: h, rotate: `${rot}deg`, filter: 'drop-shadow(0 34px 40px rgba(50,0,0,.5))'}}
			/>
			{front.map((o, i) => (
				<Piece key={`f${i}`} s={o.s} x={o.x} y={o.y} scale={o.sc} rot={o.rot} blur={o.depth > 0.8 ? 3 : 0} opacity={inP} />
			))}
			{/* header (VO l6) */}
			<div style={{position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center', opacity: headerOut}}>
				{frame >= wordAt(k, 0, 0) ? (
					<div style={{fontFamily: sans, fontWeight: 800, fontSize: 52, letterSpacing: '0.3em', color: C.cream, textShadow: TYPE_SHADOW, opacity: interpolate(frame - wordAt(k, 0, 0), [0, 5], [0, 1], clamp)}}>MEET</div>
				) : null}
				<div style={{marginTop: 10}}>
					<Slam at={wordAt(k, 0, 2)} size={150}>
						Bakkit <span style={{color: C.honey}}>Coconut</span>
					</Slam>
				</div>
			</div>
			{/* callouts (VO l7), Ref 3 hand-drawn arrows */}
			<div style={{...label, left: 70, top: 560, ...lab(l7(0))}}>Crisp</div>
			<DrawArrow at={l7(0) + 3} d="M 140 625 C 150 700, 190 750, 250 800" head={[250, 800, 50]} />
			<div style={{...label, right: 130, top: 545, textAlign: 'right', ...lab(l7(1))}}>A little sweet</div>
			<DrawArrow at={l7(1) + 3} d="M 860 610 C 880 690, 860 750, 820 805" head={[820, 805, 125]} />
			<div style={{...label, left: 70, top: 1300, ...lab(l7(4))}}>Certified organic ingredients</div>
			<DrawArrow at={l7(4) + 3} d="M 150 1290 C 150 1230, 190 1190, 250 1170" head={[250, 1170, -20]} />
			<div style={{...label, right: 130, top: 1300, textAlign: 'right', ...lab(l7(5))}}>No artificial colours or flavours</div>
			<DrawArrow at={l7(5) + 3} d="M 880 1290 C 880 1230, 860 1195, 815 1172" head={[815, 1172, 205]} />
			<VoLines k={k} />
			<Sfx at={0} name="whoosh" volume={0.45} />
			<Sfx at={land} name="thump" volume={0.55} />
		</AbsoluteFill>
	);
};

/* ============ Beat 5 — Ref 3 giant pass-by + CTA, Ref 2 iris close ============ */

const GiantPass: React.FC<{s: {src: string; w: number; h: number}; start: number; dur: number; from: [number, number]; to: [number, number]; scale: number; rot0: number}> = ({s, start, dur, from, to, scale, rot0}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	if (frame < start || frame > start + dur) return null;
	return <Piece s={s} x={from[0] + (to[0] - from[0]) * p} y={from[1] + (to[1] - from[1]) * p} scale={scale} rot={rot0 + p * 40} />;
};

const CtaBeat: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height, durationInFrames} = useVideoConfig();
	const at = BEATS.cta.voStarts[0];
	const pw = 720;
	const ph = (pw * PACK.h) / PACK.w;
	const iris = interpolate(frame, [durationInFrames - 13, durationInFrames - 1], [1300, 0], {...clamp, easing: EASE_IN});
	return (
		<AbsoluteFill style={{backgroundColor: C.black}}>
			<AbsoluteFill style={{clipPath: `circle(${iris}px at 540px 900px)`}}>
				<RedWorld drift={260} />
				<Img src={asset('packs/bakkit-coconut-cookies.png')} style={{position: 'absolute', left: 540 - pw / 2, top: 760 - ph / 2 + Math.sin(frame / 16) * 8, width: pw, height: ph, filter: 'drop-shadow(0 30px 36px rgba(50,0,0,.5))'}} />
				<div style={{position: 'absolute', top: 1080, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [at, at + 8], [0, 1], clamp), scale: String(interpolate(frame, [at, at + 10], [0.9, 1], {...clamp, easing: EASE_OUT}))}}>
					<div style={{border: `3px solid ${C.cream}`, borderRadius: 999, padding: '20px 46px', fontFamily: sans, fontWeight: 600, fontSize: 44, color: C.cream, textShadow: TYPE_SHADOW, backgroundColor: 'rgba(80,0,0,0.25)'}}>Shop now on caveman.co.in</div>
				</div>
				<HtmlInCanvasMotionBlur width={width} height={height} samples={10} shutterAngle={220}>
					<GiantPass s={S.cookieTiltA} start={0} dur={16} from={[1500, 2300]} to={[-520, -480]} scale={2.7} rot0={-20} />
					<GiantPass s={S.cookieFlat} start={7} dur={16} from={[1600, -500]} to={[-560, 2300]} scale={2.4} rot0={30} />
				</HtmlInCanvasMotionBlur>
			</AbsoluteFill>
			<VoLines k="cta" />
			<Sfx at={0} name="whoosh" volume={0.55} />
			<Sfx at={durationInFrames - 13} name="whoosh" volume={0.3} />
		</AbsoluteFill>
	);
};

/* ============ Beat 6 — Ref 2 logo on black (Brand Bible: black always surrounds the logo) ============ */

const LogoBeat: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - 2, fps, durationInFrames: 14, config: {damping: 10, stiffness: 160}});
	const lw = 560;
	return (
		<AbsoluteFill style={{backgroundColor: C.black, justifyContent: 'center', alignItems: 'center'}}>
			<Img src={asset('logo.png')} style={{width: lw, height: (lw * LOGO.h) / LOGO.w, scale: String(interpolate(p, [0, 1], [0.3, 1])), opacity: interpolate(frame, [2, 5], [0, 1], clamp)}} />
			<div style={{marginTop: 36, fontFamily: sans, fontWeight: 600, fontSize: 38, color: C.cream, opacity: interpolate(frame, [10, 18], [0, 1], clamp)}}>Shop now on caveman.co.in</div>
			<Sfx at={2} name="pop" volume={0.45} />
		</AbsoluteFill>
	);
};

/* ============ master ============ */

const musicVolume = (f: number) => {
	const speaking = SPEECH.some(([s, e]) => f >= s - 4 && f <= e + 4);
	const base = speaking ? 0.17 : 0.45;
	const fadeIn = interpolate(f, [0, 6], [0, 1], clamp);
	const fadeOut = interpolate(f, [DURATION - sec(1.0), DURATION - 1], [1, 0], clamp);
	return base * fadeIn * fadeOut;
};

export const CavemanCoconutReel: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: C.crimson}}>
			<TransitionSeries>
				<TransitionSeries.Sequence name="Ref1 fly-through · When life gives you coconuts" durationInFrames={BEATS.fly.frames} premountFor={fps}>
					<FlyBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="Ref2 cookie fill + part · Make cookies" durationInFrames={BEATS.fill.frames} premountFor={fps}>
					<FillBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Overlay durationInFrames={18} premountFor={fps}>
					<SplashWipe />
				</TransitionSeries.Overlay>
				<TransitionSeries.Sequence name="Ref3 one-word beats" durationInFrames={BEATS.words.frames} premountFor={fps}>
					<WordsBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="Ref1 emergence + orbit + Ref3 callouts" durationInFrames={BEATS.hero.frames} premountFor={fps}>
					<HeroBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="Ref3 giant pass + CTA, Ref2 iris" durationInFrames={BEATS.cta.frames} premountFor={fps}>
					<CtaBeat />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="Ref2 logo on black" durationInFrames={BEATS.logo.frames} premountFor={fps}>
					<LogoBeat />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			<GrainVignette />
			<Audio src={asset('audio/super-funky-groove.mp3')} volume={musicVolume} premountFor={fps} />
		</AbsoluteFill>
	);
};
