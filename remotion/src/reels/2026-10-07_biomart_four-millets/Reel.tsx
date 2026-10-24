import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Easing, Img, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {ArcText, Burst, Chrome, Grains, Pack, Rings} from './Elements';
import {asset, BEATS, Beat, clamp, CX, CY, display, musicVolume, R_ARC, sans, STRAPLINE, TOTAL, VO_OFFSET} from './theme';
import {VO} from './vo-timings';

export const BIOMART_FOUR_MILLETS_DURATION = TOTAL;

/** One millet beat: splash, rings, pack, curved name, orbiting grain. */
const MilletBeat: React.FC<{beat: Beat}> = ({beat}) => {
	const local = useCurrentFrame();
	const {pal} = beat;
	const burst = interpolate(local, [0, 22], [0, 1], clamp);
	const arcIn = interpolate(local, [26, 42], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.5))});
	const subIn = interpolate(local, [32, 46], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

	return (
		<AbsoluteFill style={{background: pal.deep}}>
			<Rings local={local} mid={pal.mid} light={pal.light} spin={local * 0.16} />
			<Burst progress={burst} color={pal.light} />
			{beat.pack ? <Pack local={local} src={beat.pack} /> : null}
			{beat.grain ? <Grains local={local} grain={beat.grain} /> : null}

			<ArcText
				text={beat.arc ?? ''}
				radius={R_ARC}
				side="top"
				offset="50%"
				size={(beat.arc ?? '').length > 6 ? 108 : 128}
				color={pal.type}
				letterSpacing={10}
				opacity={arcIn}
				scale={interpolate(arcIn, [0, 1], [0.86, 1])}
			/>
			<ArcText
				text={STRAPLINE}
				radius={R_ARC + 46}
				side="bottom"
				offset="31%"
				size={46}
				color="#FFFFFF"
				weight="700"
				letterSpacing={5}
				opacity={subIn}
			/>

		</AbsoluteFill>
	);
};

/** Cold open: same ring build, type in place of a pack. */
const HookBeat: React.FC<{beat: Beat}> = ({beat}) => {
	const local = useCurrentFrame();
	const {pal} = beat;
	const burst = interpolate(local, [0, 22], [0, 1], clamp);
	const t1 = interpolate(local, [20, 34], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
	const t2 = interpolate(local, [30, 44], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

	return (
		<AbsoluteFill style={{background: pal.deep}}>
			<Rings local={local} mid={pal.mid} light={pal.light} spin={local * 0.16} />
			<Burst progress={burst} color={pal.light} />
			<AbsoluteFill
				style={{
					alignItems: 'center',
					justifyContent: 'center',
					transform: `translateY(${CY - 960}px)`,
				}}
			>
				<div
					style={{
						fontFamily: display,
						fontWeight: 800,
						fontSize: 132,
						lineHeight: 0.94,
						letterSpacing: 2,
						color: pal.ink,
						textAlign: 'center',
						opacity: t1,
						transform: `scale(${interpolate(t1, [0, 1], [0.78, 1])})`,
					}}
				>
					FOUR
					<br />
					MILLETS
				</div>
				<div
					style={{
						marginTop: 18,
						fontFamily: sans,
						fontWeight: 700,
						fontSize: 40,
						letterSpacing: 6,
						color: pal.ink,
						opacity: t2 * 0.8,
					}}
				>
					YOU SHOULD KNOW
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Close: all four grains return to the ring, CTA pill takes the pulse. */
const CtaBeat: React.FC<{beat: Beat}> = ({beat}) => {
	const local = useCurrentFrame();
	const {pal} = beat;
	const burst = interpolate(local, [0, 22], [0, 1], clamp);
	const t1 = interpolate(local, [20, 36], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.5))});
	const t2 = interpolate(local, [30, 46], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const names = ['ragi', 'jowar', 'bajra', 'browntop'];

	return (
		<AbsoluteFill style={{background: pal.deep}}>
			<Rings local={local} mid={pal.mid} light={pal.light} spin={local * 0.16} />
			<Burst progress={burst} color={pal.light} />

			{names.map((n, i) => {
				// Angles hug the right and upper-left so none lands on the bottom strapline.
				const a = [-1.0, -0.2, 0.6, 4.3][i] + local * 0.0045;
				const start = 26 + i * 4;
				const t = interpolate(local, [start, start + 18], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.2))});
				const r = (R_ARC + 52) * interpolate(t, [0, 1], [1.6, 1]);
				const size = 136;
				return (
					<Img
						key={n}
						src={asset(`grains/${n}-2.png`)}
						style={{
							position: 'absolute',
							left: CX + Math.cos(a) * r - size / 2,
							top: CY + Math.sin(a) * r - size / 2 + Math.sin(local * 0.05 + i) * 12,
							width: size,
							height: size,
							opacity: t,
							transform: `scale(${t})`,
							filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.3))',
						}}
					/>
				);
			})}

			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(${CY - 960}px)`}}>
				<div
					style={{
						fontFamily: display,
						fontWeight: 800,
						fontSize: 126,
						lineHeight: 0.94,
						letterSpacing: 2,
						color: pal.ink,
						textAlign: 'center',
						opacity: t1,
						transform: `scale(${interpolate(t1, [0, 1], [0.8, 1])})`,
					}}
				>
					ALL
					<br />
					FOUR
				</div>
				<div
					style={{
						marginTop: 16,
						fontFamily: sans,
						fontWeight: 700,
						fontSize: 34,
						letterSpacing: 4,
						color: pal.ink,
						opacity: t2 * 0.82,
						textAlign: 'center',
					}}
				>
					CERTIFIED ORGANIC
				</div>
			</AbsoluteFill>

			<ArcText
				text="ONE ORGANIC SHELF"
				radius={R_ARC + 46}
				side="bottom"
				offset="31%"
				size={46}
				color="#FFFFFF"
				weight="700"
				letterSpacing={5}
				opacity={t2}
			/>
		</AbsoluteFill>
	);
};

export const Reel: React.FC = () => {
	const {fps} = useVideoConfig();
	const frame = useCurrentFrame();
	const cta = BEATS[BEATS.length - 1];
	// Spoken-word windows, straight off the generated Kokoro timings.
	const voWindows = BEATS.map((b) => {
		const start = b.from + VO_OFFSET[b.key];
		const line = (VO as Record<string, {duration: number}>)[b.key];
		return {start, end: start + Math.round(line.duration * fps)};
	});
	// Gentle pulse on the website pill once the close lands.
	const ctaPulse = interpolate(frame, [cta.from + 40, cta.from + 54, cta.from + 68], [0, 1, 0], clamp);

	return (
		<AbsoluteFill style={{background: '#11662E'}}>
			{BEATS.map((b) => (
				<Sequence key={b.key} from={b.from} durationInFrames={b.durationInFrames} name={b.key}>
					{b.key === 'hook' ? <HookBeat beat={b} /> : b.key === 'cta' ? <CtaBeat beat={b} /> : <MilletBeat beat={b} />}
				</Sequence>
			))}

			<Chrome ctaPulse={ctaPulse} />

			{BEATS.map((b) => (
				<Audio key={b.key} src={asset(`vo/${b.key}.wav`)} from={b.from + VO_OFFSET[b.key]} premountFor={fps} />
			))}

			<Audio
				src={asset('audio/folk-acoustic-upbeat.mp3')}
				volume={(f) => musicVolume(f, fps, voWindows)}
				premountFor={fps}
			/>
		</AbsoluteFill>
	);
};
