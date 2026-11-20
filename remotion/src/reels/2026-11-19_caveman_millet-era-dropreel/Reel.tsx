import {
	AbsoluteFill,
	interpolate,
	useCurrentFrame,
	useVideoConfig,
	spring,
	staticFile,
} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {
	TransitionSeries,
	linearTiming,
} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {fade} from '@remotion/transitions/fade';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

const {fontFamily: ANTON} = loadAnton();
const {fontFamily: INTER} = loadInter();

const SLUG = '2026-11-19_caveman_millet-era-dropreel';
const A = (p: string) => staticFile(`reels/${SLUG}/${p}`);

const WHITE = '#FFFFFF';
const CREAM = '#F6EFE4';
const INK = 'rgba(0,0,0,0.5)';
const RED = '#B81717';

const D = {drizzle: 108, snap: 92, cookies: 92, pack: 120};
const T = {t1: 10, t2: 10, t3: 12};
export const REEL_FRAMES =
	D.drizzle + D.snap + D.cookies + D.pack - (T.t1 + T.t2 + T.t3); // 380

// ---------- Clip (Flow video, 1.16 top-anchored zoom crops the watermark) ----------
const Clip: React.FC<{src: string; push?: number}> = ({src, push = 0}) => {
	const frame = useCurrentFrame();
	const extra = interpolate(frame, [0, 120], [0, push], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{backgroundColor: RED, overflow: 'hidden'}}>
			<Video
				src={src}
				volume={0}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					transform: `scale(${1.16 + extra})`,
					transformOrigin: '50% 0%',
				}}
			/>
			{/* top scrim for text legibility */}
			<AbsoluteFill
				style={{
					background:
						'linear-gradient(180deg, rgba(60,6,6,0.55) 0%, rgba(60,6,6,0.12) 26%, rgba(0,0,0,0) 44%)',
				}}
			/>
		</AbsoluteFill>
	);
};

// ---------- Mask reveal: text rises from behind a clip edge ----------
const Rise: React.FC<{
	children: React.ReactNode;
	delay?: number;
	style?: React.CSSProperties;
}> = ({children, delay = 0, style}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - delay, fps, config: {damping: 200, mass: 0.7}});
	const y = interpolate(p, [0, 1], [118, 0]);
	const blur = interpolate(p, [0, 1], [10, 0]);
	return (
		<div style={{overflow: 'hidden', padding: '0 6px'}}>
			<div style={{transform: `translateY(${y}%)`, filter: `blur(${blur}px)`, ...style}}>
				{children}
			</div>
		</div>
	);
};

// ---------- Accent underline that wipes in ----------
const Accent: React.FC<{delay?: number; width?: number; color?: string}> = ({
	delay = 0,
	width = 180,
	color = CREAM,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - delay, fps, config: {damping: 200, mass: 0.5}});
	return (
		<div
			style={{
				height: 8,
				width,
				marginTop: 22,
				borderRadius: 4,
				background: color,
				transform: `scaleX(${p})`,
				transformOrigin: 'center',
			}}
		/>
	);
};

const headline: React.CSSProperties = {
	fontFamily: ANTON,
	color: WHITE,
	textTransform: 'uppercase',
	textAlign: 'center',
	lineHeight: 0.96,
	letterSpacing: 1,
	textShadow: `0 8px 34px ${INK}, 0 2px 8px ${INK}`,
	margin: 0,
};

const kicker: React.CSSProperties = {
	fontFamily: INTER,
	fontWeight: 700,
	fontSize: 30,
	letterSpacing: 10,
	textTransform: 'uppercase',
	color: CREAM,
	textAlign: 'center',
	textShadow: `0 4px 18px ${INK}`,
	margin: 0,
};

const band: React.CSSProperties = {
	position: 'absolute',
	left: 0,
	top: 214,
	width: '100%',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
};

// ---------- Animated strike-through for the word "MAIDA" ----------
const StrikeWord: React.FC<{word: string; delay: number; fontSize: number}> = ({
	word,
	delay,
	fontSize,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - delay, fps, config: {damping: 200, mass: 0.5}});
	return (
		<span style={{position: 'relative', display: 'inline-block'}}>
			{word}
			<span
				style={{
					position: 'absolute',
					left: -6,
					right: -6,
					top: '52%',
					height: Math.max(6, fontSize * 0.07),
					background: CREAM,
					borderRadius: 4,
					transform: `scaleX(${p})`,
					transformOrigin: 'left center',
				}}
			/>
		</span>
	);
};

