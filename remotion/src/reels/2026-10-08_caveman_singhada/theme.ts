import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-08_caveman_singhada';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Vox Creative explainer type system: one heavy condensed display face that
// assembles word by word, one neutral sans for labels and the VO subtitle.
export const display = loadAnton('normal', {subsets: ['latin']}).fontFamily;
export const sans = loadInter('normal', {weights: ['400', '500', '600', '700'], subsets: ['latin']}).fontFamily;

// Caveman canonical brand tokens (Brand Bible) + the Vox cream ground.
export const C = {
	red: '#BE1A1A',
	redDeep: '#8B0000',
	ink: '#1A0A00',
	white: '#FFFFFF',
	// Vox-style flat paper ground, warmed toward the Singhada pack's amber world.
	cream: '#F2E9DB',
	amber: '#F0B429',
	pond: '#9FB8A8',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);

// 1080 x 1920. Instagram chrome: avoid the bottom ~20% and top ~10%.
// Per the reel-text safe-zone rule, no baked text is bottom-anchored — the VO
// subtitle sits just above the lower third instead of at the very bottom.
export const SAFE = {
	top: 192,
	bottom: 1536,
	subtitleY: 1400,
};

// Cut-out native sizes (after rembg), used to keep every scale uniform so the
// pack is never stretched or skewed.
export const SIZE = {
	pack: {w: 833, h: 364},
	cookies: {w: 275, h: 370},
	chestnuts: {w: 406, h: 244},
};
