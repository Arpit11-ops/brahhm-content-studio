import {Easing, interpolate, staticFile} from 'remotion';
import {loadFont as loadFraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

// Warm editorial pairing (Pusht): Fraunces display serif + Inter for labels/kickers.
export const {fontFamily: FRAUNCES} = loadFraunces();
export const {fontFamily: INTER} = loadInter();

export const FOLDER = '2026-11-24_pusht_cold-pressed-explained';
export const file = (p: string): string => staticFile(`reels/${FOLDER}/${p}`);

export const FPS = 30;

// Pusht canonical tokens (Brand Bible / remotion-reels skill).
export const C = {
  cream: '#F5F0D0', // Cream Ivory — background
  creamDeep: '#E9DFBE',
  forest: '#1A5C1A', // Forest Green — primary text
  leaf: '#2E8B2E', // Leaf Green — accent
  gold: '#8B6914', // Wheat Gold — accent
  goldBright: '#C79A2E',
  ink: '#241F12', // warm near-black body
  grey: '#9A978C', // muted "refined" column
  greyDeep: '#6F6C63',
  white: '#FFFFFF',
} as const;

// rgba helpers for overlays (grid / vignette) without extra deps.
export const forestA = (a: number): string => `rgba(26,92,26,${a})`;
export const goldA = (a: number): string => `rgba(139,105,20,${a})`;

export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const reveal = (frame: number, start: number, end: number): number =>
  interpolate(frame, [start, end], [0, 1], {...clamp, easing: EASE});

export const rise = (frame: number, start: number, end: number, px = 28): number =>
  interpolate(frame, [start, end], [px, 0], {...clamp, easing: EASE});

// Per-scene durations (frames @30fps). Total 660 = 22.0s.
export const SCENES = {
  open: 90, //  0:00–0:03  cold open
  split: 210, // 0:03–0:10  refined vs cold-pressed
  proof: 195, // 0:10–0:16.5  pack + proof
  end: 165, //  0:16.5–0:22  endboard CTA
} as const;

export const REEL_FRAMES = SCENES.open + SCENES.split + SCENES.proof + SCENES.end;
