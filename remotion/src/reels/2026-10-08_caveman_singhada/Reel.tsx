import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SAFE, SIZE, asset, clamp, display, sans} from './theme';
import {Assemble, HeroNumber, Highlight, Label, Leader, Sticker, Subtitle, fade} from './Vox';
import {VO} from './vo-timings';

export const CAVEMAN_SINGHADA_DURATION = 950; // 31.7s @ 30fps

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

// Beat starts, derived from the Kokoro line durations with ~0.25s between lines.
// Regenerating the VO changes the durations, so re-check these if vo.json moves.
const T = {
	hook: 0,
	pond: 105,
	what: 192,
	flour: 363,
	blend: 454,
	seeds: 584,
	butter: 717,
	cta: 822,
	end: 950,
};

const SUB: Partial<Record<keyof typeof VO, string>> = {
	hook: 'It takes four seconds to open a pack of Singhada cookies',
	pond: 'The crop inside grew in a pond, not a field',
	what: 'Singhada is the water chestnut. North Indian farmers harvest it from standing water',
	flour: "It's dried, then milled into a pale fine flour",
	blend: 'Caveman blends that flour with sorghum millet. Neither one has gluten',
	seeds: 'Then four seeds go in. Sesame, sunflower, watermelon, pumpkin',
	butter: 'Baked with real butter. No palm oil',
};

const inRange = (f: number, a: number, b: number) => f >= a && f < b;

/** Flat pond shape the water chestnut sits in. */
const Pond: React.FC<{start: number}> = ({start}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				left: 80,
				top: 918,
				width: 920,
				height: 336,
				borderRadius: '50%',
				background: C.pond,
				opacity: fade(frame, start, 10) * 0.9,
				scale: interpolate(frame, [start, start + 18], [0.7, 1], {...clamp, easing: easeOut}),
			}}
		/>
	);
};

