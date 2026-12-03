/*
  Fig. 3 — The Archive.
  A mustard-yellow cellar under three brick vaults. A card catalogue,
  shelves of boxed evidence, a trophy cabinet and a plan chest, lit by
  bare bulbs.

  Local coordinates: 560 wide, 190 tall.
*/

import { memo } from 'react';
import { Bulb, Cup } from '../furniture';
import { c, D, E, L, P, R, T } from '../ink';

function Frame({ x, y, w, h, tilt = 0, seal }: { x: number; y: number; w: number; h: number; tilt?: number; seal?: boolean }) {
  return (
    <g transform={tilt ? `rotate(${tilt} ${x + w / 2} ${y})` : undefined}>
      <L pts={[[x + w / 2, y - 5], [x + w / 2, y]]} sw={0.8} j={0.1} />
      <R x={x} y={y} w={w} h={h} fill={c.woodDeep} sw={1.2} />
      <R x={x + 3} y={y + 3} w={w - 6} h={h - 6} fill={c.cream} sw={0.7} off={0} />
      <L pts={[[x + 6, y + 8], [x + w - 6, y + 8]]} stroke={c.inkSoft} sw={0.7} j={0.1} />
      <L pts={[[x + 6, y + 12], [x + w - 9, y + 12]]} stroke={c.inkSoft} sw={0.7} j={0.1} />
      {seal && <circle cx={x + w - 8} cy={y + h - 8} r={2.4} fill={c.brick} />}
    </g>
  );
}

function CardCatalogue() {
  const drawers = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const x = 135 + col * 21.8;
      const y = 92 + row * 19;
      const open = row === 1 && col === 3;
      drawers.push(
        <g key={`${row}-${col}`} className={open ? 'drawer' : undefined}>
          {open && (
            <>
              <rect x={x} y={y} width={20} height={16.5} fill={c.ink} />
              <R x={x + 2} y={y - 7} w={16} h={10} fill={c.cream} sw={0.7} off={0.3} />
              <R x={x + 5} y={y - 9.5} w={6} h={3} fill={c.pink} sw={0.6} off={0} />
            </>
          )}
          <g transform={open ? 'translate(0 4)' : undefined}>
            <R x={x} y={y} w={20} h={16.5} fill={c.wood} sw={1} off={0.5} j={0.4} seed={row * 31 + col * 7 + 3} />
            <rect x={x + 5} y={y + 3} width={10} height={4.6} fill={c.cream} stroke={c.ink} strokeWidth={0.5} />
            <circle cx={x + 10} cy={y + 12} r={1.4} fill={c.mustard} stroke={c.ink} strokeWidth={0.5} />
          </g>
        </g>,
      );
    }
  }
  return (
    <g>
      <R x={130} y={87} w={118} h={103} fill={c.brickDeep} sw={1.6} />
      {drawers}
      <R x={126} y={82} w={126} h={6} fill={c.wood} sw={1.3} />
      {/* Loose cards and a rubber stamp */}
      <g transform="rotate(-5 150 78)">
        <R x={140} y={76} w={20} h={6} fill={c.cream} sw={0.8} off={0.4} />
      </g>
      <R x={220} y={74} w={9} h={8} fill={c.brick} sw={0.9} />
      <R x={222} y={69} w={5} h={5} fill={c.woodDeep} sw={0.8} off={0} />
    </g>
  );
}

