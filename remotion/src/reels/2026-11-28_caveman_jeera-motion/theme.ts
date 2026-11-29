import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {staticFile} from 'remotion';
import {VO} from './vo-timings';

export const FOLDER = 'reels/2026-11-28_caveman_jeera-motion';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

export const display = loadAnton('normal', {subsets: ['latin']}).fontFamily;
export const sans = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;

// Caveman canonical tokens (Brand Bible) + the warm accents from the studio plates.
export const C = {
	red: '#BE1A1A',
	crimson: '#8B0000',
	ink: '#1A0A00',
	cream: '#F7EBD9',
	honey: '#F2B544',
};

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);

// 1080 x 1920. Instagram chrome: keep text out of the top ~10%, bottom ~20%, right ~12%.
export const SAFE = {top: 200, bottom: 1530};

// Cut-out native sizes — every scale stays uniform so the pack is never stretched.
export const PACK = {w: 693, h: 309};
export const COOKIE = {w: 1139, h: 1074};

// Type shadow that lifts cream type off the red set without a box behind it.
export const TYPE_SHADOW = '0 6px 28px rgba(50, 0, 0, 0.55), 0 2px 4px rgba(40, 0, 0, 0.35)';

/* ---------- Timeline: every beat is sized from its VO line, so a new VO take re-times the reel ---------- */
type Line = keyof typeof VO;
const LEAD = 0.18; // VO starts this far into its beat
const TAIL = 0.42; // breathing room after the line

const beat = (lines: Line[], extra = 0, gap = 0.22) => {
	const starts: number[] = [];
	let t = LEAD;
	for (const l of lines) {
		starts.push(t);
		t += VO[l].duration + gap;
	}
	return {lines, voStarts: starts.map(sec), frames: sec(t - gap + TAIL + extra)};
};

export const BEATS = {
	snap: beat(['l1'], 0.25),
	chai: beat(['l2'], 0.15),
	millet: beat(['l3'], 0.35),
	honey: beat(['l4'], 0.15),
	pack: beat(['l5'], 0.3),
	dunk: beat(['l6', 'l7'], 1.3, 0.28),
};
export type BeatKey = keyof typeof BEATS;
export const ORDER: BeatKey[] = ['snap', 'chai', 'millet', 'honey', 'pack', 'dunk'];

export const beatStart = (k: BeatKey) => {
	let f = 0;
	for (const o of ORDER) {
		if (o === k) return f;
		f += BEATS[o].frames;
	}
	return f;
};
export const DURATION = ORDER.reduce((s, k) => s + BEATS[k].frames, 0);

/** Global [start, end] frames of every spoken line — drives the music ducking. */
export const SPEECH = ORDER.flatMap((k) =>
	BEATS[k].lines.map((l, i) => {
		const s = beatStart(k) + BEATS[k].voStarts[i];
		return [s, s + sec(VO[l].duration)] as const;
	}),
);

/** Frame (inside a beat) at which word `w` of line `idx` is spoken. */
export const wordAt = (k: BeatKey, idx: number, w: number) => {
	const line = BEATS[k].lines[idx];
	const words = VO[line].words;
	return BEATS[k].voStarts[idx] + sec(words[Math.min(w, words.length - 1)].start);
};
