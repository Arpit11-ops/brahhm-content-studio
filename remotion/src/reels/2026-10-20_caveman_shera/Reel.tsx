import {
	AbsoluteFill,
	Sequence,
	Img,
	staticFile,
	useCurrentFrame,
	interpolate,
	Easing,
} from 'remotion';
import {Video, Audio} from '@remotion/media';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';
import {VO} from './vo-timings';

const {fontFamily: ANTON} = loadAnton();
const {fontFamily: OSWALD} = loadOswald();

// ---- timing ----
export const CAVEMAN_SHERA_DURATION = 870; // 29s @ 30fps
const B = {
	hook: 0,
	lineup: 120,
	fire: 255,
	ash: 360,
	reveal: 435,
	proof: 585,
	end: 720,
	done: 870,
};

// music ducking ranges (comp frames) where VO speaks
const VO_RANGES: [number, number][] = [
	[8, 57],
	[126, 198],
	[261, 314],
	[465, 498],
	[591, 710],
	[730, 860],
];

// ---- palette ----
const CAVE_RED = '#BE1A1A';
const CRIMSON = '#8B0000';
const WHITE = '#FFFFFF';

const A = (p: string) => staticFile(`reels/2026-10-20_caveman_shera/${p}`);
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

// ---- background clips ----
const ClipInner: React.FC<{
	file: string;
	fadeIn: number;
	playbackRate?: number;
}> = ({file, fadeIn, playbackRate}) => {
	const frame = useCurrentFrame();
	const opacity = fadeIn
		? interpolate(frame, [0, fadeIn], [0, 1], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
			})
		: 1;
	return (
		<AbsoluteFill style={{opacity}}>
			<Video
				src={A(`clips/${file}`)}
				volume={0}
				playbackRate={playbackRate}
				style={{width: '100%', height: '100%', objectFit: 'cover'}}
			/>
		</AbsoluteFill>
	);
};

const clip = (
	file: string,
	from: number,
	durationInFrames: number,
	fadeIn = 0,
	playbackRate?: number,
) => (
	<Sequence from={from} durationInFrames={durationInFrames}>
		<ClipInner file={file} fadeIn={fadeIn} playbackRate={playbackRate} />
	</Sequence>
);

// Fade + translate a block in after `from`, out before `to` (comp-absolute frames)
const useReveal = (from: number, to: number, rise = 40) => {
	const frame = useCurrentFrame();
	const inProg = interpolate(frame, [from, from + 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: easeOut,
	});
	const outProg = interpolate(frame, [to - 10, to], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return {opacity: Math.min(inProg, outProg), translateY: (1 - inProg) * rise};
};

// ---- VO ----
const vo = (key: keyof typeof VO, from: number) => (
	<Sequence from={from} durationInFrames={Math.ceil(VO[key].duration * 30) + 6}>
		<Audio src={A(`vo/${key}.wav`)} volume={1} />
	</Sequence>
);

// ---- text blocks ----
const HookText: React.FC = () => {
	const {opacity, translateY} = useReveal(B.hook + 8, B.lineup, 50);
	return (
		<div
			style={{
				position: 'absolute',
				left: 70,
				right: 70,
				top: 1150,
				opacity,
				transform: `translateY(${translateY}px)`,
			}}
		>
			<div
				style={{
					position: 'absolute',
					left: -70,
					right: -70,
					top: -60,
					bottom: -60,
					background:
						'radial-gradient(120% 80% at 30% 60%, rgba(0,0,0,0.72) 0%, transparent 72%)',
					filter: 'blur(4px)',
					zIndex: -1,
				}}
			/>
			<div
				style={{
					fontFamily: ANTON,
					fontSize: 46,
					letterSpacing: 7,
					textTransform: 'uppercase',
					color: WHITE,
					textShadow: `0 2px 10px rgba(0,0,0,0.95), 0 0 2px ${CAVE_RED}`,
				}}
			>
				This Dussehra
			</div>
			<div
				style={{
					fontFamily: ANTON,
					fontSize: 118,
					lineHeight: 0.98,
					textTransform: 'uppercase',
					color: WHITE,
					textShadow: '0 4px 22px rgba(0,0,0,0.9)',
					marginTop: 6,
				}}
			>
				Good <span style={{color: CAVE_RED}}>wins</span>
			</div>
		</div>
	);
};

const JunkTags: React.FC = () => {
	const tags = ['refined flour', 'palm oil', 'additives'];
	const frame = useCurrentFrame();
	return (
		<>
			{tags.map((t, i) => {
				const appear = B.lineup + 18 + i * 22;
				const p = interpolate(frame, [appear, appear + 12], [0, 1], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
					easing: easeOut,
				});
				const out = interpolate(frame, [B.fire - 10, B.fire], [1, 0], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				});
				return (
					<div
						key={t}
						style={{
							position: 'absolute',
							right: 80,
							top: 360 + i * 130,
							fontFamily: ANTON,
							fontSize: 64,
							textTransform: 'uppercase',
							color: WHITE,
							opacity: Math.min(p, out),
							transform: `translateX(${(1 - p) * 60}px)`,
							textShadow: `0 2px 12px rgba(0,0,0,0.9)`,
							borderRight: `8px solid ${CAVE_RED}`,
							paddingRight: 18,
						}}
					>
						{t}
					</div>
				);
			})}
		</>
	);
};

