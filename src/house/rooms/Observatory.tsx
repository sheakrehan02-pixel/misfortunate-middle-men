/*
  Fig. 4 — The Observatory.
  A chart room papered in stars, and above it a gallery under the copper
  dome where a brass telescope follows whoever is looking at it.

  Local coordinates: the chart room is 380 wide and 178 tall. The dome's
  centre is at (190, 0) with an inner radius of 190, so the gallery and
  telescope live at negative y.
*/

import { memo, useEffect, useRef } from 'react';
import { Sparkle } from '../furniture';
import { c, D, E, L, P, R, type Pt } from '../ink';

const PIVOT: Pt = [190, -45];
const REST_ANGLE = -57;
const MIN_ANGLE = -70;
const MAX_ANGLE = -41;

/**
 * The telescope swings to follow the pointer, within what the slit in the
 * dome allows. It is driven imperatively so the drawing never re-renders.
 */
function Telescope() {
  const tube = useRef<SVGGElement>(null);
  const pivot = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let target = REST_ANGLE;
    let current = REST_ANGLE;
    let frame = 0;

    const step = () => {
      current += (target - current) * 0.07;
      tube.current?.setAttribute('transform', `rotate(${current.toFixed(2)} ${PIVOT[0]} ${PIVOT[1]})`);
      frame = Math.abs(target - current) > 0.05 ? requestAnimationFrame(step) : 0;
    };

    const onMove = (event: PointerEvent) => {
      const box = pivot.current?.getBoundingClientRect();
      if (!box) return;
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      // Pointers below the horizon just pull the tube to its nearest limit.
      target = angle > 90 ? MIN_ANGLE : Math.min(MAX_ANGLE, Math.max(MIN_ANGLE, angle));
      if (!frame) frame = requestAnimationFrame(step);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <g>
      {/* Tripod */}
      <P pts={[[187, -45], [193, -45], [173, -4], [167, -4]]} fill={c.woodDeep} sw={1.1} off={0.5} />
      <P pts={[[187, -45], [193, -45], [213, -4], [207, -4]]} fill={c.woodDeep} sw={1.1} off={0.5} />
      <P pts={[[188, -45], [192, -45], [192, -4], [188, -4]]} fill={c.wood} sw={1.1} off={0.5} />
      <L pts={[[176, -18], [204, -18]]} sw={1} />

      <g ref={tube} transform={`rotate(${REST_ANGLE} ${PIVOT[0]} ${PIVOT[1]})`}>
        {/* Finder scope */}
        <L pts={[[216, -55], [216, -60]]} sw={1.2} j={0.1} />
        <L pts={[[252, -56], [252, -60]]} sw={1.2} j={0.1} />
        <R x={206} y={-66} w={56} h={6} fill={c.slate} sw={1} off={0.4} />
        {/* Eyepiece and focuser */}
        <R x={136} y={-49} w={18} h={8} fill={c.ink} sw={1} off={0} />
        <R x={152} y={-52} w={11} h={14} fill={c.mustardDeep} sw={1.1} off={0.5} />
        {/* Main tube */}
        <P pts={[[162, -54], [340, -57], [340, -33], [162, -36]]} fill={c.mustard} sw={1.6} />
        <L pts={[[166, -51], [336, -53.5]]} stroke={c.cream} sw={1.4} opacity={0.6} />
        <L pts={[[204, -54.5], [204, -35.5]]} sw={1.3} j={0.1} />
        <L pts={[[210, -54.5], [210, -35.5]]} sw={1.3} j={0.1} />
        <L pts={[[284, -56], [284, -34]]} sw={1.3} j={0.1} />
        {/* Dew shield */}
        <R x={338} y={-60} w={62} h={30} fill={c.cream} sw={1.6} />
        <L pts={[[348, -60], [348, -30]]} sw={1} j={0.1} />
        <E cx={400} cy={-45} rx={3.2} ry={14} fill={c.powder} sw={1.1} off={0} />
      </g>

      <circle ref={pivot} cx={PIVOT[0]} cy={PIVOT[1]} r={6} fill={c.mustardDeep} stroke={c.ink} strokeWidth={1.2} />
      <circle cx={PIVOT[0]} cy={PIVOT[1]} r={1.6} fill={c.ink} />
    </g>
  );
}

const CONSTELLATIONS: Pt[][] = [
  [[36, -50], [62, -84], [98, -76], [120, -110], [100, -144]],
  [[52, -20], [86, -34], [112, -22]],
  [[146, -168], [176, -152], [168, -128], [142, -120]],
  [[318, -70], [344, -54], [356, -24]],
];

