import {loadFont as loadBaloo} from '@remotion/google-fonts/Baloo2';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-11-14_caveman_coconut-lunchbox';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Rounded friendly display for the warm Children's-Day tone; Inter for the quiet CTA.
export const display = loadBaloo('normal', {weights: ['600', '700', '800'], subsets: ['latin']}).fontFamily;
export const sans = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;

// Canonical Caveman tokens (remotion-reels) + warm cream world for the flat-vector look.
export const C = {
  cream: '#FFF6E9',
  caveRed: '#BE1A1A',
  crimson: '#8B0000',
  brown: '#3A2416',
  white: '#FFFFFF',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
