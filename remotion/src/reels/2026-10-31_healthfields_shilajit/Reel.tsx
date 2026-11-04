import {CameraMotionBlur} from '@remotion/motion-blur';
import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Captions, Finish, Leak} from './Kit';
import {S1Hook, S2Where, S3Purify, S5Jar, S6How, S7Cta, SpatulaCarry} from './Scenes';
import {SFX} from './sfx-peaks';
import {ACCENT, CUT, END, FPS, MUSIC_OFFSET, MUSIC_TRIM, T, file, wd} from './theme';
import {VO} from './vo-timings';

export const HF_SHILAJIT_DURATION = END;

type Sfx = keyof typeof SFX;

/* Cue sheet: [event frame, sound, gain]. The sound is placed so its measured PEAK lands
   on the event (not its file start). Every visual hit has a sound; VO stays dominant. */
const LAND1 = 10;
const CUES: [number, Sfx, number][] = [
	// 1 hook
	[LAND1, 'thud', 0.9],
	[LAND1 + 1, 'dust', 0.35],
	[wd('hook', 6), 'glint', 0.32],
	[wd('hook', 6) + 6, 'drip', 0.4],
	[wd('hook', 4), 'tick', 0.25],
	[CUT.where - 2, 'whoosh', 0.42],
	// 2 where
	[CUT.where, 'whoosh_up', 0.36], // peaks on the cut, clear of "Himalayan shilajit"
	[wd('where', 0) - 2, 'slide', 0.25],
	[wd('where', 0) + 2, 'tick', 0.3],
	[wd('where', 4), 'tick', 0.3],
	[wd('where', 8), 'tick', 0.34],
	[wd('where', 8) + 18, 'drip', 0.35],
	[CUT.raw - 2, 'whoosh', 0.45],
	// 3 raw
	[CUT.raw + 4, 'press', 0.45],
	[T.raw - 2, 'slide', 0.25],
	[wd('raw', 2), 'lens', 0.45],
	[wd('raw', 4) + 4, 'crackle', 0.35],
	[wd('raw', 4) + 2, 'tick', 0.28],
	// 4 clean
	[wd('clean', 3), 'zip', 0.42],
	[wd('clean', 3) + 10, 'patter', 0.4],
	[wd('clean', 3) + 3, 'tick', 0.25],
	[wd('clean', 6) + 12, 'pour', 0.5],
	[wd('clean', 7) + 6, 'whoosh', 0.4],
	// 5 jar
	[ACCENT.jar - 3, 'whoosh', 0.38],
	[ACCENT.jar, 'clink', 0.55],
	[ACCENT.jar + 1, 'thud', 0.35],
	[ACCENT.jar + 12, 'glint', 0.3],
	[wd('stays', 3), 'tick', 0.3],
	[wd('stays', 6), 'tick', 0.3],
	[wd('none', 1), 'press', 0.6],
	[wd('none', 3), 'press', 0.6],
	[CUT.how - 6, 'whoosh', 0.4],
	// 6 how
	[CUT.how + 4, 'scrape', 0.4],
	[wd('how', 2) + 4, 'tick', 0.28],
	[ACCENT.water - 12, 'whoosh', 0.3],
	[ACCENT.water, 'plip', 0.7],
	[ACCENT.water + 8, 'swirl', 0.35],
	[wd('how', 6), 'tick', 0.26],
	[wd('how', 8), 'tick', 0.26],
	[wd('how', 10), 'tick', 0.26],
	[wd('dose', 0), 'slide', 0.25],
	[wd('dose', 5), 'tick', 0.28],
	// 7 cta
	[CUT.cta, 'swirl', 0.4],
	[wd('cta', 0) + 8, 'glint', 0.28],
	[ACCENT.cta, 'chime', 0.5],
];

const LINES = Object.keys(T) as (keyof typeof T)[];
const SPEECH: [number, number][] = LINES.flatMap((k) =>
	VO[k].words.map((w) => [T[k] + Math.floor(w.start * FPS) - 2, T[k] + Math.ceil(w.end * FPS) + 2] as [number, number]),
);
const speaking = (abs: number) => SPEECH.some(([a, b]) => abs >= a && abs <= b);
const DUCK: Partial<Record<Sfx, number>> = {whoosh: 0.28, whoosh_up: 0.25, swirl: 0.28, riser: 0.25, slide: 0.3, patter: 0.35, crackle: 0.35, zip: 0.35, pour: 0.4, dust: 0.3, air: 0.4, glint: 0.5, chime: 0.6};