const Beat: React.FC<{src: string; push?: number; children?: React.ReactNode}> = ({
	src,
	push,
	children,
}) => (
	<AbsoluteFill>
		<Clip src={src} push={push} />
		{children}
	</AbsoluteFill>
);

const musicGain = (f: number) => {
	const inG = interpolate(f, [0, 12], [0, 0.5], {extrapolateRight: 'clamp'});
	const outG = interpolate(f, [REEL_FRAMES - 26, REEL_FRAMES], [0.5, 0], {
		extrapolateLeft: 'clamp',
	});
	return Math.min(inG, outG);
};

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: RED}}>
			<TransitionSeries>
				{/* Beat 1 — HOOK: honey drizzle */}
				<TransitionSeries.Sequence durationInFrames={D.drizzle}>
					<Beat src={A('clips/drizzle_raw.mp4')} push={0.04}>
						<div style={band}>
							<Rise delay={4}>
								<p style={{...headline, fontSize: 80}}>Made of millet</p>
							</Rise>
							<Rise delay={13} style={{marginTop: 8}}>
								<p style={{...headline, fontSize: 150}}>
									Not <StrikeWord word="maida" delay={34} fontSize={150} />
								</p>
							</Rise>
						</div>
					</Beat>
				</TransitionSeries.Sequence>

				<TransitionSeries.Transition
					presentation={slide({direction: 'from-bottom'})}
					timing={linearTiming({durationInFrames: T.t1})}
				/>

				{/* Beat 2 — snap / crunch */}
				<TransitionSeries.Sequence durationInFrames={D.snap}>
					<Beat src={A('clips/snap_raw.mp4')} push={0.05}>
						<div style={band}>
							<Rise delay={4}>
								<p style={{...headline, fontSize: 132}}>Real crunch</p>
							</Rise>
							<div style={{alignSelf: 'center'}}>
								<Accent delay={14} width={220} />
							</div>
						</div>
					</Beat>
				</TransitionSeries.Sequence>

				<TransitionSeries.Transition
					presentation={wipe({direction: 'from-left'})}
					timing={linearTiming({durationInFrames: T.t2})}
				/>

				{/* Beat 3 — cookie cluster reveal */}
				<TransitionSeries.Sequence durationInFrames={D.cookies}>
					<Beat src={A('clips/cookies_raw.mp4')} push={0.04}>
						<div style={band}>
							<Rise delay={4}>
								<p
									style={{
										...headline,
										fontFamily: INTER,
										fontWeight: 800,
										fontSize: 56,
										letterSpacing: 5,
									}}
								>
									Almond · Cashew · Millet
								</p>
							</Rise>
						</div>
					</Beat>
				</TransitionSeries.Sequence>

				<TransitionSeries.Transition
					presentation={fade()}
					timing={linearTiming({durationInFrames: T.t3})}
				/>

				{/* Beat 4 — pack reveal + end card */}
				<TransitionSeries.Sequence durationInFrames={D.pack}>
					<Beat src={A('clips/pack_raw.mp4')} push={0.03}>
						<div style={{...band, top: 150}}>
							<Rise delay={20}>
								<p style={{...kicker, fontSize: 26, color: CREAM}}>Organic millet cookies</p>
							</Rise>
							<Rise delay={32} style={{marginTop: 18}}>
								<p style={{...headline, fontSize: 66}}>Millet not maida</p>
							</Rise>
							<Rise delay={40} style={{marginTop: 10}}>
								<p style={{...headline, fontSize: 66}}>Certified organic</p>
							</Rise>
							<Rise delay={48} style={{marginTop: 10}}>
								<p style={{...headline, fontSize: 66}}>Actually good</p>
							</Rise>
							<div style={{alignSelf: 'center'}}>
								<Accent delay={56} width={260} />
							</div>
							<CtaPill delay={70} />
						</div>
					</Beat>
				</TransitionSeries.Sequence>
			</TransitionSeries>

			<Audio src={A('audio/music.mp3')} volume={musicGain} />
		</AbsoluteFill>
	);
};

const CtaPill: React.FC<{delay: number}> = ({delay}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - delay, fps, config: {damping: 200, mass: 0.6}});
	const op = interpolate(frame, [delay, delay + 6], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<div
			style={{
				marginTop: 40,
				opacity: op,
				transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
				border: `2px solid ${CREAM}`,
				borderRadius: 999,
				padding: '14px 34px',
				background: 'rgba(60,6,6,0.35)',
			}}
		>
			<p
				style={{
					fontFamily: INTER,
					fontWeight: 600,
					fontSize: 36,
					color: CREAM,
					letterSpacing: 2,
					margin: 0,
				}}
			>
				Shop now on caveman.co.in
			</p>
		</div>
	);
};