export const Reel: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// Pack scale is uniform everywhere — the pack is never stretched or cropped.
	const packW = 760;
	const packH = (packW * SIZE.pack.h) / SIZE.pack.w;
	const cookW = 300;
	const cookH = (cookW * SIZE.cookies.h) / SIZE.cookies.w;
	const chestW = 620;
	const chestH = (chestW * SIZE.chestnuts.h) / SIZE.chestnuts.w;

	return (
		<AbsoluteFill style={{backgroundColor: C.cream, fontFamily: sans}}>
			{/* ---------- BEAT 1 — hook: the pack, and what comes out of it ---------- */}
			{inRange(frame, T.hook, T.pond) ? (
				<>
					<Sticker
						src={asset('packs/raw_pack.png')}
						width={packW}
						height={packH}
						left={(1080 - packW) / 2}
						top={760}
						outline={C.amber}
						ring={9}
						tilt={-1.5}
						start={T.hook + 2}
					/>
					<Sticker
						src={asset('packs/raw_cookies.png')}
						width={cookW}
						height={cookH}
						left={660}
						top={540}
						outline={C.red}
						ring={7}
						tilt={7}
						start={T.hook + 26}
						rise={46}
					/>
					<Assemble
						words={['Four', 'seconds']}
						start={T.hook + 8}
						size={132}
						left={90}
						top={260}
						width={900}
					/>
				</>
			) : null}

			{/* ---------- BEAT 2 — pond: cut to the raw crop ---------- */}
			{inRange(frame, T.pond, T.what) ? (
				<>
					<Pond start={T.pond} />
					<Sticker
						src={asset('packs/raw_chestnuts.png')}
						width={chestW}
						height={chestH}
						left={(1080 - chestW) / 2}
						top={962}
						outline={C.white}
						ring={8}
						tilt={-2}
						start={T.pond + 6}
					/>
					<Assemble
						words={['Grown', 'in', 'water']}
						start={T.pond + 4}
						size={130}
						left={90}
						top={280}
						width={900}
					/>
				</>
			) : null}

			{/* ---------- BEAT 3 — what: name the crop, place it ---------- */}
			{inRange(frame, T.what, T.flour) ? (
				<>
					<Pond start={T.what - 40} />
					<Sticker
						src={asset('packs/raw_chestnuts.png')}
						width={chestW}
						height={chestH}
						left={(1080 - chestW) / 2}
						top={962}
						outline={C.white}
						ring={8}
						tilt={-2}
						start={T.what}
						rise={0}
						scaleFrom={1}
					/>
					<Assemble
						words={['Singhada']}
						start={T.what + 6}
						size={170}
						left={90}
						top={250}
						width={900}
						color={C.red}
					/>
					<Label text="THE WATER CHESTNUT" start={T.what + 26} left={90} top={440} size={44} />
					<Leader d="M 300 520 C 370 680, 440 830, 500 950" start={T.what + 34} />
					<Highlight start={T.what + 92} left={120} top={600} size={72}>
						NORTH INDIA
					</Highlight>
					<Label text="HARVESTED FROM STANDING WATER" start={T.what + 110} left={124} top={712} size={34} />
				</>
			) : null}

			{/* ---------- BEAT 4 — flour: step-zoom into the milled flour ---------- */}
			{inRange(frame, T.flour, T.blend) ? (
				<>
					<div
						style={{
							position: 'absolute',
							left: 0,
							top: 0,
							width: 1080,
							height: 1920,
							scale: interpolate(frame, [T.flour, T.flour + 30], [1, 1.55], {
								...clamp,
								easing: easeOut,
							}),
							transformOrigin: '540px 1060px',
						}}
					>
						<Sticker
							src={asset('packs/raw_chestnuts.png')}
							width={chestW}
							height={chestH}
							left={(1080 - chestW) / 2}
							top={962}
							outline={C.white}
							ring={8}
							tilt={-2}
							start={T.flour}
							rise={0}
							scaleFrom={1}
						/>
					</div>
					<Assemble
						words={['Dried', 'then', 'milled']}
						start={T.flour + 6}
						size={124}
						left={90}
						top={280}
						width={900}
					/>
					<Label text="SINGHADA FLOUR" start={T.flour + 40} left={120} top={500} size={44} color={C.red} />
				</>
			) : null}

			{/* ---------- BEAT 5 — blend: two flours, one claim ---------- */}
			{inRange(frame, T.blend, T.seeds) ? (
				<>
					<Sticker
						src={asset('packs/raw_chestnuts.png')}
						width={420}
						height={(420 * SIZE.chestnuts.h) / SIZE.chestnuts.w}
						left={60}
						top={980}
						outline={C.white}
						ring={7}
						tilt={-3}
						start={T.blend + 4}
					/>
					<Sticker
						src={asset('packs/raw_cookies.png')}
						width={270}
						height={(270 * SIZE.cookies.h) / SIZE.cookies.w}
						left={700}
						top={900}
						outline={C.red}
						ring={7}
						tilt={5}
						start={T.blend + 18}
					/>
					<Label text="WATER CHESTNUT FLOUR" start={T.blend + 10} left={80} top={884} size={36} />
					<Label text="SORGHUM MILLET" start={T.blend + 30} left={700} top={806} size={36} />
					<Highlight start={T.blend + 66} left={190} top={300} size={150} tilt={-1.6}>
						NO GLUTEN
					</Highlight>
					<Label text="NEITHER FLOUR HAS ANY" start={T.blend + 86} left={246} top={492} size={38} />
				</>
			) : null}

			{/* ---------- BEAT 6 — seeds: four names, four leaders ---------- */}
			{inRange(frame, T.seeds, T.butter) ? (
				<>
					<Sticker
						src={asset('packs/raw_cookies.png')}
						width={300}
						height={(300 * SIZE.cookies.h) / SIZE.cookies.w}
						left={(1080 - 300) / 2}
						top={830}
						outline={C.red}
						ring={8}
						tilt={-3}
						start={T.seeds + 2}
					/>
					<Assemble words={['Four', 'seeds']} start={T.seeds + 4} size={124} left={90} top={250} width={900} />
					<Label text="SESAME" start={T.seeds + 34} left={90} top={700} size={46} />
					<Leader d="M 250 762 C 320 800, 390 850, 452 886" start={T.seeds + 40} />
					<Label text="SUNFLOWER" start={T.seeds + 54} left={770} top={700} size={46} />
					<Leader d="M 880 762 C 830 800, 750 850, 668 886" start={T.seeds + 60} />
					<Label text="WATERMELON" start={T.seeds + 74} left={80} top={1246} size={46} />
					<Leader d="M 248 1240 C 320 1215, 390 1190, 452 1172" start={T.seeds + 80} />
					<Label text="PUMPKIN" start={T.seeds + 94} left={796} top={1246} size={46} />
					<Leader d="M 884 1240 C 820 1215, 740 1190, 668 1172" start={T.seeds + 100} />
				</>
			) : null}

			{/* ---------- BEAT 7 — numbers: the pack's own architecture ---------- */}
			{inRange(frame, T.butter, T.cta) ? (
				<>
					<HeroNumber value="60 g" caption="NET WEIGHT" start={T.butter + 2} left={90} top={380} size={200} />
					<HeroNumber
						value="6 × 10 g"
						caption="PACKS INSIDE"
						start={T.butter + 32}
						left={90}
						top={720}
						size={170}
					/>
					<HeroNumber
						value="3"
						caption="SERVINGS"
						start={T.butter + 62}
						left={90}
						top={1040}
						size={200}
					/>
				</>
			) : null}

			{/* ---------- BEAT 8 — close: pack back, price, website ---------- */}
			{inRange(frame, T.cta, T.end) ? (
				<>
					<Sticker
						src={asset('packs/raw_pack.png')}
						width={packW}
						height={packH}
						left={(1080 - packW) / 2}
						top={760}
						outline={C.amber}
						ring={9}
						tilt={-1.5}
						start={T.cta}
					/>
					<Highlight start={T.cta + 10} left={352} top={420} size={158} tilt={-1.4}>
						₹62
					</Highlight>
					<div
						style={{
							position: 'absolute',
							left: 0,
							top: 1270,
							width: 1080,
							textAlign: 'center',
							fontFamily: display,
							fontSize: 54,
							letterSpacing: 1,
							color: C.ink,
							opacity: fade(frame, T.cta + 46, 10),
						}}
					>
						Shop now on caveman.co.in
					</div>
				</>
			) : null}

			{/* ---------- persistent chrome ---------- */}
			<Img
				src={asset('logo.png')}
				style={{position: 'absolute', left: (1080 - 190) / 2, top: 78, width: 190, height: 106}}
			/>

			{/* VO transcript — kept above the lower third, never bottom-anchored. */}
			{(Object.keys(SUB) as (keyof typeof SUB)[]).filter((k) => k !== 'cta').map((k) => {
				const start = T[k];
				const end = start + Math.round(VO[k].duration * 30);
				return inRange(frame, start, end + 6) ? (
					<Subtitle key={k} text={SUB[k] as string} start={start} end={end + 4} top={SAFE.subtitleY} />
				) : null;
			})}

			{/* Paper grain, the Vox ground texture. */}
			<AbsoluteFill
				style={{
					backgroundImage: `url(${asset('grain.png')})`,
					backgroundRepeat: 'repeat',
					opacity: 0.5,
					mixBlendMode: 'multiply',
					pointerEvents: 'none',
				}}
			/>

			{/* ---------- voiceover ---------- */}
			<Audio src={asset('vo/hook.wav')} from={T.hook} premountFor={fps} />
			<Audio src={asset('vo/pond.wav')} from={T.pond} premountFor={fps} />
			<Audio src={asset('vo/what.wav')} from={T.what} premountFor={fps} />
			<Audio src={asset('vo/flour.wav')} from={T.flour} premountFor={fps} />
			<Audio src={asset('vo/blend.wav')} from={T.blend} premountFor={fps} />
			<Audio src={asset('vo/seeds.wav')} from={T.seeds} premountFor={fps} />
			<Audio src={asset('vo/butter.wav')} from={T.butter} premountFor={fps} />
			<Audio src={asset('vo/cta.wav')} from={T.cta} premountFor={fps} />
		</AbsoluteFill>
	);
};
