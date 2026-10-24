import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, useVideoConfig} from 'remotion';
import {Film} from './Film';
import {Captions} from './Kit';
import {T, WORD, shared} from './theme';
import {VO} from '../vo-timings';
import {World} from './World';

export const CAVEMAN_SINGHADA_V2_DURATION = T.end;

type Sfx = 'whoosh' | 'tick' | 'pop' | 'stamp' | 'drop' | 'riser' | 'scribble' | 'land';

// Cue sheet: every visual hit has a sound. VO is the dominant channel; SFX sit under it.
const CUES: [number, Sfx, number][] = [
	[WORD.four - 1, 'tick', 0.35],
	[38, 'whoosh', 0.45], // pack falls
	[50, 'land', 0.6],
	[WORD.cookies - 2, 'whoosh', 0.4], // cookie burst
	[86, 'pop', 0.35], // clock collapses to a drop
	[103, 'drop', 0.6], // drop hits the pond
	[WORD.pond - 6, 'whoosh', 0.25],
	[WORD.field + 8, 'scribble', 0.35], // strike-through
	[170, 'riser', 0.3], // dive into the nut
	[T.what, 'land', 0.45],
	[WORD.waterChestnut + 8, 'scribble', 0.3],
	[248, 'whoosh', 0.3], // split reveal
	[WORD.north + 2, 'scribble', 0.32],
	[WORD.standing - 6, 'scribble', 0.28],
	[342, 'riser', 0.32], // white swell
	[WORD.dried - 2, 'tick', 0.32],
	[WORD.milled - 4, 'scribble', 0.25],
	[WORD.milled + 6, 'pop', 0.35], // flour rises
	[WORD.milled + 9, 'whoosh', 0.2], // powder puff
	[T.blend, 'whoosh', 0.3],
	[480, 'scribble', 0.28], // the plus
	[498, 'pop', 0.35], // sorghum lands
	[524, 'whoosh', 0.38], // gather
	[538, 'pop', 0.4], // cookie born
	[WORD.gluten, 'stamp', 0.75],
	[WORD.fourSeeds - 2, 'whoosh', 0.25],
	[WORD.sesame - 6, 'whoosh', 0.22],
	[WORD.sesame + 2, 'pop', 0.3],
	[WORD.sunflower - 6, 'whoosh', 0.22],
	[WORD.sunflower + 2, 'pop', 0.3],
	[WORD.watermelon - 6, 'whoosh', 0.22],
	[WORD.watermelon + 2, 'pop', 0.3],
	[WORD.pumpkin - 6, 'whoosh', 0.22],
	[WORD.pumpkin + 2, 'pop', 0.3],
	[700, 'whoosh', 0.3],
	[704, 'whoosh', 0.3], // cookie steps aside
	[WORD.butter - 4, 'pop', 0.4], // butter lands
	[WORD.noPalm - 2, 'tick', 0.3],
	[WORD.oil, 'scribble', 0.35], // palm oil struck out
	[806, 'whoosh', 0.38], // everything gathers into the pack
	[T.cta + 6, 'land', 0.65],
	[WORD.sixtyTwo, 'whoosh', 0.3], // tag swings in
	[WORD.shop, 'scribble', 0.22],
];

const VO_LINES = ['hook', 'pond', 'what', 'flour', 'blend', 'seeds', 'butter', 'cta'] as const;

// Absolute frames where a word is actually being spoken (padded 2 frames each side).
const SPEECH: [number, number][] = VO_LINES.flatMap((k) =>
	VO[k].words.map((w) => [T[k] + Math.floor(w.start * 30) - 2, T[k] + Math.ceil(w.end * 30) + 2] as [number, number]),
);
const speaking = (abs: number) => SPEECH.some(([a, b]) => abs >= a && abs <= b);

// How far each effect dips while a word is spoken. Hissy, consonant-masking sounds
// (scribble, whoosh, riser) dip hardest; low thuds barely move.
const DUCK: Record<Sfx, number> = {scribble: 0.3, whoosh: 0.45, riser: 0.45, tick: 0.65, pop: 0.65, drop: 0.7, land: 0.8, stamp: 0.85};

// Music bed — "Percussion" by Kulakovka (Pixabay Content License, see audio/LICENSE-music.txt).
// Track is -14.2 LUFS; VO lines are -16.4. Under a spoken word the bed sits ~12 dB below
// the voice, between lines ~6 dB below, with a 6-frame ramp so it breathes rather than pumps.
const MUSIC = {under: 0.18, between: 0.42, ramp: 6};
const MUSIC_GAIN: number[] = new Array(T.end + 1).fill(0).map((_, f) => {
	let d = Infinity;
	for (const [a, b] of SPEECH) d = Math.min(d, f < a ? a - f : f > b ? f - b : 0);
	const duck = MUSIC.under + (MUSIC.between - MUSIC.under) * Math.min(1, d / MUSIC.ramp);
	const fadeIn = Math.min(1, f / 14);
	const fadeOut = f < 905 ? 1 : Math.max(0, 1 - (f - 905) / (T.end - 905));
	return duck * fadeIn * fadeOut;
});

export const Reel: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill>
			<World />
			<Film />
			<Captions />
			{/* logo: top-centre, always on black (Brand Bible) */}
			<Img src={shared('logo.png')} style={{position: 'absolute', left: (1080 - 176) / 2, top: 64, width: 176, height: 98}} />

			<Audio
				src={shared('audio/kulakovka-percussion-266618.mp3')}
				from={0}
				volume={(f) => MUSIC_GAIN[Math.min(f, T.end)]}
				premountFor={fps}
			/>
			{VO_LINES.map((k) => (
				<Audio key={k} src={shared(`vo/${k}.wav`)} from={T[k]} premountFor={fps} />
			))}
			{CUES.map(([at, s, v], i) => (
				<Audio
					key={`${s}-${i}`}
					src={shared(`sfx/${s}.wav`)}
					from={at}
					volume={(f) => v * (speaking(at + f) ? DUCK[s] : 1)}
					premountFor={fps}
				/>
			))}
		</AbsoluteFill>
	);
};
