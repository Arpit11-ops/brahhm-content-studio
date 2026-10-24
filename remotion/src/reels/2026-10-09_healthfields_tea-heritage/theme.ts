import {loadFont as loadBigShoulders} from '@remotion/google-fonts/BigShoulders';
import {loadFont as loadCaveat} from '@remotion/google-fonts/Caveat';
import {loadFont as loadInstrument} from '@remotion/google-fonts/InstrumentSans';
import {staticFile} from 'remotion';
import {VO} from './vo-timings';

export const ROOT = 'reels/2026-10-09_healthfields_tea-heritage';
export const art = (p: string) => staticFile(`${ROOT}/art/${p}`);
export const file = (p: string) => staticFile(`${ROOT}/${p}`);

export const display = loadBigShoulders('normal', {weights: ['700', '800', '900'], subsets: ['latin']}).fontFamily;
export const sans = loadInstrument('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;
// Hand notes: a gentle script, like a pencil margin note in a tea ledger.
export const hand = loadCaveat('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;

// Health Fields Brand Bible §4 canonical tokens + working neutrals for a bright paper world.
// Bible: "never dark, moody, dramatic backgrounds". Teal anchors, Organic Red only on badges/stamps.
export const C = {
	teal: '#1A6B5A',
	red: '#C0392B',
	leaf: '#2E8B57',
	sky: '#87CEEB',
	white: '#FFFFFF',
	ink: '#123A31', // deep teal-black for display type
	cream: '#F1E9D6',
	paper: '#FBF7EE',
	// per-tea page tints, sampled from each pack's own ground colour, softened for paper
	dream: '#BFE5EA',
	tulsi: '#F3E39A',
	tummy: '#BFD0F0',
	liv: '#DDD5C6',
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Instagram chrome: captions sit above the caption/audio zone; nothing key in the right 12%.
export const SAFE = {captionY: 1452};

type Line = keyof typeof VO;
const ORDER: [Line, number][] = [
	// [line, gap in frames before it starts]
	['hook', 8],
	['years', 14],
	['four', 18],
	['dream', 18],
	['tulsi', 14],
	['tummy', 14],
	['liv', 16],
	['total', 14],
	['cta', 16],
];

/** Beat starts derived from the VO itself, so re-recording a line re-times the reel. */
export const T = (() => {
	const t = {} as Record<Line | 'end', number>;
	let cursor = 0;
	for (const [k, gap] of ORDER) {
		t[k] = cursor + gap;
		cursor = t[k] + Math.ceil(VO[k].duration * FPS);
	}
	t.end = cursor + 62; // CTA hold
	return t;
})();

/** Absolute frame where word i of a line starts being spoken. */
export const wd = (k: Line, i: number) => T[k] + Math.round(VO[k].words[i].start * FPS);
export const lineEnd = (k: Line) => T[k] + Math.ceil(VO[k].duration * FPS);
