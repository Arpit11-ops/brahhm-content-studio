import {noise2D} from '@remotion/noise';
import {getLength, getPointAtLength} from '@remotion/paths';
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import {
	Caps,
	Contours,
	Flecks,
	Ground,
	Jar,
	JAR,
	Leader,
	Mist,
	Pill,
	Press,
	Ring,
	SerifLine,
	Shine,
	Sprite,
	SPATULA,
	Spatula,
	spr,
	Strike,
	Trail,
} from './Kit';
import {accel, camera, clamp, expoOut, float, glide, land, lerp, life, ramp, seeded, sine} from './motion';
import {MAP, RIDGES, RINGS, TRAIL} from './topo';
import {ACCENT, C, CUT, END, H, T, W, file, wd} from './theme';

const PLATE = {w: 1024, h: 1536};

/* far plane P0: the Codex Himalayan plate */
const Peaks: React.FC<{y?: number; opacity?: number; blur?: number; scale?: number}> = ({y = 0, opacity = 0.7, blur = 1.5, scale = 1}) => {
	const w = 1300;
	const h = (w * PLATE.h) / PLATE.w;
	return (
		<Img
			src={file('art/peaks.png')}
			style={{position: 'absolute', left: (W - w) / 2, top: y, width: w, height: h, opacity, filter: `blur(${blur}px) saturate(0.9)`, scale: `${scale}`}}
		/>
	);
};

/* slate plinth: width w, centred on (x,y); returns the y of its top surface */
const PLINTH = spr('plinth', 0);
const plinthTop = (y: number, w: number) => y - ((w * PLINTH.h) / PLINTH.w) * 0.5 + ((w * PLINTH.h) / PLINTH.w) * 0.3;
const Plinth: React.FC<{x?: number; y: number; w: number; opacity?: number}> = ({x = 540, y, w, opacity = 1}) => <Sprite set="plinth" i={0} x={x} y={y} w={w} opacity={opacity} shadow={0.55} />;

const Cam: React.FC<{children: React.ReactNode; s?: number; x?: number; y?: number; r?: number; ox?: number; oy?: number; opacity?: number}> = ({children, s = 1, x = 0, y = 0, r = 0, ox = 540, oy = 960, opacity = 1}) => (
	<AbsoluteFill style={{transformOrigin: `${ox}px ${oy}px`, scale: `${s}`, translate: `${x}px ${y}px`, rotate: `${r}deg`, opacity}}>{children}</AbsoluteFill>
);

/* ================================================================== */
/* 1 · HOOK — "Looks like a rock. It's a resin"                       */
/* ================================================================== */
const S1_PLINTH_Y = 1235;
const S1_PW = 940;
const LUMP_W = 390;
const S1_LUMP_Y = plinthTop(S1_PLINTH_Y, S1_PW) - ((LUMP_W * spr('lumps', 0).h) / spr('lumps', 0).w) * 0.5 + 34;
const LAND1 = 10;
const DRIP = {x: 690, y0: S1_LUMP_Y - 40};

export const S1Hook: React.FC = () => {
	const f = useCurrentFrame();
	const dust = useMemo(() => {
		const r = seeded(9);
		return new Array(18).fill(0).map(() => ({vx: (r() - 0.5) * 14, vy: -2 - r() * 5, s: 3 + r() * 6, d: r() * 4}));
	}, []);
	if (f > CUT.where + 8) return null;
	const out = 1 - ramp(f, CUT.where - 6, CUT.where + 6);
	const push = 1 + 0.08 * ramp(f, 0, CUT.where - 16, sine);
	const dive = interpolate(f, [CUT.where - 16, CUT.where + 6], [1, 3.4], {...clamp, easing: camera});
	const fall = interpolate(f, [0, LAND1], [-520, S1_LUMP_Y], {...clamp, easing: accel});
	const settle = f > LAND1 ? 7 * Math.exp(-(f - LAND1) / 4) * Math.cos((f - LAND1) / 2.2) : 0;
	const lumpH = (LUMP_W * spr('lumps', 0).h) / spr('lumps', 0).w;
	const rs = 'LOOKS LIKE A ROCK';
	const dripOn = wd('hook', 6) + 2;
	const dripY = DRIP.y0 + lerp(f, dripOn, dripOn + 34, 0, 150, sine) + lerp(f, CUT.where - 18, CUT.where, 0, 60, accel);
	return (
		<AbsoluteFill style={{opacity: out}}>
			<Ground gy={980} i={lerp(f, 0, 16, 0.15, 1)} r={760} />
			<Cam s={push * dive} ox={DRIP.x} oy={dripY}>
				<Plinth y={S1_PLINTH_Y} w={S1_PW} opacity={ramp(f, 0, 10)} />
				{/* dust off the slate on impact */}
				{dust.map((p, i) => {
					const t = f - LAND1 - p.d;
					if (t < 0 || t > 34) return null;
					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: 540 + p.vx * t,
								top: S1_LUMP_Y + lumpH * 0.42 + p.vy * t + 0.09 * t * t,
								width: p.s,
								height: p.s,
								borderRadius: '50%',
								background: C.mist,
								opacity: 0.45 * (1 - t / 34),
								filter: 'blur(1.5px)',
							}}
						/>
					);
				})}
				<div style={{position: 'absolute', left: 540 - LUMP_W / 2, top: fall + settle - lumpH / 2, width: LUMP_W, height: lumpH}}>
					<Img src={file(`sprites/lumps/${spr('lumps', 0).file}`)} style={{width: LUMP_W, height: lumpH, filter: 'drop-shadow(0 26px 22px rgba(3,18,15,0.55))'}} />
					<Shine src={file(`sprites/lumps/${spr('lumps', 0).file}`)} w={LUMP_W} h={lumpH} at={wd('hook', 6) - 2} dur={22} strength={0.75} />
				</div>
				{/* the drip: the one thing a rock can't do */}
				<Sprite set="props" i={0} x={DRIP.x} y={dripY} w={64} opacity={ramp(f, dripOn, dripOn + 6)} scale={1 + 0.12 * ramp(f, dripOn, dripOn + 34)} shadow={0.3} />
			</Cam>
			<Caps text={rs} start={wd('hook', 0) - 2} x={540} y={300} size={86} align="center" width={980} tracking={3} opacity={1 - 0.5 * ramp(f, wd('hook', 4) + 6, wd('hook', 4) + 14)} />
			<Strike x={190} y={346} w={700} start={wd('hook', 4)} dur={9} />
			<SerifLine words={[{text: "It's"}, {text: 'a'}, {text: 'resin', italic: true, color: C.goldHi}]} start={wd('hook', 4)} x={80} y={420} size={138} />
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 2 · WHERE — crane up the survey map to the summit                  */
/* ================================================================== */
const TRAIL_LEN = getLength(TRAIL.d);
const cum = (() => {
	const c = [0];
	for (let i = 1; i < TRAIL.pts.length; i++) c.push(c[i - 1] + Math.hypot(TRAIL.pts[i][0] - TRAIL.pts[i - 1][0], TRAIL.pts[i][1] - TRAIL.pts[i - 1][1]));
	return c;
})();
const midIdx = TRAIL.pts.findIndex((p) => p[0] === TRAIL.way.mid[0] && p[1] === TRAIL.way.mid[1]);
const P_MID = (midIdx > 0 ? cum[midIdx] : cum[Math.floor(cum.length / 2)]) / cum[cum.length - 1];
const OFF = {min: -1330, max: 158};
const trailProgress = (f: number) => interpolate(f, [wd('where', 0) - 4, wd('where', 4), wd('where', 8) + 8], [0, P_MID, 1], {...clamp, easing: sine});
const mapOffset = (f: number) => {
	const p = trailProgress(f);
	const head = getPointAtLength(TRAIL.d, TRAIL_LEN * p) ?? {x: TRAIL.way.valley[0], y: TRAIL.way.valley[1]};
	return Math.max(OFF.min, Math.min(OFF.max, 1150 - head.y));
};
const BEAD_DROP = Math.min(wd('where', 8) + 16, CUT.raw - 16); // always drops before the whip

