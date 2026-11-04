import {Easing, interpolate, spring} from 'remotion';
import {FPS} from './theme';

// Premium motion vocabulary. Restraint is the brief: overdamped settles, overlapping
// staggers, one camera language. No bounce, no shake (awesome-opus5-5 "Taxtello" rules).

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Expo-out: fast arrival, long soft settle. Default for anything entering. */
export const expoOut = Easing.bezier(0.16, 1, 0.3, 1);
/** Quint in-out: camera moves, dollies, cranes. */
export const camera = Easing.bezier(0.83, 0, 0.17, 1);
/** Soft in-out for slow drifts. */
export const sine = Easing.bezier(0.37, 0, 0.63, 1);
/** Hard in: things leaving or falling. */
export const accel = Easing.bezier(0.55, 0, 1, 0.45);

export const lerp = (f: number, a: number, b: number, from: number, to: number, ease = expoOut) =>
	interpolate(f, [a, b], [from, to], {...clamp, easing: ease});
export const ramp = (f: number, a: number, b: number, ease = expoOut) => lerp(f, a, b, 0, 1, ease);

/** Overdamped spring: confident arrival, zero wobble. */
export const glide = (f: number, start: number, stiffness = 110) =>
	spring({frame: f - start, fps: FPS, config: {damping: 200, mass: 0.7, stiffness}});
/** Barely-damped landing for heavy objects: one soft settle, no visible bounce. */
export const land = (f: number, start: number) => spring({frame: f - start, fps: FPS, config: {damping: 26, mass: 1.1, stiffness: 170}});

/** Idle life so nothing on screen is ever fully dead. */
export const float = (f: number, amp = 6, period = 90, phase = 0) => Math.sin(((f + phase) / period) * Math.PI * 2) * amp;

/** Deterministic PRNG: particles repeat identically on every render. */
export const seeded = (seed: number) => {
	let s = seed >>> 0;
	return () => {
		s = (1664525 * s + 1013904223) >>> 0;
		return s / 4294967296;
	};
};

/** Visibility window with soft fades at both ends. */
export const life = (f: number, a: number, b: number, fadeIn = 8, fadeOut = 8) => Math.min(ramp(f, a, a + fadeIn), 1 - ramp(f, b - fadeOut, b));
