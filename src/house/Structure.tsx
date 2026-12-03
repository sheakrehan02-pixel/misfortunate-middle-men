/*
  The fabric of the house: everything the section cut passes through.
  Each part of the building is poché'd in its own material — brick for the
  tower, timber for the annex, copper for the dome, slate for the roofs,
  stone below ground — so the architecture reads as a collage of parts.

  Scene coordinates.
*/

import { memo } from 'react';
import { Tube } from './furniture';
import { c, D, E, L, P, R } from './ink';

/** A slice of a ring between two elevations (degrees above the horizon). */
function arcBand(cx: number, cy: number, inner: number, outer: number, from: number, to: number) {
  const at = (r: number, deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy - r * Math.sin(a)).toFixed(2)}`;
  };
  return (
    `M${at(outer, from)}A${outer} ${outer} 0 0 1 ${at(outer, to)}` +
    `L${at(inner, to)}A${inner} ${inner} 0 0 0 ${at(inner, from)}Z`
  );
}

/** Sits behind the rooms, so a dimmed room fades to paper (or to dark, at night). */
export const Backing = memo(function Backing() {
  return (
    <g fill="var(--backing)" className="backing">
      <path d="M410 478V300A190 190 0 0 1 790 300V478Z" />
      <rect x={410} y={490} width={380} height={198} />
      <rect x={410} y={700} width={380} height={200} />
      <path d="M66 690V498L210 416L354 498V690Z" />
      <path d="M804 900V588L928 652V588L1052 652V588L1174 652V900Z" />
      <rect x={340} y={914} width={560} height={190} />
    </g>
  );
});

/** The covered bridge between the annex and the tower. */
export const Bridge = memo(function Bridge() {
  return (
    <g>
      <rect x={364} y={560} width={32} height={130} fill="url(#p-loft)" />
      <rect x={364} y={560} width={32} height={8} fill="url(#p-hatch)" opacity={0.3} />
      <E cx={380} cy={612} rx={9.5} fill={c.woodDeep} sw={1.1} />
      <E cx={380} cy={612} rx={6.5} fill={c.glass} sw={0.9} off={0} />
      <L pts={[[373.5, 612], [386.5, 612]]} sw={0.8} j={0.1} />
      <L pts={[[364, 652], [396, 652]]} sw={1.6} />
      {[370, 380, 390].map((x) => (
        <L key={x} pts={[[x, 652], [x, 690]]} sw={0.9} j={0.2} />
      ))}
    </g>
  );
});

export const Structure = memo(function Structure() {
  return (
    <g>
      {/* ---------- The annex on stilts ---------- */}
      <R x={56} y={498} w={10} h={204} fill="url(#p-timber)" sw={1.5} off={0} />
      <R x={354} y={498} w={10} h={98} fill="url(#p-timber)" sw={1.5} off={0} />
      <R x={56} y={690} w={342} h={12} fill={c.wood} sw={1.5} off={0} />
      <R x={56} y={488} w={308} h={10} fill={c.wood} sw={1.5} off={0} />
      {/* Bridge roof */}
      <P pts={[[362, 548], [398, 552], [398, 562], [362, 558]]} fill="url(#p-slate)" sw={1.4} off={0} />
      {/* Gable */}
      <P
        pts={[[34, 503], [210, 396], [386, 503], [358, 503], [210, 414], [62, 503]]}
        fill="url(#p-slate)"
        sw={1.6}
        off={0}
      />
      <R x={30} y={500} w={36} h={6} fill={c.wood} sw={1.2} />
      <R x={354} y={500} w={36} h={6} fill={c.wood} sw={1.2} />

      {/* ---------- The tower ---------- */}
      <R x={396} y={302} w={14} h={294} fill="url(#p-brick)" sw={1.6} off={0} />
      <R x={396} y={688} w={14} h={212} fill="url(#p-brick)" sw={1.6} off={0} />
      <R x={790} y={302} w={14} h={498} fill="url(#p-brick)" sw={1.6} off={0} />
      {/* Floors (with gaps for the stairs and hatches) */}
      <R x={410} y={478} w={380} h={12} fill={c.woodDeep} sw={1.5} off={0} />
      <R x={410} y={688} w={356} h={12} fill={c.woodDeep} sw={1.5} off={0} />
      {/* Doorway lintels */}
      <R x={394} y={592} w={18} h={5} fill={c.stone} sw={1.1} off={0} />
      <R x={788} y={796} w={18} h={5} fill={c.stone} sw={1.1} off={0} />

      {/* Chimney stack up the side of the tower, with two pots that disagree */}
      <P pts={[[805, 246], [833, 246], [833, 597], [805, 581]]} fill="url(#p-brick)" sw={1.6} off={0} />
      <R x={801} y={237} w={36} h={10} fill={c.stone} sw={1.3} />
      <P pts={[[808, 237], [818, 237], [817, 217], [809, 217]]} fill={c.brick} sw={1.2} />
      <R x={807} y={213} w={12} h={4.5} fill={c.brickDeep} sw={1} off={0.5} />
      <g transform="rotate(8 826 237)">
        <P pts={[[821, 237], [831, 237], [830, 207], [822, 207]]} fill={c.brick} sw={1.2} />
        <R x={820} y={203} w={12} h={4.5} fill={c.brickDeep} sw={1} off={0.5} />
      </g>

      {/* Cornice at the foot of the dome (outside only; the gallery is inside) */}
      <R x={376} y={290} w={36} h={12} fill={c.stone} sw={1.5} />
      <R x={788} y={290} w={50} h={12} fill={c.stone} sw={1.5} />
      {[380, 392, 404, 812, 824].map((x) => (
        <rect key={x} x={x} y={302} width={6} height={4} fill={c.stone} stroke={c.ink} strokeWidth={0.7} />
      ))}
      <P pts={[[376, 290], [368, 282], [378, 282], [384, 290]]} fill={c.stone} sw={1.1} />

      {/* ---------- The copper dome, with its slit ---------- */}
      <D d={arcBand(600, 300, 190, 204, 180, 82)} fill={c.verdigris} sw={1.6} off={0} />
      <D d={arcBand(600, 300, 190, 204, 42, 0)} fill={c.verdigris} sw={1.6} off={0} />
      {[170, 158, 146, 134, 122, 110, 98, 88, 34, 22, 10].map((deg) => {
        const a = (deg * Math.PI) / 180;
        return <circle key={deg} cx={600 + 197 * Math.cos(a)} cy={300 - 197 * Math.sin(a)} r={1.2} fill={c.ink} />;
      })}
      {/* Verdigris streaks */}
      <D d="M446 176l-6 14M470 146l-5 12M520 112l-3 10" stroke={c.cream} sw={1} opacity={0.6} />
      {/* Lightning rod: it has clearly been used */}
      <L pts={[[600, 96], [600, 62], [606, 54], [603, 46]]} stroke={c.skyLine} sw={1.5} j={0.2} />
      <E cx={600} cy={93} rx={5} fill={c.mustard} sw={1.2} />

      {/* ---------- The workshop ---------- */}
      <R x={1174} y={650} w={10} h={250} fill={c.slate} sw={1.5} off={0} />
      {[804, 928, 1052].map((x) => (
        <g key={x}>
          {/* North-light glazing */}
          <R x={x} y={588} w={6} h={62} fill={c.glass} sw={1.2} off={0} />
          <L pts={[[x, 608], [x + 6, 608]]} sw={0.9} j={0.1} />
          <L pts={[[x, 628], [x + 6, 628]]} sw={0.9} j={0.1} />
          {/* Roof slope */}
          <P pts={[[x - 1, 577], [x + 127, 649], [x + 127, 661], [x - 1, 589]]} fill="url(#p-slate)" sw={1.5} off={0} />
        </g>
      ))}
      {/* Gutter and downpipe */}
      <D d="M1176 660H1190V668" stroke={c.skyLine} sw={1.3} />
      <L pts={[[1190, 668], [1190, 896]]} sw={2.6} stroke={c.slate} />
      <L pts={[[1186, 760], [1194, 760]]} sw={1} j={0.1} />

      {/* ---------- Ground slab and cellar ---------- */}
      <R x={326} y={900} w={100} h={14} fill="url(#p-stone)" sw={1.5} off={0} />
      <R x={462} y={900} w={722} h={14} fill="url(#p-stone)" sw={1.5} off={0} />
      <R x={326} y={914} w={14} h={204} fill="url(#p-stone)" sw={1.5} off={0} />
      <R x={900} y={914} w={14} h={204} fill="url(#p-stone)" sw={1.5} off={0} />
      <R x={326} y={1104} w={588} h={14} fill="url(#p-stone)" sw={1.5} off={0} />
    </g>
  );
});

/**
 * The pneumatic post: brass tubing from the Correspondence Room to every
 * other room. It is how the Correspondent hears what the house is up to.
 */
export const Tubes = memo(function Tubes() {
  const trunk = 'M329 590V515Q329 510 334 510H413Q418 510 418 515V944';
  return (
    <g className="tubes">
      {/* Up to the observatory */}
      <Tube d="M418 512V452" />
      {/* Across the hall to the workshop */}
      <Tube d="M418 716H806" />
      {/* Trunk: annex, over the bridge, down the tower to the cellar */}
      <Tube d={trunk} />
      {/* Collars where the tube passes through walls and floors */}
      {[
        [354, 505, 4, 10],
        [406, 505, 4, 10],
        [413, 476, 10, 4],
        [413, 698, 10, 4],
        [413, 912, 10, 4],
        [800, 711, 4, 10],
      ].map(([x, y, w, h]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} fill={c.mustardDeep} stroke={c.ink} strokeWidth={0.9} />
      ))}
      {/* Bell-mouths at the ends */}
      <P pts={[[412, 452], [424, 452], [422, 444], [414, 444]]} fill={c.mustard} sw={1.1} />
      <P pts={[[806, 710], [806, 722], [814, 720], [814, 712]]} fill={c.mustard} sw={1.1} />
      <P pts={[[412, 944], [424, 944], [422, 952], [414, 952]]} fill={c.mustard} sw={1.1} />
      {/* A capsule on its way down to the Archive */}
      <g className="capsule">
        <rect x={-5} y={-2.6} width={10} height={5.2} rx={2.6} fill={c.brick} stroke={c.ink} strokeWidth={0.9} />
        <animateMotion
          dur="16s"
          repeatCount="indefinite"
          rotate="auto"
          calcMode="linear"
          keyPoints="0;0;1;1"
          keyTimes="0;0.55;0.86;1"
          path={trunk}
        />
        <animate attributeName="opacity" dur="16s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;0.54;0.57;0.84;0.87;1" />
      </g>
    </g>
  );
});
