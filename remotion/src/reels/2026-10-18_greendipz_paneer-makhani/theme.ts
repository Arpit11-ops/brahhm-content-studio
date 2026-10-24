import {loadFont as loadLuckiest} from '@remotion/google-fonts/LuckiestGuy';
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {Easing, staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-18_greendipz_paneer-makhani';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Chunky rounded display caps (same family the greendipz flavour-wheel reel uses).
export const display = loadLuckiest('normal', {subsets: ['latin']}).fontFamily;
export const sans = loadPoppins('normal', {weights: ['600', '700', '800'], subsets: ['latin']}).fontFamily;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
export const pop = Easing.bezier(0.34, 1.56, 0.64, 1); // back-out overshoot

// greendipz canonical tokens (Brand Bible).
export const BRAND = {
  green: '#1FAD10',
  greenDeep: '#13790C',
  red: '#CC2229',
  blue: '#2E7FD4',
  mint: '#E9F9E6',
  ink: '#1A1A1A',
  white: '#FFFFFF',
  cream: '#F3E2BE',
  butter: '#F4C430',
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// f01: eased 0->1 ramp between frames a and b.
export const f01 = (frame: number, a: number, b: number, easing = easeOut) =>
  Math.max(0, Math.min(1, easing((Math.max(a, Math.min(b, frame)) - a) / Math.max(1, b - a))));
