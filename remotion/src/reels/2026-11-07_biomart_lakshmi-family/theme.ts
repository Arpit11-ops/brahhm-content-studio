import {loadFont as loadSerif} from '@remotion/google-fonts/DMSerifDisplay';
import {loadFont as loadTight} from '@remotion/google-fonts/InterTight';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-11-07_biomart_lakshmi-family';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Serif for the warm emotional lines, Inter Tight for punchy caps + CTA.
export const serif = loadSerif('normal', {subsets: ['latin']}).fontFamily;
loadSerif('italic', {subsets: ['latin']});
export const tight = loadTight('normal', {weights: ['500', '600', '800', '900'], subsets: ['latin']}).fontFamily;

// Biomart canonical tokens (Brand Bible) + warm Diwali accents.
export const C = {
	green: '#1B8A3E',
	greenDeep: '#0E3B1E',
	gold: '#8B6427',
	goldSoft: '#E7CF9C',
	goldWarm: '#F0C878',
	ivory: '#FBF5E6',
	cream: '#F7ECD6',
	ink: '#1A1A1A',
	white: '#FFFFFF',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const FPS = 30;

// 1080 x 1920. Instagram chrome covers top ~10%, bottom ~20%, right ~12%.
export const SAFE = {top: 150, left: 70, rightInset: 150, bottom: 1540};
