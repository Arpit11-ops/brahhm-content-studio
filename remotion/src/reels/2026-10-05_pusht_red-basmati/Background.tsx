import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, clamp} from './theme';

// Scattered rice-grain pattern with soft radial cream base — Pusht world.
// Grains drift slowly for life, like Taazo's background shapes.
const GRAINS: Array<{x: number; y: number; r: number; rot: number; op: number}> = [
  {x: 110, y: 180, r: 1.0, rot: 24, op: 0.08},
  {x: 920, y: 140, r: 0.8, rot: -18, op: 0.08},
  {x: 60, y: 540, r: 1.1, rot: 12, op: 0.07},
  {x: 980, y: 480, r: 0.9, rot: 72, op: 0.08},
  {x: 150, y: 920, r: 0.7, rot: -40, op: 0.07},
  {x: 940, y: 980, r: 1.0, rot: 55, op: 0.08},
  {x: 80, y: 1340, r: 0.8, rot: 30, op: 0.08},
  {x: 960, y: 1340, r: 1.1, rot: -22, op: 0.07},
  {x: 180, y: 1700, r: 0.9, rot: 44, op: 0.08},
  {x: 880, y: 1760, r: 0.8, rot: -60, op: 0.07},
  {x: 500, y: 60, r: 0.7, rot: 90, op: 0.06},
  {x: 540, y: 1860, r: 0.8, rot: 0, op: 0.06},
];

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  // Slow drift — subtle, nothing fighting the subject.
  const drift = interpolate(frame, [0, 705], [0, 6], clamp);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 44%, ${C.creamSoft} 0%, ${C.cream} 55%, ${C.creamDeep} 100%)`,
      }}
    >
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{position: 'absolute', top: 0, left: 0}}
      >
        {GRAINS.map((g, i) => (
          <ellipse
            key={i}
            cx={g.x}
            cy={g.y + (i % 2 === 0 ? drift : -drift)}
            rx={10 * g.r}
            ry={28 * g.r}
            transform={`rotate(${g.rot} ${g.x} ${g.y})`}
            fill={C.gold}
            opacity={g.op}
          />
        ))}
        {/* a few hand-drawn dot clusters */}
        {[
          [60, 300],
          [1000, 240],
          [40, 1100],
          [1020, 1100],
          [120, 1600],
          [960, 1620],
        ].map(([x, y], i) => (
          <g key={`d${i}`} opacity={0.12}>
            <circle cx={x} cy={y} r={4} fill={C.gold} />
            <circle cx={x + 18} cy={y + 10} r={3} fill={C.gold} />
            <circle cx={x - 14} cy={y + 20} r={3} fill={C.gold} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
