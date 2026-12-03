/*
  The drawing hand.

  Every shape in the house is drawn through these primitives. They give the
  plate its two signature imperfections:

    1. Lines wobble slightly (a seeded jitter, so the drawing is identical on
       every render and never "boils").
    2. Colour is printed a hair off-register from the linework, like a
       two-plate riso or litho print.
*/

import type { ReactNode } from 'react';

export type Pt = readonly [number, number];

/** Palette, as CSS variables so the whole plate can be re-inked by theme. */
export const c = {
  ink: 'var(--ink)',
  inkSoft: 'var(--ink-soft)',
  paper: 'var(--paper)',
  paperShade: 'var(--paper-shade)',
  cream: 'var(--cream)',
  brick: 'var(--brick)',
  brickDeep: 'var(--brick-deep)',
  mustard: 'var(--mustard)',
  mustardDeep: 'var(--mustard-deep)',
  green: 'var(--green)',
  greenDeep: 'var(--green-deep)',
  sage: 'var(--sage)',
  blue: 'var(--blue)',
  blueDeep: 'var(--blue-deep)',
  powder: 'var(--powder)',
  pink: 'var(--pink)',
  pinkDeep: 'var(--pink-deep)',
  verdigris: 'var(--verdigris)',
  wood: 'var(--wood)',
  woodDeep: 'var(--wood-deep)',
  stone: 'var(--stone)',
  stoneDeep: 'var(--stone-deep)',
  slate: 'var(--slate)',
  glass: 'var(--glass)',
  soil: 'var(--soil)',
  soilDeep: 'var(--soil-deep)',
  grass: 'var(--grass)',
  cloud: 'var(--cloud)',
  skyLine: 'var(--sky-line)',
} as const;

/** How far the colour plate sits from the line plate, in scene units. */
const MISREGISTER: Pt = [1.25, 0.95];

/** Small deterministic PRNG (mulberry32). */
export function rand(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v: number) => Math.round(v * 100) / 100;

function seedOf(values: readonly number[]) {
  let s = 7;
  for (let i = 0; i < values.length; i++) s += values[i] * (3.1 + i * 4.3);
  return Math.abs(Math.round(s)) + 1;
}

/**
 * Turn a list of points into a slightly unsteady path.
 * Corners are nudged and every edge bows a little; long edges are broken up
 * so the wobble carries along their whole length.
 */
