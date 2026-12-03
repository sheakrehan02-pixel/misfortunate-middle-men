/*
  The Hall — not a numbered room, but the way in.
  A front door, two hats, two umbrellas (one bent), the stairs, the hatch
  to the cellar, and a long-case clock that tells the actual time.

  Local coordinates: 380 wide, 200 tall.
*/

import { memo, useEffect, useState } from 'react';
import { c, D, E, L, P, R, type Pt } from '../ink';

function useNow(everyMs: number) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), everyMs);
    return () => window.clearInterval(id);
  }, [everyMs]);
  return now;
}

/** The long-case clock. Its hands show the real local time. */
function Clock() {
  const now = useNow(15_000);
  const minutes = now.getMinutes() + now.getSeconds() / 60;
  const hours = (now.getHours() % 12) + minutes / 60;
  const label = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <g role="img" aria-label={`The hall clock reads ${label}`}>
      <R x={149} y={186} w={34} h={14} fill={c.woodDeep} sw={1.4} />
      <R x={153} y={108} w={26} h={80} fill={c.woodDeep} sw={1.4} />
      <R x={159} y={116} w={14} h={56} fill={c.slate} sw={1} off={0} />
      <g className="pendulum">
        <L pts={[[166, 117], [166, 156]]} stroke={c.mustard} sw={1.2} j={0} />
        <circle cx={166} cy={159} r={4.2} fill={c.mustard} stroke={c.ink} strokeWidth={0.8} />
      </g>
      <R x={148} y={70} w={36} h={40} fill={c.woodDeep} sw={1.4} />
      <P pts={[[145, 70], [187, 70], [166, 56]]} fill={c.wood} sw={1.4} />
      <E cx={166} cy={90} rx={13.5} fill={c.cream} sw={1.2} off={0.5} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <line
            key={i}
            x1={166 + Math.sin(a) * 10.5}
            y1={90 - Math.cos(a) * 10.5}
            x2={166 + Math.sin(a) * 12}
            y2={90 - Math.cos(a) * 12}
            stroke={c.ink}
            strokeWidth={i % 3 === 0 ? 1.1 : 0.5}
          />
        );
      })}
      <line x1={166} y1={90} x2={166} y2={83.5} stroke={c.ink} strokeWidth={1.7} transform={`rotate(${hours * 30} 166 90)`} />
      <line x1={166} y1={90} x2={166} y2={80} stroke={c.ink} strokeWidth={1} transform={`rotate(${minutes * 6} 166 90)`} />
      <circle cx={166} cy={90} r={1.4} fill={c.brick} />
    </g>
  );
}

/** Ten steps climbing to the right, with the cupboard beneath. */
function Stairs() {
  const profile: Pt[] = [[250, 200]];
  for (let i = 0; i < 10; i++) {
    profile.push([250 + 12 * i, 200 - 20 * (i + 1)], [250 + 12 * (i + 1), 200 - 20 * (i + 1)]);
  }
  profile.push([380, 0], [380, 200]);

  return (
    <g>
      <P pts={profile} fill={c.wood} sw={1.5} j={0.35} />
      <path d="M262 200V180H274V160H286V140H298V120H310V100H322V80H334V60H346V40H358V20H370V0H380V200Z" fill="url(#p-hatch-wide)" opacity={0.22} />
      {/* The cupboard under the stairs */}
      <R x={326} y={112} w={38} h={88} fill={c.woodDeep} sw={1.3} />
      <E cx={345} cy={136} rx={7} fill={c.glass} sw={1.1} off={0} />
      <circle cx={331} cy={160} r={1.7} fill={c.mustard} stroke={c.ink} strokeWidth={0.6} />
      {/* Balustrade */}
      {Array.from({ length: 8 }, (_, i) => (
        <L key={i} pts={[[256 + 12 * i, 180 - 20 * i], [256 + 12 * i, 152 - 20 * i]]} sw={1} j={0.2} />
      ))}
      <L pts={[[246, 170], [346, 4]]} sw={2.2} stroke={c.ink} />
      <R x={246} y={166} w={6} h={34} fill={c.woodDeep} sw={1.2} />
      <circle cx={249} cy={164} r={3.4} fill={c.mustard} stroke={c.ink} strokeWidth={0.9} />
    </g>
  );
}

