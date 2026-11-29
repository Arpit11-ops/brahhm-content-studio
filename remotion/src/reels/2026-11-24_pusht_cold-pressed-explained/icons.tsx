import React from 'react';

/** Simple stroked line icons (vectors) for benefit badges and the refined-process beat. */

type IconProps = {size?: number; color?: string; strokeWidth?: number};

const Svg: React.FC<IconProps & {children: React.ReactNode}> = ({size = 44, color = 'currentColor', strokeWidth = 2, children}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

// Cold-pressed: a drop with a down-press arrow.
export const IconPress: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M12 3c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z" />
    <path d="M9.5 13.5l2.5 2.5 2.5-2.5" />
  </Svg>
);

// No chemicals: a flask with a diagonal slash.
export const IconNoChem: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M9 3h6M10 3v6l-4.5 8A2 2 0 0 0 7.3 20h9.4a2 2 0 0 0 1.8-3L14 9V3" />
    <path d="M4 20L20 4" />
  </Svg>
);

// Certified organic: a shield with a check.
export const IconShield: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
    <path d="M8.5 12l2.5 2.5 4.5-4.5" />
  </Svg>
);

// Single ingredient: one seed/leaf form.
export const IconSeed: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M16 5C9 6 6 10 6 15c0 1.5.5 3 .5 3s1.5.5 3 .5c5 0 9-3 10-10 .3-2-1.5-3.8-3.5-3.5z" />
    <path d="M9 16c2.5-2.5 5-4 8-5" />
  </Svg>
);

// Heat (refined step 1): flame.
export const IconFlame: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M12 3c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-1.5.8-2.5 1.5-3C10 9 11 7 12 3z" />
  </Svg>
);

// Solvent (refined step 2): beaker.
export const IconFlask: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M9 3h6M10 3v6l-4.5 8A2 2 0 0 0 7.3 20h9.4a2 2 0 0 0 1.8-3L14 9V3" />
    <path d="M7.5 15h9" />
  </Svg>
);

// Bleach (refined step 3): droplet.
export const IconDrop: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M12 3c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z" />
  </Svg>
);

// Deodorise (refined step 4): wind lines.
export const IconWind: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M3 8h11a3 3 0 1 0-3-3" />
    <path d="M3 12h15a3 3 0 1 1-3 3" />
    <path d="M3 16h9" />
  </Svg>
);
