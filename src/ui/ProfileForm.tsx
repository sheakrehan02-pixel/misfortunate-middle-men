/*
  Who you are, as far as the Correspondent is concerned.
*/

import { useState } from 'react';
import { useHouse } from '../data/store';
import { Field } from './kit';

export function ProfileSetup({ onDone }: { onDone?: () => void }) {
  const { me, saveProfile } = useHouse();
  const [v, setV] = useState({
    display_name: me?.display_name ?? '',
    grade: me?.grade ?? null,
    school: me?.school ?? '',
    intended_major: me?.intended_major ?? '',
    interests: me?.interests ?? '',
    goals: me?.goals ?? '',
  });
  return (
    <form
      className="editor"
      onSubmit={async (e) => {
        e.preventDefault();
        await saveProfile(v);
        onDone?.();
      }}
    >
      <p className="editor__title">{me ? 'Your profile' : 'Before you come in: who are you?'}</p>
      <p className="note">The Correspondent reads this before every answer. The more specific, the better its advice.</p>
      <div className="grid">
        <Field label="Name">
          <input required value={v.display_name} onChange={(e) => setV({ ...v, display_name: e.target.value })} />
        </Field>
        <Field label="Grade">
          <input type="number" min={6} max={13} value={v.grade ?? ''} onChange={(e) => setV({ ...v, grade: e.target.value ? Number(e.target.value) : null })} />
        </Field>
        <Field label="Intended major / field">
          <input value={v.intended_major} onChange={(e) => setV({ ...v, intended_major: e.target.value })} placeholder="e.g. Physics, Biomedical Engineering" />
        </Field>
        <Field label="School (optional)">
          <input value={v.school} onChange={(e) => setV({ ...v, school: e.target.value })} />
        </Field>
        <Field label="Interests" wide>
          <input value={v.interests} onChange={(e) => setV({ ...v, interests: e.target.value })} placeholder="e.g. astrophysics, simulations, neuroscience" />
        </Field>
        <Field label="Goals" wide>
          <textarea rows={2} value={v.goals} onChange={(e) => setV({ ...v, goals: e.target.value })} placeholder="What are you aiming for this year?" />
        </Field>
      </div>
      <div className="editor__actions">
        <button type="submit" className="btn btn--ink">
          Save
        </button>
      </div>
    </form>
  );
}
