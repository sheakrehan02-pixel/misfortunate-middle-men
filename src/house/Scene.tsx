/*
  The plate itself: one SVG, assembled back to front.

  The room artwork is static and memoised; only the thin wrappers around
  each room (and the callouts on top) respond to hover and focus, so moving
  around the house never redraws the illustration.
*/

import type { ComponentType } from 'react';
import { Defs } from './Defs';
import { Earth, Rooftop, Sky, Underpinnings } from './Outdoors';
import { ROOM_BY_ID, ROOMS, SCENE, type RoomId } from './rooms';
import { Archive } from './rooms/Archive';
import { Correspondence } from './rooms/Correspondence';
import { Hall } from './rooms/Hall';
import { Observatory } from './rooms/Observatory';
import { Study } from './rooms/Study';
import { Workshop } from './rooms/Workshop';
import { Backing, Bridge, Structure, Tubes } from './Structure';
import './scene.css';

/** Which component draws which room. Add a room here and in rooms.ts. */
const ROOM_ART: Record<RoomId, ComponentType> = {
  study: Study,
  workshop: Workshop,
  archive: Archive,
  observatory: Observatory,
  correspondence: Correspondence,
};

export interface SceneProps {
  /** The room the visitor is standing in, if any. */
  active: RoomId | null;
  /** The room under the pointer (or keyboard focus), if any. */
  hover: RoomId | null;
  /** The highlighted feature within the active room. */
  feature: string | null;
  night: boolean;
  onHover: (id: RoomId | null) => void;
  onFeature: (id: string | null) => void;
  onToggleNight: () => void;
}

function roomState(id: RoomId | 'hall', active: RoomId | null, hover: RoomId | null) {
  if (active) {
    if (id === active) return 'is-here';
    return id === hover ? 'is-peek' : 'is-dim';
  }
  if (hover) return id === hover ? 'is-lit' : 'is-soft';
  return '';
}

export function Scene({ active, hover, feature, night, onHover, onFeature, onToggleNight }: SceneProps) {
  const here = active ? ROOM_BY_ID[active] : null;

  return (
    <svg
      className="scene"
      width={SCENE.w}
      height={SCENE.h}
      viewBox={`0 0 ${SCENE.w} ${SCENE.h}`}
      data-view={active ? 'room' : 'house'}
      aria-label="A section through the house, showing its five rooms"
    >
      <Defs />
      <Sky night={night} onToggle={onToggleNight} />
      <Earth />
      <Underpinnings />
      <Backing />
      <Bridge />

      {ROOMS.map((room) => {
        const Art = ROOM_ART[room.id];
        return (
          <g key={room.id} className={`room ${roomState(room.id, active, hover)}`}>
            <Art />
          </g>
        );
      })}
      <g className={`room ${roomState('hall', active, hover)}`}>
        <Hall />
      </g>

      <Structure />
      <Tubes />
      <Rooftop />

      {/* Room outlines: the way in */}
      {ROOMS.map((room) => {
        const isHere = room.id === active;
        return (
          <a
            key={room.id}
            href={`#/${room.id}`}
            className="hit"
            data-here={isHere}
            tabIndex={isHere ? -1 : 0}
            aria-label={isHere ? room.name : `Enter ${room.short}`}
            onPointerEnter={() => onHover(room.id)}
            onPointerLeave={() => onHover(null)}
            onFocus={() => onHover(room.id)}
            onBlur={() => onHover(null)}
          >
            <path d={room.hit} />
          </a>
        );
      })}

      {/* Figure numbers */}
      <g className="discs" aria-hidden="true">
        {ROOMS.map((room) => {
          const [x, y] = room.disc.at;
          const [tx, ty] = room.disc.to;
          const lit = room.id === hover || room.id === active;
          return (
            <g key={room.id} className={lit ? 'disc is-lit' : 'disc'}>
              <line x1={x} y1={y} x2={tx} y2={ty} />
              <circle className="disc__dot" cx={tx} cy={ty} r={2.2} />
              <circle className="disc__face" cx={x} cy={y} r={13.5} />
              <text x={x} y={y + 5.4}>
                {room.n}
              </text>
            </g>
          );
        })}
      </g>

      {/* Lettered callouts for the objects in the room you are standing in */}
      {here &&
        here.features.map((item, i) => {
          const on = item.id === feature;
          return (
            <g key={`${here.id}-${item.id}`} transform={`translate(${item.at[0]} ${item.at[1]})`}>
              <g
                className={on ? 'hotspot is-on' : 'hotspot'}
                style={{ animationDelay: `${650 + i * 90}ms` }}
                role="button"
                tabIndex={0}
                aria-label={`${item.object}: ${item.role}`}
                aria-pressed={on}
                onPointerEnter={() => onFeature(item.id)}
                onFocus={() => onFeature(item.id)}
                onClick={() => onFeature(item.id)}
              >
                <circle className="hotspot__pulse" r={9} />
                <circle className="hotspot__face" r={9} />
                <text y={3.6}>{item.letter}</text>
              </g>
            </g>
          );
        })}
    </svg>
  );
}
