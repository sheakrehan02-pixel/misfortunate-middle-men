/*
  Fig. 1 — The Study.
  Bottle-green and bookish. A partners' desk for two, a chalk scoreboard,
  a calendar that knows today's date, and a to-do list that has reached
  the floor.

  Local coordinates: 380 wide, 198 tall, origin at the room's top-left.
*/

import { memo, useState } from 'react';
import { Books } from '../furniture';
import { c, D, E, L, P, R, T } from '../ink';

const NOW = new Date();
const MONTH = NOW.toLocaleString('en-GB', { month: 'short' }).toUpperCase();
const DAY = NOW.getDate();

function Tally({ x, y, count }: { x: number; y: number; count: number }) {
  return (
    <g>
      {Array.from({ length: Math.min(count, 4) }, (_, i) => (
        <L key={i} pts={[[x + i * 5.5, y], [x + i * 5.5 + 0.6, y + 13]]} stroke={c.cream} sw={1.3} j={0.5} seed={x + i * 9} />
      ))}
      {count >= 5 && <L pts={[[x - 3, y + 10], [x + 20, y + 2]]} stroke={c.cream} sw={1.3} j={0.5} />}
    </g>
  );
}

function Chair({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={flip ? `translate(${x * 2 + 28} 0) scale(-1 1)` : undefined}>
      <P pts={[[x, 116], [x + 5, 116], [x + 6, 164], [x + 1, 164]]} fill={c.wood} sw={1.3} />
      <D d={`M${x - 2} 116C${x - 1} 110 ${x + 6} 110 ${x + 7} 116Z`} fill={c.wood} sw={1.2} />
      <R x={x} y={160} w={28} h={6} fill={c.brick} sw={1.3} />
      <L pts={[[x + 2, 166], [x + 1, 198]]} sw={1.6} />
      <L pts={[[x + 26, 166], [x + 27, 198]]} sw={1.6} />
      <L pts={[[x + 2, 182], [x + 26, 182]]} sw={1.1} />
    </g>
  );
}

function DeskLamp() {
  const [lit, setLit] = useState(true);
  return (
    <g
      className="toy"
      role="button"
      tabIndex={-1}
      aria-label="Desk lamp"
      onClick={() => setLit((v) => !v)}
      data-lit={lit}
    >
      <P
        className="lamp-glow"
        pts={[[271, 117], [293, 117], [310, 138], [254, 138]]}
        fill={c.cream}
        stroke="none"
        opacity={lit ? 0.42 : 0}
      />
      <L pts={[[282, 136], [282, 116]]} sw={1.6} j={0.2} />
      <R x={275} y={134} w={14} h={4} fill={c.ink} sw={1} off={0} />
      <P pts={[[269, 117], [295, 117], [289, 103], [275, 103]]} fill={lit ? c.mustard : c.mustardDeep} sw={1.4} />
      <rect x={262} y={98} width={40} height={44} fill="transparent" />
    </g>
  );
}

