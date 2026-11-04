import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Img, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, PackKey, SAFE, asset, packH, serif, tight} from './theme';
import {Basket, Caps, Chai, Ghost, Heading, Highlight, Label, Laddoo, Leader, Pack, Roti, Route, Scribble, Shelf, Subtitle, Swoosh, fade} from './Vox';
import {VO} from './vo-timings';

export const OCTOBER_RESTOCK_DURATION = 800; // 26.7s @ 30fps

// Beat starts. VO line starts sit a few frames into each beat; regenerating
// the VO moves the word timings below automatically, the beat starts do not.
const T = {
	hook: 0,
	shelf: 96,
	laddoo: 220,
	chai: 340,
	roti: 520,
	cta: 630,
	end: OCTOBER_RESTOCK_DURATION,
};

const LINE: Record<keyof typeof VO, number> = {
	hook: T.hook + 8,
	shelf: T.shelf + 10,
	laddoo: T.laddoo + 8,
	chai: T.chai + 8,
	gurtea: T.chai + 115,
	roti: T.roti + 8,
	cta: T.cta + 60,
};

/** Frame a given VO word starts on. */
const at = (k: keyof typeof VO, i: number) => {
	const w = VO[k].words[Math.min(i, VO[k].words.length - 1)];
	return LINE[k] + Math.round(w.start * 30);
};
const lineEnd = (k: keyof typeof VO) => LINE[k] + Math.round(VO[k].duration * 30);

const SUB: Partial<Record<keyof typeof VO, string>> = {
	hook: 'October changes what you cook',
	shelf: 'So six packs go back on the shelf',
	laddoo: 'One. Peanuts and gur, for laddoos',
	chai: 'Two. Cinnamon, clove and black pepper, for the chai',
	gurtea: 'The gur goes in the chai too',
	roti: 'Three. Makki atta, for makki roti',
};

const inRange = (f: number, a: number, b: number) => f >= a && f < b;

// Two-shelf layout shared by the shelf beat and the close. Top shelf holds
// jobs 1 and 3, bottom shelf the chai trio (same pouch, Vox milk-row style).
const SLOT_W = 250;
const SHELF_A = 880;
const SHELF_B = 1330;
const COLS = [95, 415, 735];
const SLOTS: {k: PackKey; left: number; shelf: number}[] = [
	{k: 'peanut', left: COLS[0], shelf: SHELF_A},
	{k: 'jaggery', left: COLS[1], shelf: SHELF_A},
	{k: 'corn', left: COLS[2], shelf: SHELF_A},
	{k: 'cinnamon', left: COLS[0], shelf: SHELF_B},
	{k: 'clove', left: COLS[1], shelf: SHELF_B},
	{k: 'pepper', left: COLS[2], shelf: SHELF_B},
];
const slotTop = (k: PackKey, shelf: number) => shelf - packH(k, SLOT_W);

const ShelfRig: React.FC<{start: number; fills?: number[]}> = ({start, fills}) => (
	<>
		<Shelf y={SHELF_A} start={start} />
		<Shelf y={SHELF_B} start={start + 4} />
		{SLOTS.map((s, i) => (
			<React.Fragment key={s.k}>
				<Ghost
					left={s.left}
					top={slotTop(s.k, s.shelf)}
					width={SLOT_W}
					height={packH(s.k, SLOT_W)}
					start={start + 8 + i * 3}
					hideFrom={fills ? fills[i] + 4 : undefined}
				/>
				{fills ? <Pack k={s.k} width={SLOT_W} left={s.left} top={slotTop(s.k, s.shelf)} start={fills[i]} from={46} /> : null}
			</React.Fragment>
		))}
	</>
);

