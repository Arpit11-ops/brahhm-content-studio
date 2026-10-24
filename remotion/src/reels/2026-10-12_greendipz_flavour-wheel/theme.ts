import {loadFont as loadLuckiest} from '@remotion/google-fonts/LuckiestGuy';
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {Easing, staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-12_greendipz_flavour-wheel';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// Chunky rounded display caps for the arc text, close to the reference's hand-drawn caps.
export const display = loadLuckiest('normal', {subsets: ['latin']}).fontFamily;
export const sans = loadPoppins('normal', {weights: ['600', '700', '800'], subsets: ['latin']}).fontFamily;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

// greendipz canonical tokens (Brand Bible).
export const BRAND = {
  green: '#1FAD10',
  red: '#CC2229',
  blue: '#2E7FD4',
  mint: '#E9F9E6',
  ink: '#1A1A1A',
  white: '#FFFFFF',
};

// Layout (1080 × 1920). Rings sit high so every text zone clears the Reels UI.
export const CX = 540;
export const CY = 860;
export const R_OUTER = 440; // outermost thin white stripe
export const R_BAND = 400; // deeper-colour band
export const R_DISC = 250; // accent annulus outer edge
export const R_HOLE = 140; // annulus inner hole

export type World = {
  bg: string; // flat screen colour
  band: string; // deeper ring band + hole
  disc: string; // accent annulus
  title: string; // top-arc flavour name colour
};

export type Ingredient = {
  src: string; // file in ing/
  x: number; // resting centre
  y: number;
  size: number; // rendered width
  rot: number; // resting rotation (deg)
  from: [number, number]; // fly-in offset
  front?: boolean; // render in front of the pack
};

export type Sku = {
  key: string;
  pack: string; // file in packs/
  packH: number; // rendered pack height (uniform scale only)
  packRatio: number; // width / height of the cut-out
  name: string; // top-arc name
  nameSize: number;
  use: string; // use line from the live product page
  world: World;
  ing: Ingredient[];
};