export const Study = memo(function Study() {
  return (
    <g transform="translate(410 490)">
      {/* Walls */}
      <rect width={380} height={198} fill="url(#p-pinstripe)" />
      <L pts={[[0, 13], [380, 13]]} stroke={c.greenDeep} sw={1.4} />
      <rect y={132} width={380} height={66} fill={c.greenDeep} />
      <L pts={[[0, 132], [380, 132]]} sw={1.3} />
      {[86, 238, 306].map((x) => (
        <R key={x} x={x} y={142} w={50} h={44} stroke={c.green} sw={1.2} />
      ))}
      {/* Corner shade */}
      <rect width={380} height={10} fill="url(#p-hatch)" opacity={0.28} />

      {/* Window onto the weather */}
      <R x={250} y={24} w={56} h={78} fill={c.glass} sw={1.6} off={0} />
      <D d="M258 52C262 46 270 47 272 51C277 49 282 52 281 56H258Z" fill={c.cloud} stroke={c.skyLine} sw={0.8} off={0} />
      <L pts={[[278, 24], [278, 102]]} sw={1.3} />
      <L pts={[[250, 62], [306, 62]]} sw={1.3} />
      <P pts={[[243, 20], [263, 20], [258, 58], [263, 105], [245, 105]]} fill={c.brick} sw={1.3} />
      <P pts={[[313, 20], [293, 20], [298, 58], [293, 105], [311, 105]]} fill={c.brick} sw={1.3} />
      <L pts={[[251, 26], [250, 100]]} stroke={c.brickDeep} sw={0.9} />
      <L pts={[[305, 26], [306, 100]]} stroke={c.brickDeep} sw={0.9} />
      <L pts={[[238, 20], [318, 20]]} sw={2} />
      <R x={245} y={104} w={66} h={5} fill={c.cream} sw={1.2} />

      {/* a. The chalkboard */}
      <R x={96} y={24} w={138} h={78} fill={c.wood} sw={1.6} />
      <R x={102} y={30} w={126} h={66} fill={c.slate} sw={1.2} off={0} />
      <T x={165} y={42} size={7.5} font="type" fill={c.cream} anchor="middle" ls={1.6}>
        HEAD · TO · HEAD
      </T>
      <L pts={[[108, 47], [222, 47]]} stroke={c.cream} sw={0.8} />
      <L pts={[[165, 50], [165, 92]]} stroke={c.cream} sw={1} />
      <T x={134} y={66} size={17} italic fill={c.cream} anchor="middle">
        V
      </T>
      <T x={196} y={66} size={17} italic fill={c.cream} anchor="middle">
        R
      </T>
      <Tally x={125} y={73} count={4} />
      <Tally x={187} y={73} count={4} />
      <R x={108} y={102} w={114} h={4} fill={c.woodDeep} sw={1.1} />
      <R x={148} y={99} w={9} h={3} fill={c.cream} sw={0.7} off={0} />
      <R x={196} y={97} w={15} h={5} fill={c.pink} sw={0.8} />

      {/* d. Bookshelf, with the dossier shelf at the bottom */}
      <R x={12} y={26} w={68} h={172} fill={c.woodDeep} sw={1.6} />
      <rect x={16} y={30} width={60} height={164} fill={c.ink} opacity={0.55} />
      <Books x={17} y={32} w={58} h={34} seed={11} />
      <Books x={17} y={72} w={58} h={34} seed={47} />
      <Books x={17} y={112} w={46} h={34} seed={83} />
      <g transform="rotate(-18 70 146)">
        <R x={64} y={116} w={7} h={30} fill={c.mustard} sw={0.9} off={0.5} />
      </g>
      {[66, 106, 146].map((y) => (
        <R key={y} x={15} y={y} w={62} h={4} fill={c.wood} sw={1.1} off={0.5} />
      ))}
      {[
        { x: 18, w: 17, fill: c.cream },
        { x: 37, w: 17, fill: c.pink },
        { x: 56, w: 18, fill: c.powder },
      ].map((b) => (
        <g key={b.x}>
          <R x={b.x} y={154} w={b.w} h={40} fill={b.fill} sw={1} off={0.6} />
          <R x={b.x + 3} y={160} w={b.w - 6} h={9} fill={c.cream} sw={0.6} off={0} />
          <E cx={b.x + b.w / 2} cy={184} rx={2.6} fill={c.ink} sw={0} off={0} />
        </g>
      ))}
      {/* The wilting plant on top */}
      <D d="M37 16C30 6 22 8 19 20M38 16C45 3 55 6 58 18M37 16C36 8 39 4 44 3M37 16C33 9 30 8 27 9" stroke={c.sage} sw={2.2} />
      <D d="M37 16C30 6 22 8 19 20M38 16C45 3 55 6 58 18" sw={0.7} />
      <P pts={[[30, 14], [45, 14], [43, 26], [32, 26]]} fill={c.brick} sw={1.2} />

      {/* Two chairs, one desk */}
      <Chair x={120} />
      <Chair x={302} flip />

      {/* The partners' desk */}
      <rect x={196} y={146} width={58} height={52} fill="url(#p-hatch)" opacity={0.55} />
      <R x={152} y={146} w={44} h={52} fill={c.woodDeep} sw={1.5} />
      <R x={254} y={146} w={44} h={52} fill={c.woodDeep} sw={1.5} />
      {[152, 254].map((x) => (
        <g key={x}>
          <L pts={[[x, 163], [x + 44, 163]]} sw={1} />
          <L pts={[[x, 180], [x + 44, 180]]} sw={1} />
          {[155, 172, 189].map((y) => (
            <circle key={y} cx={x + 22} cy={y} r={1.7} fill={c.mustard} stroke={c.ink} strokeWidth={0.6} />
          ))}
        </g>
      ))}
      <R x={146} y={138} w={158} h={8} fill={c.wood} sw={1.6} />

      {/* On the desk */}
      <g transform="rotate(-4 220 134)">
        <R x={206} y={131} w={30} h={3} fill={c.cream} sw={0.9} off={0.4} />
      </g>
      <R x={208} y={134} w={30} h={4} fill={c.cream} sw={0.9} off={0.4} />
      <R x={244} y={129} w={7} h={9} fill={c.blueDeep} sw={1} />
      <D d="M248 129C251 118 256 112 262 108" sw={0.9} />
      <D d="M262 108C260 113 256 118 252 121C254 115 257 111 262 108Z" fill={c.cream} sw={0.7} off={0} />
      <R x={156} y={131} w={7} h={7} fill={c.brick} sw={1} />
      <R x={293} y={131} w={7} h={7} fill={c.powder} sw={1} />
      <DeskLamp />

      {/* b. The endless list */}
      <P
        pts={[[169, 134], [193, 134], [194, 152], [191, 174], [195, 189], [190, 196], [172, 197], [167, 190], [171, 174], [168, 152]]}
        fill={c.cream}
        sw={1.2}
      />
      {[140, 147, 154, 161, 168, 175, 182, 189].map((y, i) => (
        <g key={y}>
          <rect x={172.5} y={y - 2} width={3} height={3} fill="none" stroke={c.ink} strokeWidth={0.6} />
          {i < 3 && <path d={`M172.6 ${y - 0.6}l1.2 1.4l2-3`} stroke={c.brick} strokeWidth={0.9} fill="none" />}
          <L pts={[[178, y], [184 + ((i * 5) % 7), y]]} stroke={c.inkSoft} sw={0.8} j={0.2} />
        </g>
      ))}

      {/* c. The wall calendar */}
      <L pts={[[346, 20], [346, 26]]} sw={1} j={0.1} />
      <R x={326} y={26} w={40} h={50} fill={c.cream} sw={1.3} />
      <R x={326} y={26} w={40} h={12} fill={c.brick} sw={1.3} off={0} />
      <T x={346} y={35} size={7} font="type" fill={c.cream} anchor="middle" ls={1.2} weight={700}>
        {MONTH}
      </T>
      <T x={346} y={66} size={27} anchor="middle" weight={600}>
        {DAY}
      </T>

      {/* e. Pinned goal cards */}
      <g transform="rotate(-6 334 96)">
        <R x={324} y={88} w={20} h={14} fill={c.mustard} sw={1} />
      </g>
      <g transform="rotate(5 358 99)">
        <R x={348} y={92} w={20} h={14} fill={c.pink} sw={1} />
      </g>
      <R x={334} y={110} w={22} h={14} fill={c.powder} sw={1} />
      <L pts={[[334, 90], [358, 94], [345, 112]]} stroke={c.brick} sw={0.9} j={0.2} />
      {[
        [334, 90],
        [358, 94],
        [345, 112],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={1.6} fill={c.ink} />
      ))}

      {/* A paper plane that didn't make it out of the window */}
      <P pts={[[236, 6], [248, 9], [239, 12], [240, 9]]} fill={c.cream} sw={0.8} off={0.4} />

      {/* Rug */}
      <R x={112} y={194} w={228} h={4} fill={c.brick} sw={1} off={0.5} />
      {[116, 124, 132, 320, 328, 336].map((x) => (
        <L key={x} pts={[[x, 198], [x - 1, 200.5]]} sw={0.7} j={0.1} />
      ))}
    </g>
  );
});
