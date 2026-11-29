import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Kinetic-type kit: text rises out of a clipped box on a spring (the "clipped riser"),
 * the same technique used in the beosam motion-compare ad. All motion is frame-driven.
 */

const CLIP: React.CSSProperties = {overflow: 'hidden', display: 'block'};

export const Riser: React.FC<{
  delay?: number;
  dur?: number;
  damping?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({delay = 0, dur = 18, damping = 16, children, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - delay, fps, durationInFrames: dur, config: {mass: 1, stiffness: 120, damping}});
  const y = (1 - p) * 110;
  return (
    <span style={CLIP}>
      <span style={{display: 'block', transform: `translateY(${y}%)`, ...style}}>{children}</span>
    </span>
  );
};

/** Several stacked lines, each a riser, staggered. */
export const RiseLines: React.FC<{
  lines: React.ReactNode[];
  start?: number;
  stagger?: number;
  dur?: number;
  lineStyle?: React.CSSProperties;
}> = ({lines, start = 0, stagger = 6, dur = 18, lineStyle}) => (
  <>
    {lines.map((ln, i) => (
      <Riser key={i} delay={start + i * stagger} dur={dur} style={lineStyle}>
        {ln}
      </Riser>
    ))}
  </>
);

const InlineRiser: React.FC<{delay: number; dur: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  delay,
  dur,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - delay, fps, durationInFrames: dur, config: {mass: 1, stiffness: 130, damping: 17}});
  const y = (1 - p) * 112;
  const o = interpolate(frame - delay, [0, 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <span style={{display: 'inline-block', transform: `translateY(${y}%)`, opacity: o, ...style}}>{children}</span>;
};

/** A single line revealed word-by-word, each word rising from its own clip. */
export const WordRise: React.FC<{
  text: string;
  start?: number;
  stagger?: number;
  dur?: number;
  style?: React.CSSProperties;
  wordStyle?: (word: string, index: number) => React.CSSProperties | undefined;
}> = ({text, start = 0, stagger = 3, dur = 16, style, wordStyle}) => {
  const words = text.split(' ');
  return (
    <span style={{display: 'inline-flex', flexWrap: 'wrap', ...style}}>
      {words.map((w, i) => (
        <span key={i} style={{overflow: 'hidden', display: 'inline-block', paddingRight: '0.28em'}}>
          <InlineRiser delay={start + i * stagger} dur={dur} style={wordStyle ? wordStyle(w, i) : undefined}>
            {w}
          </InlineRiser>
        </span>
      ))}
    </span>
  );
};

/** Spring fade + translate for non-text blocks (cards, images, rules). */
export const FadeUp: React.FC<{
  delay?: number;
  dur?: number;
  px?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({delay = 0, dur = 22, px = 44, children, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - delay, fps, durationInFrames: dur, config: {mass: 1, stiffness: 90, damping: 18}});
  return <div style={{transform: `translateY(${(1 - p) * px}px)`, opacity: p, ...style}}>{children}</div>;
};

/** Slow Ken-Burns transform for a full-bleed photographic beat. */
export const kenBurns = (frame: number, dur: number, fromScale = 1.08, toScale = 1.16, panY = -24): {transform: string} => {
  const t = interpolate(frame, [0, dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.ease),
  });
  const scale = fromScale + (toScale - fromScale) * t;
  const y = panY * t;
  return {transform: `scale(${scale}) translateY(${y}px)`};
};
