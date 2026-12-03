/*
  Everything outside the walls: the sky, the clod of earth the house stands
  on, what is buried in it, and the things attached to the outside of the
  building (chimney, weathervane, the private raincloud, the cat).

  Scene coordinates.
*/

import { memo, useEffect, useState, type KeyboardEvent } from 'react';
import { Pigeon, Sparkle, Tube } from './furniture';
import { c, D, E, L, P, R, rand, type Pt } from './ink';

const CLOUD = 'M0 22C-12 22 -14 6 -2 5C0 -10 22 -12 28 0C38 -8 56 -2 54 10C66 10 68 24 56 24Z';

function Cloud({ x, y, s, depth }: { x: number; y: number; s: number; depth: number }) {
  return (
    <g data-depth={depth} className="parallax">
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d={CLOUD} fill={c.cloud} transform="translate(2.4 2)" />
        <path d={CLOUD} fill="none" stroke={c.skyLine} strokeWidth={1.5 / s} />
        <path d="M8 14h22M14 9h10" fill="none" stroke={c.skyLine} strokeWidth={1 / s} opacity={0.5} />
      </g>
    </g>
  );
}

const STARS = (() => {
  const r = rand(404);
  return Array.from({ length: 64 }, (_, i) => ({
    x: -620 + r() * 2500,
    y: -220 + r() * 900,
    s: 2 + r() * 3.6,
    twinkle: i % 5 === 0,
    delay: r() * 4,
  }));
})();

/** The sky. The sun is a switch: click it and night falls. */
export const Sky = memo(function Sky({ night, onToggle }: { night: boolean; onToggle: () => void }) {
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggle();
    }
  };

  return (
    <g>
      <g className="stars parallax" data-depth={5}>
        {STARS.map((star, i) => (
          <Sparkle
            key={i}
            x={star.x}
            y={star.y}
            s={star.s}
            fill={i % 3 === 0 ? c.mustard : c.cream}
            className={star.twinkle ? 'star star--twinkle' : 'star'}
          />
        ))}
      </g>

      <g className="parallax" data-depth={9}>
        <g
          className="celestial"
          role="button"
          tabIndex={0}
          aria-label={night ? 'Bring the sun back up' : 'Persuade the sun to set'}
          aria-pressed={night}
          onClick={onToggle}
          onKeyDown={onKey}
        >
          <g className="sun">
            {Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * Math.PI * 2;
              const r1 = 40;
              const r2 = i % 2 ? 50 : 56;
              return (
                <L
                  key={i}
                  pts={[
                    [112 + Math.cos(a) * r1, 150 + Math.sin(a) * r1],
                    [112 + Math.cos(a) * r2, 150 + Math.sin(a) * r2],
                  ]}
                  sw={1.8}
                  j={0.5}
                />
              );
            })}
            <E cx={112} cy={150} rx={31} fill={c.mustard} sw={1.8} off={1.6} />
            <D d="M96 142C102 132 116 130 124 136" stroke={c.cream} sw={1.4} opacity={0.7} />
          </g>
          <g className="moon">
            <D
              d="M124 118A34 34 0 1 0 144 172A27 27 0 1 1 124 118Z"
              fill={c.cream}
              stroke={c.skyLine}
              sw={1.6}
              off={1.4}
            />
            <circle cx={112} cy={150} r={3} fill={c.paperShade} />
            <circle cx={104} cy={166} r={2} fill={c.paperShade} />
          </g>
          <circle cx={112} cy={150} r={58} fill="transparent" />
        </g>
      </g>

      <Cloud x={900} y={128} s={1.3} depth={16} />
      <Cloud x={1076} y={318} s={0.85} depth={24} />
      <Cloud x={470} y={58} s={0.75} depth={12} />

      <g className="parallax" data-depth={20} fill="none" stroke={c.skyLine} strokeWidth={1.4}>
        <path d="M1004 236q5 -7 9 0q5 -7 9 0" />
        <path d="M1034 220q4 -6 7 0q4 -6 7 0" />
      </g>
    </g>
  );
});

