/*
  What appears around the drawing once you are inside a room:
  the wordmark (the way back out), the dial (the other rooms), and the
  placard (what this room is, and what each object in it will become).
*/

import { useState } from 'react';
import { neighbour, ROOMS, type Room, type RoomId } from '../house/rooms';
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

interface PlacardProps {
  room: Room | null;
  feature: string | null;
  onFeature: (id: string | null) => void;
}

export function Placard({ room, feature, onFeature }: PlacardProps) {
  // Keep showing the last room while the placard slides away.
  const [shown, setShown] = useState<Room | null>(room);
  if (room && room !== shown) setShown(room);
  if (!shown) return null;

  const next = neighbour(shown.id, 1);
  const previous = neighbour(shown.id, -1);

  return (
    <aside className="placard" data-open={room !== null} inert={room === null} aria-label={`About ${shown.short}`}>
      <div className="placard__paper">
        <div className="placard__sheet" key={shown.id}>
          <span className="placard__numeral" aria-hidden="true">
            {shown.n}
          </span>

          <p className="placard__fig">
            Fig. {shown.n} <span aria-hidden="true">·</span> {shown.where}
          </p>
          <h2 className="placard__name">{shown.name}</h2>
          <p className="placard__motto">{shown.motto}</p>
          <p className="placard__blurb">{shown.blurb}</p>

          <h3 className="placard__label">In this room</h3>
          <ul className="features">
            {shown.features.map((item) => {
              const on = item.id === feature;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="feature"
                    data-on={on}
                    aria-expanded={on}
                    onPointerEnter={() => onFeature(item.id)}
                    onFocus={() => onFeature(item.id)}
                    onClick={() => onFeature(item.id)}
                  >
                    <span className="feature__letter">{item.letter}</span>
                    <span className="feature__object">{item.object}</span>
                    <span className="feature__role">{item.role}</span>
                    <span className="feature__note">
                      <span>{item.note}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="stamp">
            <b>Unfurnished</b>
            <span>opens in a later stage</span>
          </p>

          <nav className="placard__nav" aria-label="Move through the house">
            <a href={`#/${previous.id}`}>
              <small>Fig. {previous.n}</small>← {previous.name}
            </a>
            <a href={`#/${next.id}`}>
              <small>Fig. {next.n}</small>
              {next.name} →
            </a>
          </nav>
        </div>
      </div>
    </aside>
  );
}
