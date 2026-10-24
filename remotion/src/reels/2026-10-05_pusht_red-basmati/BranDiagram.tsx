import {interpolate, useCurrentFrame} from 'remotion';
import {C, clamp, sans, script} from './theme';

type Props = {
  x: number;
  y: number;
  size?: number;
  drawFrom: number;
};

// Grain cross-section — three layered ellipses, labels stacked BELOW to stay
// clear of the pack. Husk (outer dashed, greyed, "REMOVED"), bran (burgundy, pulses,
// labeled "the bran — the part that's kept"), endosperm (inner cream).
export const BranDiagram: React.FC<Props> = ({x, y, size = 200, drawFrom}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [drawFrom, drawFrom + 24], [0, 1], clamp);
  const branHighlight = interpolate(frame, [drawFrom + 18, drawFrom + 40], [0.5, 0.95], clamp);
  const pulse = 1 + Math.sin((frame - drawFrom) * 0.08) * 0.025;

  const diagramW = size;
  const diagramH = size * 1.1;
  const cx = diagramW / 2;
  const cy = diagramH * 0.42;
  const rxHusk = size * 0.22;
  const ryHusk = size * 0.40;
  const rxBran = rxHusk * 0.78;
  const ryBran = ryHusk * 0.78;
  const rxEndo = rxHusk * 0.42;
  const ryEndo = ryHusk * 0.42;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: diagramW,
        opacity: t,
        transform: `translateY(${(1 - t) * 20}px)`,
        textAlign: 'center',
      }}
    >
      <svg width={diagramW} height={diagramH} viewBox={`0 0 ${diagramW} ${diagramH}`}>
        {/* Husk — outer dashed ellipse (REMOVED) */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rxHusk}
          ry={ryHusk}
          fill="none"
          stroke={C.ink}
          strokeWidth={2.5}
          strokeDasharray="6 5"
          opacity={0.45}
        />
        {/* Bran — solid burgundy ellipse (KEPT) */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rxBran * pulse}
          ry={ryBran * pulse}
          fill={C.burgundy}
          opacity={branHighlight}
        />
        {/* Endosperm — inner cream ellipse */}
        <ellipse cx={cx} cy={cy} rx={rxEndo} ry={ryEndo} fill={C.creamSoft} stroke={C.ink} strokeWidth={1.3} opacity={0.9} />

        {/* HUSK label — tucked top-left of diagram, strike-through */}
        <line
          x1={cx - rxHusk - 2}
          y1={cy - ryHusk + 10}
          x2={cx - rxHusk - 26}
          y2={cy - ryHusk + 2}
          stroke={C.ink}
          strokeWidth={1.4}
          opacity={0.4}
        />
        <text
          x={cx - rxHusk - 32}
          y={cy - ryHusk + 6}
          textAnchor="end"
          fontFamily={sans}
          fontWeight={600}
          fontSize={13}
          letterSpacing={1}
          fill={C.ink}
          opacity={0.4}
          style={{textDecoration: 'line-through'}}
        >
          HUSK
        </text>

        {/* ENDOSPERM micro-label tucked bottom-right */}
        <text
          x={cx + rxEndo + 4}
          y={cy + 4}
          fontFamily={sans}
          fontWeight={500}
          fontSize={11}
          letterSpacing={1}
          fill={C.ink}
          opacity={0.5}
        >
          endosperm
        </text>
      </svg>

      {/* BRAN label — big, below the diagram, same width as diagram */}
      <div
        style={{
          fontFamily: script,
          fontWeight: 700,
          fontSize: 54,
          color: C.burgundy,
          lineHeight: 1,
          marginTop: -14,
        }}
      >
        the bran
      </div>
      <div
        style={{
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 15,
          letterSpacing: 2.5,
          color: C.burgundy,
          marginTop: 4,
        }}
      >
        THE PART THAT'S KEPT
      </div>
    </div>
  );
};
