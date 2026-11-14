import {loadFont as loadSerif} from '@remotion/google-fonts/DMSerifDisplay';
import {loadFont as loadTight} from '@remotion/google-fonts/InterTight';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-11-08_healthfields_diwali-tea-range';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// DM Serif Display for the warm apothecary lines, Inter Tight for caps + CTA.
export const serif = loadSerif('normal', {subsets: ['latin']}).fontFamily;
loadSerif('italic', {subsets: ['latin']});
export const tight = loadTight('normal', {weights: ['500', '600', '800', '900'], subsets: ['latin']}).fontFamily;

// Health Fields canonical tokens (Brand Bible) + warm Diwali accents.
export const C = {
	teal: '#1A6B5A',
	tealDeep: '#0C352C',
	leaf: '#2E8B57',
	red: '#C0392B',
	mint: '#CDEBE0',
	ivory: '#F7ECD6',
	cream: '#F5F2E8',
	gold: '#E7CF9C',
	goldWarm: '#F0C878',
	ink: '#12201C',
	white: '#FFFFFF',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const FPS = 30;

// 1080 x 1920. Instagram chrome covers top ~10%, bottom ~20%, right ~12%.
export const SAFE = {top: 150, left: 70, rightInset: 150, bottom: 1540};