export function wobble(pts: readonly Pt[], closed: boolean, seed: number, j = 0.6): string {
  if (pts.length < 2) return '';
  const r = rand(seed);

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  // Small shapes get proportionally less jitter so they stay legible.
  const k = j * Math.min(1, Math.max(0.28, Math.hypot(maxX - minX, maxY - minY) / 70));

  const q = pts.map(([x, y]) => [x + (r() - 0.5) * 2 * k, y + (r() - 0.5) * 2 * k] as const);
  let d = `M${n(q[0][0])} ${n(q[0][1])}`;
  const count = closed ? q.length : q.length - 1;

  for (let i = 0; i < count; i++) {
    const a = q[i];
    const b = q[(i + 1) % q.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const segs = Math.max(1, Math.round(len / 80));
    const nx = -dy / len;
    const ny = dx / len;
    for (let s = 1; s <= segs; s++) {
      const tm = (s - 0.5) / segs;
      const t1 = s / segs;
      const bow = (r() - 0.5) * 2 * k * Math.min(1.5, 0.5 + len / segs / 60);
      const cx = a[0] + dx * tm + nx * bow;
      const cy = a[1] + dy * tm + ny * bow;
      const drift = s === segs ? 0 : (r() - 0.5) * k;
      const ex = a[0] + dx * t1 + nx * drift;
      const ey = a[1] + dy * t1 + ny * drift;
      d += `Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}`;
    }
  }
  return closed ? `${d}Z` : d;
}

/** A hand-drawn ellipse: four bezier arcs with slightly unequal radii. */
export function blob(cx: number, cy: number, rx: number, ry: number, seed: number, j = 0.5): string {
  const r = rand(seed);
  const amt = 0.07 * (j / 0.5) * Math.min(1, Math.max(0.35, (rx + ry) / 30));
  const wob = () => 1 + (r() - 0.5) * amt;
  const k = 0.5523;
  const e = cx + rx * wob();
  const s = cy + ry * wob();
  const w = cx - rx * wob();
  const t = cy - ry * wob();
  return (
    `M${n(e)} ${n(cy)}` +
    `C${n(e)} ${n(cy + k * ry)} ${n(cx + k * rx)} ${n(s)} ${n(cx)} ${n(s)}` +
    `C${n(cx - k * rx)} ${n(s)} ${n(w)} ${n(cy + k * ry)} ${n(w)} ${n(cy)}` +
    `C${n(w)} ${n(cy - k * ry)} ${n(cx - k * rx)} ${n(t)} ${n(cx)} ${n(t)}` +
    `C${n(cx + k * rx)} ${n(t)} ${n(e)} ${n(cy - k * ry)} ${n(e)} ${n(cy)}Z`
  );
}

export interface InkStyle {
  /** Fill colour, or 'none' for linework only. */
  fill?: string;
  /** Line colour, or 'none' for a flat colour shape. */
  stroke?: string;
  /** Line weight in scene units. */
  sw?: number;
  /** Misregistration amount: 1 is the house default, 0 prints dead-on. */
  off?: number;
  /** Wobble amount. */
  j?: number;
  seed?: number;
  dash?: string;
  className?: string;
  opacity?: number;
}

function Shape({
  d,
  fill = 'none',
  stroke = c.ink,
  sw = 1.5,
  off = 1,
  dash,
  className,
  opacity,
}: InkStyle & { d: string }) {
  const filled = fill !== 'none';
  const stroked = stroke !== 'none' && sw > 0;
  const line = stroked
    ? { stroke, strokeWidth: sw, strokeDasharray: dash }
    : { stroke: 'none' as const };

  if (!filled || !stroked || off === 0) {
    return <path d={d} fill={fill} {...line} className={className} opacity={opacity} />;
  }
  return (
    <g className={className} opacity={opacity}>
      <path d={d} fill={fill} transform={`translate(${MISREGISTER[0] * off} ${MISREGISTER[1] * off})`} />
      <path d={d} fill="none" {...line} />
    </g>
  );
}

/** Rectangle. */
export function R({
  x,
  y,
  w,
  h,
  j,
  seed,
  ...style
}: InkStyle & { x: number; y: number; w: number; h: number }) {
  const d = wobble(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    true,
    seed ?? seedOf([x, y, w, h]),
    j,
  );
  return <Shape d={d} {...style} />;
}

/** Closed polygon. */
export function P({ pts, j, seed, ...style }: InkStyle & { pts: readonly Pt[] }) {
  const d = wobble(pts, true, seed ?? seedOf(pts.flat()), j);
  return <Shape d={d} {...style} />;
}

/** Open polyline (never filled). */
export function L({ pts, j, seed, ...style }: Omit<InkStyle, 'fill' | 'off'> & { pts: readonly Pt[] }) {
  const d = wobble(pts, false, seed ?? seedOf(pts.flat()), j);
  return <Shape d={d} {...style} fill="none" />;
}

/** Ellipse / circle. */
export function E({
  cx,
  cy,
  rx,
  ry = rx,
  j,
  seed,
  ...style
}: InkStyle & { cx: number; cy: number; rx: number; ry?: number }) {
  const d = blob(cx, cy, rx, ry, seed ?? seedOf([cx, cy, rx, ry]), j);
  return <Shape d={d} {...style} />;
}

/** Raw path data, for curves that are easier to write by hand. */
export function D(props: InkStyle & { d: string }) {
  return <Shape {...props} />;
}

const FONTS = {
  serif: 'var(--serif)',
  type: 'var(--type)',
  hand: 'var(--hand)',
} as const;

/** Lettering inside the drawing. */
export function T({
  x,
  y,
  children,
  size = 10,
  font = 'serif',
  fill = c.ink,
  anchor = 'start',
  italic,
  weight,
  ls,
  rotate,
  className,
  opacity,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  font?: keyof typeof FONTS;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  italic?: boolean;
  weight?: number;
  ls?: number;
  rotate?: number;
  className?: string;
  opacity?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={fill}
      textAnchor={anchor}
      fontStyle={italic ? 'italic' : undefined}
      fontWeight={weight}
      letterSpacing={ls}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
      className={className}
      opacity={opacity}
      style={{ fontFamily: FONTS[font] }}
    >
      {children}
    </text>
  );
}
