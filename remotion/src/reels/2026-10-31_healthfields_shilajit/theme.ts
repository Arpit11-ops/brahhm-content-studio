import {loadFont as loadBarlow} from '@remotion/google-fonts/BarlowCondensed';
import {loadFont as loadInstrument} from '@remotion/google-fonts/InstrumentSans';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {staticFile} from 'remotion';
import {VO} from './vo-timings';

export const ROOT = 'reels/2026-10-31_healthfields_shilajit';
export const file = (p: string) => staticFile(`${ROOT}/${p}`);

// Poster typography (T122): cream serif headline with an italic gold emphasis word,
// bold condensed caps for hairline callouts, a clean sans for word-synced captions.
export const serif = loadPlayfair('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;
loadPlayfair('italic', {weights: ['500', '600', '700'], subsets: ['latin']});
export const caps = loadBarlow('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;
export const sans = loadInstrument('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;

// Health Fields Brand Bible §4 canonical teal #1A6B5A + deep teal #003C32 (allowed for
// backgrounds), plus the poster's working neutrals. Bible: never black, never a hard
// spotlight, so every ground is a deep TEAL with a soft diffused glow.
export const C = {
	ink: '#06201C', // deepest edge, still teal (never #000)
	deep: '#0B2B27',
	deep2: '#003C32',
	teal: '#1A6B5A',
	glow: '#2C7A6E',
	mist: '#9CC3B8',
	cream: '#F1E6CF',
	creamDim: 'rgba(241,230,207,0.62)',
	gold: '#C9A45C',
	goldHi: '#E3C57F',
	amber: '#9A5A26',
	resin: '#3A1A08',
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Instagram chrome: nothing key above y≈192, below y≈1536, or right of x≈950.
export const SAFE = {top: 200, bottom: 1520, right: 950, captionY: 1418};

/* ------------------------------------------------------------------ */
/* Beat grid: "The Investigation" (RomanSenykMusic), 156.6 bpm.        */
/* Measured in FILE time: beats at 4.32 + k·0.3831 s, first big phrase */
/* lift at 12.37 s (beat 21). The schedule is derived from the VO      */
/* itself, then the music is offset (whole beats) so that phrase lift  */
/* lands on the jar. Swapping the voice re-times the whole reel.       */
/* ------------------------------------------------------------------ */
export const BEAT = 0.3831;
const FILE_BEAT0 = 4.32;
const FILE_LIFTS = [12.37, 20.79, 28.84]; // the track's measured phrase lifts (all on the grid)

type Line = keyof typeof VO;
const ORDER: Line[] = ['hook', 'where', 'raw', 'clean', 'stays', 'none', 'how', 'dose', 'cta'];
/** Breath before each line's first word (s). Stays gets room for the tilt + jar landing. */
const GAP: Record<Line, number> = {hook: 0, where: 0.3, raw: 0.45, clean: 0.3, stays: 0.9, none: 0.35, how: 0.45, dose: 0.3, cta: 0.55};
const HOOK_SPEECH = 0.44; // first spoken word of the reel (s)
const firstW = (k: Line) => VO[k].words[0].start;
const lastW = (k: Line) => VO[k].words[VO[k].words.length - 1].end;

// pass 1: snap every line's FIRST WORD to the next beat of the provisional (file-phase) grid
const ceilBeat = (sec: number) => FILE_BEAT0 + Math.ceil((sec - FILE_BEAT0) / BEAT - 1e-6) * BEAT;
const SPEECH: Record<Line, number> = {} as Record<Line, number>;
ORDER.forEach((k, i) => {
	SPEECH[k] = i === 0 ? HOOK_SPEECH : ceilBeat(SPEECH[ORDER[i - 1]] + (lastW(ORDER[i - 1]) - firstW(ORDER[i - 1])) + GAP[k]);
});

// pass 2: offset the music by whole beats (grid phase unchanged) so the lift lands ~0.4 s before "What stays"
const wantLift = SPEECH.stays - 0.4;
/** Seconds the music is shifted: > 0 delays its start, < 0 trims its head. */
// use the first lift at/after the jar moment, so the track is already playing from frame 1
const FILE_LIFT = FILE_LIFTS.find((l) => l >= wantLift) ?? FILE_LIFTS[FILE_LIFTS.length - 1];
export const MUSIC_OFFSET = Math.round((wantLift - FILE_LIFT) / BEAT) * BEAT;
const BEAT0 = FILE_BEAT0 + MUSIC_OFFSET; // reel time of the track's first pulse beat
export const MUSIC_TRIM = Math.max(0, -MUSIC_OFFSET); // kept for the <Audio trimBefore>
/** Reel frame of beat k (k may be negative). */
export const beat = (k: number) => Math.round((BEAT0 + k * BEAT) * FPS);
const idx = (sec: number) => (sec - BEAT0) / BEAT;
/** Nearest / previous beat frame to a time in seconds. */
export const onBeat = (sec: number) => beat(Math.round(idx(sec)));
const floorBeat = (sec: number) => beat(Math.floor(idx(sec) + 1e-6));

/** Clip start frame of each VO line (its first word lands on a beat). */
export const T = (() => {
	const t = {} as Record<Line, number>;
	ORDER.forEach((k) => {
		t[k] = Math.round((SPEECH[k] - firstW(k)) * FPS);
	});
	return t;
})();
const at = (k: Line, i: number) => SPEECH[k] - firstW(k) + VO[k].words[Math.min(i, VO[k].words.length - 1)].start;

export const ACCENT = {
	pulse: beat(0),
	jar: Math.round((FILE_LIFT + MUSIC_OFFSET) * FPS), // the track's phrase lift
	water: onBeat(at('how', 6)), // bead hits the water on "warm"
	cta: onBeat(at('cta', 4)), // chime on "Available"
};

/** Scene cuts, every one on a beat, each a breath before its line (carries bridge them). */
export const CUT = {
	hook: 0,
	where: floorBeat(SPEECH.where - 0.25),
	raw: floorBeat(SPEECH.raw - 0.35),
	clean: Math.round(SPEECH.clean * FPS),
	jar: ACCENT.jar - 10, // jar is already falling when the lift hits
	how: floorBeat(SPEECH.how - 0.35),
	cta: floorBeat(SPEECH.cta - 0.35),
};
export const END = T.cta + Math.ceil(VO.cta.duration * FPS) + 48; // 1.6 s settled hold

/** Absolute frame where word i of a line starts being spoken. */
export const wd = (k: Line, i: number) => T[k] + Math.round(VO[k].words[Math.min(i, VO[k].words.length - 1)].start * FPS);
export const wdEnd = (k: Line, i: number) => T[k] + Math.round(VO[k].words[Math.min(i, VO[k].words.length - 1)].end * FPS);
export const lineEnd = (k: Line) => T[k] + Math.ceil(VO[k].duration * FPS);