export const S2Where: React.FC = () => {
	const f = useCurrentFrame();
	if (f < CUT.where - 8 || f > CUT.raw + 8) return null;
	const local = f - CUT.where;
	const fadeIn = ramp(f, CUT.where - 8, CUT.where + 4);
	const whip = interpolate(f, [CUT.raw - 10, CUT.raw + 4], [0, -1500], {...clamp, easing: camera});
	const off = mapOffset(f);
	const rise = 1 - ramp(local, 0, 46);
	const emerge = interpolate(f, [CUT.where - 8, CUT.where + 18], [1.55, 1], {...clamp, easing: expoOut});
	const p = trailProgress(f);
	const head = p > 0 ? getPointAtLength(TRAIL.d, TRAIL_LEN * p) : null;
	const fallP = ramp(f, BEAD_DROP, CUT.raw + 2, accel);
	const sumScreen: [number, number] = [TRAIL.way.summit[0], TRAIL.way.summit[1] + off];
	const way = (k: 'valley' | 'mid' | 'summit') => TRAIL.way[k];
	// labels fade before the crane carries them into the caption / IG chrome zone
	const vis = (k: 'valley' | 'mid' | 'summit') => 1 - ramp(TRAIL.way[k][1] + off, 1240, 1360, sine);
	return (
		<AbsoluteFill style={{opacity: fadeIn}}>
			<Ground gx={600} gy={520 + whip * 0.2} r={900} i={0.95} />
			<Cam s={emerge} oy={1100} y={whip}>
				{/* P0 far plate */}
				<Peaks y={-60 + (off - OFF.max) * 0.15 + 900 * rise * 0.15} opacity={0.72} blur={1.2} />
				<Mist y={900 + (off - OFF.max) * 0.3} opacity={0.3} speed={0.5} />
				{/* P1/P2 ridges */}
				<svg width={1500} height={2100} viewBox="-210 0 1500 2100" style={{position: 'absolute', left: -210, top: 0, overflow: 'visible'}}>
					<defs>
						<linearGradient id="rg1" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#2C7A6E" stopOpacity="0.55" />
							<stop offset="0.5" stopColor="#0F3F37" stopOpacity="0.55" />
							<stop offset="1" stopColor="#0B2B27" stopOpacity="0" />
						</linearGradient>
						<linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#1F5E53" stopOpacity="0.85" />
							<stop offset="0.6" stopColor="#0B2B27" stopOpacity="0.9" />
							<stop offset="1" stopColor="#06201C" stopOpacity="1" />
						</linearGradient>
					</defs>
					<path d={RIDGES[0].d} fill="url(#rg1)" stroke={C.goldHi} strokeOpacity={0.25} strokeWidth={1.5} transform={`translate(0 ${120 + (off - OFF.min) * 0.35 + 900 * rise * 0.35})`} />
					<path d={RIDGES[1].d} fill="url(#rg2)" stroke={C.goldHi} strokeOpacity={0.22} strokeWidth={1.5} transform={`translate(0 ${430 + (off - OFF.min) * 0.6 + 900 * rise * 0.6})`} />
				</svg>
				<Mist y={1250 + (off - OFF.max) * 0.6} opacity={0.28} speed={0.8} h={300} />
				{/* survey map plane (subject) */}
				<div style={{position: 'absolute', left: 0, top: off, width: MAP.w, height: MAP.h}}>
					<Contours paths={MAP.paths} levels={MAP.levels} progress={ramp(local, -4, 56)} vw={MAP.w} vh={MAP.h} width={2.8} opacity={0.98} />
					<Trail d={TRAIL.d} progress={p} head={head && f < BEAD_DROP ? [head.x, head.y] : null} vw={MAP.w} vh={MAP.h} />
				</div>
				{/* P3 near ridge, dark foreground band */}
				<svg width={1500} height={2100} viewBox="-210 0 1500 2100" style={{position: 'absolute', left: -210, top: 0, overflow: 'visible'}}>
					<path d={RIDGES[2].d} fill="#06201C" fillOpacity={0.88} stroke={C.goldHi} strokeOpacity={0.3} strokeWidth={1.5} transform={`translate(0 ${560 + (off - OFF.min) * 0.85 + 900 * rise * 0.85})`} />
				</svg>
				{/* waypoints, in map space */}
				<div style={{position: 'absolute', left: 0, top: off, width: MAP.w, height: MAP.h}}>
					<Leader pts={[[way('valley')[0], way('valley')[1]], [way('valley')[0] + 70, way('valley')[1] - 60], [way('valley')[0] + 160, way('valley')[1] - 60]]} start={wd('where', 0)} opacity={vis('valley')} />
					<Caps text="Valley" opacity={vis('valley')} start={wd('where', 0) + 8} x={way('valley')[0] + 174} y={way('valley')[1] - 86} size={46} />
					<Leader pts={[[way('mid')[0], way('mid')[1]], [way('mid')[0] + 70, way('mid')[1] - 60], [way('mid')[0] + 170, way('mid')[1] - 60]]} start={wd('where', 4) - 2} opacity={vis('mid')} />
					<Caps text="High altitude" opacity={vis('mid')} start={wd('where', 4) + 6} x={way('mid')[0] + 184} y={way('mid')[1] - 86} size={46} />
					<Leader pts={[[way('summit')[0], way('summit')[1]], [way('summit')[0] - 60, way('summit')[1] - 60], [way('summit')[0] - 170, way('summit')[1] - 60]]} start={wd('where', 8) - 2} opacity={vis('summit')} color={C.goldHi} />
					<Caps text="Himalayas" start={wd('where', 8) + 6} x={way('summit')[0] - 184} y={way('summit')[1] - 88} size={52} align="right" width={420} color={C.goldHi} />
				</div>
			</Cam>
			<Flecks count={22} opacity={0.8} seed={17} camY={off} />
			<Pill text="Himalayan Shilajit" start={wd('where', 0) - 2} cx={540} y={212} exitAt={CUT.raw - 12} />
			<SerifLine words={[{text: 'High'}, {text: 'up', italic: true, color: C.goldHi}]} start={wd('where', 4) - 1} x={80} y={330} size={150} exitAt={wd('where', 8) + 6} />
			{/* carry: the summit lets go of one resin bead */}
			{f >= BEAD_DROP ? (
				<Sprite
					set="props"
					i={2}
					x={interpolate(fallP, [0, 1], [sumScreen[0], 540])}
					y={interpolate(fallP, [0, 1], [sumScreen[1] + whip, 1000])}
					w={interpolate(fallP, [0, 1], [46, 120])}
					opacity={ramp(f, BEAD_DROP, BEAD_DROP + 4) * (1 - ramp(f, CUT.raw, CUT.raw + 6))}
				/>
			) : null}
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 3+4 · RAW → CLEAN — magnify the impurities, filter them out        */
/* ================================================================== */
const LUMP = {x: 540, y: 1000, w: 430};
const MESH = {x: 170, w: 740, h: 560};
const LENS = {x: 742, y: 790, r: 186, mag: 2.3, px: 610, py: 905};

const Grid: React.FC<{opacity: number}> = ({opacity}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity}}>
		{new Array(16).fill(0).map((_, i) => (
			<line key={`v${i}`} x1={i * 72 + 18} y1={0} x2={i * 72 + 18} y2={H} stroke={C.mist} strokeOpacity={0.18} strokeWidth={1} />
		))}
		{new Array(28).fill(0).map((_, i) => (
			<line key={`h${i}`} x1={0} y1={i * 72} x2={W} y2={i * 72} stroke={C.mist} strokeOpacity={0.18} strokeWidth={1} />
		))}
	</svg>
);