function BoxShelves() {
  const top = [
    { x: 272, fill: c.cream },
    { x: 295, fill: c.pink },
    { x: 318, fill: c.cream },
    { x: 341, fill: c.powder },
  ];
  const bottom = [
    { x: 272, fill: c.powder, year: '’24' },
    { x: 300, fill: c.cream, year: '’25' },
    { x: 328, fill: c.pink, year: '’26' },
    { x: 356, fill: c.cream, year: '’27' },
  ];
  return (
    <g>
      <rect x={269} y={60} width={113} height={130} fill="url(#p-hatch)" opacity={0.25} />
      {/* Top shelf: document boxes, one slumping */}
      {top.map((b) => (
        <g key={b.x}>
          <R x={b.x} y={66} w={21} h={34} fill={b.fill} sw={1} off={0.6} />
          <R x={b.x + 4} y={72} w={13} h={8} fill={c.cream} sw={0.6} off={0} />
          <circle cx={b.x + 10.5} cy={90} r={2.2} fill={c.ink} />
        </g>
      ))}
      <g transform="rotate(11 372 100)">
        <R x={362} y={68} w={19} h={32} fill={c.mustard} sw={1} off={0.6} />
        <R x={365} y={74} w={13} h={8} fill={c.cream} sw={0.6} off={0} />
      </g>
      {/* Middle shelf: rolled things and ledgers */}
      {[
        [278, 138, c.cream],
        [291, 138, c.pink],
        [284.5, 127, c.cream],
        [304, 138, c.powder],
        [297.5, 127, c.mustard],
      ].map(([x, y, fill]) => (
        <g key={`${x}-${y}`}>
          <E cx={x as number} cy={y as number} rx={6.2} fill={fill as string} sw={0.9} off={0.4} />
          <E cx={x as number} cy={y as number} rx={2.2} stroke={c.ink} sw={0.6} />
        </g>
      ))}
      {[
        { x: 318, w: 9, h: 34, fill: c.green },
        { x: 328, w: 8, h: 30, fill: c.brick },
        { x: 337, w: 10, h: 36, fill: c.blue },
        { x: 348, w: 8, h: 31, fill: c.green },
      ].map((b) => (
        <R key={b.x} x={b.x} y={144 - b.h} w={b.w} h={b.h} fill={b.fill} sw={0.9} off={0.5} />
      ))}
      <g transform="rotate(-24 372 144)">
        <R x={362} y={112} w={9} h={32} fill={c.brickDeep} sw={0.9} off={0.5} />
      </g>
      {/* Bottom shelf: a box for every year */}
      {bottom.map((b) => (
        <g key={b.x}>
          <R x={b.x} y={154} w={26} h={34} fill={b.fill} sw={1} off={0.6} />
          <R x={b.x + 4} y={160} w={18} h={11} fill={c.cream} sw={0.6} off={0} />
          <T x={b.x + 13} y={169} size={7.5} font="type" anchor="middle" weight={700}>
            {b.year}
          </T>
        </g>
      ))}
      {/* The racking itself */}
      {[60, 100, 144, 186].map((y) => (
        <R key={y} x={264} y={y} w={122} h={4} fill={c.green} sw={1.1} off={0.5} />
      ))}
      <R x={264} y={58} w={5} h={132} fill={c.green} sw={1.1} off={0.5} />
      <R x={381} y={58} w={5} h={132} fill={c.green} sw={1.1} off={0.5} />
    </g>
  );
}

function TrophyCabinet() {
  return (
    <g>
      <R x={398} y={66} w={76} h={124} fill={c.woodDeep} sw={1.6} />
      <P pts={[[394, 66], [478, 66], [436, 53]]} fill={c.wood} sw={1.4} />
      <R x={404} y={72} w={64} h={86} fill={c.blueDeep} sw={1.1} off={0} />
      <L pts={[[404, 101], [468, 101]]} sw={1.2} />
      <L pts={[[404, 130], [468, 130]]} sw={1.2} />
      {/* Top shelf */}
      <Cup x={420} y={101} s={0.95} />
      <P pts={[[446, 78], [452, 78], [451, 90], [447, 90]]} fill={c.brick} sw={0.8} off={0.4} />
      <E cx={449} cy={94} rx={4.6} fill={c.mustard} sw={0.9} off={0.4} />
      <Cup x={460} y={101} s={0.6} fill={c.powder} />
      {/* Middle shelf */}
      <E cx={418} cy={116} rx={7} fill={c.brick} sw={1} off={0.5} />
      <E cx={418} cy={116} rx={3.4} fill={c.cream} sw={0.7} off={0} />
      <P pts={[[414, 122], [417, 122], [415, 130], [411, 129]]} fill={c.brick} sw={0.7} off={0} />
      <P pts={[[419, 122], [422, 122], [425, 129], [421, 130]]} fill={c.brick} sw={0.7} off={0} />
      <Cup x={442} y={130} s={1.15} />
      <D d="M456 112H466V120C466 125 461 127 461 127C461 127 456 125 456 120Z" fill={c.cream} sw={0.9} off={0.4} />
      {/* Bottom shelf, where one has fallen over */}
      <Cup x={416} y={158} s={0.7} />
      <g transform="rotate(84 440 156)">
        <Cup x={440} y={158} s={0.8} fill={c.cream} />
      </g>
      <Cup x={460} y={158} s={0.7} fill={c.pink} />
      {/* Glass */}
      <L pts={[[436, 72], [436, 158]]} sw={1.1} />
      <L pts={[[409, 92], [423, 76]]} stroke={c.cream} sw={0.9} opacity={0.5} />
      <L pts={[[442, 150], [462, 126]]} stroke={c.cream} sw={0.9} opacity={0.4} />
      {/* Base */}
      <L pts={[[398, 160], [474, 160]]} sw={1.2} />
      <L pts={[[436, 160], [436, 190]]} sw={1} />
      <circle cx={430} cy={175} r={1.7} fill={c.mustard} stroke={c.ink} strokeWidth={0.6} />
      <circle cx={442} cy={175} r={1.7} fill={c.mustard} stroke={c.ink} strokeWidth={0.6} />
    </g>
  );
}

