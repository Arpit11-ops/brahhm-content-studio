import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {Film} from './Film';
import {Captions} from './Kit';
import {T, file, wd} from './theme';
import {VO} from './vo-timings';
import {Atmos, Paper} from './World';

export const PUSHT_OILS_DURATION = T.end;

type Sfx = 'whoosh' | 'tick' | 'pop' | 'stamp' | 'drop' | 'riser' | 'scribble' | 'land';

const VO_LINES = ['hook', 'years', 'four', 'ground', 'sun', 'sesame', 'mustard', 'single', 'cta'] as const;

// Cue sheet: every visual hit has a sound. VO is the dominant channel; SFX sit under it.
const CUES: [number, Sfx, number][] = [
	[8, 'whoosh', 0.4], // groundnut bottle falls
	[18, 'land', 0.5],
	[wd('hook', 6), 'scribble', 0.3], // note
	[wd('hook', 9) + 4, 'scribble', 0.3], // leader
	[wd('hook', 9), 'pop', 0.35], // COLD PRESSED rises
	[wd('years', 4) - 2, 'pop', 0.32], // Since
	[wd('years', 5) - 2, 'pop', 0.35], // 2003
	...[0.2, 0.45, 0.7].map((k) => [Math.round(wd('years', 5) + k * (wd('years', 8) - wd('years', 5))), 'tick', 0.26] as [number, Sfx, number]),
	[wd('years', 10), 'scribble', 0.28], // highlight
	[T.four - 8, 'riser', 0.32], // dot blooms into panels
	...[0, 1, 2, 3].map((i) => [wd('four', 2) + i * 5 + 8, 'land', 0.42] as [number, Sfx, number]),
	// four oil pages: page turn + pour + heap + extras
	...(['ground', 'sun', 'sesame', 'mustard'] as const).flatMap((k) => [
		[T[k] - 12, 'whoosh', 0.4] as [number, Sfx, number],
		[wd(k, 1) + 4, 'riser', 0.22] as [number, Sfx, number], // pour starts
		[wd(k, 1) + 18, 'drop', 0.4] as [number, Sfx, number], // heap lands
	]),
	[wd('sun', 0) + 4, 'pop', 0.3], // sunflower head
	[wd('mustard', 2) + 4, 'pop', 0.3], // mustard flower
	[wd('mustard', 9), 'stamp', 0.6], // FREE FROM ARGEMONE OIL
	[T.single - 8, 'riser', 0.3],
	...[0, 1, 2, 3].map((i) => [T.single + 4 + i * 4 + 2, 'land', 0.4] as [number, Sfx, number]),
	[wd('single', 7), 'scribble', 0.28], // nothing blended in
	[T.cta - 14, 'whoosh', 0.4], // bottles gather
	...[0, 1, 2, 3].map((i) => [T.cta - 4 + i * 4 + 4, 'land', 0.38] as [number, Sfx, number]),
	[wd('cta', 8), 'scribble', 0.22], // CTA writes on
];

// Absolute frames where a word is actually being spoken (padded 2 frames each side).
const SPEECH: [number, number][] = VO_LINES.flatMap((k) =>
	VO[k].words.map((w) => [T[k] + Math.floor(w.start * 30) - 2, T[k] + Math.ceil(w.end * 30) + 2] as [number, number]),
);
const speaking = (abs: number) => SPEECH.some(([a, b]) => abs >= a && abs <= b);

const DUCK: Record<Sfx, number> = {scribble: 0.3, whoosh: 0.45, riser: 0.45, tick: 0.65, pop: 0.65, drop: 0.7, land: 0.8, stamp: 0.85};

export const Reel: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill>
			<Paper />
			<Film />
			<Atmos />
			<Captions />

			{VO_LINES.map((k) => (
				<Audio key={k} src={file(`vo/${k}.wav`)} from={T[k]} premountFor={fps} />
			))}
			{CUES.map(([at, s, v], i) => (
				<Audio key={`${s}-${i}`} src={file(`sfx/${s}.wav`)} from={at} volume={(f) => v * (speaking(at + f) ? DUCK[s] : 1)} premountFor={fps} />
			))}
			{/* MUSIC: added in the finishing pass once Puran picks a Pixabay track.
			<Audio src={file('audio/<track>.mp3')} trimBefore={0} volume={(f) => MUSIC_GAIN[Math.min(f, T.end)]} premountFor={fps} /> */}
		</AbsoluteFill>
	);
};
