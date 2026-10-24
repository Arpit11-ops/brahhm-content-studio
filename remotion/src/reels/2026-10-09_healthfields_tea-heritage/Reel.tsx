import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, useVideoConfig} from 'remotion';
import {Film} from './Film';
import {Captions} from './Kit';
import {T, file, wd} from './theme';
import {VO} from './vo-timings';
import {Atmos, Paper} from './World';

export const HF_TEA_HERITAGE_DURATION = T.end;

type Sfx = 'whoosh' | 'tick' | 'pop' | 'stamp' | 'drop' | 'riser' | 'scribble' | 'land';

// Cue sheet: every visual hit has a sound. VO is the dominant channel; SFX sit under it.
const CUES: [number, Sfx, number][] = [
	[6, 'whoosh', 0.35], // Dream box falls
	[16, 'land', 0.5],
	[wd('hook', 3) + 4, 'scribble', 0.3], // "look here" + leader
	[wd('hook', 5) - 4, 'whoosh', 0.35], // flanking boxes
	[wd('hook', 6), 'tick', 0.25], // shine
	[wd('years', 1) - 2, 'pop', 0.35], // 2003 rises
	[wd('years', 3), 'whoosh', 0.3], // box sinks
	[wd('years', 4) - 4, 'whoosh', 0.3], // 2003 onto the line
	...[0.2, 0.4, 0.6, 0.8].map((k) => [Math.round(wd('years', 4) + k * (wd('years', 9) - wd('years', 4))), 'tick', 0.28] as [number, Sfx, number]),
	[wd('years', 8), 'scribble', 0.28], // highlighter
	[T.four - 8, 'riser', 0.32], // dot blooms into the panels
	...[0, 1, 2, 3].map((i) => [wd('four', 2) + i * 5 + 8, 'land', 0.4] as [number, Sfx, number]),
	[T.dream - 12, 'whoosh', 0.35], // panel expands
	[wd('dream', 3) - 8, 'whoosh', 0.25],
	[wd('dream', 3) + 2, 'pop', 0.3],
	[wd('dream', 4) - 8, 'whoosh', 0.25],
	[wd('dream', 4) + 2, 'pop', 0.3],
	[wd('dream', 6) - 8, 'whoosh', 0.25],
	[wd('dream', 6) + 2, 'pop', 0.3],
	[wd('dream', 7), 'stamp', 0.6],
	[T.tulsi - 12, 'whoosh', 0.4], // page turn
	[wd('tulsi', 4), 'pop', 0.35], // the 3
	[wd('tulsi', 6) - 2, 'pop', 0.3],
	[wd('tulsi', 7) - 2, 'pop', 0.3],
	[wd('tulsi', 9) - 2, 'pop', 0.3],
	[wd('tulsi', 9) + 10, 'scribble', 0.25],
	[T.tummy - 34, 'drop', 0.35], // ginger rolls
	[T.tummy - 12, 'whoosh', 0.4], // page turn
	[wd('tummy', 5) - 4, 'scribble', 0.3], // dabba ring
	...[7, 8, 9, 10].map((i) => [wd('tummy', i) - 1, 'drop', 0.42] as [number, Sfx, number]),
	[T.liv - 18, 'whoosh', 0.35], // lid spins shut
	[T.liv - 6, 'land', 0.45],
	[wd('liv', 4) - 4, 'pop', 0.35],
	[wd('liv', 6) - 4, 'pop', 0.35],
	[T.total - 10, 'riser', 0.3], // page lifts, petals
	...[0, 4, 8, 12, 16, 20].map((i) => [T.total + 2 + Math.round(i * 1.75), 'tick', 0.22] as [number, Sfx, number]),
	[wd('total', 5) - 4, 'land', 0.45], // tea bag
	[T.cta - 14, 'whoosh', 0.38], // grid gathers into the boxes
	...[0, 1, 2, 3].map((i) => [T.cta + i * 4 + 4, 'land', 0.35] as [number, Sfx, number]),
	[wd('cta', 0), 'scribble', 0.2],
];

const VO_LINES = ['hook', 'years', 'four', 'dream', 'tulsi', 'tummy', 'liv', 'total', 'cta'] as const;

// Absolute frames where a word is actually being spoken (padded 2 frames each side).
const SPEECH: [number, number][] = VO_LINES.flatMap((k) =>
	VO[k].words.map((w) => [T[k] + Math.floor(w.start * 30) - 2, T[k] + Math.ceil(w.end * 30) + 2] as [number, number]),
);
const speaking = (abs: number) => SPEECH.some(([a, b]) => abs >= a && abs <= b);

// How far each effect dips while a word is spoken. Hissy sounds dip hardest.
const DUCK: Record<Sfx, number> = {scribble: 0.3, whoosh: 0.45, riser: 0.45, tick: 0.65, pop: 0.65, drop: 0.7, land: 0.8, stamp: 0.85};

// Music bed — "Acoustic Guitar Sunrise Travel" by alex-morgan (Pixabay Content License, see
// audio/LICENSE-music.txt), trimmed to start at 7.0 s where the guitar enters. ~12 dB under
// the voice on words, ~6 dB under between lines, 6-frame ramps, fade in and fade out.
const MUSIC = {under: 0.2, between: 0.45, ramp: 6};
const FADE_OUT = T.end - 40;
const MUSIC_GAIN: number[] = new Array(T.end + 1).fill(0).map((_, f) => {
	let d = Infinity;
	for (const [a, b] of SPEECH) d = Math.min(d, f < a ? a - f : f > b ? f - b : 0);
	const duck = MUSIC.under + (MUSIC.between - MUSIC.under) * Math.min(1, d / MUSIC.ramp);
	const fadeIn = Math.min(1, f / 14);
	const fadeOut = f < FADE_OUT ? 1 : Math.max(0, 1 - (f - FADE_OUT) / (T.end - FADE_OUT));
	return duck * fadeIn * fadeOut;
});

export const Reel: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill>
			<Paper />
			<Film />
			<Atmos />
			<Captions />
			{/* Health Fields brand mark: top-right chrome, held for the whole run (Vox convention) */}
			<Img src={file('logo.png')} style={{position: 'absolute', right: 70, top: 66, width: 200, height: (200 * 130) / 233}} />

			<Audio src={file('audio/acoustic-guitar-sunrise-travel.mp3')} trimBefore={7 * fps} volume={(f) => MUSIC_GAIN[Math.min(f, T.end)]} premountFor={fps} />
			{VO_LINES.map((k) => (
				<Audio key={k} src={file(`vo/${k}.wav`)} from={T[k]} premountFor={fps} />
			))}
			{CUES.map(([at, s, v], i) => (
				<Audio key={`${s}-${i}`} src={file(`sfx/${s}.wav`)} from={at} volume={(f) => v * (speaking(at + f) ? DUCK[s] : 1)} premountFor={fps} />
			))}
		</AbsoluteFill>
	);
};
