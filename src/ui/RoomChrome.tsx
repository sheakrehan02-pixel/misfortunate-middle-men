/*
  What appears around the drawing once you are inside a room:
  the wordmark (the way back out), the dial (the other rooms), and the
  placard (what this room is, and what each object in it will become).
*/

import { useState } from 'react';
import { ROOMS, type Room, type RoomId } from '../house/rooms';
import { Mark } from './Mark';

export function Wordmark() {
  return (
    <a className="wordmark" href="#/" aria-label="Back to the whole house">
      <Mark size={30} />
      <span>
        <span className="wordmark__name">Misfortunate Middle Men</span>
        <span className="wordmark__back">← Back to the whole house</span>
      </span>
    </a>
  );
}

export function Dial({ room }: { room: RoomId | null }) {
  const [peek, setPeek] = useState<Room | null>(null);
  return (
    <nav className="dial" aria-label="Other rooms" onPointerLeave={() => setPeek(null)}>
      <ol>
        {ROOMS.map((r) => (
          <li key={r.id}>
            <a
              href={`#/${r.id}`}
              aria-label={r.name}
              aria-current={r.id === room ? 'page' : undefined}
              onPointerEnter={() => setPeek(r)}
              onFocus={() => setPeek(r)}
              onBlur={() => setPeek(null)}
            >
              {r.n}
            </a>
          </li>
        ))}
      </ol>
      <span className="dial__label">{peek ? peek.name : 'Esc returns to the house'}</span>
    </nav>
  );
}
