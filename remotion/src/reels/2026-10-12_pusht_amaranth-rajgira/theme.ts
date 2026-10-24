import {staticFile} from 'remotion';
import {VO} from './vo-timings';

// ---------------------------------------------------------------------------
// Pusht Organic — Amaranth (Rajgira) Flour · Navratri reel
// 6 Google Flow (Veo) clips, delogo-cleaned + upscaled to 1080x1920, no audio.
// VO is the dominant channel; a warm acoustic track sits under it, ducked.
// On-screen text is baked into the clips (headline per beat + CTA end-frame).
// ---------------------------------------------------------------------------

export const FPS = 30;
const FOLDER = '2026-10-12_pusht_amaranth-rajgira';
export const file = (p: string) => staticFile(`reels/${FOLDER}/${p}`);

export const VO_OFFSET = 6; // VO starts this many frames into each beat
export const OVERLAP = 8; // crossfade length between clips (frames)

export type BeatKey = 'b1' | 'b2' | 'b3' | 'b4' | 'b5' | 'b6';

type BeatDef = {key: BeatKey; clip: string; dur: number};

// Beat durations (frames @30fps). Each comfortably contains its VO line.
const DEFS: BeatDef[] = [
	{key: 'b1', clip: 'clip1.mp4', dur: 132}, // hook — empty vrat kitchen
	{key: 'b2', clip: 'clip2.mp4', dur: 96}, //  pack + flour pour
	{key: 'b3', clip: 'clip3.mp4', dur: 102}, // knead dough
	{key: 'b4', clip: 'clip4.mp4', dur: 78}, //  cheela on tawa
	{key: 'b5', clip: 'clip5.mp4', dur: 90}, //  vrat plate payoff
	{key: 'b6', clip: 'clip6.mp4', dur: 138}, // end-frame + CTA
];

export type Beat = BeatDef & {
	start: number; // absolute beat start frame
	seqFrom: number; // sequence start (pulled back by OVERLAP for the crossfade)
	seqDur: number; // sequence duration (includes the overlap)
	fadeIn: number; // crossfade / fade-from-black length
};

export const BEATS: Beat[] = (() => {
	let cursor = 0;
	return DEFS.map((d, i) => {
		const start = cursor;
		cursor += d.dur;
		const first = i === 0;
		return {
			...d,
			start,
			seqFrom: first ? 0 : start - OVERLAP,
			seqDur: first ? d.dur : d.dur + OVERLAP,
			fadeIn: first ? 12 : OVERLAP,
		};
	});
})();

export const DURATION = BEATS.reduce((n, b) => n + b.dur, 0); // 636 frames ≈ 21.2s

// Absolute frame windows where a word is actually being spoken (padded 2f each side),
// used to duck the music under the voiceover.
const SPEECH: [number, number][] = BEATS.flatMap((b) =>
	VO[b.key].words.map(
		(w) =>
			[b.start + VO_OFFSET + Math.floor(w.start * FPS) - 2, b.start + VO_OFFSET + Math.ceil(w.end * FPS) + 2] as [
				number,
				number,
			],
	),
);

export const speaking = (abs: number): boolean => SPEECH.some(([a, c]) => abs >= a && abs <= c);
