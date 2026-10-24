import {loadFont as loadBigShoulders} from '@remotion/google-fonts/BigShoulders';
import {loadFont as loadCaveat} from '@remotion/google-fonts/Caveat';
import {loadFont as loadInstrument} from '@remotion/google-fonts/InstrumentSans';
import {staticFile} from 'remotion';
import {VO} from './vo-timings';

export const ROOT = 'reels/2026-10-10_pusht_cold-pressed-oils';
export const art = (p: string) => staticFile(`${ROOT}/art/${p}`);
export const file = (p: string) => staticFile(`${ROOT}/${p}`);

export const display = loadBigShoulders('normal', {weights: ['700', '800', '900'], subsets: ['latin']}).fontFamily;
export const sans = loadInstrument('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;
// Hand notes: a pencil margin note in a farm ledger.
export const hand = loadCaveat('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;

// Pusht Organic — Brand Bible canonical tokens (remotion-reels §5) + working neutrals for a
// warm golden-hour farm world. Forest green anchors, wheat gold the signature pour accent,
// an earthy terracotta seal for the trust stamp (Pusht has no candy red in its palette).
export const C = {
	forest: '#1A5C1A',
	leaf: '#2E8B2E',
	gold: '#8B6914', // wheat gold — pour ribbons + highlighter
	ink: '#13340F', // deep forest for display type
	cream: '#EFE7C8',
	paper: '#F7F1DC',
	soil: '#6B4A2A', // earthy brown — hand notes
	seal: '#9C3B1B', // warm terracotta — the FREE FROM ARGEMONE stamp
	// per-oil page tints, sampled from each pack's own label colour, softened for paper
	ground: '#EAC79A', // groundnut peach
	sun: '#F3C772', // sunflower orange-gold
	sesame: '#C6E3CE', // white sesame mint
	mustard: '#EFDD83', // black mustard yellow
	// pour-ribbon colours, sampled from each oil itself
	oilGround: '#E2A52C',
	oilSun: '#F2D46A',
	oilSesame: '#B23A1E',
	oilMustard: '#8A5A17',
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
	['four', 16],
	['ground', 14],
	['sun', 12],
	['sesame', 12],
	['mustard', 14],
	['single', 16],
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
	t.end = cursor + 60; // CTA hold
	return t;
})();

/** Absolute frame where word i of a line starts being spoken. */
export const wd = (k: Line, i: number) => T[k] + Math.round(VO[k].words[Math.min(i, VO[k].words.length - 1)].start * FPS);
export const lineEnd = (k: Line) => T[k] + Math.ceil(VO[k].duration * FPS);