const CenterLine: React.FC<{text: string; from: number; to: number}> = ({
	text,
	from,
	to,
}) => {
	const {opacity, translateY} = useReveal(from, to, 40);
	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				right: 60,
				top: 1240,
				textAlign: 'center',
				fontFamily: ANTON,
				fontSize: 104,
				lineHeight: 1,
				textTransform: 'uppercase',
				color: WHITE,
				opacity,
				transform: `translateY(${translateY}px)`,
				textShadow: '0 4px 22px rgba(0,0,0,0.95)',
			}}
		>
			{text}
		</div>
	);
};

// top scrim so headline/proof read over the packs plate
const TopScrim: React.FC<{from: number; to: number}> = ({from, to}) => {
	const {opacity} = useReveal(from, to, 0);
	return (
		<AbsoluteFill
			style={{
				opacity: opacity * 0.9,
				background:
					'linear-gradient(to bottom, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.3) 26%, transparent 42%)',
			}}
		/>
	);
};

const RevealHeadline: React.FC = () => {
	const {opacity, translateY} = useReveal(B.reveal + 20, B.proof, 44);
	return (
		<div
			style={{
				position: 'absolute',
				left: 70,
				right: 70,
				top: 150,
				textAlign: 'center',
				opacity,
				transform: `translateY(${translateY}px)`,
			}}
		>
			<div
				style={{
					fontFamily: ANTON,
					fontSize: 96,
					lineHeight: 0.98,
					textTransform: 'uppercase',
					color: WHITE,
					textShadow: '0 4px 22px rgba(0,0,0,0.9)',
				}}
			>
				The real
			</div>
			<div
				style={{
					fontFamily: ANTON,
					fontSize: 96,
					lineHeight: 0.98,
					textTransform: 'uppercase',
					color: CAVE_RED,
					textShadow: '0 4px 22px rgba(0,0,0,0.9)',
				}}
			>
				stays
			</div>
		</div>
	);
};

const ProofStrip: React.FC = () => {
	const {opacity, translateY} = useReveal(B.proof + 6, B.end, 36);
	const items = [
		'Certified organic',
		'Gluten-free',
		'No palm oil',
		'No preservatives',
	];
	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				right: 60,
				top: 170,
				textAlign: 'center',
				opacity,
				transform: `translateY(${translateY}px)`,
			}}
		>
			{items.map((it) => (
				<div
					key={it}
					style={{
						fontFamily: OSWALD,
						fontWeight: 600,
						fontSize: 50,
						letterSpacing: 2,
						textTransform: 'uppercase',
						color: WHITE,
						margin: '8px 0',
						textShadow: '0 2px 12px rgba(0,0,0,0.95)',
					}}
				>
					<span style={{color: CAVE_RED}}>·</span> {it}
				</div>
			))}
		</div>
	);
};

