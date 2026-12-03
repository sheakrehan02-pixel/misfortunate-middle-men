/*
  Fig. 5 — The Correspondence Room.
  A candy-striped annex on stilts. Home of the Correspondent: a typewriter
  with a gramophone horn that writes back. Pigeonholes for every room, a
  ledger for the weekly review, a pneumatic tube terminal, and a pigeon
  loft in the gable above.

  Local coordinates: 288 wide, 192 tall. The loft sits above, at negative y.
*/

import { memo, useState } from 'react';
import { Pigeon } from '../furniture';
import { c, D, E, L, P, R, rand } from '../ink';

const LETTER_FILLS = [c.cream, c.pink, c.powder, c.mustard, c.cream, c.sage];

function Pigeonholes() {
  const r = rand(29);
  const cells = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const x = 18.5 + col * 20;
      const y = 26.5 + row * 25;
      const count = Math.floor(r() * 3.4);
      cells.push(
        <g key={`${row}-${col}`}>
          <rect x={x} y={y} width={17.5} height={22} fill={c.ink} opacity={0.75} />
          {Array.from({ length: count }, (_, i) => (
            <g key={i} transform={`rotate(${(r() - 0.5) * 22} ${x + 9} ${y + 20})`}>
              <R
                x={x + 2 + i * 4}
                y={y + 6 + r() * 5}
                w={8.5}
                h={12}
                fill={LETTER_FILLS[Math.floor(r() * LETTER_FILLS.length)]}
                sw={0.6}
                off={0.3}
                j={0.3}
                seed={row * 17 + col * 5 + i}
              />
            </g>
          ))}
        </g>,
      );
    }
  }
  return (
    <g>
      <R x={14} y={22} w={86} h={81} fill={c.woodDeep} sw={1.6} />
      {cells}
      {[0, 1, 2].map((row) => (
        <rect key={row} x={15} y={48.5 + row * 25} width={84} height={3} fill={c.wood} stroke={c.ink} strokeWidth={0.6} />
      ))}
    </g>
  );
}

/** The Correspondent. Click it and it types another line. */
function Correspondent() {
  const [lines, setLines] = useState(3);
  const widths = [20, 16, 22, 12, 19, 21, 9];

  return (
    <g
      className="toy correspondent"
      role="button"
      tabIndex={-1}
      aria-label="The Correspondent"
      onClick={() => setLines((n) => (n >= widths.length ? 1 : n + 1))}
    >
      {/* The sheet in the roller */}
      <g style={{ transform: `translateY(${-lines * 1.6}px)`, transition: 'transform 180ms steps(2)' }}>
        <R x={139} y={62} w={30} h={42} fill={c.cream} sw={1.1} />
        {widths.slice(0, lines).map((w, i) => (
          <line
            key={i}
            x1={143}
            x2={143 + w}
            y1={98 - (lines - 1 - i) * 4.6}
            y2={98 - (lines - 1 - i) * 4.6}
            stroke={c.inkSoft}
            strokeWidth={1}
            strokeDasharray="3 1.2 5 1.2 2 1.2"
          />
        ))}
      </g>
      {/* Horn */}
      <D d="M183 108C200 108 205 96 204 80" sw={6.4} />
      <D d="M183 108C200 108 205 96 204 80" stroke={c.mustard} sw={4} />
      <P pts={[[200, 82], [209, 81], [246, 56], [208, 24]]} fill={c.mustard} sw={1.5} />
      <g transform="rotate(40 227 40)">
        <E cx={227} cy={40} rx={25} ry={8.5} fill={c.mustardDeep} sw={1.4} />
        <E cx={227} cy={41} rx={15} ry={4.2} fill={c.ink} sw={0} off={0} opacity={0.7} />
      </g>
      <g className="horn-notes">
        <L pts={[[240, 24], [247, 15]]} sw={1.3} j={0.2} />
        <L pts={[[249, 36], [260, 31]]} sw={1.3} j={0.2} />
        <L pts={[[228, 17], [230, 6]]} sw={1.3} j={0.2} />
      </g>
      {/* Platen */}
      <R x={126} y={95} w={56} h={7} fill={c.ink} sw={1.1} off={0} />
      <circle cx={124} cy={98.5} r={3.4} fill={c.mustard} stroke={c.ink} strokeWidth={0.9} />
      <circle cx={184} cy={98.5} r={3.4} fill={c.mustard} stroke={c.ink} strokeWidth={0.9} />
      <L pts={[[127, 95], [118, 86]]} sw={1.5} />
      <circle cx={117.5} cy={85.5} r={1.8} fill={c.cream} stroke={c.ink} strokeWidth={0.7} />
      {/* Body and keys */}
      <P pts={[[122, 122], [188, 122], [181, 102], [129, 102]]} fill={c.green} sw={1.6} />
      {[
        { y: 108, from: 136, count: 8 },
        { y: 112.6, from: 134, count: 9 },
        { y: 117.2, from: 136, count: 8 },
      ].map((row) =>
        Array.from({ length: row.count }, (_, i) => (
          <circle key={`${row.y}-${i}`} cx={row.from + i * 5.4} cy={row.y} r={1.55} fill={c.cream} stroke={c.ink} strokeWidth={0.45} />
        )),
      )}
      <rect x={142} y={119.4} width={26} height={1.8} fill={c.cream} stroke={c.ink} strokeWidth={0.4} />
      <rect x={116} y={20} width={150} height={104} fill="transparent" />
    </g>
  );
}

