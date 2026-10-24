import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {Easing, interpolate, staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-16_biomart_navratri-5-essentials';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Clean premium-marketplace sans — one family, weighted for hierarchy (CTA uses the same family).
export const font = loadPoppins('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin', 'devanagari']}).fontFamily;

export const W = 1080;
export const H = 1920;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const pop = Easing.bezier(0.34, 1.56, 0.64, 1);

export const t01 = (f: number, a: number, b: number, easing = easeOut) =>
	interpolate(f, [a, b], [0, 1], {...clamp, easing});
export const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

// Biomart canonical world (from the Brand Bible tokens) + a festive marigold gold that still
// lives in the green+gold family. Only type and small accents use the contrasting gold.
export const C = {
	forest: '#1B8A3E', // Biomart primary
	deepForest: '#0E5A28',
	gold: '#8B6427', // Organic Gold (type on light)
	marigold: '#E8A72C', // festive gold accent (gold family)
	ivory: '#FBF5E6', // Warm Ivory
	mint: '#E8F5EC', // Mint Cream
	charcoal: '#1A1A1A',
	white: '#FFFFFF',
};

// Each pack is its own cut-out with its own aspect ratio — sized by height, width follows the
// pack's true ratio so nothing is ever stretched (Protocol: pack fidelity).
export type PackKey = 'barnyard' | 'besan' | 'chana' | 'mustard' | 'sona';
export const PACKS: Record<PackKey, {file: string; w: number; h: number}> = {
	barnyard: {file: 'packs/01_hf_barnyard.png', w: 623, h: 881},
	besan: {file: 'packs/02_pusht_besan.png', w: 561, h: 995},
	chana: {file: 'packs/03_pusht_chana.png', w: 756, h: 1077},
	mustard: {file: 'packs/04_hf_mustard.png', w: 243, h: 847},
	sona: {file: 'packs/05_pusht_sona.png', w: 754, h: 1074},
};