export const S3Purify: React.FC = () => {
	const f = useCurrentFrame();
	const h2Pre = (LUMP.w * spr('lumps', 1).h) / spr('lumps', 1).w;
	const grit = useMemo(() => {
		const r = seeded(77);
		return new Array(16).fill(0).map((_, i) => ({i: i % 20, x: LUMP.x + (r() - 0.5) * LUMP.w * 0.7, y: LUMP.y + (r() - 0.5) * h2Pre * 0.75, w: 22 + r() * 24, vx: (r() - 0.5) * 3, rot: (r() - 0.5) * 14}));
	}, [h2Pre]);
	if (f < CUT.raw - 4 || f > CUT.jar + 8) return null;
	const enter = glide(f, CUT.raw - 2);
	const tilt = interpolate(f, [wd('clean', 7), CUT.jar + 2], [0, -1200], {...clamp, easing: camera});
	const out = 1 - ramp(f, CUT.jar - 4, CUT.jar + 6);
	const l2 = spr('lumps', 1);
	const l3 = spr('lumps', 2);
	const h2 = (LUMP.w * l2.h) / l2.w;
	const h3 = (LUMP.w * l3.h) / l3.w;
	const bob = float(f, 6, 110);
	const rot = float(f, 2.2, 150, 30);
	// mesh pass
	const meshY = interpolate(f, [wd('clean', 3) - 8, wd('clean', 5) + 18], [-760, 1980], {...clamp, easing: sine});
	const meshMid = meshY + MESH.h * 0.5;
	const top = LUMP.y - h2 / 2;
	const k = Math.max(0, Math.min(1, (meshMid - top) / h2));
	// melt into a ribbon
	const melt = ramp(f, wd('clean', 6), wd('clean', 6) + 22, sine);
	const ribbon = ramp(f, wd('clean', 6) + 4, wd('clean', 8) + 6, expoOut);
	const lensIn = glide(f, wd('raw', 2) - 2);
	const lensOut = ramp(f, T.clean, T.clean + 10);
	const lumpStyle = (hh: number): React.CSSProperties => ({
		position: 'absolute',
		left: LUMP.x - LUMP.w / 2,
		top: LUMP.y - hh / 2 + bob,
		width: LUMP.w,
		height: hh,
		rotate: `${rot}deg`,
		scale: `${(0.25 + 0.75 * enter) * (1 + 0.14 * melt)} ${(0.25 + 0.75 * enter) * (1 - 0.38 * melt)}`,
		transformOrigin: '50% 92%',
		filter: 'drop-shadow(0 26px 24px rgba(3,18,15,0.55))',
		opacity: 1 - ramp(f, wd('clean', 7), wd('clean', 7) + 16),
	});
	return (
		<AbsoluteFill style={{opacity: out}}>
			<Ground gy={980} r={760} opacity={ramp(f, CUT.raw - 4, CUT.raw + 4)} />
			<Cam y={tilt}>
				<Grid opacity={0.55 * ramp(f, CUT.raw, CUT.raw + 16)} />
				{/* raw lump, wiped away from the top as the mesh passes */}
				<div style={{...lumpStyle(h2), clipPath: `inset(${k * 100}% -10% -10% -10%)`}}>
					<Img src={file(`sprites/lumps/${l2.file}`)} style={{width: '100%', height: '100%'}} />
				</div>
				{/* purified resin revealed behind it */}
				<div style={{...lumpStyle(h3), top: LUMP.y - h3 / 2 + bob + (h2 - h3) * 0.25, clipPath: `inset(-10% -10% ${(1 - k) * 100}% -10%)`}}>
					<Img src={file(`sprites/lumps/${l3.file}`)} style={{width: '100%', height: '100%'}} />
					<Shine src={file(`sprites/lumps/${l3.file}`)} w={LUMP.w} h={h3} at={wd('clean', 5) + 10} strength={0.7} />
				</div>
				{/* grit falls out where the mesh has passed */}
				{grit.map((g, i) => {
					// each speck lets go the moment the mesh's centre line crosses its height
					const spawn = interpolate(g.y, [top, top + h2], [wd('clean', 3) + 6, wd('clean', 5) + 4], clamp);
					const t = f - spawn;
					if (t < 0 || t > 50) return null;
					const s = spr('grit', g.i);
					return (
						<Sprite
							key={i}
							set="grit"
							i={g.i}
							x={g.x + g.vx * t}
							y={g.y + 0.6 * t * t * 0.5 + 2 * t}
							w={g.w}
							rotate={g.rot * t}
							opacity={1 - t / 50}
							shadow={0.2}
							style={{maxWidth: s.w}}
						/>
					);
				})}
				{/* the filter mesh */}
				<svg width={MESH.w} height={MESH.h} style={{position: 'absolute', left: MESH.x, top: meshY, overflow: 'visible', opacity: life(f, wd('clean', 3) - 8, wd('clean', 5) + 18, 4, 8)}}>
					<defs>
						<pattern id="mesh" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
							<line x1="0" y1="0" x2="0" y2="14" stroke={C.goldHi} strokeOpacity={0.95} strokeWidth={2} />
							<line x1="0" y1="0" x2="14" y2="0" stroke={C.goldHi} strokeOpacity={0.7} strokeWidth={1.5} />
						</pattern>
						<linearGradient id="meshfade" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#fff" stopOpacity="0" />
							<stop offset="0.35" stopColor="#fff" stopOpacity="1" />
							<stop offset="0.65" stopColor="#fff" stopOpacity="1" />
							<stop offset="1" stopColor="#fff" stopOpacity="0" />
						</linearGradient>
						<mask id="meshmask">
							<rect width={MESH.w} height={MESH.h} fill="url(#meshfade)" />
						</mask>
					</defs>
					<rect width={MESH.w} height={MESH.h} rx={28} fill="rgba(6,32,28,0.25)" mask="url(#meshmask)" />
					<rect width={MESH.w} height={MESH.h} rx={28} fill="url(#mesh)" mask="url(#meshmask)" />
					<line x1={20} y1={MESH.h * 0.5} x2={MESH.w - 20} y2={MESH.h * 0.5} stroke={C.cream} strokeOpacity={0.75} strokeWidth={3} strokeLinecap="round" />
				</svg>
				{/* amber ribbon: the clean resin flows on, down to the jar */}
				{ribbon > 0 ? (
					<svg width={W} height={2600} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
						<defs>
							<linearGradient id="amber" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0" stopColor="#5A2E12" />
								<stop offset="0.5" stopColor={C.amber} />
								<stop offset="1" stopColor="#3A1A08" />
							</linearGradient>
						</defs>
						<path d={`M540,${LUMP.y + 150} C 600,${LUMP.y + 430} 470,${LUMP.y + 700} 540,${LUMP.y + 1000} S 560,${LUMP.y + 1300} 540,${LUMP.y + 1420}`} fill="none" stroke="url(#amber)" strokeWidth={44} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ribbon} />
						<path d={`M528,${LUMP.y + 150} C 588,${LUMP.y + 430} 458,${LUMP.y + 700} 528,${LUMP.y + 1000} S 548,${LUMP.y + 1300} 528,${LUMP.y + 1420}`} fill="none" stroke={C.goldHi} strokeOpacity={0.55} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ribbon} />
					</svg>
				) : null}
				{/* loupe on the impurities */}
				{f >= wd('raw', 2) - 2 && lensOut < 1 ? (
					<>
						<Leader pts={[[LENS.px, LENS.py], [LENS.x - LENS.r * 0.72, LENS.y + LENS.r * 0.7]]} start={wd('raw', 2) - 2} dur={8} opacity={1 - lensOut} color={C.mist} />
						<div
							style={{
								position: 'absolute',
								left: LENS.x - LENS.r,
								top: LENS.y - LENS.r,
								width: LENS.r * 2,
								height: LENS.r * 2,
								borderRadius: '50%',
								overflow: 'hidden',
								scale: `${lensIn * (1 - lensOut)}`,
								border: `4px solid ${C.cream}`,
								boxShadow: `0 0 0 2px rgba(227,197,127,0.6), 0 24px 40px rgba(3,18,15,0.55)`,
								background: C.deep,
							}}
						>
							<Img
								src={file(`sprites/lumps/${l2.file}`)}
								style={{
									position: 'absolute',
									width: LUMP.w * LENS.mag,
									height: h2 * LENS.mag,
									left: LENS.r - (LENS.px - (LUMP.x - LUMP.w / 2)) * LENS.mag,
									top: LENS.r - (LENS.py - (LUMP.y - h2 / 2)) * LENS.mag,
								}}
							/>
						</div>
						<Ring cx={LENS.x - 10} cy={LENS.y + 6} rx={108} ry={86} start={wd('raw', 4) + 2} opacity={1 - lensOut} />
						<Leader pts={[[LENS.x - LENS.r, LENS.y - 40], [LENS.x - LENS.r - 90, LENS.y - 120], [86, LENS.y - 120]]} start={wd('raw', 4)} color={C.cream} />
					</>
				) : null}
				<Caps text="Impurities" start={wd('raw', 4) + 6} x={86} y={LENS.y - 186} size={60} exitAt={wd('clean', 5) + 4} />
				<Strike x={80} y={LENS.y - 156} w={300} start={wd('clean', 3) + 2} exitAt={wd('clean', 5) + 4} />
			</Cam>
			<Pill text="The raw state" start={T.raw - 2} cx={540} y={212} exitAt={T.clean} />
			<Caps text="Purified & filtered" start={wd('clean', 3)} x={540} y={250} size={98} align="center" width={1000} tracking={3} exitAt={CUT.jar - 16} />
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 5 · JAR — poster-exact hero, callouts, stamps                      */
/* ================================================================== */
const S5 = {plinthY: 1290, pw: 1000, jw: 540};
// Props sit on the open FRONT of the slate, clear of the jar (jar spans x≈270–810), in front of it.
const PROP = {resin: [205, 1272] as const, spat: [845, 1292, -112] as const};
/** The S5 camera (slow push + sway) applied to a point, so the carry-layer spatula stays glued to the slate. */
const s5Cam = (f: number, x: number, y: number): [number, number, number] => {
	const s = 1 + 0.07 * ramp(f, ACCENT.jar, CUT.how - 14, sine);
	const sway = 9 * Math.sin((f - ACCENT.jar) / 70);
	return [540 + (x - 540) * s + sway, S5_JAR_Y + (y - S5_JAR_Y) * s, s];
};
const S5_JAR_Y = plinthTop(S5.plinthY, S5.pw) - ((S5.jw * JAR.h) / JAR.w) * 0.5 + 8;