export const Correspondence = memo(function Correspondence() {
  return (
    <g transform="translate(66 498)">
      {/* The pigeon loft */}
      <path d="M-4 -8L144 -86L292 -8Z" fill="url(#p-loft)" />
      <path d="M-4 -8L144 -86L292 -8Z" fill="url(#p-hatch)" opacity={0.14} />
      {[92, 131, 170].map((x) => (
        <g key={x}>
          <R x={x} y={-38} w={28} h={28} fill={c.woodDeep} sw={1.1} />
          <D d={`M${x + 7} -10V-22A7 7 0 0 1 ${x + 21} -22V-10Z`} fill={c.ink} sw={0} off={0} />
        </g>
      ))}
      <L pts={[[84, -38], [206, -38]]} sw={1.3} />
      <Pigeon x={146} y={-38} className="pigeon pigeon--loft" />
      <Pigeon x={186} y={-10} flip />
      <D d="M40 -11l8 -3M52 -10l7 -5M230 -11l9 -3M244 -10l6 -4M62 -11l5 -2" stroke={c.mustardDeep} sw={1} />
      <D d="M110 -52C113 -56 117 -55 116 -51" stroke={c.cream} sw={1} />

      {/* Walls */}
      <rect width={288} height={192} fill="url(#p-candy)" />
      <rect y={134} width={288} height={58} fill={c.pinkDeep} />
      <L pts={[[0, 134], [288, 134]]} sw={1.3} />
      <rect width={288} height={9} fill="url(#p-hatch)" opacity={0.22} />

      {/* b. The pigeonholes */}
      <Pigeonholes />

      {/* Framed stamps */}
      <R x={112} y={18} w={62} h={28} fill={c.woodDeep} sw={1.3} />
      <rect x={115.5} y={21.5} width={55} height={21} fill={c.cream} />
      {[c.brick, c.blue, c.mustard, c.green, c.brick, c.sage, c.pinkDeep, c.blue].map((fill, i) => (
        <rect
          key={i}
          x={118.5 + (i % 4) * 13}
          y={24 + Math.floor(i / 4) * 9.4}
          width={10}
          height={7.4}
          fill={fill}
          stroke={c.ink}
          strokeWidth={0.5}
          strokeDasharray="1 .8"
        />
      ))}

      {/* d. The ledger, on a clerk's desk */}
      <R x={24} y={134} w={6} h={58} fill={c.woodDeep} sw={1.1} />
      <R x={84} y={126} w={6} h={66} fill={c.woodDeep} sw={1.1} />
      <L pts={[[30, 170], [84, 170]]} sw={1.2} />
      <P pts={[[36, 192], [33, 172], [44, 160], [64, 160], [76, 174], [72, 192]]} fill={c.stone} sw={1.2} />
      <L pts={[[44, 160], [52, 153], [64, 160]]} sw={1} />
      <P pts={[[50, 158], [58, 150], [63, 154], [56, 161]]} fill={c.cream} sw={0.7} off={0.3} />
      <P pts={[[16, 132], [96, 120], [96, 127], [16, 139]]} fill={c.wood} sw={1.4} />
      <P pts={[[28, 126], [56, 120], [56, 100], [28, 105]]} fill={c.cream} sw={1.1} />
      <P pts={[[56, 120], [84, 118], [84, 97], [56, 100]]} fill={c.cream} sw={1.1} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <L pts={[[32, 109 + i * 4], [52, 105 + i * 4]]} stroke={c.inkSoft} sw={0.6} j={0.1} />
          <L pts={[[60, 104.5 + i * 4], [80, 102.5 + i * 4]]} stroke={c.inkSoft} sw={0.6} j={0.1} />
        </g>
      ))}
      <D d="M56 120C57 128 55 134 58 142" stroke={c.brick} sw={1.6} />

      {/* The writing desk */}
      <P pts={[[110, 146], [118, 146], [116, 192], [112, 192]]} fill={c.woodDeep} sw={1.2} />
      <P pts={[[198, 146], [206, 146], [204, 192], [200, 192]]} fill={c.woodDeep} sw={1.2} />
      <R x={108} y={129} w={100} h={17} fill={c.woodDeep} sw={1.4} />
      <L pts={[[158, 129], [158, 146]]} sw={1} />
      <circle cx={133} cy={138} r={1.8} fill={c.mustard} stroke={c.ink} strokeWidth={0.6} />
      <circle cx={183} cy={138} r={1.8} fill={c.mustard} stroke={c.ink} strokeWidth={0.6} />
      <R x={102} y={122} w={112} h={7} fill={c.wood} sw={1.6} />
      {/* Envelopes and a desk bell */}
      <R x={104} y={118} w={14} h={4} fill={c.cream} sw={0.8} off={0.4} />
      <g transform="rotate(-8 111 116)">
        <R x={104} y={114} w={14} h={4} fill={c.pink} sw={0.8} off={0.4} />
      </g>
      <D d="M194 122C194 113 208 113 208 122Z" fill={c.mustard} sw={1} />
      <circle cx={201} cy={113.6} r={1.5} fill={c.ink} />

      {/* a. The Correspondent */}
      <Correspondent />

      {/* c. The pneumatic tube terminal */}
      <R x={252} y={90} w={22} h={6} fill={c.mustard} sw={1.1} />
      <R x={254.5} y={96} w={17} h={34} fill={c.glass} sw={1.2} off={0.4} />
      <R x={259} y={106} w={8} h={17} fill={c.brick} sw={0.9} off={0.4} />
      <L pts={[[257, 99], [257, 126]]} stroke={c.cream} sw={1} opacity={0.8} />
      <R x={252} y={130} w={22} h={6} fill={c.mustard} sw={1.1} />
      <L pts={[[274, 112], [288, 112]]} sw={1.6} />
      <P pts={[[248, 168], [280, 168], [276, 192], [252, 192]]} fill={c.wood} sw={1.2} />
      <path d="M249 169H279L276 191H252Z" fill="url(#p-weave)" opacity={0.7} />
      <g transform="rotate(-28 258 164)">
        <R x={254} y={152} w={8} h={17} fill={c.mustard} sw={0.9} off={0.4} />
      </g>
      <g transform="rotate(20 270 164)">
        <R x={266} y={154} w={8} h={16} fill={c.brick} sw={0.9} off={0.4} />
      </g>
    </g>
  );
});
