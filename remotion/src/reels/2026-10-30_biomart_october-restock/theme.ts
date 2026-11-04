import {loadFont as loadSerif} from '@remotion/google-fonts/DMSerifDisplay';
import {loadFont as loadTight} from '@remotion/google-fonts/InterTight';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-30_biomart_october-restock';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Vox explainer type system: a serif for headings (Vox's own titles are serif),
// a heavy italic grotesk for the giant caps and labels.
export const serif = loadSerif('normal', {subsets: ['latin']}).fontFamily;
loadSerif('italic', {subsets: ['latin']});
export const tight = loadTight('normal', {weights: ['500', '600', '800', '900'], subsets: ['latin']}).fontFamily;
loadTight('italic', {weights: ['800', '900'], subsets: ['latin']});

// Biomart canonical tokens (Brand Bible). Market green replaces Vox yellow as
// the highlighter; organic gold is the second accent.
export const C = {
	green: '#1B8A3E',
	greenSoft: '#BFE3C9',
	gold: '#8B6427',
	goldSoft: '#E7CF9C',
	ivory: '#FBF5E6',
	ink: '#1A1A1A',
	grid: 'rgba(27, 138, 62, 0.07)',
	ghost: 'rgba(26, 26, 26, 0.38)',
	white: '#FFFFFF',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const FPS = 30;

// 1080 x 1920. Instagram chrome covers the top ~10%, bottom ~20%, right ~12%.
export const SAFE = {
	subtitleY: 1418,
};

// Cut-out native sizes (rembg). Every pack is scaled uniformly from these.
export const PACK = {
	peanut: {w: 943, h: 1343},
	jaggery: {w: 1283, h: 1797},
	corn: {w: 1285, h: 1799},
	cinnamon: {w: 532, h: 753},
	clove: {w: 531, h: 753},
	pepper: {w: 531, h: 752},
} as const;

export type PackKey = keyof typeof PACK;

export const packH = (k: PackKey, w: number) => (w * PACK[k].h) / PACK[k].w;
