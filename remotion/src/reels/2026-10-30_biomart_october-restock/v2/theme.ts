import {loadFont as loadTight} from '@remotion/google-fonts/InterTight';
import {staticFile} from 'remotion';

export const FOLDER = 'reels/2026-10-30_biomart_october-restock';
export const asset = (p: string) => staticFile(`${FOLDER}/${p}`);

// One family, pushed hard: Inter Tight 900 italic for every kinetic word.
export const tight = loadTight('normal', {weights: ['600', '800', '900'], subsets: ['latin']}).fontFamily;
loadTight('italic', {weights: ['800', '900'], subsets: ['latin']});

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const FPS = 30;

// Biomart canonical tokens for the hook and the close.
export const BIOMART = {
	green: '#1B8A3E',
	greenDeep: '#11612A',
	gold: '#8B6427',
	goldBright: '#E7B54E',
	ivory: '#FBF5E6',
	ink: '#1A1A1A',
};

/**
 * One colour world per countdown pack. Each background is picked to contrast
 * with its own pack (lime pouch on deep green, yellow corn pouch on cobalt) so
 * the real pack always separates from the field.
 */
export type World = {bg: string; dots: string; rays: string; accent: string; onAccent: string; text: string};

export const WORLDS = {
	peanut: {bg: '#1F5A24', dots: '#2B7330', rays: '#286A2D', accent: '#B7E04A', onAccent: '#163F19', text: '#F4F8E6'},
	jaggery: {bg: '#0D4A3C', dots: '#145E4C', rays: '#125645', accent: '#F5C431', onAccent: '#0D3A2F', text: '#FFF6DA'},
	cinnamon: {bg: '#F6E3C2', dots: '#EBCFA2', rays: '#F0D8B0', accent: '#B5462A', onAccent: '#FFF1DE', text: '#5A2414'},
	clove: {bg: '#F6B5C8', dots: '#EE9DB6', rays: '#F2A8BE', accent: '#5A2349', onAccent: '#FFE3EC', text: '#4A1B3B'},
	pepper: {bg: '#FF7A2F', dots: '#F2681C', rays: '#FF8A45', accent: '#1E1E24', onAccent: '#FFD9C2', text: '#1E1E24'},
	corn: {bg: '#2545B5', dots: '#3155C9', rays: '#2D4FC0', accent: '#FFD33D', onAccent: '#1B347F', text: '#F3F6FF'},
} satisfies Record<string, World>;

// Cut-out native sizes (rembg). Every pack is scaled uniformly from these.
export const PACK = {
	peanut: {w: 943, h: 1343},
	jaggery: {w: 1283, h: 1797},
	corn: {w: 1285, h: 1799},
	cinnamon: {w: 532, h: 753},
	clove: {w: 531, h: 753},
	pepper: {w: 531, h: 752},
} as const;

export type PackKey = keyof typeof PACK;

export const packH = (k: PackKey, w: number) => (w * PACK[k].h) / PACK[k].w;
