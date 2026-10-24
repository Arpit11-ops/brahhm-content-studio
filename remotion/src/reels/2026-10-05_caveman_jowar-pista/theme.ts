import {loadFont as loadGloock} from '@remotion/google-fonts/Gloock';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-05_caveman_jowar-pista';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// High-contrast display serif, matching the reference poster's headline.
export const serif = loadGloock('normal', {subsets: ['latin']}).fontFamily;
export const sans = loadInter('normal', {weights: ['400', '500', '600', '700', '800'], subsets: ['latin']}).fontFamily;

// Caveman canonical brand tokens (Brand Bible).
export const C = {
  red: '#BE1A1A',
  redDeep: '#8B0000',
  black: '#000000',
  ink: '#1A0A00',
  white: '#FFFFFF',
};

export const PACK_RATIO = 322 / 747; // height / width of the cut-out

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
