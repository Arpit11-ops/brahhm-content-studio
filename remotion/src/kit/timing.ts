import {Easing, interpolate} from 'remotion';

/**
 * Shared motion vocabulary (ported from arup-motion-studio/src/motion + core).
 * One house easing so every reel moves with the same feel.
 */

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** House ease-out: fast start, long soft landing (expo-out feel). */
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
/** Accelerating exit (power3.in) for things leaving frame. */
export const EASE_IN = Easing.bezier(0.55, 0.055, 0.675, 0.19);

/** 0 → 1 between two frames on the house ease. */
export const reveal = (frame: number, start: number, end: number): number =>
	interpolate(frame, [start, end], [0, 1], {...clamp, easing: EASE_OUT});

/** A small vertical settle (24px → 0) for blocks landing into place. */
export const settle = (frame: number, start: number, end: number, px = 24): number =>
	interpolate(frame, [start, end], [px, 0], {...clamp, easing: EASE_OUT});

/** Seconds → frames at a given fps. */
export const secToFrames = (s: number, fps = 30): number => Math.round(s * fps);

/**
 * Deterministic PRNG (LCG). Use for particle fields, crumbs, scatter layouts —
 * never Math.random(), which differs per render thread and causes flicker.
 */
export const seededRandom = (seed: number) => {
	let state = seed >>> 0;
	return () => {
		state = (1664525 * state + 1013904223) >>> 0;
		return state / 4294967296;
	};
};
