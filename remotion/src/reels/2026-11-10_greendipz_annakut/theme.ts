import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadTight} from '@remotion/google-fonts/InterTight';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-11-10_greendipz_annakut';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Anton = bold condensed display caps (hook, dish names, payoff). Inter Tight = support + counter + CTA.
export const anton = loadAnton('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const tight = loadTight('normal', {weights: ['500', '600', '700', '800', '900'], subsets: ['latin']}).fontFamily;

// greendipz canonical tokens (remotion-reels brand tokens).
export const C = {
	green: '#1FAD10',
	greenDeep: '#0B2E08',
	red: '#CC2229',
	blue: '#2E7FD4',
	mint: '#E9F9E6',
	cream: '#FDF6E9',
	ivory: '#F7ECD6',
	gold: '#F0C878',
	charcoal: '#1A1A1A',
	white: '#FFFFFF',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const FPS = 30;

// 1080 x 1920. IG chrome covers top ~10%, bottom ~20%, right ~12%.
export const SAFE = {top: 160, left: 72, rightInset: 150, bottom: 1540};