const Fixtures = memo(function Fixtures() {
  return (
    <>
      {/* Walls */}
      <rect width={380} height={200} fill="url(#p-hall)" />
      <rect y={142} width={380} height={58} fill={c.sage} />
      <L pts={[[0, 142], [380, 142]]} sw={1.3} />
      <rect width={380} height={10} fill="url(#p-hatch)" opacity={0.22} />

      {/* The hatch to the cellar */}
      <P pts={[[53, 200], [58, 158], [63, 159], [59, 200]]} fill={c.wood} sw={1.2} />
      <L pts={[[20, 200], [20, 178]]} sw={2} />
      <L pts={[[48, 200], [48, 178]]} sw={2} />
      <L pts={[[20, 188], [48, 188]]} sw={1.4} />

      {/* The front door */}
      <R x={66} y={50} w={72} h={150} fill={c.woodDeep} sw={1.6} />
      <D d="M73 82A29 25 0 0 1 131 82Z" fill={c.glass} sw={1.3} off={0} />
      {[-52, -26, 0, 26, 52].map((deg) => (
        <line
          key={deg}
          x1={102}
          y1={82}
          x2={102 + Math.sin((deg * Math.PI) / 180) * 26}
          y2={82 - Math.cos((deg * Math.PI) / 180) * 23}
          stroke={c.ink}
          strokeWidth={0.9}
        />
      ))}
      <R x={73} y={86} w={58} h={114} fill={c.brick} sw={1.4} />
      <R x={79} y={93} w={20} h={38} stroke={c.brickDeep} sw={1.1} />
      <R x={105} y={93} w={20} h={38} stroke={c.brickDeep} sw={1.1} />
      <R x={79} y={148} w={20} h={44} stroke={c.brickDeep} sw={1.1} />
      <R x={105} y={148} w={20} h={44} stroke={c.brickDeep} sw={1.1} />
      <R x={91} y={136} w={22} h={5} fill={c.mustard} sw={0.9} off={0.4} />
      <E cx={102} cy={108} rx={3.4} stroke={c.mustard} sw={1.6} />
      <circle cx={126} cy={142} r={2.4} fill={c.mustard} stroke={c.ink} strokeWidth={0.8} />
      <R x={64} y={196} w={76} h={4} fill={c.wood} sw={1} off={0.4} />

      {/* Hat rail: one bowler, one flat cap */}
      <R x={196} y={84} w={50} h={4} fill={c.wood} sw={1.1} />
      <D d="M201 84C201 70 219 70 219 84Z" fill={c.ink} sw={1} off={0} />
      <L pts={[[197, 84], [223, 84]]} sw={2} />
      <D d="M226 84C228 75 240 73 245 81L247 84Z" fill={c.mustard} sw={1.1} />
      <P pts={[[205, 88], [217, 88], [221, 150], [201, 150]]} fill={c.blue} sw={1.3} />
      <L pts={[[211, 92], [211, 148]]} stroke={c.blueDeep} sw={0.9} />
      <P pts={[[232, 88], [239, 88], [240, 132], [233, 134]]} fill={c.brick} sw={1.1} />
      {[98, 108, 118, 128].map((y) => (
        <L key={y} pts={[[232.5, y], [239.5, y]]} stroke={c.cream} sw={1.4} j={0.1} />
      ))}

      {/* Umbrella stand: one umbrella has seen better days */}
      <D d="M206 172L203 140C203 134 196 134 196 139" sw={1.5} />
      <D d="M212 172L215 150L222 143C226 140 229 144 226 147" sw={1.5} />
      <P pts={[[200, 170], [218, 170], [216, 200], [202, 200]]} fill={c.mustardDeep} sw={1.3} />
      <L pts={[[201, 180], [217, 180]]} sw={0.8} />
    </>
  );
});

export const Hall = memo(function Hall() {
  return (
    <g transform="translate(410 700)">
      <Fixtures />
      <Clock />
      <Stairs />
    </g>
  );
});
