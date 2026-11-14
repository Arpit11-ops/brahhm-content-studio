import {loadFont as loadDisplay} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadBody} from '@remotion/google-fonts/Inter';
import {Easing, staticFile} from 'remotion';

export const FOLDER = 'reels/2026-11-07_biomart_lakshmi-pantry';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Playfair Display = editorial festive serif (hook + payoff). Inter = labels + CTA.
export const serif = loadDisplay('normal', {weights: ['500', '600', '700', '800', '900'], subsets: ['latin']}).fontFamily;
export const sans = loadBody('normal', {weights: ['400', '500', '600', '700', '800'], subsets: ['latin']}).fontFamily;

// Biomart canonical tokens, warmed for a Diwali-eve world. Gold is the hero light accent.
export const C = {
	gold: '#E6B24A',
	goldDeep: '#C8912F',
	goldBright: '#F7D79A',
	green: '#2FA65A',
	cream: '#FBF5E6',
	ivory: '#F3E7C9',
	charcoal: '#140D04',
	white: '#FFFFFF',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// premium ease — cubic-bezier(.16,1,.3,1), the repo's house curve
export const EASE = {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)} as const;

export const FPS = 30;
export const W = 1080;
export const H = 1920;

// Instagram chrome covers top ~10%, bottom ~20%, right ~12%.
export const SAFE = {top: 180, left: 80, right: 940, bottom: 1540};
