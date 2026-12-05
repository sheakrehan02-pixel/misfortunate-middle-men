/*
  The title page: masthead, a line straight to the Correspondent (the
  main event), and the contents list of rooms.
*/

import { useState } from 'react';
import { ROOMS, type RoomId } from '../house/rooms';
import { useHouse } from '../data/store';
import { queueQuestion } from '../rooms/Strategist';

interface FrontProps {
  hover: RoomId | null;
  onHover: (id: RoomId | null) => void;
}

export function Front({ hover, onHover }: FrontProps) {
  const house = useHouse();
  const [q, setQ] = useState('');
  const names = house.data.people.map((p) => p.display_name).filter(Boolean);

  return (
    <header className="front">
      <div className="front__head">
        <p className="kicker">Plate I: a section through the house</p>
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
          The extracurricular & competition HQ of <b>{names[0] ?? 'Vihaan Mukherjee'}</b> &amp; <b>{names[1] ?? 'Rehan Sheak'}</b>, with an AI strategist in the annex.
        </p>
        <form
          className="ask"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) queueQuestion(q.trim());
            setQ('');
            window.location.hash = '/correspondence';
          }}
        >
          <label className="ask__label" htmlFor="ask">
            Write to the Correspondent
          </label>
          <div className="ask__row">
            <input id="ask" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask for ideas, a rating, or who’s ahead…" autoComplete="off" />
            <button type="submit" className="btn btn--ink">
              Send ✉
            </button>
          </div>
          <p className="ask__who">
            {house.mode === 'demo' ? (
              <span>Demo mode: sample data in this browser</span>
            ) : house.session ? (
              <>
                <span>Signed in{house.me ? ` as ${house.me.display_name}` : ''}</span>
                <button type="button" className="link" onClick={() => void house.signOut()}>
                  Sign out
                </button>
              </>
            ) : (
              <span>Locked. Enter any room to sign in.</span>
            )}
          </p>
        </form>
      </div>


      <nav className="contents" aria-label="Rooms of the house">
        <p className="contents__head">
          <span>The rooms</span>
          <span>Fig.</span>
        </p>
        <ol>
          {ROOMS.map((room) => (
            <li key={room.id} data-main={room.id === 'correspondence'}>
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
    </header>
  );
}
