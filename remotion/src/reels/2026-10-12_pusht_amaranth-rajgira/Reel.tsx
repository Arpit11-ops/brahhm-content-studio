import {Audio, Video} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {BEATS, DURATION, file, speaking, VO_OFFSET} from './theme';

export const AMARANTH_RAJGIRA_DURATION = DURATION;

// One clip: fills the frame, fades in (from black on beat 1, crossfade on the rest).
const Clip: React.FC<{src: string; dur: number; fadeIn: number}> = ({src, dur, fadeIn}) => {
	const frame = useCurrentFrame();
	const opacity = interpolate(frame, [0, fadeIn], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<Video
			src={src}
			trimAfter={dur}
			style={{width: '100%', height: '100%', objectFit: 'cover', opacity}}
		/>
	);
};

const musicGain = (f: number): number => {
	const base = 0.16;
	const duck = speaking(f) ? 0.5 : 1;
	const fadeIn = interpolate(f, [0, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const fadeOut = interpolate(f, [DURATION - 28, DURATION], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return base * duck * fadeIn * fadeOut;
};

export const Reel: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* Visual: six Flow clips, hard-cut with a short crossfade between each */}
			{BEATS.map((b) => (
				<Sequence key={b.key} from={b.seqFrom} durationInFrames={b.seqDur}>
					<Clip src={file(`clips_clean/${b.clip}`)} dur={b.seqDur} fadeIn={b.fadeIn} />
				</Sequence>
			))}

			{/* Voiceover — dominant channel, one line per beat */}
			{BEATS.map((b) => (
				<Audio key={`vo-${b.key}`} src={file(`vo/${b.key}.wav`)} from={b.start + VO_OFFSET} premountFor={fps} />
			))}

			{/* Warm acoustic bed, ducked under the voiceover */}
			<Audio src={file('audio/acoustic-guitar-sunrise-travel.mp3')} trimBefore={0} volume={musicGain} premountFor={fps} />
		</AbsoluteFill>
	);
};
