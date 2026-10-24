import {Easing, interpolate, spring} from 'remotion';
import {FPS} from './theme';

// Shared motion vocabulary (after arup-motion-studio's motion/timing primitives).

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Expo-out: fast arrival, long soft settle. The default for anything entering. */
export const expoOut = Easing.bezier(0.16, 1, 0.3, 1);
/** Quint in-out: camera moves and dollies. */
export const camera = Easing.bezier(0.83, 0, 0.17, 1);
/** Hard in: things leaving or falling. */
export const accel = Easing.bezier(0.55, 0, 1, 0.45);

export const lerp = (f: number, a: number, b: number, from: number, to: number, ease = expoOut) =>
	interpolate(f, [a, b], [from, to], {...clamp, easing: ease});

export const ramp = (f: number, a: number, b: number, ease = expoOut) => lerp(f, a, b, 0, 1, ease);

/** Physical spring from a start frame. Bouncy by default — props landing, stamps. */
export const pop = (f: number, start: number, {damping = 11, mass = 0.7, stiffness = 140} = {}) =>
	spring({frame: f - start, fps: FPS, config: {damping, mass, stiffness}});

/** Overdamped spring — confident arrivals with no wobble (type, cards). */
export const glide = (f: number, start: number) =>
	spring({frame: f - start, fps: FPS, config: {damping: 200, mass: 0.6, stiffness: 120}});

/** Idle life: a slow sine float so nothing on screen is ever fully dead. */
export const float = (f: number, amp = 6, period = 90, phase = 0) => Math.sin(((f + phase) / period) * Math.PI * 2) * amp;

/** Deterministic PRNG (LCG) — particles and dust repeat identically every render. */
export const seeded = (seed: number) => {
	let s = seed >>> 0;
	return () => {
		s = (1664525 * s + 1013904223) >>> 0;
		return s / 4294967296;
	};
};

/** Visible window helper with a small fade at both ends (for scene-local layers). */
export const life = (f: number, a: number, b: number, fadeIn = 8, fadeOut = 8) =>
	Math.min(ramp(f, a, a + fadeIn), 1 - ramp(f, b - fadeOut, b));
