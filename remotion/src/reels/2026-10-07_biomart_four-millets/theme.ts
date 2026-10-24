import {loadFont as loadBaloo} from '@remotion/google-fonts/Baloo2';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-07_biomart_four-millets';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

export const display = loadBaloo('normal', {weights: ['700', '800'], subsets: ['latin']}).fontFamily;
export const sans = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Frame geometry. 1080x1920, ring assembly sits above the IG caption bar.
export const W = 1080;
export const H = 1920;
export const CX = 540;
export const CY = 990;

// Ring radii, outward from the centre.
export const R_DISC = 300; // solid light disc the pack rises out of
export const R_HAIR = [386, 398, 410]; // thin concentric hairlines
export const R_FIELD = 420; // large mid-tone circle behind the hairlines
export const R_ARC = 460; // baseline radius for the curved type

export type Palette = {
	deep: string; // full-bleed background
	mid: string; // large circle behind the hairlines
	light: string; // inner disc
	ink: string; // type that sits on `light`
	type: string; // type that sits on `deep`
};

export type Beat = {
	key: string;
	from: number;
	durationInFrames: number;
	pal: Palette;
	/** Arc headline over the top of the ring. No trailing dots (NO DOTS RULE). */
	arc?: string;
	/** Small label under the ring. */
	sub?: string;
	/** Pack cut-out filename, relative to the reel's public folder. */
	pack?: string;
	/** Grain disc basename; three discs are expected, `${grain}-1..3.png`. */
	grain?: string;
};

// Palettes are derived from each grain's own colour, pushed to poster
// saturation. Biomart forest green bookends the reel on the hook and CTA beats.
const BIOMART: Palette = {deep: '#11662E', mid: '#1B8A3E', light: '#E8F5EC', ink: '#0C4520', type: '#E8F5EC'};
const RAGI: Palette = {deep: '#8C3A20', mid: '#A4482A', light: '#F2C9A4', ink: '#4A1C0C', type: '#FBE4CE'};
const JOWAR: Palette = {deep: '#A8781F', mid: '#C08F27', light: '#F7E7C0', ink: '#4A3306', type: '#FDF2D8'};
const BAJRA: Palette = {deep: '#3E5C5A', mid: '#4B6F6C', light: '#DCE9E4', ink: '#17302E', type: '#ECF5F1'};
const BROWNTOP: Palette = {deep: '#5E6224', mid: '#71762C', light: '#E6E8BE', ink: '#272A07', type: '#F3F4DA'};

export const BEATS: Beat[] = [
	{key: 'hook', from: 0, durationInFrames: 72, pal: BIOMART},
	{key: 'ragi', from: 72, durationInFrames: 108, pal: RAGI, arc: 'RAGI', sub: 'FINGER MILLET', pack: 'packs/ragi-src.png', grain: 'ragi'},
	{key: 'jowar', from: 180, durationInFrames: 114, pal: JOWAR, arc: 'JOWAR', sub: 'SORGHUM MILLET', pack: 'packs/jowar-src.png', grain: 'jowar'},
	{key: 'bajra', from: 294, durationInFrames: 108, pal: BAJRA, arc: 'BAJRA', sub: 'PEARL MILLET', pack: 'packs/bajra-src.png', grain: 'bajra'},
	{key: 'browntop', from: 402, durationInFrames: 111, pal: BROWNTOP, arc: 'BROWNTOP', sub: 'MAKRA MILLET', pack: 'packs/browntop-src.png', grain: 'browntop'},
	{key: 'cta', from: 513, durationInFrames: 93, pal: BIOMART},
];

export const TOTAL = 606;

/** Fixed strapline that wraps the bottom of the ring on every millet beat. */
export const STRAPLINE = 'CERTIFIED ORGANIC WHOLE GRAIN';

/** Pack cut-outs are all the same Pusht pouch shape. */
export const PACK_RATIO = 941 / 1341;

/** Voiceover start, in frames from the top of each beat. */
export const VO_OFFSET: Record<string, number> = {
	hook: 12,
	ragi: 15,
	jowar: 15,
	bajra: 15,
	browntop: 15,
	cta: 12,
};

/**
 * Music bed level for a given frame: ducked under each spoken line, lifted
 * between them, with a fade in at the open and out at the close.
 * VO windows are derived from the generated timings so regenerating the
 * voiceover re-ducks the music automatically.
 */
export const MUSIC_BASE = 0.46;
export const MUSIC_DUCKED = 0.16;
const DUCK_RAMP = 6; // frames to slide between the two levels
const PRE_ROLL = 4; // start ducking just before the voice comes in

export const musicVolume = (
	frame: number,
	fps: number,
	windows: {start: number; end: number}[],
): number => {
	let level = MUSIC_BASE;
	for (const w of windows) {
		const a = w.start - PRE_ROLL;
		const b = w.end;
		if (frame >= a - DUCK_RAMP && frame <= b + DUCK_RAMP) {
			let d: number;
			if (frame < a) d = (frame - (a - DUCK_RAMP)) / DUCK_RAMP;
			else if (frame > b) d = 1 - (frame - b) / DUCK_RAMP;
			else d = 1;
			const ducked = MUSIC_BASE + (MUSIC_DUCKED - MUSIC_BASE) * Math.max(0, Math.min(1, d));
			level = Math.min(level, ducked);
		}
	}
	const fadeIn = Math.min(1, frame / (fps * 0.8));
	const fadeOut = Math.min(1, (TOTAL - frame) / (fps * 1.0));
	return level * Math.max(0, fadeIn) * Math.max(0, fadeOut);
};