const CARDS: { at: Pt; fill: string; tilt: number }[] = [
  { at: [96, 24], fill: c.cream, tilt: -5 },
  { at: [130, 40], fill: c.pink, tilt: 4 },
  { at: [168, 20], fill: c.mustard, tilt: -2 },
  { at: [204, 42], fill: c.cream, tilt: 6 },
  { at: [112, 72], fill: c.powder, tilt: 3 },
  { at: [156, 80], fill: c.cream, tilt: -4 },
  { at: [196, 76], fill: c.pink, tilt: 2 },
];

function orbit(cx: number, cy: number, rx: number, ry: number) {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
}

export const Observatory = memo(function Observatory() {
  return (
    <g transform="translate(410 300)">
      {/* The inside of the dome, painted with the heavens */}
      <path d="M0 4A190 190 0 0 1 380 4Z" fill={c.blueDeep} />
      {[56, 122, 258, 324].map((x) => (
        <path key={x} d={`M190 -190Q${x} -150 ${x} 0`} fill="none" stroke={c.blue} strokeWidth={1.2} />
      ))}
      {CONSTELLATIONS.map((line, i) => (
        <g key={i}>
          <L pts={line} stroke={c.mustard} sw={0.8} j={0.2} />
          {line.map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={1.8} fill={c.mustard} />
          ))}
        </g>
      ))}
      <Sparkle x={76} y={-118} s={5} fill={c.cream} />
      <Sparkle x={228} y={-176} s={4} fill={c.cream} />
      <Sparkle x={134} y={-62} s={3.4} fill={c.powder} />
      <Sparkle x={28} y={-14} s={3} fill={c.powder} />
      <D d="M246 -122A13 13 0 1 0 258 -100A10 10 0 1 1 246 -122Z" fill={c.cream} sw={0} off={0} opacity={0.9} />

      {/* The chart room */}
      <rect width={380} height={178} fill="url(#p-stars)" />
      <rect y={122} width={380} height={56} fill={c.blueDeep} />
      <L pts={[[0, 122], [380, 122]]} sw={1.3} />
      <rect y={4} width={380} height={9} fill="url(#p-hatch)" opacity={0.3} />

      {/* Gallery under the dome */}
      <R x={72} y={-4} w={308} h={8} fill={c.wood} sw={1.5} />
      <L pts={[[74, -4], [74, -30]]} sw={1.6} />
      <L pts={[[74, -30], [104, -30]]} sw={1.6} />
      <L pts={[[102, -30], [102, -4]]} sw={1.2} />
      <L pts={[[88, -30], [88, -4]]} sw={1} />

      {/* Observer's stool */}
      <R x={126} y={-20} w={24} h={4} fill={c.brick} sw={1.1} />
      <L pts={[[129, -16], [127, -4]]} sw={1.3} />
      <L pts={[[147, -16], [149, -4]]} sw={1.3} />

      {/* Star atlas on a lectern */}
      <L pts={[[330, -4], [330, -28]]} sw={1.8} />
      <L pts={[[320, -4], [340, -4]]} sw={1.8} />
      <P pts={[[310, -30], [330, -34], [350, -30], [350, -44], [330, -40], [310, -44]]} fill={c.cream} sw={1.1} />
      <L pts={[[330, -40], [330, -34]]} sw={0.8} j={0.1} />

      {/* a. The telescope */}
      <Telescope />

      {/* Ladder up to the gallery */}
      <P pts={[[22, 178], [26, 178], [30, -16], [26, -16]]} fill={c.wood} sw={1} off={0.5} />
      <P pts={[[48, 178], [52, 178], [56, -16], [52, -16]]} fill={c.wood} sw={1} off={0.5} />
      {Array.from({ length: 11 }, (_, i) => (
        <L key={i} pts={[[25, 168 - i * 17], [54, 168 - i * 17]]} sw={1.5} j={0.3} />
      ))}

      {/* b. The constellation wall: ambitions joined with thread */}
      <L pts={CARDS.map(({ at }) => [at[0] + 10, at[1] + 2] as Pt)} stroke={c.mustard} sw={0.9} j={0.2} />
      {CARDS.map(({ at: [x, y], fill, tilt }) => (
        <g key={`${x}-${y}`} transform={`rotate(${tilt} ${x + 10} ${y + 6})`}>
          <R x={x} y={y} w={20} h={13} fill={fill} sw={0.9} off={0.5} />
          <L pts={[[x + 3, y + 6], [x + 15, y + 6]]} stroke={c.inkSoft} sw={0.6} j={0.1} />
          <L pts={[[x + 3, y + 9], [x + 11, y + 9]]} stroke={c.inkSoft} sw={0.6} j={0.1} />
          <circle cx={x + 10} cy={y + 2} r={1.5} fill={c.brick} />
        </g>
      ))}

      {/* Porthole */}
      <E cx={338} cy={46} rx={25} fill={c.mustardDeep} sw={1.5} />
      <E cx={338} cy={46} rx={19} fill={c.glass} sw={1.2} off={0} />
      <L pts={[[338, 27], [338, 65]]} sw={1} />
      <L pts={[[319, 46], [357, 46]]} sw={1} />
      {[45, 135, 225, 315].map((deg) => (
        <circle
          key={deg}
          cx={338 + Math.cos((deg * Math.PI) / 180) * 22}
          cy={46 + Math.sin((deg * Math.PI) / 180) * 22}
          r={1.1}
          fill={c.ink}
        />
      ))}

      {/* Basket of rolled charts */}
      <g transform="rotate(-8 68 150)">
        <R x={64} y={120} w={5} h={34} fill={c.cream} sw={0.8} off={0.4} />
      </g>
      <R x={71} y={116} w={5} h={36} fill={c.pink} sw={0.8} off={0.4} />
      <g transform="rotate(9 80 150)">
        <R x={77} y={122} w={5} h={32} fill={c.cream} sw={0.8} off={0.4} />
      </g>
      <P pts={[[60, 148], [88, 148], [84, 178], [64, 178]]} fill={c.wood} sw={1.2} />
      <path d="M61 149H87L84 177H64Z" fill="url(#p-weave)" opacity={0.7} />

      {/* c. The chart table */}
      <R x={102} y={130} w={7} h={48} fill={c.woodDeep} sw={1.2} />
      <R x={211} y={130} w={7} h={48} fill={c.woodDeep} sw={1.2} />
      <L pts={[[109, 162], [211, 162]]} sw={1.4} />
      <R x={96} y={123} w={128} h={8} fill={c.wood} sw={1.5} />
      <P pts={[[114, 122], [198, 121], [200, 152], [190, 158], [116, 156]]} fill={c.cream} sw={1.1} />
      <D d="M122 148C132 130 146 152 160 138C168 130 178 136 186 128" stroke={c.brick} sw={1} dash="3 2.4" />
      <path d="M183 125l6 6M189 125l-6 6" stroke={c.brick} strokeWidth={1.3} fill="none" />
      <D d="M128 132C134 127 142 130 140 136C138 141 129 140 128 132Z" fill={c.sage} sw={0.7} off={0.3} />
      <D d="M162 148C168 144 176 146 175 151C172 154 163 153 162 148Z" fill={c.sage} sw={0.7} off={0.3} />
      <L pts={[[150, 146], [150, 138]]} sw={0.7} j={0.1} />
      <P pts={[[150, 138], [156, 140], [150, 142]]} fill={c.mustard} sw={0.6} off={0} j={0.1} />
      <R x={200} y={116} w={24} h={6} fill={c.cream} sw={0.9} off={0.4} />
      <L pts={[[104, 123], [108, 108], [112, 123]]} sw={1.1} />

      {/* d. The orrery */}
      <P pts={[[266, 178], [294, 178], [287, 168], [273, 168]]} fill={c.woodDeep} sw={1.2} />
      <L pts={[[280, 168], [280, 104]]} stroke={c.ink} sw={2.6} j={0.2} />
      <path d={orbit(280, 98, 20, 5.5)} fill="none" stroke={c.mustard} strokeWidth={0.8} />
      <path d={orbit(280, 98, 34, 9.5)} fill="none" stroke={c.mustard} strokeWidth={0.8} />
      <E cx={280} cy={97} rx={8} fill={c.mustard} sw={1.1} off={0.5} />
      <circle r={3} fill={c.brick} stroke={c.ink} strokeWidth={0.7}>
        <animateMotion dur="9s" repeatCount="indefinite" path={orbit(280, 98, 20, 5.5)} />
      </circle>
      <g>
        <ellipse rx={6.4} ry={1.8} fill="none" stroke={c.cream} strokeWidth={0.8} />
        <circle r={3.8} fill={c.powder} stroke={c.ink} strokeWidth={0.7} />
        <animateMotion dur="23s" repeatCount="indefinite" path={orbit(280, 98, 34, 9.5)} />
      </g>
      <circle r={2} fill={c.cream} stroke={c.ink} strokeWidth={0.6}>
        <animateMotion dur="23s" begin="-11s" repeatCount="indefinite" path={orbit(280, 98, 34, 9.5)} />
      </circle>

      {/* Globe */}
      <D d="M324 128A20 20 0 0 0 362 140" sw={1.6} />
      <E cx={344} cy={132} rx={15} fill={c.powder} sw={1.2} />
      <D d="M336 124C341 120 347 124 345 129C342 133 337 131 336 124ZM346 136C350 133 355 136 352 141C349 143 346 141 346 136Z" fill={c.sage} sw={0.6} off={0.3} />
      <L pts={[[344, 150], [344, 168]]} sw={1.6} />
      <P pts={[[334, 178], [354, 178], [350, 168], [338, 168]]} fill={c.woodDeep} sw={1.1} />
    </g>
  );
});
