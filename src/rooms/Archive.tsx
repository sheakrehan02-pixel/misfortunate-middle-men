/*
  The Archive: accomplishments, filed by year. The only thing that scores.
*/

import { useState } from 'react';
import { pointsFor } from '../../shared/scoring';
import { ACCOMPLISHMENT_KINDS, LEVELS, labelOf, type Accomplishment } from '../../shared/types';
import { useHouse } from '../data/store';
import { Empty, Field, filterWhose, fmtDate, Initial, Select, useWhose, WhoseSwitch } from '../ui/kit';

const BLANK: Omit<Accomplishment, 'id' | 'owner'> = {
  title: '',
  kind: 'award',
  level: 'none',
  date: new Date().toISOString().slice(0, 10),
  description: '',
  evidence_url: '',
};

export function Archive() {
  const { data, meId, save, remove } = useHouse();
  const [whose, setWhose] = useWhose('both');
  const [editing, setEditing] = useState<Partial<Accomplishment> | null>(null);

  const rows = filterWhose(data.accomplishments, whose, meId).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  const years = [...new Set(rows.map((r) => (r.date ? r.date.slice(0, 4) : 'Undated')))];

  return (
    <div className="room-ui">
      <div className="toolbar">
        <WhoseSwitch value={whose} onChange={setWhose} />
        <button type="button" className="btn btn--ink" onClick={() => setEditing({ ...BLANK })}>
          + File an accomplishment
        </button>
      </div>

      {editing && <AccomplishmentForm value={editing} onCancel={() => setEditing(null)} onSave={async (v) => (await save('accomplishments', v), setEditing(null))} />}

      {rows.length === 0 && !editing && <Empty>The cellar is empty. File your first placement, award, publication or finished project.</Empty>}

      {years.map((y) => (
        <section key={y}>
          <h3 className="section-label">{y}</h3>
          <ul className="drawers">
            {rows
              .filter((r) => (r.date ? r.date.slice(0, 4) : 'Undated') === y)
              .map((a) => {
                const mine = a.owner === meId;
                return (
                  <li key={a.id} className="drawer">
                    <Initial people={data.people} id={a.owner} />
                    <div className="drawer__main">
                      <b>{a.title}</b>
                      <small>
                        {labelOf(ACCOMPLISHMENT_KINDS, a.kind)} · {labelOf(LEVELS, a.level)}
                        {a.date ? ` · ${fmtDate(a.date)}` : ''}
                      </small>
                      {a.description && <p>{a.description}</p>}
                      {a.evidence_url && (
                        <a href={a.evidence_url} target="_blank" rel="noreferrer noopener" className="meta">
                          Evidence ↗
                        </a>
                      )}
                      {mine && (
                        <span className="drawer__actions">
                          <button type="button" className="link" onClick={() => setEditing(a)}>
                            Edit
                          </button>
                          <button type="button" className="link link--danger" onClick={() => confirm(`Delete “${a.title}”?`) && void remove('accomplishments', a.id)}>
                            Delete
                          </button>
                        </span>
                      )}
                    </div>
                    <span className="points" title="Points on the scoreboard">
                      +{pointsFor(a)}
                    </span>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function AccomplishmentForm({ value, onSave, onCancel }: { value: Partial<Accomplishment>; onSave: (v: Partial<Accomplishment>) => Promise<void>; onCancel: () => void }) {
  const [v, setV] = useState<Partial<Accomplishment>>(value);
  const set = <K extends keyof Accomplishment>(k: K, val: Accomplishment[K]) => setV((x) => ({ ...x, [k]: val }));
  return (
    <form
      className="editor"
      onSubmit={(e) => {
        e.preventDefault();
        if (v.title?.trim()) void onSave({ ...v, title: v.title.trim() });
      }}
    >
      <p className="editor__title">{v.id ? 'Edit accomplishment' : 'File an accomplishment'}</p>
      <div className="grid">
        <Field label="What did you achieve?" wide>
          <input required value={v.title ?? ''} onChange={(e) => set('title', e.target.value)} placeholder="e.g. AIME qualifier, 1st place regional science fair" />
        </Field>
        <Field label="Kind">
          <Select value={v.kind ?? 'award'} options={ACCOMPLISHMENT_KINDS} onChange={(k) => set('kind', k)} />
        </Field>
        <Field label="Highest level recognised">
          <Select value={v.level ?? 'none'} options={LEVELS} onChange={(l) => set('level', l)} />
        </Field>
        <Field label="Date">
          <input type="date" value={v.date ?? ''} onChange={(e) => set('date', e.target.value || null)} />
        </Field>
        <Field label="Evidence link (optional)">
          <input type="url" value={v.evidence_url ?? ''} onChange={(e) => set('evidence_url', e.target.value)} placeholder="https://" />
        </Field>
        <Field label="Details" wide>
          <textarea rows={2} value={v.description ?? ''} onChange={(e) => set('description', e.target.value)} />
        </Field>
      </div>
      <p className="note">Scores +{pointsFor({ level: v.level ?? 'none' })} on the chalkboard. Be honest: your friend can see it.</p>
      <div className="editor__actions">
        <button type="button" className="link" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--ink">
          File it
        </button>
      </div>
    </form>
  );
}