export const S5Jar: React.FC = () => {
	const f = useCurrentFrame();
	if (f < CUT.jar - 22 || f > CUT.how + 10) return null;
	const rise = interpolate(f, [CUT.jar - 22, CUT.jar + 2], [1100, 0], {...clamp, easing: camera});
	const push = 1 + 0.07 * ramp(f, ACCENT.jar, CUT.how - 14, sine);
	const sway = 9 * Math.sin((f - ACCENT.jar) / 70);
	const exit = interpolate(f, [CUT.how - 14, CUT.how + 6], [0, 1], {...clamp, easing: camera});
	const jarFall = interpolate(f, [ACCENT.jar - 12, ACCENT.jar], [-900, S5_JAR_Y], {...clamp, easing: accel});
	const settle = f > ACCENT.jar ? (1 - land(f, ACCENT.jar)) * 10 : 0;
	const callOut = ramp(f, T.none - 8, T.none);
	return (
		<AbsoluteFill style={{opacity: 1 - ramp(f, CUT.how - 2, CUT.how + 8)}}>
			<Ground gy={S5_JAR_Y - 40} r={820} i={1.05} opacity={ramp(f, CUT.jar - 4, CUT.jar + 6)} />
			<Cam s={push * (1 + 0.5 * exit)} x={sway} y={rise} oy={S5_JAR_Y}>
				<Peaks y={-170} opacity={0.42} blur={4} scale={1.04 - 0.04 * ramp(f, CUT.jar, CUT.how)} />
				<Contours
					paths={RINGS.paths}
					levels={20}
					progress={ramp(f, CUT.jar - 10, CUT.jar + 44)}
					reverse
					width={2.2}
					opacity={0.7}
					style={{translate: `0 ${S5_JAR_Y - RINGS.cy}px`}}
				/>
				{/* the ribbon pools, then becomes the rings */}
				<div
					style={{
						position: 'absolute',
						left: 540 - 160,
						top: plinthTop(S5.plinthY, S5.pw) - 30,
						width: 320,
						height: 70,
						borderRadius: '50%',
						background: `radial-gradient(ellipse at 50% 40%, ${C.amber}, #3A1A08 70%)`,
						opacity: life(f, CUT.jar - 16, ACCENT.jar + 2, 4, 10) * 0.9,
						scale: `${0.3 + 0.7 * ramp(f, CUT.jar - 16, CUT.jar - 2)}`,
					}}
				/>
				<Plinth y={S5.plinthY} w={S5.pw} />
				<Jar x={540} y={jarFall + settle - rise} w={S5.jw} shineAt={ACCENT.jar + 8} shadow={ramp(f, ACCENT.jar - 3, ACCENT.jar + 4)} opacity={f < ACCENT.jar - 12 ? 0 : 1} />
				<Sprite set="lumps" i={2} x={PROP.resin[0]} y={PROP.resin[1]} w={120} opacity={ramp(f, ACCENT.jar + 4, ACCENT.jar + 16)} />
				{/* callouts, on the spoken word */}
				<Leader pts={[[738, S5_JAR_Y - 70], [796, 548], [948, 548]]} start={wd('stays', 3) - 2} opacity={1 - callOut} />
				<Caps text="With fulvic acid" start={wd('stays', 3) + 4} x={948} y={478} size={52} align="right" width={560} exitAt={T.none - 8} />
				<Leader pts={[[340, S5_JAR_Y - 20], [292, 668], [88, 668]]} start={wd('stays', 6) - 2} opacity={1 - callOut} />
				<Caps text="With trace minerals" start={wd('stays', 6) + 4} x={88} y={598} size={52} width={600} exitAt={T.none - 8} />
			</Cam>
			<Press text="No additives" start={wd('none', 1) - 1} x={330} y={520} />
			<Press text="No fillers" start={wd('none', 3) - 1} x={752} y={520} />
			<Flecks count={18} opacity={0.6 * ramp(f, ACCENT.jar, ACCENT.jar + 20)} seed={23} />
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* carry layer: the real gold spatula, from the slate (5) into the    */
/* dose (6). One element, one continuous move.                        */
/* ================================================================== */
const GLASS = {x: 700, y: 1062, w: 400};
const GLASS_TOP = GLASS.y - (GLASS.w * 1036) / 722 / 2;
const WATER_Y = GLASS_TOP + ((GLASS.w * 1036) / 722) * 0.255;

type Pose = [number, number, number, number, number]; // frame, x, y, rotate, width
const SPATULA_KEYS = (): Pose[] => [
	[ACCENT.jar + 4, PROP.spat[0], PROP.spat[1], PROP.spat[2], 70],
	[CUT.how - 14, PROP.spat[0], PROP.spat[1], PROP.spat[2], 70],
	[CUT.how + 6, 420, 900, -30, 170],
	[ACCENT.water - 16, 420, 900, -30, 170],
	[ACCENT.water - 6, 810, 802, -34, 170],
	[ACCENT.water + 2, 810, 802, -52, 170],
	[ACCENT.water + 22, 1000, 420, -60, 170],
];
const headOf = (x: number, y: number, r: number, w: number): [number, number] => {
	const hh = (w * SPATULA.h) / SPATULA.w;
	const a = (r * Math.PI) / 180;
	const vx = 0;
	const vy = -hh * 0.38;
	return [x + vx * Math.cos(a) - vy * Math.sin(a), y + vx * Math.sin(a) + vy * Math.cos(a)];
};

export const SpatulaCarry: React.FC = () => {
	const f = useCurrentFrame();
	const K = SPATULA_KEYS();
	if (f < K[0][0] || f > K[K.length - 1][0] + 2) return null;
	const at = (i: number) => interpolate(f, K.map((k) => k[0]), K.map((k) => k[i]), {...clamp, easing: camera});
	const rx = at(1);
	const ry = at(2);
	const r = at(3);
	const rw = at(4);
	const glue = 1 - ramp(f, CUT.how - 14, CUT.how + 6, camera);
	const [cx, cy, cs] = s5Cam(Math.min(f, CUT.how - 14), rx, ry);
	const x = rx + (cx - rx) * glue;
	const y = ry + (cy - ry) * glue;
	const w = rw * (1 + (cs - 1) * glue);
	const op = ramp(f, K[0][0], K[0][0] + 12) * (1 - ramp(f, ACCENT.water + 8, ACCENT.water + 22));
	const [hx, hy] = headOf(x, y, r, w);
	const beadOn = f >= CUT.how - 2 && f < ACCENT.water - 6;
	const fall = ramp(f, ACCENT.water - 6, ACCENT.water, accel);
	const rel = headOf(810, 802, -34, 170);
	const beadX = beadOn ? hx : rel[0];
	const beadY = beadOn ? hy - 28 : interpolate(fall, [0, 1], [rel[1] - 28, WATER_Y + 6]);
	const sink = ramp(f, ACCENT.water, ACCENT.water + 20);
	return (
		<AbsoluteFill>
			<Spatula x={x} y={y} w={w} rotate={r} opacity={op} shineAt={CUT.how + 8} />
			{f >= CUT.how - 2 && f < ACCENT.water + 20 ? (
				<Sprite set="props" i={3} x={beadX} y={beadY + sink * 30} w={78 * (1 - sink * 0.8)} opacity={ramp(f, CUT.how - 2, CUT.how + 6) * (1 - sink)} shadow={0.25} />
			) : null}
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 6 · HOW — pea size, into warm water, the dose                      */
/* ================================================================== */
const Icon: React.FC<{kind: 'water' | 'milk' | 'tea'; x: number; y: number; start: number; label: string; dim?: number}> = ({kind, x, y, start, label, dim = 1}) => {
	const f = useCurrentFrame();
	if (f < start) return null;
	const g = glide(f, start);
	const draw = ramp(f, start, start + 16);
	const st = {fill: 'none', stroke: C.cream, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - draw};
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, g * 1.5) * dim, translate: `${(1 - g) * -30}px 0`}}>
			<svg width={92} height={92} viewBox="0 0 92 92" style={{position: 'absolute', left: 0, top: 0}}>
				<circle cx={46} cy={46} r={43} fill="rgba(6,32,28,0.35)" stroke={C.mist} strokeOpacity={0.7} strokeWidth={2} />
				{kind === 'water' ? (
					<>
						<path d="M30 34 L34 70 L58 70 L62 34 Z" {...st} />
						<path d="M32 48 L60 48" {...st} />
						<path d="M40 26 C 37 22, 43 19, 40 15 M52 26 C 49 22, 55 19, 52 15" {...st} />
					</>
				) : kind === 'milk' ? (
					<>
						<path d="M38 18 L54 18 L54 28 L60 38 L60 72 L32 72 L32 38 L38 28 Z" {...st} />
						<path d="M32 48 L60 48" {...st} />
					</>
				) : (
					<>
						<path d="M24 40 L64 40 L60 62 C 58 68, 30 68, 28 62 Z" {...st} />
						<path d="M64 46 C 74 46, 74 58, 61 58" {...st} />
						<path d="M42 34 C 40 24, 50 18, 56 20 C 56 28, 48 34, 42 34 Z M42 34 L52 23" {...st} />
					</>
				)}
			</svg>
			<div style={{position: 'absolute', left: 112, top: 24, fontFamily: 'inherit', whiteSpace: 'nowrap'}}>
				<Caps text={label} start={start + 4} x={0} y={0} size={48} width={420} />
			</div>
		</div>
	);
};