export const Archive = memo(function Archive() {
  return (
    <g transform="translate(340 914)">
      {/* Walls and vaults */}
      <rect width={560} height={190} fill="url(#p-ochre)" />
      <rect y={170} width={560} height={20} fill="url(#p-hatch-wide)" opacity={0.18} />
      <D d="M0 0H560V50Q466 -22 373 50Q280 -22 187 50Q93 -22 0 50Z" fill="url(#p-brick)" sw={1.5} off={0} />
      <P pts={[[180, 49], [194, 49], [191, 62], [183, 62]]} fill={c.stone} sw={1.1} />
      <P pts={[[366, 49], [380, 49], [377, 62], [369, 62]]} fill={c.stone} sw={1.1} />

      {/* Cobweb */}
      <D d="M560 50L528 56M560 50L536 74M560 50L552 86M534 55C536 62 540 68 546 71M543 54C545 60 548 63 553 66" stroke={c.cream} sw={0.7} opacity={0.8} />

      {/* Crates by the foot of the ladder */}
      <R x={8} y={150} w={36} h={40} fill={c.wood} sw={1.4} />
      <L pts={[[8, 150], [44, 190]]} sw={1} />
      <L pts={[[44, 150], [8, 190]]} sw={1} />
      <R x={14} y={120} w={28} h={30} fill={c.wood} sw={1.3} />
      <T x={28} y={139} size={8} font="type" anchor="middle" weight={700}>
        V&amp;R
      </T>
      <R x={48} y={156} w={26} h={34} fill={c.woodDeep} sw={1.3} />
      <L pts={[[48, 165], [74, 165]]} sw={1.2} />
      <L pts={[[48, 181], [74, 181]]} sw={1.2} />

      {/* Ladder down from the hall */}
      <P pts={[[88, -12], [92, -12], [88, 190], [84, 190]]} fill={c.wood} sw={1.1} off={0.5} />
      <P pts={[[116, -12], [120, -12], [124, 190], [120, 190]]} fill={c.wood} sw={1.1} off={0.5} />
      {Array.from({ length: 10 }, (_, i) => (
        <L key={i} pts={[[89, 6 + i * 18], [120, 6 + i * 18]]} sw={1.6} j={0.3} />
      ))}

      {/* Framed certificates */}
      <Frame x={134} y={56} w={26} h={20} seal />
      <Frame x={212} y={57} w={28} h={20} tilt={7} />
      <Frame x={486} y={78} w={26} h={30} seal />
      <Frame x={522} y={88} w={24} h={20} tilt={-5} />

      {/* a–d */}
      <CardCatalogue />
      <BoxShelves />
      <TrophyCabinet />

      {/* d. The plan chest */}
      <R x={484} y={138} w={70} h={52} fill={c.sage} sw={1.6} />
      {[148, 158, 168, 178].map((y) => (
        <L key={y} pts={[[484, y], [554, y]]} sw={1} />
      ))}
      {[143, 153, 163, 173, 184].map((y) => (
        <g key={y}>
          <rect x={497} y={y - 1.2} width={9} height={2.4} fill={c.cream} stroke={c.ink} strokeWidth={0.5} />
          <rect x={532} y={y - 1.2} width={9} height={2.4} fill={c.cream} stroke={c.ink} strokeWidth={0.5} />
        </g>
      ))}
      <g transform="rotate(-4 506 134)">
        <R x={486} y={131} w={40} h={6} fill={c.cream} sw={0.9} off={0.4} />
        <E cx={486} cy={134} rx={2} ry={3} fill={c.paperShade} sw={0.7} off={0} />
      </g>
      {/* A model of the workshop roof, kept for sentimental reasons */}
      <P pts={[[530, 138], [530, 124], [537, 131], [537, 124], [544, 131], [544, 124], [551, 131], [551, 138]]} fill={c.brick} sw={1} off={0.5} j={0.3} />

      {/* A resident */}
      <D d="M474 188C474 183 482 183 483 188Z" fill={c.stoneDeep} sw={0.8} off={0} />
      <D d="M474 188C470 188 468 185 470 183" sw={0.7} />
      <circle cx={481.4} cy={186.6} r={0.5} fill={c.ink} />

      {/* Bare bulbs */}
      <Bulb x={175} from={41} to={52} />
      <Bulb x={300} from={16} to={38} flicker />
      <Bulb x={520} from={26} to={56} />
    </g>
  );
});
