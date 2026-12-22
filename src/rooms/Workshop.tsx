/*
  The Workshop: extracurriculars and how they develop.
*/

import { useState } from 'react';
import { ACTIVITY_CATEGORIES, ACTIVITY_STATUSES, labelOf, type Activity, type Milestone } from '../../shared/types';
import { useHouse } from '../data/store';
import { Empty, Field, filterWhose, fmtDate, Initial, Select, useWhose, WhoseSwitch } from '../ui/kit';

const BLANK: Omit<Activity, 'id' | 'owner'> = {
  name: '',
  category: 'research',
  role: '',
  description: '',
  status: 'active',
  start_date: null,
  end_date: null,
  hours_per_week: null,
  milestones: [],
};

export function Workshop() {
  const { data, meId, save, remove } = useHouse();
  const [whose, setWhose] = useWhose('both');
  const [editing, setEditing] = useState<Partial<Activity> | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const order = { active: 0, idea: 1, paused: 2, completed: 3 } as const;
  const rows = filterWhose(data.activities, whose, meId).sort((a, b) => order[a.status] - order[b.status] || a.name.localeCompare(b.name));

  return (
    <div className="room-ui">
      <div className="toolbar">
        <WhoseSwitch value={whose} onChange={setWhose} />
        <button type="button" className="btn btn--ink" onClick={() => setEditing({ ...BLANK })}>
          + New activity
        </button>
      </div>

      {editing && <ActivityForm value={editing} onCancel={() => setEditing(null)} onSave={async (v) => { if (await save('activities', v)) setEditing(null); }} />}

      {rows.length === 0 && !editing && <Empty>No extracurriculars on the bench yet. Add one: research, volunteering, an internship, a club or a project.</Empty>}

      <ul className="cards">
        {rows.map((a) => {
          const mine = a.owner === meId;
          const done = a.milestones.filter((m) => m.done).length;
          const isOpen = open === a.id;
          return (
            <li key={a.id} className="card" data-status={a.status}>
              <button type="button" className="card__head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : a.id)}>
                <Initial people={data.people} id={a.owner} />
                <span className="card__title">
                  <b>{a.name}</b>
                  <small>
                    {labelOf(ACTIVITY_CATEGORIES, a.category)}
                    {a.role ? ` · ${a.role}` : ''}
                    {a.hours_per_week ? ` · ${a.hours_per_week} h/wk` : ''}
                  </small>
                </span>
                <span className="stamp-sm" data-status={a.status}>
                  {labelOf(ACTIVITY_STATUSES, a.status)}
                </span>
              </button>
              {a.milestones.length > 0 && (
                <div className="progress-row">
                  <div className="progress" aria-hidden="true">
                    <span style={{ width: `${(done / a.milestones.length) * 100}%` }} />
                  </div>
                  <em>
                    {done}/{a.milestones.length} milestones
                  </em>
                </div>
              )}
              {isOpen && (
                <div className="card__body">
                  {a.description && <p>{a.description}</p>}
                  {(a.start_date || a.end_date) && (
                    <p className="meta">
                      {fmtDate(a.start_date) || '?'} → {a.end_date ? fmtDate(a.end_date) : 'now'}
                    </p>
                  )}
                  {a.milestones.length > 0 && (
                    <ul className="milestones">
                      {a.milestones.map((m, i) => (
                        <li key={i}>
                          <label>
                            <input
                              type="checkbox"
                              checked={m.done}
                              disabled={!mine}
                              onChange={() => void save('activities', { id: a.id, milestones: a.milestones.map((x, j) => (j === i ? { ...x, done: !x.done } : x)) })}
                            />
                            <span>{m.text}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
                  {mine ? (
                    <div className="card__actions">
                      <button type="button" className="btn" onClick={() => setEditing(a)}>
                        Edit
                      </button>
                      <button type="button" className="link link--danger" onClick={() => confirm(`Delete “${a.name}”?`) && void remove('activities', a.id)}>
                        Delete
                      </button>
                    </div>
                  ) : (
                    <p className="meta">Only its owner can edit this one.</p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ActivityForm({ value, onSave, onCancel }: { value: Partial<Activity>; onSave: (v: Partial<Activity>) => Promise<void>; onCancel: () => void }) {
  const [v, setV] = useState<Partial<Activity>>(value);
  const [newMs, setNewMs] = useState('');
  const set = <K extends keyof Activity>(k: K, val: Activity[K]) => setV((x) => ({ ...x, [k]: val }));
  const ms: Milestone[] = v.milestones ?? [];

  return (
    <form
      className="editor"
      onSubmit={(e) => {
        e.preventDefault();
        if (v.name?.trim()) void onSave({ ...v, name: v.name.trim() });
      }}
    >
      <p className="editor__title">{v.id ? 'Edit activity' : 'New activity'}</p>
      <div className="grid">
        <Field label="Name" wide>
          <input required value={v.name ?? ''} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Exoplanet transit research" />
        </Field>
        <Field label="Category">
          <Select value={v.category ?? 'research'} options={ACTIVITY_CATEGORIES} onChange={(c) => set('category', c)} />
        </Field>
        <Field label="Status">
          <Select value={v.status ?? 'active'} options={ACTIVITY_STATUSES} onChange={(s) => set('status', s)} />
        </Field>
        <Field label="Your role">
          <input value={v.role ?? ''} onChange={(e) => set('role', e.target.value)} placeholder="Founder, lead, researcher…" />
        </Field>
        <Field label="Hours / week">
          <input type="number" min={0} step={0.5} value={v.hours_per_week ?? ''} onChange={(e) => set('hours_per_week', e.target.value === '' ? null : Number(e.target.value))} />
        </Field>
        <Field label="Started">
          <input type="date" value={v.start_date ?? ''} onChange={(e) => set('start_date', e.target.value || null)} />
        </Field>
        <Field label="Ended (if it has)">
          <input type="date" value={v.end_date ?? ''} onChange={(e) => set('end_date', e.target.value || null)} />
        </Field>
        <Field label="Description" wide>
          <textarea rows={2} value={v.description ?? ''} onChange={(e) => set('description', e.target.value)} placeholder="What it is, and what you have done so far" />
        </Field>
      </div>
      <p className="field__label">Milestones</p>
      <ul className="milestones milestones--edit">
        {ms.map((m, i) => (
          <li key={i}>
            <label>
              <input type="checkbox" checked={m.done} onChange={() => set('milestones', ms.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))} />
              <span>{m.text}</span>
            </label>
            <button type="button" className="link" aria-label={`Remove ${m.text}`} onClick={() => set('milestones', ms.filter((_, j) => j !== i))}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      <div className="inline-add">
        <input
          value={newMs}
          placeholder="Add a milestone, e.g. “Submit abstract”"
          onChange={(e) => setNewMs(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (newMs.trim()) set('milestones', [...ms, { text: newMs.trim(), done: false }]);
              setNewMs('');
            }
          }}
        />
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (newMs.trim()) set('milestones', [...ms, { text: newMs.trim(), done: false }]);
            setNewMs('');
          }}
        >
          Add
        </button>
      </div>
      <div className="editor__actions">
        <button type="button" className="link" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--ink">
          Save
        </button>
      </div>
    </form>
  );
}