export const S6How: React.FC = () => {
	const f = useCurrentFrame();
	if (f < CUT.how - 6 || f > CUT.cta + 10) return null;
	const enter = ramp(f, CUT.how - 6, CUT.how + 8);
	const swirl = interpolate(f, [CUT.cta - 20, CUT.cta + 8], [0, 1], {...clamp, easing: camera});
	const glassIn = glide(f, wd('how', 4) - 4);
	const gx = interpolate(glassIn, [0, 1], [1320, GLASS.x]);
	const tint = ramp(f, ACCENT.water, ACCENT.water + 70, sine);
	const doseDim = 1 - 0.55 * ramp(f, T.dose - 4, T.dose + 6);
	const gh = (GLASS.w * 1036) / 722;
	return (
		<AbsoluteFill style={{opacity: enter * (1 - ramp(f, CUT.cta - 2, CUT.cta + 10))}}>
			<Ground gx={620} gy={980} r={820} />
			<Cam s={1 + 0.7 * swirl} r={18 * swirl} ox={GLASS.x} oy={WATER_Y + 160}>
				<Contours paths={RINGS.paths} levels={20} progress={1} width={2} opacity={0.22 + 0.4 * swirl} style={{translate: `${GLASS.x - RINGS.cx}px ${WATER_Y + 160 - RINGS.cy}px`, rotate: `${f * 0.06}deg`}} />
				{/* pea-size scale diagram */}
				{f < wd('how', 5) + 8 ? (
					<>
						<Sprite set="props" i={1} x={486} y={704} w={80} opacity={ramp(f, wd('how', 2) - 2, wd('how', 2) + 6) * (1 - ramp(f, wd('how', 5) - 2, wd('how', 5) + 6))} shadow={0.25} />
						<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ramp(f, wd('how', 2) + 2, wd('how', 2) + 10) * (1 - ramp(f, wd('how', 5) - 2, wd('how', 5) + 6))}}>
							<path d="M270,660 L270,644 L536,644 L536,660" fill="none" stroke={C.goldHi} strokeWidth={3.5} strokeLinecap="round" />
							<text x={404} y={722} textAnchor="middle" fill={C.cream} fontSize={44} fontFamily="serif" opacity={0.85}>
								=
							</text>
						</svg>
						<Caps text="Pea size" start={wd('how', 2) + 6} x={404} y={566} size={56} align="center" width={420} exitAt={wd('how', 5) - 2} />
					</>
				) : null}
				{/* the glass of warm water (real see-through keyed cut-out) */}
				<Img src={file('sprites/glass.png')} style={{position: 'absolute', left: gx - GLASS.w / 2, top: GLASS.y - gh / 2, width: GLASS.w, height: gh, opacity: Math.min(1, glassIn * 1.4)}} />
				{/* amber dissolve: tendrils curling down from where the bead lands */}
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<defs>
						<radialGradient id="bloom" cx="0.5" cy="0.4" r="0.6">
							<stop offset="0" stopColor="#7A3E16" stopOpacity="0.95" />
							<stop offset="0.55" stopColor={C.amber} stopOpacity="0.45" />
							<stop offset="1" stopColor={C.amber} stopOpacity="0" />
						</radialGradient>
						<clipPath id="water">
							<path d={`M${GLASS.x - 168},${WATER_Y} L${GLASS.x + 168},${WATER_Y} L${GLASS.x + 152},${GLASS.y + gh * 0.36} Q${GLASS.x},${GLASS.y + gh * 0.4} ${GLASS.x - 152},${GLASS.y + gh * 0.36} Z`} />
						</clipPath>
					</defs>
					<g clipPath="url(#water)">
						<rect x={GLASS.x - 200} y={WATER_Y} width={400} height={gh} fill={C.amber} opacity={0.32 * tint} />
						{f >= ACCENT.water ? (
								<>
									{/* diffuse amber bloom sinking from the impact point */}
									<ellipse
										cx={GLASS.x + noise2D('bloom', 0, (f - ACCENT.water) * 0.01) * 20}
										cy={WATER_Y + 30 + 150 * expoOut(Math.min(1, (f - ACCENT.water) / 90))}
										rx={40 + 150 * expoOut(Math.min(1, (f - ACCENT.water) / 90))}
										ry={30 + 120 * expoOut(Math.min(1, (f - ACCENT.water) / 90))}
										fill="url(#bloom)"
										opacity={0.95 * (1 - 0.35 * Math.min(1, (f - ACCENT.water) / 150))}
										style={{filter: 'blur(14px)'}}
									/>
									{/* smoky tendrils: wide, soft, curling sideways as they sink */}
									{new Array(8).fill(0).map((_, i) => {
										const t0 = f - ACCENT.water - i * 2;
										if (t0 < 0) return null;
										const L = 300 * expoOut(Math.min(1, t0 / 80));
										const pts: string[] = [];
										for (let j = 0; j <= 30; j++) {
											const u = j / 30;
											const curl = noise2D(`tend${i}`, u * 1.3 + i * 2.1, t0 * 0.014) * 190 * u + Math.sin(u * 4 + i * 1.7 + t0 * 0.035) * 40 * u * u;
											pts.push(`${(GLASS.x + (i - 3.5) * 12 + curl).toFixed(1)},${(WATER_Y + 10 + u * L).toFixed(1)}`);
										}
										return (
											<path
												key={i}
												d={'M' + pts.join(' L')}
												fill="none"
												stroke={i % 2 ? '#6B3414' : C.amber}
												strokeOpacity={0.42 * (1 - Math.min(1, t0 / 170))}
												strokeWidth={13 - i * 1.1}
												strokeLinecap="round"
												strokeLinejoin="round"
												style={{filter: 'blur(7px)'}}
											/>
										);
									})}
								</>
							) : null}
					</g>
					{/* ripple on impact */}
					{f >= ACCENT.water && f < ACCENT.water + 30 ? (
						<ellipse cx={GLASS.x} cy={WATER_Y + 4} rx={30 + (f - ACCENT.water) * 5} ry={6 + (f - ACCENT.water) * 0.9} fill="none" stroke={C.cream} strokeOpacity={0.6 * (1 - (f - ACCENT.water) / 30)} strokeWidth={2.5} />
					) : null}
				</svg>
			</Cam>
			<Icon kind="water" x={80} y={760} start={wd('how', 6) - 2} label="Warm water" dim={doseDim} />
			<Icon kind="milk" x={80} y={900} start={wd('how', 8) - 2} label="Milk" dim={doseDim} />
			<Icon kind="tea" x={80} y={1040} start={wd('how', 10) - 2} label="Green tea" dim={doseDim} />
			<Pill text="How to take it" start={T.how - 2} cx={540} y={212} exitAt={CUT.cta - 10} />
			<Caps text="Once or twice a day" start={wd('dose', 0) - 1} x={540} y={320} size={78} align="center" width={1000} exitAt={CUT.cta - 12} />
			<Caps text="After meals" start={wd('dose', 5) - 1} x={540} y={410} size={78} align="center" width={1000} color={C.goldHi} exitAt={CUT.cta - 12} />
		</AbsoluteFill>
	);
};