const EndCard: React.FC = () => {
	const frame = useCurrentFrame();
	const inP = interpolate(frame, [B.end + 6, B.end + 24], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: easeOut,
	});
	return (
		<AbsoluteFill style={{opacity: inP}}>
			{/* bottom scrim to carry the brand lockup over the packs */}
			<AbsoluteFill
				style={{
					background:
						'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.55) 18%, transparent 36%)',
				}}
			/>
			<Img
				src={A('logo.png')}
				style={{
					position: 'absolute',
					top: 120,
					left: '50%',
					transform: 'translateX(-50%)',
					width: 300,
					objectFit: 'contain',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					left: 60,
					right: 60,
					bottom: 300,
					textAlign: 'center',
					fontFamily: ANTON,
					fontSize: 92,
					textTransform: 'uppercase',
					color: WHITE,
					textShadow: '0 4px 22px rgba(0,0,0,0.95)',
				}}
			>
				Eat like a Caveman
			</div>
			<div
				style={{
					position: 'absolute',
					left: 60,
					right: 60,
					bottom: 230,
					textAlign: 'center',
					fontFamily: OSWALD,
					fontWeight: 500,
					fontSize: 40,
					letterSpacing: 3,
					textTransform: 'uppercase',
					color: WHITE,
					opacity: 0.95,
					textShadow: '0 2px 12px rgba(0,0,0,0.95)',
				}}
			>
				Shop now on caveman.co.in
			</div>
		</AbsoluteFill>
	);
};

// ---- grade + safe-zone overlays ----
const Grade: React.FC = () => (
	<>
		<AbsoluteFill
			style={{
				background: `radial-gradient(130% 90% at 50% 42%, transparent 46%, ${CRIMSON}22 74%, rgba(0,0,0,0.6) 100%)`,
				mixBlendMode: 'multiply',
			}}
		/>
		<AbsoluteFill
			style={{
				background:
					'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 10%)',
			}}
		/>
		<AbsoluteFill
			style={{
				background:
					'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.55) 7%, transparent 15%)',
			}}
		/>
	</>
);

const Music: React.FC = () => {
	const vol = (f: number) => {
		const base = 0.5;
		const duck = 0.16;
		let v = base;
		for (const [s, e] of VO_RANGES) {
			if (f >= s - 6 && f <= e + 8) {
				const into = interpolate(f, [s - 6, s], [base, duck], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				});
				const out = interpolate(f, [e, e + 8], [duck, base], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				});
				v = Math.min(v, into, out);
			}
		}
		const fin = interpolate(f, [0, 18], [0, 1], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
		});
		const fout = interpolate(
			f,
			[CAVEMAN_SHERA_DURATION - 30, CAVEMAN_SHERA_DURATION],
			[1, 0],
			{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
		);
		return v * fin * fout;
	};
	return <Audio src={A('audio/music.mp3')} volume={vol} />;
};

export const Reel: React.FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* --- background clips --- */}
			{clip('1_hook.mp4', B.hook, B.lineup - B.hook)}
			{clip('2_lineup.mp4', B.lineup, B.fire - B.lineup)}
			{clip('3_fire.mp4', B.fire, B.ash - B.fire)}
			{clip('4_ash.mp4', B.ash, B.reveal - B.ash)}
			{/* baked-pack reveal held (slowed) across reveal -> proof -> end */}
			{clip('5_reveal_packs.mp4', B.reveal, B.done - B.reveal, 18, 0.69)}

			{/* --- grade + safe zones --- */}
			<Grade />
			<Music />

			{/* top scrim only while headline / proof are up */}
			<TopScrim from={B.reveal + 16} to={B.end} />

			{/* --- text --- */}
			<HookText />
			<JunkTags />
			<CenterLine text="Better off without" from={B.fire + 6} to={B.ash} />
			<RevealHeadline />
			<ProofStrip />
			<EndCard />

			{/* --- voiceover --- */}
			{vo('l1_hook', B.hook + 8)}
			{vo('l2_lineup', B.lineup + 6)}
			{vo('l3_fire', B.fire + 6)}
			{vo('l4_reveal', B.reveal + 30)}
			{vo('l5_proof', B.proof + 6)}
			{vo('l6_cta', B.end + 10)}
		</AbsoluteFill>
	);
};
