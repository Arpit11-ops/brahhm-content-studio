import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadSerif} from '@remotion/google-fonts/DMSerifDisplay';
import {loadFont as loadTight} from '@remotion/google-fonts/InterTight';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-11-13_healthfields_ashwagandha-origin';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Anton for the kinetic hero caps, DM Serif Display for the soft editorial line, Inter Tight for small caps + CTA.
export const display = loadAnton('normal', {subsets: ['latin']}).fontFamily;
export const serif = loadSerif('normal', {subsets: ['latin']}).fontFamily;
loadSerif('italic', {subsets: ['latin']});
export const tight = loadTight('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin']}).fontFamily;

// Warm cream origin world (continuous with the earthy clips); HF teal + organic amber as the only accents.
export const C = {
	teal: '#1A6B5A',
	tealDeep: '#0C352C',
	leaf: '#2E8B57',
	amber: '#B5752B',
	cream: '#F5EFE2',
	ivory: '#FBF4E6',
	ink: '#2A2016',
	white: '#FFFFFF',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const FPS = 30;

// 1080 x 1920. Instagram chrome covers top ~10%, bottom ~20%, right ~12%.
export const SAFE = {top: 150, left: 72, rightInset: 150, bottom: 1540};