const EARTH: Pt[] = [
  [-6, 900],
  [1246, 900],
  [1228, 938],
  [1170, 972],
  [1096, 1020],
  [1010, 1064],
  [958, 1128],
  [880, 1152],
  [760, 1162],
  [640, 1148],
  [520, 1164],
  [400, 1154],
  [304, 1128],
  [262, 1066],
  [180, 1022],
  [96, 990],
  [30, 950],
];

const TUFTS = [4, 26, 52, 118, 140, 206, 262, 300, 1196, 1232];

/** The slice of ground the house was dug out with. */
export const Earth = memo(function Earth() {
  return (
    <g>
      {/* Roots hanging from the underside */}
      <D
        d="M420 1154C418 1168 426 1172 422 1186M640 1148C644 1160 636 1166 640 1178M880 1152C884 1162 878 1168 882 1176M180 1022C176 1034 184 1040 180 1050M1096 1020C1100 1030 1094 1038 1098 1046M560 1160C558 1168 562 1172 560 1180"
        stroke={c.soilDeep}
        sw={1.6}
      />
      {/* The culprit behind the molehill (drawn first, so the lawn hides it) */}
      <g className="mole">
        <E cx={1212} cy={886} rx={5} ry={6} fill={c.ink} sw={0} off={0} />
        <circle cx={1212} cy={881.5} r={1.4} fill={c.pink} />
      </g>
      <P pts={EARTH} fill="url(#p-soil)" sw={1.8} j={1.1} off={0} />
      <path d="M-6 900H1246L1228 938L1170 972H60L30 950Z" fill="url(#p-hatch-wide)" opacity={0.14} />
      <R x={-6} y={896} w={1252} h={7} fill={c.grass} sw={1.3} off={0} j={0.9} />
      {TUFTS.map((x) => (
        <D key={x} d={`M${x} 896l-2 -7M${x + 3} 896l1 -9M${x + 6} 896l3 -6`} stroke={c.skyLine} sw={0.9} />
      ))}

      {/* Three tulips, one flagging */}
      <D d="M20 896V874M34 896V868M48 896C48 884 52 880 58 878" stroke={c.grass} sw={1.6} />
      <P pts={[[16, 874], [20, 866], [24, 874], [20, 878]]} fill={c.brick} sw={0.9} off={0.4} />
      <P pts={[[30, 868], [34, 860], [38, 868], [34, 872]]} fill={c.mustard} sw={0.9} off={0.4} />
      <P pts={[[56, 874], [63, 876], [60, 882], [55, 880]]} fill={c.pink} sw={0.9} off={0.4} />

      {/* A molehill in the lawn, and the tunnel that led to it */}
      <D d="M1196 897C1200 884 1224 884 1228 897Z" fill={c.soil} sw={1.2} off={0} />
      <D d="M1212 900C1210 930 1180 936 1150 950" stroke={c.soilDeep} sw={5} opacity={0.7} />

      {/* Buried things */}
      <g transform="rotate(-18 150 960)">
        <R x={132} y={957} w={36} h={5} fill={c.cream} sw={0.9} off={0} />
        <E cx={131} cy={956} rx={3.4} fill={c.cream} sw={0.9} off={0} />
        <E cx={131} cy={963} rx={3.4} fill={c.cream} sw={0.9} off={0} />
        <E cx={169} cy={956} rx={3.4} fill={c.cream} sw={0.9} off={0} />
        <E cx={169} cy={963} rx={3.4} fill={c.cream} sw={0.9} off={0} />
      </g>
      <D
        d="M262 1004C262 992 280 990 284 1002C288 1016 270 1022 264 1012C260 1004 270 998 276 1004C280 1008 274 1012 271 1008"
        stroke={c.cream}
        sw={1.5}
        opacity={0.85}
      />
      <D d="M1010 962H1028V984H1044C1050 984 1050 994 1044 994H1010Z" fill={c.woodDeep} sw={1.2} off={0} />
      <L pts={[[1010, 968], [1028, 968]]} sw={0.8} j={0.1} />
      <D d="M1066 944C1072 938 1078 950 1084 944C1090 938 1096 948 1102 944" stroke={c.pink} sw={2.2} />
      {[
        [70, 938, 7, 4.5],
        [214, 962, 9, 6],
        [300, 1080, 8, 5],
        [968, 1034, 10, 6],
        [1128, 968, 6, 4],
        [944, 946, 6, 4],
      ].map(([x, y, rx, ry]) => (
        <E key={`${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} fill={c.stoneDeep} sw={1} off={0} />
      ))}
    </g>
  );
});

/** What holds the annex up, and what is parked beneath it. */
export const Underpinnings = memo(function Underpinnings() {
  return (
    <g>
      {/* Cross-bracing and stilts */}
      <path d="M96 724L326 884M324 724L94 884" stroke={c.ink} strokeWidth={6.4} fill="none" />
      <path d="M96 724L326 884M324 724L94 884" stroke={c.woodDeep} strokeWidth={4} fill="none" />
      <P pts={[[84, 702], [98, 702], [95, 898], [81, 898]]} fill="url(#p-timber)" sw={1.5} off={0} />
      <P pts={[[322, 702], [336, 702], [339, 898], [325, 898]]} fill="url(#p-timber)" sw={1.5} off={0} />
      <E cx={210} cy={804} rx={5} fill={c.mustard} sw={1.1} off={0} />

      {/* The post chute and pillar box */}
      <Tube d="M167 702V826" w={4.4} />
      <R x={149} y={890} w={36} h={8} fill={c.ink} sw={1} off={0} />
      <R x={152} y={834} w={30} h={57} fill={c.brick} sw={1.5} />
      <D d="M147 835C150 820 184 820 187 835Z" fill={c.brick} sw={1.5} />
      <R x={158} y={845} w={18} h={4} fill={c.ink} sw={0.6} off={0} />
      <R x={160} y={856} w={14} h={13} fill={c.cream} sw={0.8} off={0} />
      <L pts={[[163, 860], [171, 860]]} stroke={c.inkSoft} sw={0.6} j={0.1} />
      <L pts={[[163, 864], [169, 864]]} stroke={c.inkSoft} sw={0.6} j={0.1} />
      <L pts={[[152, 880], [182, 880]]} sw={0.9} />

      {/* The tandem */}
      <g className="tandem">
        {[226, 302].map((x) => (
          <g key={x}>
            <E cx={x} cy={875} rx={22} stroke={c.skyLine} sw={1.8} />
            <path
              d={`M${x - 22} 875H${x + 22}M${x} 853V897M${x - 15.5} 859.5L${x + 15.5} 890.5M${x + 15.5} 859.5L${x - 15.5} 890.5`}
              stroke={c.skyLine}
              strokeWidth={0.5}
            />
          </g>
        ))}
        {[
          { stroke: c.ink, w: 4.2 },
          { stroke: c.mustard, w: 2.2 },
        ].map((pen) => (
          <path
            key={pen.w}
            d="M226 875L244 847L252 875ZM252 875H280L274 847H244M280 875L294 845L302 875M294 845L292 834M262 847L260 838"
            fill="none"
            stroke={pen.stroke}
            strokeWidth={pen.w}
          />
        ))}
        <L pts={[[285, 835], [297, 832]]} sw={2} j={0.2} />
        <L pts={[[254, 839], [265, 837]]} sw={2} j={0.2} />
        <P pts={[[236, 843], [250, 843], [248, 847], [239, 847]]} fill={c.brick} sw={0.9} off={0.4} />
        <P pts={[[267, 843], [281, 843], [279, 847], [270, 847]]} fill={c.brick} sw={0.9} off={0.4} />
        <circle cx={252} cy={875} r={3} fill={c.ink} />
        <circle cx={280} cy={875} r={3} fill={c.ink} />
      </g>
    </g>
  );
});

/** A pigeon on the annex roof with a letter. Startle it and it leaves, briefly. */
function Courier() {
  const [away, setAway] = useState(false);

  useEffect(() => {
    if (!away) return;
    const id = window.setTimeout(() => setAway(false), 3600);
    return () => window.clearTimeout(id);
  }, [away]);

  return (
    <g
      className={away ? 'courier is-away' : 'courier'}
      role="button"
      tabIndex={-1}
      aria-label="A pigeon holding a letter"
      onClick={() => setAway(true)}
    >
      <Pigeon x={54} y={491} />
      <R x={66.5} y={477} w={9} h={6} fill={c.cream} sw={0.7} off={0} />
      <rect x={36} y={468} width={46} height={28} fill="transparent" />
    </g>
  );
}

/** Things on, or just above, the roofs. */
export const Rooftop = memo(function Rooftop() {
  return (
    <g>
      {/* Chimney, with a kink where it was put back up */}
      <R x={1139} y={540} w={11} h={94} fill={c.slate} sw={1.4} />
      <P pts={[[1139, 541], [1150, 541], [1157, 521], [1146, 521]]} fill={c.slate} sw={1.4} />
      <R x={1146} y={488} w={11} h={34} fill={c.slate} sw={1.4} />
      <R x={1136} y={626} w={17} h={7} fill={c.mustardDeep} sw={1.1} />
      <L pts={[[1146, 488], [1146, 482]]} stroke={c.skyLine} sw={1} j={0.1} />
      <L pts={[[1157, 488], [1157, 482]]} stroke={c.skyLine} sw={1} j={0.1} />
      <P pts={[[1138, 482], [1165, 482], [1151.5, 470]]} fill={c.slate} sw={1.3} />
      <g className="smoke">
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            className="smoke__puff"
            style={{ animationDelay: `${i * -2.3}s` }}
            cx={1152}
            cy={462}
            r={7}
            fill={c.cloud}
            stroke={c.skyLine}
            strokeWidth={1.1}
          />
        ))}
      </g>

      {/* Weathervane: an envelope, naturally */}
      <L pts={[[210, 396], [210, 352]]} stroke={c.skyLine} sw={1.6} j={0.2} />
      <g className="vane">
        <L pts={[[190, 362], [234, 362]]} stroke={c.skyLine} sw={1.5} j={0.2} />
        <P pts={[[234, 357], [243, 362], [234, 367]]} fill={c.skyLine} stroke={c.skyLine} sw={1} off={0} />
        <R x={176} y={354} w={22} h={15} fill={c.cream} sw={1.1} />
        <L pts={[[176, 354], [187, 363], [198, 354]]} sw={0.9} />
      </g>
      <E cx={210} cy={350} rx={3} fill={c.mustard} sw={1} off={0} />

      {/* The private raincloud */}
      <g className="raincloud">
        <g className="rain" stroke={c.skyLine} strokeWidth={1.3} strokeLinecap="round">
          <line x1={196} y1={322} x2={192} y2={344} />
          <line x1={210} y1={324} x2={206} y2={346} />
          <line x1={224} y1={322} x2={220} y2={344} />
          <line x1={238} y1={324} x2={234} y2={342} />
        </g>
        <g transform="translate(180 292) scale(1.1)">
          <path d={CLOUD} fill={c.slate} transform="translate(2 1.6)" />
          <path d={CLOUD} fill="none" stroke={c.skyLine} strokeWidth={1.5} />
        </g>
      </g>

      <Courier />

      {/* The cat on the bridge roof */}
      <g className="cat">
        <D className="cat__tail" d="M375 549C367 550 364 543 368 538" sw={2.6} />
        <D
          d="M374 550C371 539 376 531 382 531L381 524L385 528L389 528L392 523L392 531C395 538 394 545 392 551Z"
          fill={c.ink}
          sw={1}
          off={0}
        />
        <circle cx={384.4} cy={532.4} r={0.9} fill={c.mustard} />
        <circle cx={389} cy={532.4} r={0.9} fill={c.mustard} />
      </g>

      {/* The house sign */}
      <path d="M833 528H893" stroke={c.skyLine} strokeWidth={2} fill="none" />
      <D d="M835 546C843 544 847 538 847 528" stroke={c.skyLine} sw={1.2} />
      <g className="sign">
        <L pts={[[849, 528], [849, 537]]} stroke={c.skyLine} sw={1} j={0.1} />
        <L pts={[[881, 528], [881, 537]]} stroke={c.skyLine} sw={1} j={0.1} />
        <R x={841} y={537} w={48} h={33} fill={c.green} sw={1.5} />
        <path
          d="M848 562V546L854 556L860 546V562M860 546L866 556L872 546V562M872 546L878 556L884 546V562"
          fill="none"
          stroke={c.cream}
          strokeWidth={2.1}
        />
      </g>
    </g>
  );
});
