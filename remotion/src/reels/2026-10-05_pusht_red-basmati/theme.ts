import {loadFont as loadFraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadCaveat} from '@remotion/google-fonts/Caveat';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-05_pusht_red-basmati';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

export const serif = loadFraunces('normal', {weights: ['600', '700', '900'], subsets: ['latin']}).fontFamily;
export const sans = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;
export const script = loadCaveat('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;

// Pusht canonical brand tokens (from Brand Bible).
export const C = {
  cream: '#F5F0D0',
  creamDeep: '#EDE4B8',
  creamSoft: '#F9F4DD',
  forest: '#1A5C1A',
  leaf: '#2E8B2E',
  gold: '#8B6914',
  goldSoft: '#C4A867',
  burgundy: '#8B2635',
  ink: '#2A1F0E',
  white: '#FFFFFF',
};

export const PACK_RATIO = 448 / 638;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
