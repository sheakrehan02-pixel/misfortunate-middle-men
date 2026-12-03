/*
  Fig. 2 — The Workshop.
  Powder-blue graph-paper walls under a saw-tooth roof. A bench with a
  machine of uncertain purpose, a blueprint wall, a drafting table, and a
  roof leak that has found the one place it shouldn't.

  Local coordinates: 370 wide; the tie-beam is at y = 0 and the floor at
  y = 250. The three roof teeth rise above the beam to about y = -66.
*/

import { memo } from 'react';
import { Gear } from '../furniture';
import { c, D, E, L, P, R, T } from '../ink';

export const Workshop = memo(function Workshop() {
  return (
    <g transform="translate(804 650)">
      {/* Walls, up into the roof teeth */}
      <path d="M0 250V-66L124 4V-66L248 4V-66L370 4V250Z" fill="url(#p-grid)" />
      <rect y={198} width={370} height={52} fill="url(#p-brick)" />
      <L pts={[[0, 198], [370, 198]]} sw={1.3} />
      <path d="M0 -66L124 4H0ZM124 -66L248 4H124ZM248 -66L370 4H248Z" fill="url(#p-hatch)" opacity={0.2} />

      {/* Things stored in the rafters */}
      <R x={16} y={-9} w={84} h={4} fill={c.wood} sw={1} off={0.5} />
      <R x={24} y={-14} w={62} h={4} fill={c.woodDeep} sw={1} off={0.5} />
      <R x={30} y={-19} w={36} h={4} fill={c.wood} sw={1} off={0.5} />
      <E cx={150} cy={-10} rx={9} ry={9} fill={c.cream} sw={1} />
      <E cx={150} cy={-10} rx={4} ry={4} stroke={c.ink} sw={0.8} />
      <E cx={170} cy={-8} rx={7} ry={7} fill={c.pink} sw={1} />
      <E cx={170} cy={-8} rx={3} ry={3} stroke={c.ink} sw={0.8} />
      <R x={186} y={-9} w={20} h={9} fill={c.mustard} sw={1} />

      {/* Stove pipe, rising to the chimney */}
      <R x={335} y={-14} w={11} h={210} fill={c.slate} sw={1.3} />
      <L pts={[[335, 60], [346, 60]]} sw={1} />
      <L pts={[[335, 140], [346, 140]]} sw={1} />

      {/* Tie-beam */}
      <R x={0} y={0} w={370} h={7} fill={c.wood} sw={1.4} />

      {/* Pendant over the bench */}
      <L pts={[[70, 7], [70, 22]]} sw={1} j={0.2} />
      <P pts={[[57, 33], [83, 33], [76, 22], [64, 22]]} fill={c.green} sw={1.3} />
      <E cx={70} cy={35} rx={3.4} ry={3} fill={c.cream} sw={0.8} off={0} />

      {/* d. The pegboard */}
      <R x={20} y={46} w={104} h={78} fill={c.pink} sw={1.5} />
      <rect x={23} y={49} width={98} height={72} fill="url(#p-pegs)" />
      <P pts={[[36, 58], [70, 54], [71, 63], [40, 71]]} fill={c.cream} sw={1} off={0.5} />
      <R x={27} y={55} w={10} h={15} fill={c.wood} sw={1} off={0.5} />
      <R x={82} y={60} w={4} h={28} fill={c.wood} sw={0.9} off={0.4} />
      <R x={76} y={54} w={16} h={7} fill={c.slate} sw={1} off={0.4} />
      <D d="M101 62V84" stroke={c.slate} sw={3.2} />
      <E cx={101} cy={59} rx={4} stroke={c.slate} sw={2.2} />
      <E cx={101} cy={87} rx={3} stroke={c.slate} sw={2} />
      {[
        { x: 32, fill: c.brick },
        { x: 42, fill: c.mustard },
        { x: 52, fill: c.blue },
      ].map((s) => (
        <g key={s.x}>
          <R x={s.x + 1} y={96} w={2} h={18} fill={c.slate} sw={0.6} off={0} />
          <R x={s.x} y={82} w={4.5} h={15} fill={s.fill} sw={0.8} off={0.4} />
        </g>
      ))}
      {/* The tool that is never there */}
      <P pts={[[70, 96], [86, 96], [86, 116], [70, 116]]} stroke={c.ink} sw={0.9} dash="2.4 2.4" />
      <T x={78} y={110} size={11} anchor="middle" italic>
        ?
      </T>

      {/* b. The blueprint wall */}
      <R x={140} y={48} w={100} h={72} fill={c.blue} sw={1.4} />
      <g stroke={c.cream} fill="none" strokeWidth={0.9} opacity={0.92}>
        <circle cx={176} cy={84} r={18} />
        <circle cx={176} cy={84} r={6} />
        <path d="M176 66V102M158 84H194M163 71L189 97M189 71L163 97" strokeWidth={0.6} />
        <path d="M200 62H230V76H212Z" />
        <path d="M200 92h30M200 96h22M146 54h88M146 114h50" strokeWidth={0.6} strokeDasharray="2 1.6" />
        <rect x={210} y={102} width={26} height={13} />
      </g>
      <P pts={[[137, 46], [146, 46], [145, 51], [138, 51]]} fill={c.mustard} sw={0.6} off={0} />
      <P pts={[[234, 46], [243, 47], [242, 52], [235, 51]]} fill={c.mustard} sw={0.6} off={0} />
      <g transform="rotate(-7 152 116)">
        <R x={132} y={106} w={28} h={24} fill={c.cream} sw={1} />
        <D d="M137 114C141 110 145 118 149 113C151 111 154 114 156 112M137 122h14" stroke={c.inkSoft} sw={0.8} />
      </g>

      {/* Jar shelf */}
      <R x={262} y={88} w={66} h={4} fill={c.wood} sw={1.2} />
      <L pts={[[268, 92], [268, 100], [276, 92]]} sw={1} />
      <L pts={[[322, 92], [322, 100], [314, 92]]} sw={1} />
      {[
        { x: 266, lid: c.brick, stuff: c.mustardDeep, h: 22 },
        { x: 285, lid: c.mustard, stuff: c.slate, h: 18 },
        { x: 304, lid: c.blue, stuff: c.brick, h: 22 },
      ].map((jar) => (
        <g key={jar.x}>
          <R x={jar.x} y={88 - jar.h} w={14} h={jar.h} fill={c.glass} sw={1} off={0.5} />
          <rect x={jar.x + 1.5} y={80} width={11} height={7} fill={jar.stuff} opacity={0.85} />
          <R x={jar.x - 1} y={85 - jar.h} w={16} h={3.5} fill={jar.lid} sw={0.8} off={0} />
        </g>
      ))}

      {/* The workbench */}
      <R x={22} y={178} w={9} h={72} fill={c.woodDeep} sw={1.3} />
      <R x={179} y={178} w={9} h={72} fill={c.woodDeep} sw={1.3} />
      <rect x={31} y={178} width={148} height={46} fill="url(#p-hatch)" opacity={0.35} />
      <R x={22} y={224} w={166} h={5} fill={c.wood} sw={1.2} />
      <R x={40} y={206} w={40} h={18} fill={c.brick} sw={1.3} />
      <D d="M50 206C50 198 70 198 70 206" sw={1.3} />
      <R x={56} y={212} w={8} h={4} fill={c.mustard} sw={0.7} off={0} />
      <R x={92} y={210} w={12} h={14} fill={c.mustard} sw={1} />
      <R x={108} y={207} w={12} h={17} fill={c.powder} sw={1} />
      <R x={124} y={212} w={12} h={12} fill={c.cream} sw={1} />
      <E cx={158} cy={214} rx={12} ry={9} stroke={c.ink} sw={1.2} />
      <E cx={158} cy={214} rx={8} ry={6} stroke={c.ink} sw={0.9} />
      <R x={12} y={166} w={188} h={12} fill={c.wood} sw={1.7} />
      {/* Vise */}
      <R x={8} y={150} w={8} h={17} fill={c.slate} sw={1.1} />
      <R x={21} y={150} w={8} h={17} fill={c.slate} sw={1.1} />
      <L pts={[[1, 160], [30, 160]]} sw={2} j={0.2} />
      <L pts={[[1, 153], [1, 168]]} sw={1.6} j={0.2} />

      {/* a. The machine of uncertain purpose */}
      <L pts={[[108, 116], [108, 138]]} sw={2.4} j={0.2} />
      <L pts={[[135, 106], [135, 138]]} sw={2.4} j={0.2} />
      <D d="M78 148H64V128" sw={4.6} />
      <D d="M78 148H64V128" stroke={c.verdigris} sw={2.6} />
      <P pts={[[56, 116], [72, 116], [67, 128], [61, 128]]} fill={c.verdigris} sw={1.1} />
      <R x={78} y={136} w={84} h={30} fill={c.mustard} sw={1.6} />
      <E cx={96} cy={151} rx={8.5} fill={c.cream} sw={1.1} off={0.5} />
      <L pts={[[96, 151], [101.5, 145.5]]} stroke={c.brick} sw={1.2} j={0.1} />
      <R x={112} y={144} w={24} h={8} fill={c.cream} sw={0.9} off={0.4} />
      <L pts={[[115, 148], [132, 148]]} stroke={c.inkSoft} sw={0.7} j={0.1} dash="1.5 1.5" />
      <circle cx={144} cy={156} r={2.4} fill={c.brick} stroke={c.ink} strokeWidth={0.7} />
      <circle cx={152} cy={156} r={2.4} fill={c.green} stroke={c.ink} strokeWidth={0.7} />
      {[82, 158].map((x) =>
        [140, 162].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={0.9} fill={c.ink} />),
      )}
      <Gear cx={108} cy={116} r={17} teeth={10} fill={c.brick} className="gear gear--slow" />
      <Gear cx={134.5} cy={102} r={10.5} teeth={6} fill={c.powder} className="gear gear--fast" />
      <R x={155} y={104} w={7} h={32} fill={c.verdigris} sw={1.1} />
      <P pts={[[145, 86], [173, 86], [163, 105], [154, 105]]} fill={c.cream} sw={1.3} />
      <L pts={[[86, 136], [86, 114]]} sw={1.3} j={0.2} />
      <E className="idea" cx={86} cy={106} rx={7} ry={8.5} fill={c.cream} sw={1.1} />
      <D d="M83 108L85 103L87 108L89 103" stroke={c.brick} sw={0.8} />
      <D d="M162 152H177V141" sw={2} />
      <circle cx={177} cy={138} r={3.2} fill={c.brick} stroke={c.ink} strokeWidth={0.9} />

      {/* c. The drafting table */}
      <L pts={[[224, 250], [238, 176]]} sw={2.2} />
      <L pts={[[278, 250], [262, 172]]} sw={2.2} />
      <L pts={[[229, 222], [273, 222]]} sw={1.4} />
      <g transform="rotate(-6 248 152)">
        <R x={206} y={124} w={86} h={56} fill={c.wood} sw={1.6} />
        <R x={213} y={129} w={70} h={44} fill={c.cream} sw={1} off={0.5} />
        <g stroke={c.blue} strokeWidth={0.8} fill="none">
          <path d="M224 164V146l7 9l7-9v18m0-18l7 9l7-9v18m0-18l7 9l7-9v18" />
          <path d="M220 168h56M220 140h34" strokeDasharray="2 1.5" strokeWidth={0.6} />
        </g>
        <R x={208} y={174} w={80} h={3.5} fill={c.mustard} sw={0.8} off={0} />
        <R x={268} y={127} w={3.5} h={50} fill={c.mustard} sw={0.8} off={0} />
      </g>

      {/* The leak, and the bucket that is nearly in the right place */}
      <circle className="drip" cx={249} cy={10} r={1.9} fill={c.powder} stroke={c.ink} strokeWidth={0.7} />
      <D d="M240 233C240 224 258 224 258 233" sw={1} />
      <P pts={[[239, 233], [259, 233], [256, 250], [242, 250]]} fill={c.powder} sw={1.3} />
      <L pts={[[241, 239], [257, 239]]} sw={0.8} />

      {/* The stove */}
      <R x={318} y={191} w={44} h={6} fill={c.ink} sw={1} off={0} />
      <R x={322} y={197} w={36} h={44} fill={c.slate} sw={1.5} />
      <R x={330} y={208} w={20} h={17} fill={c.ink} sw={1} off={0} />
      <R className="ember" x={333} y={211} w={14} h={11} fill={c.mustard} sw={0} off={0} />
      <L pts={[[337, 211], [337, 222]]} sw={0.9} j={0.1} />
      <L pts={[[343, 211], [343, 222]]} sw={0.9} j={0.1} />
      <L pts={[[326, 241], [323, 250]]} sw={1.6} />
      <L pts={[[354, 241], [357, 250]]} sw={1.6} />
      {[
        [296, 243],
        [309, 243],
        [302.5, 232],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <E cx={x} cy={y} rx={6.4} fill={c.wood} sw={1} off={0.5} />
          <E cx={x} cy={y} rx={2.6} stroke={c.woodDeep} sw={0.7} />
        </g>
      ))}

      {/* Shavings */}
      <D d="M196 246c3-4 7 0 4 2M206 248c2-3 6-1 4 1M48 247c3-3 6 0 3 2" stroke={c.woodDeep} sw={0.9} />
    </g>
  );
});
