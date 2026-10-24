import {interpolate, useCurrentFrame} from 'remotion';
import {C, clamp} from './theme';

// Hand-drawn SVG icons for the Pusht accumulative reel. All strokes mimic a
// marker — rounded line-caps, slightly uneven joins, forest-green or burgundy.

type IconProps = {size?: number; color?: string; drawFrom?: number; drawDur?: number};

const useDraw = (from: number, dur: number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [from, from + dur], [0, 1], clamp);
};

// Leaf — CERTIFIED ORGANIC callout
export const LeafIcon: React.FC<IconProps> = ({size = 90, color = C.forest, drawFrom = 0, drawDur = 18}) => {
  const t = useDraw(drawFrom, drawDur);
  const dash = 220;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <path
        d="M 50 10 Q 20 25, 20 55 Q 20 85, 50 90 Q 80 85, 80 55 Q 80 25, 50 10 Z"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dash}
        strokeDashoffset={dash * (1 - t)}
        fill="none"
      />
      <path
        d="M 50 20 Q 50 55, 50 85"
        stroke={color}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeDasharray={100}
        strokeDashoffset={100 * (1 - t)}
      />
      <path
        d="M 50 40 Q 60 40, 68 32"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={60}
        strokeDashoffset={60 * (1 - t)}
      />
      <path
        d="M 50 55 Q 60 55, 68 48"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={60}
        strokeDashoffset={60 * (1 - t)}
      />
    </svg>
  );
};

// Grain outline — UNPOLISHED callout (a whole rice grain with its layers)
export const GrainIcon: React.FC<IconProps> = ({size = 90, color = C.forest, drawFrom = 0, drawDur = 18}) => {
  const t = useDraw(drawFrom, drawDur);
  const dash = 240;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <ellipse
        cx={50}
        cy={50}
        rx={20}
        ry={42}
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={dash}
        strokeDashoffset={dash * (1 - t)}
        fill="none"
      />
      {/* inner line showing kept bran layer */}
      <ellipse
        cx={50}
        cy={50}
        rx={13}
        ry={32}
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={150}
        strokeDashoffset={150 * (1 - t)}
        opacity={0.6}
        fill="none"
      />
    </svg>
  );
};

// Red drop — ANTHOCYANIN callout
export const DropIcon: React.FC<IconProps> = ({size = 90, color = C.burgundy, drawFrom = 0, drawDur = 18}) => {
  const t = useDraw(drawFrom, drawDur);
  const dash = 220;
  const fillOpacity = interpolate(useCurrentFrame(), [drawFrom + drawDur - 4, drawFrom + drawDur + 10], [0, 0.9], clamp);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path
        d="M 50 12 Q 25 45, 25 65 A 25 25 0 0 0 75 65 Q 75 45, 50 12 Z"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dash}
        strokeDashoffset={dash * (1 - t)}
        fill={color}
        fillOpacity={fillOpacity}
      />
      <path
        d="M 42 52 Q 44 44, 50 42"
        stroke={C.cream}
        strokeWidth={3}
        strokeLinecap="round"
        opacity={fillOpacity}
      />
    </svg>
  );
};

// Bowl — NUTTY callout
export const BowlIcon: React.FC<IconProps> = ({size = 90, color = C.forest, drawFrom = 0, drawDur = 18}) => {
  const t = useDraw(drawFrom, drawDur);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <path
        d="M 15 45 Q 50 85, 85 45"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={160}
        strokeDashoffset={160 * (1 - t)}
      />
      <path
        d="M 15 45 L 85 45"
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray={80}
        strokeDashoffset={80 * (1 - t)}
      />
      {/* three grains above the rim */}
      <ellipse
        cx={38}
        cy={32}
        rx={5}
        ry={10}
        stroke={color}
        strokeWidth={2.5}
        strokeDasharray={60}
        strokeDashoffset={60 * (1 - t)}
        fill="none"
      />
      <ellipse
        cx={55}
        cy={25}
        rx={5}
        ry={10}
        stroke={color}
        strokeWidth={2.5}
        strokeDasharray={60}
        strokeDashoffset={60 * (1 - t)}
        fill="none"
      />
      <ellipse
        cx={70}
        cy={32}
        rx={5}
        ry={10}
        stroke={color}
        strokeWidth={2.5}
        strokeDasharray={60}
        strokeDashoffset={60 * (1 - t)}
        fill="none"
      />
    </svg>
  );
};

// Wavy — CHEWY callout (3 wavy lines suggesting chew)
export const WavyIcon: React.FC<IconProps> = ({size = 90, color = C.forest, drawFrom = 0, drawDur = 18}) => {
  const t = useDraw(drawFrom, drawDur);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <path
        d="M 15 30 Q 30 20, 50 30 T 85 30"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={120}
        strokeDashoffset={120 * (1 - t)}
      />
      <path
        d="M 15 50 Q 30 40, 50 50 T 85 50"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={120}
        strokeDashoffset={120 * (1 - t)}
      />
      <path
        d="M 15 70 Q 30 60, 50 70 T 85 70"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={120}
        strokeDashoffset={120 * (1 - t)}
      />
    </svg>
  );
};

