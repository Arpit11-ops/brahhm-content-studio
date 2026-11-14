import {loadFont as loadDisplay} from '@remotion/google-fonts/Anton';
import {loadFont as loadBody} from '@remotion/google-fonts/Inter';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-11-06_greendipz_schezwan-dhanteras';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Anton = bold condensed display caps (kinetic headlines). Inter = support lines.
export const display = loadDisplay('normal', {subsets: ['latin']}).fontFamily;
export const body = loadBody('normal', {weights: ['600', '800', '900'], subsets: ['latin']}).fontFamily;

// greendipz canonical tokens (remotion-reels brand tokens).
export const C = {
	green: '#1FAD10',
	greenDeep: '#0B3D08',
	red: '#CC2229',
	mint: '#E9F9E6',
	ink: '#1A1A1A',
	cream: '#FFF6E8',
	white: '#FFFFFF',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const FPS = 30;

// 1080 x 1920. Instagram chrome covers top ~10%, bottom ~20%, right ~12%.
export const SAFE = {top: 170, left: 70, rightInset: 150, bottom: 1540};
