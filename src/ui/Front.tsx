/*
  The title page: masthead, standfirst, and the contents list of rooms.
  It sits beside the house on wide screens and wraps around it on tall ones.
*/

import { ROOMS, type RoomId } from '../house/rooms';

interface FrontProps {
  hover: RoomId | null;
  onHover: (id: RoomId | null) => void;
}

export function Front({ hover, onHover }: FrontProps) {
  return (
    <header className="front">
      <div className="front__head">
        <p className="kicker">Plate I — A section through the house</p>
        <h1 className="title" aria-label="Misfortunate Middle Men">
          <span className="title__line title__line--a" aria-hidden="true">
            Misfortunat<span className="slip">e</span>
          </span>
          <span className="title__line title__line--b" aria-hidden="true">
            Middle
          </span>
          <span className="title__line title__line--c" aria-hidden="true">
            Men<span className="title__tag">(the house)</span>
          </span>
        </h1>
        <p className="standfirst">
          A house for the plans, projects and friendly rivalries of <b>Vihaan Mukherjee</b> &amp; <b>Rehan Sheak</b>.
        </p>
      </div>

      <nav className="contents" aria-label="Rooms of the house">
        <p className="contents__head">
          <span>The rooms</span>
          <span>Fig.</span>
        </p>
        <ol>
          {ROOMS.map((room) => (
            <li key={room.id}>
              <a
                href={`#/${room.id}`}
                data-lit={hover === room.id}
                onPointerEnter={() => onHover(room.id)}
                onPointerLeave={() => onHover(null)}
                onFocus={() => onHover(room.id)}
                onBlur={() => onHover(null)}
              >
                <span className="contents__name">{room.name}</span>
                <span className="contents__dots" aria-hidden="true" />
                <span className="contents__n">{room.n}</span>
                <span className="contents__what">{room.contents}</span>
              </a>
            </li>
          ))}
        </ol>
        <p className="margin-note" aria-hidden="true">
          knock on any room to go in <span>⟶</span>
        </p>
      </nav>

      <p className="colophon">
        <span>Est. MMXXVI</span>
        <span>The sun can be persuaded to set</span>
      </p>
    </header>
  );
}
