import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { fit, measure } from './house/camera';
import { HOME_FRAME, neighbour, ROOM_BY_ID, ROOMS, type RoomId } from './house/rooms';
import { Scene } from './house/Scene';
import { useHashRoom } from './hooks/useHashRoom';
import { useNight } from './hooks/useNight';
import { useViewport } from './hooks/useViewport';
import { CursorTag } from './ui/CursorTag';
import { Front } from './ui/Front';
import { Dial, Wordmark } from './ui/RoomChrome';
import { Panel } from './ui/Panel';
import { Stage } from './ui/Stage';
import './ui/ui.css';
import './ui/rooms.css';

interface Hover {
  id: RoomId;
  /** Only hovering the drawing itself earns a cursor tag. */
  from: 'scene' | 'list';
}

export default function App() {
  const [room, go] = useHashRoom();
  const [night, toggleNight] = useNight();
  const [hover, setHover] = useState<Hover | null>(null);
  const [feature, setFeature] = useState<string | null>(null);
  const { vw, vh, resizing } = useViewport();

  const here = room ? ROOM_BY_ID[room] : null;
  const metrics = measure(vw, vh, room === 'correspondence' ? 'ai' : 'data');
  const view = fit(here ? here.frame : HOME_FRAME, here ? metrics.roomRegion : metrics.houseRegion);

  // Walking into a different room clears whatever was being pointed at.
  const [lastRoom, setLastRoom] = useState(room);
  if (room !== lastRoom) {
    setLastRoom(room);
    setHover(null);
    setFeature(null);
  }

  useEffect(() => {
    document.title = here ? `${here.name} — Misfortunate Middle Men` : 'Misfortunate Middle Men — The House';
  }, [here]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const typing = event.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName);
      if (typing) return;

      if (event.key === 'Escape' && room) {
        go(null);
      } else if (event.key === 'ArrowRight' && room) {
        go(neighbour(room, 1).id);
      } else if (event.key === 'ArrowLeft' && room) {
        go(neighbour(room, -1).id);
      } else if (/^[1-9]$/.test(event.key)) {
        const target = ROOMS.find((r) => r.n === Number(event.key));
        if (target) go(target.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [room, go]);

  const hoverScene = useCallback((id: RoomId | null) => setHover(id ? { id, from: 'scene' } : null), []);
  const hoverList = useCallback((id: RoomId | null) => setHover(id ? { id, from: 'list' } : null), []);

  // Don't treat the room you are standing in as something to travel to.
  const hoverId = hover && hover.id !== room ? hover.id : null;

  let tag: string | null = null;
  if (hover?.from === 'scene' && hoverId) {
    const target = ROOM_BY_ID[hoverId];
    tag = room ? `Through to ${target.short}` : `Enter ${target.short}`;
  }

  const vars = { '--col': `${metrics.col}px`, '--panel': `${metrics.panel}px` } as CSSProperties;

  return (
    <div className="app" data-view={room ? 'room' : 'house'} data-room={room ?? undefined} data-layout={metrics.layout} style={vars}>
      <Stage view={view} still={resizing} parallax={!room}>
        <Scene
          active={room}
          hover={hoverId}
          feature={feature}
          night={night}
          onHover={hoverScene}
          onFeature={setFeature}
          onToggleNight={toggleNight}
        />
      </Stage>

      <Front hover={hoverId} onHover={hoverList} />
      <Wordmark />
      <Dial room={room} />
      <Panel room={here} />
      <CursorTag text={tag} />
    </div>
  );
}