// Tadka pan — HOLDS TADKA callout
export const PanIcon: React.FC<IconProps> = ({size = 90, color = C.gold, drawFrom = 0, drawDur = 18}) => {
  const t = useDraw(drawFrom, drawDur);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      {/* pan bowl */}
      <path
        d="M 20 50 Q 20 72, 35 76 L 60 76 Q 75 72, 75 50 L 20 50 Z"
        stroke={color}
        strokeWidth={5}
        strokeLinejoin="round"
        strokeDasharray={210}
        strokeDashoffset={210 * (1 - t)}
        fill="none"
      />
      {/* handle */}
      <path
        d="M 75 56 L 92 52"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={30}
        strokeDashoffset={30 * (1 - t)}
      />
      {/* steam/sizzle wisps */}
      <path
        d="M 32 38 Q 35 30, 32 22"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={30}
        strokeDashoffset={30 * (1 - t)}
      />
      <path
        d="M 48 36 Q 52 28, 48 18"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={30}
        strokeDashoffset={30 * (1 - t)}
      />
      <path
        d="M 64 38 Q 68 30, 64 22"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={30}
        strokeDashoffset={30 * (1 - t)}
      />
    </svg>
  );
};

// Curved dashed arrow — the Winona/Taazo DNA. Draws from [x1,y1] to [x2,y2]
// via a bezier mid-point that bends toward (bendX, bendY).
type ArrowProps = {
  from: [number, number];
  to: [number, number];
  bend: [number, number];
  drawFrom: number;
  drawDur?: number;
  color?: string;
  width?: number;
  arrowSize?: number;
};
export const CurvedArrow: React.FC<ArrowProps> = ({
  from,
  to,
  bend,
  drawFrom,
  drawDur = 20,
  color = C.ink,
  width = 3,
  arrowSize = 16,
}) => {
  const t = useDraw(drawFrom, drawDur);
  // approximate path length — bezier arclen ~= start-to-end distance * 1.1
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.sqrt(dx * dx + dy * dy) * 1.15;

  // arrowhead direction — tangent at end point of quadratic bezier is (to - bend)
  const tx = to[0] - bend[0];
  const ty = to[1] - bend[1];
  const tlen = Math.sqrt(tx * tx + ty * ty) || 1;
  const nx = tx / tlen;
  const ny = ty / tlen;
  // perpendicular
  const px = -ny;
  const py = nx;
  const tipBase = [to[0] - nx * arrowSize, to[1] - ny * arrowSize];
  const wingL = [tipBase[0] + px * arrowSize * 0.6, tipBase[1] + py * arrowSize * 0.6];
  const wingR = [tipBase[0] - px * arrowSize * 0.6, tipBase[1] - py * arrowSize * 0.6];

  const headOpacity = interpolate(useCurrentFrame(), [drawFrom + drawDur - 4, drawFrom + drawDur + 6], [0, 1], clamp);

  return (
    <svg
      width={1080}
      height={1920}
      style={{position: 'absolute', top: 0, left: 0, pointerEvents: 'none'}}
    >
      <path
        d={`M ${from[0]} ${from[1]} Q ${bend[0]} ${bend[1]}, ${to[0]} ${to[1]}`}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={`${len * t} ${len}`}
        strokeDashoffset={0}
        fill="none"
      />
      {/* dashed overlay for hand-drawn feel */}
      <path
        d={`M ${from[0]} ${from[1]} Q ${bend[0]} ${bend[1]}, ${to[0]} ${to[1]}`}
        stroke={color}
        strokeWidth={width - 0.5}
        strokeLinecap="round"
        strokeDasharray={`${8 * t} ${12}`}
        fill="none"
        opacity={0.9}
      />
      {/* arrowhead */}
      <g opacity={headOpacity}>
        <path
          d={`M ${wingL[0]} ${wingL[1]} L ${to[0]} ${to[1]} L ${wingR[0]} ${wingR[1]}`}
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
    </svg>
  );
};

// Decorative sparkle — four-point star for subtle motion.
type SparkleProps = {x: number; y: number; size?: number; delay?: number; color?: string};
export const Sparkle: React.FC<SparkleProps> = ({x, y, size = 24, delay = 0, color = C.gold}) => {
  const frame = useCurrentFrame();
  const cycle = (frame - delay) % 90;
  const scale = interpolate(cycle, [0, 25, 50, 90], [0, 1, 0, 0], clamp);
  const opacity = interpolate(cycle, [0, 15, 40, 90], [0, 1, 0, 0], clamp);
  return (
    <svg
      width={size}
      height={size}
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        transform: `scale(${scale})`,
        opacity,
      }}
      viewBox="0 0 24 24"
    >
      <path d="M 12 2 L 14 10 L 22 12 L 14 14 L 12 22 L 10 14 L 2 12 L 10 10 Z" fill={color} />
    </svg>
  );
};
