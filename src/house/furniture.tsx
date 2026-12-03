/*
  Small reusable props that appear in more than one room.
*/

import { c, D, E, L, P, R, rand, type Pt } from './ink';

const SPINES = [c.brick, c.mustard, c.cream, c.blue, c.pink, c.sage, c.brickDeep, c.powder];

/** A row of books standing on a shelf whose surface is at y + h. */
export function Books({ x, y, w, h, seed }: { x: number; y: number; w: number; h: number; seed: number }) {
  const r = rand(seed);
  const out = [];
  let cx = x + 1;
  let i = 0;
  while (cx < x + w - 6) {
    if (r() < 0.1) {
      cx += 3 + r() * 5;
      continue;
    }
    const bw = 4 + Math.floor(r() * 4);
    const bh = h * (0.62 + r() * 0.34);
    out.push(
      <R
        key={i}
        x={cx}
        y={y + h - bh}
        w={bw}
        h={bh}
        fill={SPINES[Math.floor(r() * SPINES.length)]}
        sw={0.9}
        off={0.6}
        j={0.4}
        seed={seed + i * 13}
      />,
    );
    cx += bw + 0.7;
    i++;
  }
  return <>{out}</>;
}

/** A toothed gear. Wrap in a group to spin it. */
export function Gear({
  cx,
  cy,
  r,
  teeth,
  fill,
  className,
}: {
  cx: number;
  cy: number;
  r: number;
  teeth: number;
  fill: string;
  className?: string;
}) {
  const pts: Pt[] = [];
  const step = (Math.PI * 2) / teeth;
  const at = (a: number, rr: number): Pt => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    pts.push(at(a - step * 0.27, r * 0.78), at(a - step * 0.16, r), at(a + step * 0.16, r), at(a + step * 0.27, r * 0.78));
  }
  return (
    <g className={className}>
      <P pts={pts} fill={fill} sw={1.2} off={0.6} j={0.3} />
      <E cx={cx} cy={cy} rx={r * 0.3} fill={c.cream} sw={1} off={0} />
      <L pts={[[cx - r * 0.5, cy], [cx + r * 0.5, cy]]} sw={0.8} j={0.1} />
    </g>
  );
}

/** A two-handled trophy cup, standing on (x, y). */
export function Cup({ x, y, s = 1, fill = c.mustard }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <D d="M-9 -17C-15 -17 -15 -9 -7 -9M9 -17C15 -17 15 -9 7 -9" sw={1.1} />
      <D d="M-7.5 -20H7.5C7.5 -11 4 -7 0 -7C-4 -7 -7.5 -11 -7.5 -20Z" fill={fill} sw={1.2} off={0.7} />
      <L pts={[[0, -7], [0, -2.5]]} sw={1.4} j={0.1} />
      <R x={-5} y={-2.5} w={10} h={2.5} fill={c.ink} sw={0.8} off={0} j={0.2} />
    </g>
  );
}

/** Brass pneumatic tubing: an ink line with a brass line laid inside it. */
export function Tube({ d, w = 5 }: { d: string; w?: number }) {
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="butt">
      <path d={d} stroke={c.ink} strokeWidth={w + 2.2} />
      <path d={d} stroke={c.mustard} strokeWidth={w} />
      <path d={d} stroke={c.cream} strokeWidth={1} opacity={0.55} transform="translate(-1.2 -1.2)" />
    </g>
  );
}

/** A bare hanging bulb with a hatched halo. */
export function Bulb({ x, from, to, flicker }: { x: number; from: number; to: number; flicker?: boolean }) {
  return (
    <g className={flicker ? 'bulb bulb--flicker' : 'bulb'}>
      <L pts={[[x, from], [x, to]]} sw={0.9} j={0.2} />
      <E className="bulb__halo" cx={x} cy={to + 6} rx={15} fill={c.cream} stroke="none" opacity={0.3} />
      <R x={x - 2} y={to} w={4} h={3} fill={c.ink} sw={0.6} off={0} j={0.1} />
      <E cx={x} cy={to + 7} rx={3.6} ry={4.6} fill={c.cream} sw={0.9} off={0.4} />
    </g>
  );
}

/** A pigeon, facing right, standing on (x, y). */
export function Pigeon({ x, y, flip, className }: { x: number; y: number; flip?: boolean; className?: string }) {
  return (
    <g className={className}>
      <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
        <P pts={[[-12, -6], [-5, -8], [-6, -3]]} fill={c.slate} sw={0.9} off={0.4} j={0.3} />
        <D d="M-7 -4C-7 -11 2 -13 6 -9C8 -6 6 -1 0 -1C-4 -1 -7 -2 -7 -4Z" fill={c.powder} sw={1} off={0.6} />
        <E cx={6.5} cy={-12} rx={3.4} fill={c.powder} sw={1} off={0.5} />
        <D d="M-4 -7C-1 -10 3 -8 3 -5C0 -4 -3 -4 -4 -7Z" fill={c.slate} sw={0.8} off={0.4} />
        <P pts={[[9.5, -12.5], [13, -11.5], [9.5, -10.5]]} fill={c.mustard} sw={0.7} off={0} j={0.2} />
        <circle cx={7.3} cy={-12.6} r={0.7} fill={c.ink} />
        <L pts={[[-1, -1], [-1, 0]]} sw={0.8} j={0.1} />
        <L pts={[[2, -1], [2, 0]]} sw={0.8} j={0.1} />
      </g>
    </g>
  );
}

/** A four-point sparkle. */
export function Sparkle({ x, y, s = 4, fill = c.mustard, className }: { x: number; y: number; s?: number; fill?: string; className?: string }) {
  const k = s * 0.22;
  return (
    <path
      className={className}
      d={`M${x} ${y - s}L${x + k} ${y - k}L${x + s} ${y}L${x + k} ${y + k}L${x} ${y + s}L${x - k} ${y + k}L${x - s} ${y}L${x - k} ${y - k}Z`}
      fill={fill}
    />
  );
}