// Music: "The Investigation" (RomanSenykMusic, Pixabay Content License, see audio/LICENSE-music.txt).
// ~12 dB under words, ~6 dB under between lines, 6-frame ramps, fade out over the final hold.
const MUSIC = {under: 0.17, between: 0.46, ramp: 6};
const FADE_OUT = END - 42;
const MUSIC_GAIN: number[] = new Array(END + 1).fill(0).map((_, f) => {
	let d = Infinity;
	for (const [a, b] of SPEECH) d = Math.min(d, f < a ? a - f : f > b ? f - b : 0);
	const duck = MUSIC.under + (MUSIC.between - MUSIC.under) * Math.min(1, d / MUSIC.ramp);
	const fadeOut = f < FADE_OUT ? 1 : Math.max(0, 1 - (f - FADE_OUT) / (END - FADE_OUT));
	return duck * fadeOut;
});

/* Motion blur only where the camera is actually moving fast (it multiplies render cost). */
const FAST: [number, number][] = [
	[CUT.where - 16, CUT.where + 8],
	[CUT.raw - 12, CUT.raw + 6],
	[wd('clean', 7), CUT.jar + 4],
	[ACCENT.jar - 12, ACCENT.jar + 2],
	[CUT.how - 14, CUT.how + 8],
	[ACCENT.water - 8, ACCENT.water + 2],
	[CUT.cta - 20, CUT.cta + 10],
];

const Picture: React.FC = () => (
	<>
		<S1Hook />
		<S2Where />
		<S3Purify />
		<S5Jar />
		<S6How />
		<SpatulaCarry />
		<S7Cta />
	</>
);

const Film: React.FC = () => {
	const f = useCurrentFrame();
	const fast = FAST.some(([a, b]) => f >= a && f <= b);
	return fast ? (
		<CameraMotionBlur samples={6} shutterAngle={200}>
			<Picture />
		</CameraMotionBlur>
	) : (
		<Picture />
	);
};

export const HFShilajitReel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: '#06201C'}}>
			<Film />
			<Leak at={ACCENT.jar - 4} dur={26} strength={0.28} />
			<Leak at={CUT.cta - 6} dur={30} strength={0.3} />
			<Captions hideFrom={CUT.cta - 4} />
			<Finish />

			{/* VO: dominant channel */}
			{LINES.map((k) => (
				<Sequence key={k} from={T[k]} durationInFrames={Math.ceil(VO[k].duration * FPS) + 6} name={`VO ${k}`}>
					<Audio src={file(`vo/${k}.wav`)} volume={1} />
				</Sequence>
			))}

			{/* music bed */}
			{/* music bed, offset by whole beats so its phrase lift lands on the jar (see theme.ts) */}
			<Sequence from={Math.max(0, Math.round(MUSIC_OFFSET * FPS))} name="music">
				<Audio
					src={file('audio/the-investigation.mp3')}
					trimBefore={Math.round(MUSIC_TRIM * FPS)}
					volume={(mf) => MUSIC_GAIN[Math.min(MUSIC_GAIN.length - 1, mf + Math.max(0, Math.round(MUSIC_OFFSET * FPS)))] ?? 0}
				/>
			</Sequence>

			{/* altitude air under the crane */}
			<Sequence from={CUT.where - 6} durationInFrames={CUT.raw - CUT.where + 20} name="air bed">
				<Audio src={file('sfx/air.wav')} volume={(mf) => 0.3 * Math.min(1, mf / 20) * Math.min(1, (CUT.raw - CUT.where + 20 - mf) / 20) * (speaking(CUT.where - 6 + mf) ? 0.6 : 1)} />
			</Sequence>

			{/* SFX, peak-aligned */}
			{CUES.map(([at, s, g], i) => {
				const from = at - Math.round(SFX[s].peak * FPS);
				const dur = Math.ceil(SFX[s].dur * FPS) + 2;
				return (
					<Sequence key={i} from={Math.max(0, from)} durationInFrames={dur} name={`sfx ${s}`}>
						<Audio src={file(`sfx/${s}.wav`)} volume={(mf) => g * (speaking(Math.max(0, from) + mf) ? (DUCK[s] ?? 0.6) : 1)} />
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};
