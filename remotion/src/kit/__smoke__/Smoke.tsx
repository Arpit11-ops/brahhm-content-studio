import {lightLeak} from '@remotion/effects/light-leak';
import {noise} from '@remotion/effects/noise';
import {vignette} from '@remotion/effects/vignette';
import {fitText} from '@remotion/layout-utils';
import {Lottie} from '@remotion/lottie';
import {HtmlInCanvasMotionBlur} from '@remotion/motion-blur';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Composition, Solid, useCurrentFrame, useVideoConfig} from 'remotion';

// Smoke test for the packages installed 2026-11-28. Not a reel. Safe to delete.

const PULSE = {
	v: '5.7.4', fr: 30, ip: 0, op: 60, w: 240, h: 240, nm: 'pulse', ddd: 0, assets: [],
	layers: [{
		ddd: 0, ind: 1, ty: 4, nm: 'dot', sr: 1,
		ks: {o: {a: 0, k: 100}, r: {a: 0, k: 0}, p: {a: 0, k: [120, 120, 0]}, a: {a: 0, k: [0, 0, 0]},
			s: {a: 1, k: [{t: 0, s: [60, 60, 100], e: [100, 100, 100]}, {t: 60, s: [100, 100, 100]}]}},
		shapes: [{ty: 'el', p: {a: 0, k: [0, 0]}, s: {a: 0, k: [160, 160]}, nm: 'c', hd: false},
			{ty: 'fl', c: {a: 0, k: [1, 1, 1, 1]}, o: {a: 0, k: 100}, r: 1, bm: 0, nm: 'f'}],
		ip: 0, op: 60, st: 0, bm: 0,
	}],
};

const Mover: React.FC = () => {
	const frame = useCurrentFrame();
	return <div style={{position: 'absolute', top: 1180, left: 80 + frame * 28, width: 160, height: 160, borderRadius: 24, background: '#FFFFFF'}} />;
};

const Smoke: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const {fontSize} = fitText({text: 'CAVEMAN', withinWidth: 920, fontFamily: 'Arial', fontWeight: '900'});
	return (
		<AbsoluteFill style={{background: '#BE1A1A'}}>
			<div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', fontFamily: 'Arial', fontWeight: 900, fontSize, color: '#fff'}}>CAVEMAN</div>
			<ThreeCanvas width={width} height={height} style={{position: 'absolute', inset: 0}} camera={{position: [0, 0, 6]}}>
				<ambientLight intensity={0.6} />
				<directionalLight position={[3, 4, 5]} intensity={2} />
				<mesh rotation={[0.4, frame * 0.05, 0]} position={[0, -0.4, 0]}>
					<boxGeometry args={[1.6, 1.6, 1.6]} />
					<meshStandardMaterial color="#1A0A00" />
				</mesh>
			</ThreeCanvas>
			<div style={{position: 'absolute', top: 1500, left: 420, width: 240, height: 240}}>
				<Lottie animationData={PULSE as never} />
			</div>
			<HtmlInCanvasMotionBlur width={width} height={height} samples={8} shutterAngle={180}>
				<Mover />
			</HtmlInCanvasMotionBlur>
			<Solid width={width} height={height} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}
				effects={[lightLeak({seed: 3, progress: 0.5}), noise({amount: 0.25}), vignette({})]} />
		</AbsoluteFill>
	);
};

// Standard Lottie shape layout: ellipse + fill + transform wrapped in a group.
const DOT = {
	v: '5.7.4', fr: 30, ip: 0, op: 60, w: 400, h: 400, nm: 'dot', ddd: 0, assets: [],
	layers: [{
		ddd: 0, ind: 1, ty: 4, nm: 'dot', sr: 1, ao: 0, ip: 0, op: 60, st: 0, bm: 0,
		ks: {o: {a: 0, k: 100}, r: {a: 0, k: 0}, p: {a: 0, k: [200, 200, 0]}, a: {a: 0, k: [0, 0, 0]},
			s: {a: 1, k: [{t: 0, s: [40, 40, 100], i: {x: [0.5], y: [1]}, o: {x: [0.5], y: [0]}}, {t: 59, s: [100, 100, 100]}]}},
		shapes: [{
			ty: 'gr', nm: 'g', it: [
				{ty: 'el', d: 1, p: {a: 0, k: [0, 0]}, s: {a: 0, k: [300, 300]}, nm: 'e'},
				{ty: 'fl', c: {a: 0, k: [0.745, 0.102, 0.102, 1]}, o: {a: 0, k: 100}, r: 1, nm: 'f'},
				{ty: 'tr', p: {a: 0, k: [0, 0]}, a: {a: 0, k: [0, 0]}, s: {a: 0, k: [100, 100]}, r: {a: 0, k: 0}, o: {a: 0, k: 100}},
			],
		}],
	}],
};

const LottieOnly: React.FC = () => (
	<AbsoluteFill style={{background: '#111', alignItems: 'center', justifyContent: 'center'}}>
		<div style={{width: 400, height: 400}}>
			<Lottie animationData={DOT as never} />
		</div>
	</AbsoluteFill>
);

export const SmokeRoot: React.FC = () => (
	<>
		<Composition id="KitSmoke" component={Smoke} width={1080} height={1920} fps={30} durationInFrames={60} />
		<Composition id="KitLottie" component={LottieOnly} width={600} height={600} fps={30} durationInFrames={60} />
	</>
);
