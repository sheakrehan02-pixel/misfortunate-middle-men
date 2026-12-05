/*
  The pinned sheet beside the drawing once you are inside a room.
  Shows the room's working interface, or the door (sign in / set up
  your profile) if you haven't come in yet.
*/

import { useState, type ComponentType } from 'react';
import { neighbour, type Room, type RoomId } from '../house/rooms';
import { useHouse } from '../data/store';
import { DEMO_REHAN, DEMO_VIHAAN } from '../data/demo';
import { Archive } from '../rooms/Archive';
import { Observatory } from '../rooms/Observatory';
import { Strategist } from '../rooms/Strategist';
import { Study } from '../rooms/Study';
import { Workshop } from '../rooms/Workshop';
import { Field } from './kit';
import { ProfileSetup } from './ProfileForm';

const ROOM_UI: Record<RoomId, ComponentType> = {
  correspondence: Strategist,
  workshop: Workshop,
  observatory: Observatory,
  archive: Archive,
  study: Study,
};

export function Panel({ room }: { room: Room | null }) {
  // Keep showing the last room while the sheet slides away.
  const [shown, setShown] = useState<Room | null>(room);
  if (room && room !== shown) setShown(room);
  if (!shown) return null;

  const next = neighbour(shown.id, 1);
  const previous = neighbour(shown.id, -1);

  return (
    <aside className="placard placard--working" data-room={shown.id} data-open={room !== null} inert={room === null} aria-label={shown.name}>
      <div className="placard__paper">
        <div className="placard__sheet" key={shown.id}>
          <header className="sheet__head">
            <span className="placard__numeral" aria-hidden="true">
              {shown.n}
            </span>
            <p className="placard__fig">
              Fig. {shown.n} <span aria-hidden="true">·</span> {shown.where}
            </p>
            <h2 className="placard__name">{shown.name}</h2>
            <p className="placard__motto">{shown.motto}</p>
            <p className="sheet__blurb">{shown.blurb}</p>
          </header>

          <Door room={shown.id} />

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

function Door({ room }: { room: RoomId }) {
  const house = useHouse();
  if (!house.ready) return <p className="empty">Unlocking the door…</p>;
  if (house.mode === 'cloud' && !house.session) return <SignIn />;
  if (!house.me) return <ProfileSetup />;
  const UI = ROOM_UI[room];
  return (
    <>
      {house.mode === 'demo' && <DemoBanner />}
      {house.error && (
        <p className="ai-error" role="alert">
          {house.error}
        </p>
      )}
      <UI />
    </>
  );
}

function DemoBanner() {
  const { meId, setDemoMe, data } = useHouse();
  return (
    <div className="demo-banner">
      <span>
        <b>Demo mode.</b> Sample data, saved in this browser only. Connect Supabase to go live (see SETUP.md).
      </span>
      <span className="seg seg--small">
        {[DEMO_REHAN, DEMO_VIHAAN].map((id) => (
          <button key={id} type="button" data-on={meId === id} onClick={() => setDemoMe(id)}>
            Be {data.people.find((p) => p.id === id)?.display_name}
          </button>
        ))}
      </span>
    </div>
  );
}

function SignIn() {
  const { signIn } = useHouse();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="editor door"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(await signIn(email, password));
        setBusy(false);
      }}
    >
      <p className="editor__title">Knock knock. Who’s there?</p>
      <p className="note">This house has two keys, one for each of you. Sign in with the account you were given.</p>
      <div className="grid">
        <Field label="Email" wide>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password" wide>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
      </div>
      {error && (
        <p className="ai-error" role="alert">
          {error}
        </p>
      )}
      <div className="editor__actions">
        <button type="submit" className="btn btn--ink" disabled={busy}>
          {busy ? 'Turning the key…' : 'Come in'}
        </button>
      </div>
    </form>
  );
}
