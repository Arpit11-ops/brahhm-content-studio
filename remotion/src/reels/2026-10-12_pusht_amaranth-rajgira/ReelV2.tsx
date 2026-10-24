import {Audio, Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {BEATS, DURATION, file, speaking, VO_OFFSET} from './theme';

// v2 — adds the clips' own diegetic kitchen audio (sizzle, pour, knead, ambient)
// as a quiet bed under the voiceover, on top of the v1 VO + acoustic mix.
export const AMARANTH_RAJGIRA_V2_DURATION = DURATION;

const Clip: React.FC<{src: string; dur: number; fadeIn: number}> = ({src, dur, fadeIn}) => {
	const frame = useCurrentFrame();
	const opacity = interpolate(frame, [0, fadeIn], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return <Video src={src} trimAfter={dur} style={{width: '100%', height: '100%', objectFit: 'cover', opacity}} />;
};

const musicGain = (f: number): number => {
	const base = 0.16;
	const duck = speaking(f) ? 0.5 : 1;
	const fadeIn = interpolate(f, [0, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const fadeOut = interpolate(f, [DURATION - 28, DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return base * duck * fadeIn * fadeOut;
};

// Beats 2–6 carry real foley; beat 1 (empty kitchen) is silent.
const FOLEY: Partial<Record<string, string>> = {
	b2: 'clip2.wav',
	b3: 'clip3.wav',
	b4: 'clip4.wav',
	b5: 'clip5.wav',
	b6: 'clip6.wav',
};

export const ReelV2: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{BEATS.map((b) => (
				<Sequence key={b.key} from={b.seqFrom} durationInFrames={b.seqDur}>
					<Clip src={file(`clips_clean/${b.clip}`)} dur={b.seqDur} fadeIn={b.fadeIn} />
				</Sequence>
			))}

			{/* Diegetic kitchen foley — quiet bed, ducked under the voiceover, fades at each cut */}
			{BEATS.filter((b) => FOLEY[b.key]).map((b) => (
				<Audio
					key={`fol-${b.key}`}
					src={file(`foley_norm/${FOLEY[b.key]}`)}
					from={b.seqFrom}
					trimAfter={b.seqDur}
					premountFor={fps}
					volume={(f) => {
						const abs = b.seqFrom + f;
						const g = speaking(abs) ? 0.28 : 0.58;
						const fin = interpolate(f, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
						const fout = interpolate(f, [b.seqDur - 8, b.seqDur], [1, 0], {
							extrapolateLeft: 'clamp',
							extrapolateRight: 'clamp',
						});
						return g * fin * fout;
					}}
				/>
			))}

			{/* Voiceover — dominant channel */}
			{BEATS.map((b) => (
				<Audio key={`vo-${b.key}`} src={file(`vo/${b.key}.wav`)} from={b.start + VO_OFFSET} premountFor={fps} />
			))}

			{/* Warm acoustic bed, ducked under the voiceover */}
			<Audio src={file('audio/acoustic-guitar-sunrise-travel.mp3')} trimBefore={0} volume={musicGain} premountFor={fps} />
		</AbsoluteFill>
	);
};
