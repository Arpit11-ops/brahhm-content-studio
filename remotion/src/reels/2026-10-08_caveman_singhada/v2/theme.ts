import {loadFont as loadBigShoulders} from '@remotion/google-fonts/BigShoulders';
import {loadFont as loadInstrument} from '@remotion/google-fonts/InstrumentSans';
import {loadFont as loadMarker} from '@remotion/google-fonts/PermanentMarker';
import {staticFile} from 'remotion';

export const ROOT = 'reels/2026-10-08_caveman_singhada';
/** v2 generated assets */
export const art = (p: string) => staticFile(`${ROOT}/v2/${p}`);
/** shared with v1: real pack, logo, VO, SFX */
export const shared = (p: string) => staticFile(`${ROOT}/${p}`);

// Display: condensed, heavy, Vox-adjacent but more characterful than Anton.
export const display = loadBigShoulders('normal', {weights: ['700', '800', '900'], subsets: ['latin']}).fontFamily;
export const sans = loadInstrument('normal', {weights: ['400', '500', '600', '700'], subsets: ['latin']}).fontFamily;
// Hand notes — used sparingly, always in Cave Red, reads as drawn on the wall.
export const marker = loadMarker('normal', {subsets: ['latin']}).fontFamily;

// Brand Bible §4 canonical tokens. Dominant palette deep reds, blacks, charcoal; no pastels.
export const C = {
	red: '#BE1A1A',
	crimson: '#8B0000',
	black: '#000000',
	cave: '#1A0A00',
	white: '#FFFFFF',
	// working neutrals inside the cave world
	ink: '#0B0807',
	bone: '#F3EADB',
	ember: '#E8A050', // warm light only — never used as a flat fill
	stone: '#2A221D',
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Instagram chrome. Captions sit above the caption zone, never bottom-anchored.
export const SAFE = {top: 200, bottom: 1536, right: 950, captionY: 1400};

// Beat starts (frames). Every VO line fits inside its slot (checked against vo/timings.json).
export const T = {
	hook: 0,
	pond: 105,
	what: 192,
	flour: 363,
	blend: 454,
	seeds: 584,
	butter: 724,
	cta: 822,
	end: 950,
} as const;

// Absolute frame of each spoken word that drives a reveal (from vo/timings.json).
export const WORD = {
	four: 11,
	seconds: 18,
	pack: 51,
	cookies: 79,
	pond: 140,
	not: 160,
	field: 167,
	singhada: 193,
	waterChestnut: 226,
	north: 269,
	standing: 326,
	dried: 369,
	milled: 395,
	flour: 429,
	caveman: 454,
	blends: 470,
	sorghum: 504,
	neither: 538,
	gluten: 558,
	fourSeeds: 589,
	sesame: 629,
	sunflower: 649,
	watermelon: 670,
	pumpkin: 690,
	real: 736,
	butter: 743,
	noPalm: 761,
	palm: 768,
	oil: 777,
	sixtyTwo: 823,
	rupees: 840,
	shop: 868,
} as const;
