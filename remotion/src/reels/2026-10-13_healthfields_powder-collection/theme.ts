import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {Easing, interpolate, staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-13_healthfields_powder-collection';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Heavy geometric caps, same family the reference sets its claims in.
export const font = loadMontserrat('normal', {weights: ['700', '800', '900'], subsets: ['latin']}).fontFamily;

export const W = 1080;
export const H = 1920;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const pop = Easing.bezier(0.34, 1.56, 0.64, 1);

export const t01 = (f: number, a: number, b: number, easing = easeOut) =>
	interpolate(f, [a, b], [0, 1], {...clamp, easing});

// Health Fields canonical ink + a pastel world pulled from the three cans
// (moringa sage, triphala butter/olive, ashwagandha peach/clay) and HF sky blue.
export const C = {
	ink: '#003C32', // deep teal, all claim type
	teal: '#1A6B5A',
	red: '#C0392B',
	leaf: '#2E8B57',
	white: '#FFFFFF',
	mint: '#CDEBDD',
	peach: '#F4CFAE',
	butter: '#F4ECB8',
	sage: '#BFE0B0',
	sand: '#F3E1BF',
	clay: '#EBC3B0',
	sky: '#BFDDE8',
	cream: '#F5F2E8',
};

export type PackKey = 'moringa' | 'triphala' | 'ashwagandha';
export const PACK_RATIO = 681 / 1175; // width / height of the cut-outs
export const KEYS: PackKey[] = ['moringa', 'triphala', 'ashwagandha'];
