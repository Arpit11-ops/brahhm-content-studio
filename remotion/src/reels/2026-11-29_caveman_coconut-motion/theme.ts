import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {staticFile} from 'remotion';
import {SPRITES, SpriteSet} from './sprites';
import {VO} from './vo-timings';

export const FOLDER = 'reels/2026-11-29_caveman_coconut-motion';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

export const display = loadAnton('normal', {subsets: ['latin']}).fontFamily;
export const sans = loadInter('normal', {weights: ['600', '800'], subsets: ['latin']}).fontFamily;

// Caveman canonical tokens + a warm coral the painterly background drifts toward (Ref 1 hue drift).
export const C = {
	red: '#BE1A1A',
	crimson: '#8B0000',
	coral: '#E0452C',
	ink: '#1A0A00',
	cream: '#FFF4E4',
	coconut: '#FFFBF4',
	honey: '#F2B544',
	black: '#000000',
};

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);
export const SAFE = {top: 200, bottom: 1530, right: 950};

export const PACK = {w: 692, h: 291};
export const LOGO = {w: 318, h: 166};

export const sprite = (set: SpriteSet, n: number) => {
	const s = SPRITES[set][n - 1];
	return {src: asset(`sprites/${set}/${s.file}`), w: s.w, h: s.h};
};

// Named pieces (indices verified on the labelled contact sheet).
export const S = {
	coconutHalfA: sprite('coconut', 1),
	coconutHalfB: sprite('coconut', 2),
	chunkA: sprite('coconut', 3),
	chunkB: sprite('coconut', 5),
	curlA: sprite('coconut', 4),
	curlB: sprite('coconut', 7),
	curlC: sprite('coconut', 8),
	desiccated: sprite('coconut', 6),
	cookieFlat: sprite('cookies', 1),
	cookieTiltA: sprite('cookies', 2),
	cookieTiltB: sprite('cookies', 3),
	cookieHalfL: sprite('cookies', 4),
	cookieHalfR: sprite('cookies', 5),
	honeyDropBig: sprite('grainhoney', 1),
	milletHeap: sprite('grainhoney', 2),
	milletPinch: sprite('grainhoney', 3),
	honeyDrop: sprite('grainhoney', 4),
	honeyCrown: sprite('grainhoney', 5),
	honeyDropSmall: sprite('grainhoney', 6),
};

export const TYPE_SHADOW = '0 8px 30px rgba(60, 0, 0, 0.5), 0 2px 4px rgba(40, 0, 0, 0.35)';

/* ---------------- timeline, sized from the VO so a new take re-times everything ---------------- */
type Line = keyof typeof VO;
const plan = (lines: Line[], lead: number, gap: number, tail: number) => {
	const starts: number[] = [];
	let t = lead;
	for (const l of lines) {
		starts.push(sec(t));
		t += VO[l].duration + gap;
	}
	return {lines, voStarts: starts, frames: sec(t - gap + tail)};
};

export const BEATS = {
	fly: plan(['l1'], 0.3, 0, 0.3), // Ref 1 fly-through + "When life gives you coconuts"
	fill: plan(['l2'], 0.55, 0, 0.55), // Ref 2 cookie screen-fill that parts into a frame + "make cookies"
	words: plan(['l3', 'l4', 'l5'], 0.2, 0.22, 0.4), // Ref 3 one-word beats with corner ingredients
	hero: plan(['l6', 'l7'], 0.75, 0.3, 0.45), // Ref 1 emergence + Ref 2 orbit + Ref 3 arrow callouts
	cta: plan(['l8'], 0.35, 0, 0.75), // Ref 3 giant pass + CTA, iris closes at the end (Ref 2)
	logo: {lines: [] as Line[], voStarts: [] as number[], frames: sec(1.7)}, // Ref 2 logo on black
};
export type BeatKey = keyof typeof BEATS;
export const ORDER: BeatKey[] = ['fly', 'fill', 'words', 'hero', 'cta', 'logo'];

export const beatStart = (k: BeatKey) => {
	let f = 0;
	for (const o of ORDER) {
		if (o === k) return f;
		f += BEATS[o].frames;
	}
	return f;
};
export const DURATION = ORDER.reduce((s, k) => s + BEATS[k].frames, 0);

export const SPEECH = ORDER.flatMap((k) =>
	BEATS[k].lines.map((l, i) => {
		const s = beatStart(k) + BEATS[k].voStarts[i];
		return [s, s + sec(VO[l].duration)] as const;
	}),
);

/** Frame (inside beat k) at which word w of the beat's line idx is spoken. */
export const wordAt = (k: BeatKey, idx: number, w: number) => {
	const line = BEATS[k].lines[idx];
	const words = VO[line].words;
	return BEATS[k].voStarts[idx] + sec(words[Math.min(w, words.length - 1)].start);
};