export const Reel: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// Close: the six packs drop into their slots one after another.
	const ctaFills = SLOTS.map((_, i) => T.cta + 14 + i * 7);
	// Chai trio fills on "cinnamon", "clove", "black".
	const chaiFills = [at('chai', 1), at('chai', 2), at('chai', 4)];
	const trio: PackKey[] = ['cinnamon', 'clove', 'pepper'];
	const trioCenters = [220, 540, 860];

	return (
		<AbsoluteFill
			style={{
				backgroundColor: C.ivory,
				backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`,
				backgroundSize: '60px 60px',
				fontFamily: tight,
			}}
		>
			{/* ---------- HOOK — giant caps around an empty basket (Vox MARKET BASKET) ---------- */}
			{inRange(frame, T.hook, T.shelf) ? (
				<>
					<Caps text="OCTOBER" start={T.hook + 2} top={270} size={190} />
					<Basket cx={540} cy={820} r={230} start={T.hook + 6} />
					<Highlight start={at('hook', 1)} left={92} top={1096} size={176} tilt={-1.6}>
						RESTOCK
					</Highlight>
					<div
						style={{
							position: 'absolute',
							left: 0,
							top: 1318,
							width: 1080,
							textAlign: 'center',
							fontFamily: serif,
							fontStyle: 'italic',
							fontSize: 70,
							color: C.gold,
							opacity: fade(frame, at('hook', 3), 8),
						}}
					>
						explained
					</div>
				</>
			) : null}

			{/* ---------- SHELF — six empty slots, three jobs (Vox milk shelf) ---------- */}
			{inRange(frame, T.shelf, T.laddoo) ? (
				<>
					<div
						style={{
							position: 'absolute',
							left: 0,
							top: 270,
							width: 1080,
							textAlign: 'center',
							fontFamily: serif,
							fontSize: 104,
							color: C.ink,
							opacity: fade(frame, at('shelf', 1), 8),
						}}
					>
						6 packs, 3 jobs
					</div>
					<ShelfRig start={T.shelf} />
					<Label text="1  Laddoo" start={T.shelf + 64} left={COLS[0]} top={SHELF_A + 30} width={570} align="center" size={34} color={C.green} />
					<Label text="3  Roti" start={T.shelf + 72} left={COLS[2]} top={SHELF_A + 30} width={SLOT_W} align="center" size={34} color={C.green} />
					<Label text="2  Chai" start={T.shelf + 80} left={COLS[0]} top={SHELF_B + 26} width={890} align="center" size={34} color={C.green} />
				</>
			) : null}

			{/* ---------- JOB 1 — peanuts + gur, two routes merge into laddoos ---------- */}
			{inRange(frame, T.laddoo, T.chai) ? (
				<>
					<Heading n="1" text="The laddoo" start={T.laddoo + 2} />
					<Pack k="peanut" width={320} left={90} top={450} start={at('laddoo', 1)} tilt={-2} />
					<Pack k="jaggery" width={320} left={670} top={452} start={at('laddoo', 3)} tilt={2} />
					<Label text="Peanuts" start={at('laddoo', 1) + 6} left={90} top={940} width={320} align="center" />
					<Label text="Gur" start={at('laddoo', 3) + 6} left={670} top={940} width={320} align="center" />
					<Route id="r-pea" d="M250 1000 C250 1110 400 1140 470 1150" start={at('laddoo', 4) - 6} dur={18} />
					<Route id="r-gur" d="M830 1000 C830 1110 680 1140 610 1150" start={at('laddoo', 4) - 6} dur={18} />
					<Laddoo cx={540} cy={1228} start={at('laddoo', 5)} />
					<Highlight start={at('laddoo', 5) + 8} left={60} top={1196} size={54} tilt={-2}>
						LADDOOS
					</Highlight>
				</>
			) : null}

			{/* ---------- JOB 2 — the chai trio fills, gets circled, gur joins ---------- */}
			{inRange(frame, T.chai, T.roti) ? (
				<>
					<Heading n="2" text="The chai" start={T.chai + 2} />
					{trio.map((k, i) => {
						const left = trioCenters[i] - SLOT_W / 2;
						const top = 470;
						return (
							<React.Fragment key={k}>
								<Ghost left={left} top={top} width={SLOT_W} height={packH(k, SLOT_W)} start={T.chai + 4 + i * 3} hideFrom={chaiFills[i] + 4} />
								<Pack k={k} width={SLOT_W} left={left} top={top} start={chaiFills[i]} from={46} />
							</React.Fragment>
						);
					})}
					<Label text="Cinnamon" start={chaiFills[0] + 6} left={70} top={856} width={300} align="center" size={34} />
					<Label text="Clove" start={chaiFills[1] + 6} left={390} top={856} width={300} align="center" size={34} />
					<Label text={'Black\npepper'} start={chaiFills[2] + 6} left={710} top={856} width={300} align="center" size={34} />
					<Swoosh x1={70} x2={1010} y={952} start={at('chai', 8) - 4} dur={16} />
					{frame >= LINE.gurtea - 6 ? (
						<>
							<Pack k="jaggery" width={230} left={150} top={1040} start={LINE.gurtea - 4} tilt={-3} />
							<Route id="r-tea" d="M400 1210 C480 1180 560 1180 640 1206" start={at('gurtea', 3)} dur={14} />
							<Highlight start={at('gurtea', 1)} left={436} top={1066} size={48} tilt={-2}>
								+ GUR
							</Highlight>
							<Chai cx={790} cy={1215} start={at('gurtea', 5)} />
						</>
					) : null}
				</>
			) : null}

			{/* ---------- JOB 3 — makki atta, route to a roti on the tawa ---------- */}
			{inRange(frame, T.roti, T.cta) ? (
				<>
					<Heading n="3" text="The roti" start={T.roti + 2} />
					<Pack k="corn" width={340} left={100} top={440} start={at('roti', 1)} tilt={-2} />
					<Label text={'Makki\natta'} start={at('roti', 1) + 8} left={560} top={560} size={52} />
					<Leader d="M548 600 C510 610 480 630 452 652" start={at('roti', 1) + 10} />
					<Route id="r-roti" d="M270 960 C270 1080 380 1160 512 1168" start={at('roti', 3) - 4} dur={20} />
					<Roti cx={720} cy={1170} start={at('roti', 4) - 4} />
					<Highlight start={at('roti', 4) + 6} left={60} top={1250} size={50} tilt={-2}>
						MAKKI ROTI
					</Highlight>
				</>
			) : null}

			{/* ---------- CLOSE — all six back on the shelf, ringed, website ---------- */}
			{inRange(frame, T.cta, T.end) ? (
				<>
					<div
						style={{
							position: 'absolute',
							left: 0,
							top: 236,
							width: 1080,
							textAlign: 'center',
							fontFamily: serif,
							fontSize: 86,
							lineHeight: 1.02,
							color: C.ink,
							opacity: fade(frame, T.cta + 4, 8),
						}}
					>
						All six,
						<br />
						back on the shelf
					</div>
					<ShelfRig start={T.cta} fills={ctaFills} />
					<Scribble cx={540} cy={1440} rx={350} ry={74} start={at('cta', 5)} dur={18} width={7} />
					<div
						style={{
							position: 'absolute',
							left: 0,
							top: 1402,
							width: 1080,
							display: 'flex',
							justifyContent: 'center',
							opacity: fade(frame, at('cta', 3), 10),
						}}
					>
						<div
							style={{
								fontFamily: tight,
								fontWeight: 700,
								fontSize: 52,
								color: C.ink,
								borderBottom: `6px solid ${C.green}`,
								paddingBottom: 6,
							}}
						>
							Shop now on biomart.in
						</div>
					</div>
				</>
			) : null}

			{/* ---------- persistent chrome ---------- */}
			<Img src={asset('logo.png')} style={{position: 'absolute', left: (1080 - 230) / 2, top: 74, width: 230, height: 72}} />

			{(Object.keys(SUB) as (keyof typeof SUB)[]).map((k) => {
				const start = LINE[k];
				const end = lineEnd(k);
				return inRange(frame, start, end + 8) ? (
					<Subtitle key={k} text={SUB[k] as string} start={start} end={end + 6} top={SAFE.subtitleY} />
				) : null;
			})}

			{/* Paper grain, the Vox ground texture. */}
			<AbsoluteFill
				style={{
					backgroundImage: `url(${asset('grain.png')})`,
					backgroundRepeat: 'repeat',
					opacity: 0.45,
					mixBlendMode: 'multiply',
					pointerEvents: 'none',
				}}
			/>

			{/* ---------- voiceover ---------- */}
			{(Object.keys(LINE) as (keyof typeof VO)[]).map((k) => (
				<Sequence key={k} from={LINE[k]} premountFor={fps}>
					<Audio src={asset(`vo/${k}.wav`)} />
				</Sequence>
			))}

			{/* ---------- sfx: a whoosh on every cut, a pop when a pack lands ---------- */}
			{[T.shelf, T.laddoo, T.chai, T.roti, T.cta].map((f) => (
				<Sequence key={`w${f}`} from={f - 4} premountFor={fps}>
					<Audio src={asset('sfx/whoosh.wav')} volume={0.35} />
				</Sequence>
			))}
			{[at('laddoo', 1), at('laddoo', 3), ...chaiFills, LINE.gurtea - 4, at('roti', 1), ...ctaFills].map((f, i) => (
				<Sequence key={`p${i}`} from={f} premountFor={fps}>
					<Audio src={asset('sfx/pop.wav')} volume={0.45} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