/* ================================================================== */
/* 7 · CTA — the poster, assembled                                    */
/* ================================================================== */
const S7 = {plinthY: 1290, pw: 1000, jw: 500};
const S7_JAR_Y = plinthTop(S7.plinthY, S7.pw) - ((S7.jw * JAR.h) / JAR.w) * 0.5 + 8;

export const S7Cta: React.FC = () => {
	const f = useCurrentFrame();
	if (f < CUT.cta - 8) return null;
	const rot = interpolate(f, [CUT.cta - 8, CUT.cta + 30], [18, 0], {...clamp, easing: expoOut});
	const zoom = interpolate(f, [CUT.cta - 8, CUT.cta + 30], [1.6, 1], {...clamp, easing: expoOut});
	const pull = interpolate(f, [CUT.cta, CUT.cta + 64], [1.06, 1], {...clamp, easing: sine});
	const jarIn = glide(f, CUT.cta + 2);
	return (
		<AbsoluteFill style={{opacity: ramp(f, CUT.cta - 8, CUT.cta + 6)}}>
			<Ground gy={S7_JAR_Y - 30} r={860} i={1.08} />
			<Cam s={pull} oy={S7_JAR_Y}>
				<Peaks y={-150} opacity={0.5} blur={2.5} />
				<div style={{position: 'absolute', inset: 0, rotate: `${rot}deg`, scale: `${zoom}`, transformOrigin: `540px ${S7_JAR_Y}px`}}>
					<Contours paths={RINGS.paths} levels={20} progress={1} width={2.2} opacity={0.72} style={{translate: `0 ${S7_JAR_Y - RINGS.cy}px`}} />
				</div>
				<Plinth y={S7.plinthY} w={S7.pw} opacity={ramp(f, CUT.cta, CUT.cta + 14)} />
				<Jar x={540} y={S7_JAR_Y + (1 - jarIn) * 60} w={S7.jw * (0.92 + 0.08 * jarIn)} opacity={Math.min(1, jarIn * 1.5)} shineAt={wd('cta', 0) + 6} />
				<Sprite set="lumps" i={2} x={PROP.resin[0]} y={PROP.resin[1]} w={116} opacity={ramp(f, CUT.cta + 14, CUT.cta + 26)} />
				<Spatula x={PROP.spat[0]} y={PROP.spat[1]} w={70} rotate={PROP.spat[2]} opacity={ramp(f, CUT.cta + 16, CUT.cta + 28)} />
			</Cam>
			<Pill text="Himalayan Shilajit" start={CUT.cta + 6} cx={540} y={208} />
			<SerifLine words={[{text: 'The'}, {text: 'resin,'}]} start={CUT.cta + 10} x={60} y={290} size={140} width={960} />
			<SerifLine words={[{text: 'purified', italic: true}]} start={CUT.cta + 18} x={60} y={428} size={140} width={960} />
			<SerifLine words={[{text: 'A Himalayan resin, filtered clean', italic: true, color: C.goldHi}]} start={CUT.cta + 30} x={60} y={600} size={46} width={960} stagger={0.5} weight={500} />
			<Pill text="Available on healthfields.in" start={wd('cta', 4) - 2} cx={540} y={1424} size={38} font="serif" />
			<Flecks count={16} opacity={0.5 * ramp(f, CUT.cta, CUT.cta + 30)} seed={31} />
		</AbsoluteFill>
	);
};

export const SCENE_END = END;
export {H};
