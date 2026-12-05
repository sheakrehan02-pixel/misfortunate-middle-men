/*
  The Observatory: competitions you are chasing, plus the chart table of
  real competitions and programs to choose from.
*/

import { useMemo, useState } from 'react';
import { CATALOG, CATALOG_BY_ID } from '../../shared/catalog';
import { COMPETITION_CATEGORIES, LEVELS, REGISTRATIONS, labelOf, type Competition } from '../../shared/types';
import { useHouse } from '../data/store';
import { daysUntil, Empty, Field, filterWhose, fmtDate, Initial, Select, useWhose, WhoseSwitch } from '../ui/kit';

const BLANK: Omit<Competition, 'id' | 'owner'> = {
  name: '',
  category: 'science',
  date: null,
  registration: 'not-registered',
  progress: '',
  result: '',
  level: 'none',
  notes: '',
  catalog_id: null,
};

export function Observatory() {
  const [tab, setTab] = useState<'ours' | 'chart'>('ours');
  return (
    <div className="room-ui">
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'ours'} data-on={tab === 'ours'} onClick={() => setTab('ours')}>
          Our competitions
        </button>
        <button type="button" role="tab" aria-selected={tab === 'chart'} data-on={tab === 'chart'} onClick={() => setTab('chart')}>
          The chart table <small>{CATALOG.length} real options</small>
        </button>
      </div>
      {tab === 'ours' ? <Ours /> : <ChartTable onTracked={() => setTab('ours')} />}
    </div>
  );
}

function Ours() {
  const { data, meId, save, remove } = useHouse();
  const [whose, setWhose] = useWhose('both');
  const [editing, setEditing] = useState<Partial<Competition> | null>(null);

  const rows = filterWhose(data.competitions, whose, meId);
  const upcoming = rows.filter((c) => c.registration !== 'competed' && (daysUntil(c.date) ?? 1) >= 0).sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'));
  const finished = rows.filter((c) => !upcoming.includes(c)).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

  return (
    <>
      <div className="toolbar">
        <WhoseSwitch value={whose} onChange={setWhose} />
        <button type="button" className="btn btn--ink" onClick={() => setEditing({ ...BLANK })}>
          + Track a competition
        </button>
      </div>

      <Versus />

      {editing && <CompetitionForm value={editing} onCancel={() => setEditing(null)} onSave={async (v) => (await save('competitions', v), setEditing(null))} />}

      <h3 className="section-label">Coming up</h3>
      {upcoming.length === 0 ? (
        <Empty>Nothing on the horizon. Pick something from the chart table.</Empty>
      ) : (
        <ul className="cards">
          {upcoming.map((c) => (
            <CompetitionRow key={c.id} c={c} mine={c.owner === meId} onEdit={() => setEditing(c)} onDelete={() => confirm(`Stop tracking “${c.name}”?`) && void remove('competitions', c.id)} />
          ))}
        </ul>
      )}

      {finished.length > 0 && (
        <>
          <h3 className="section-label">Competed & past</h3>
          <ul className="cards">
            {finished.map((c) => (
              <CompetitionRow key={c.id} c={c} mine={c.owner === meId} onEdit={() => setEditing(c)} onDelete={() => confirm(`Delete “${c.name}”?`) && void remove('competitions', c.id)} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function Versus() {
  const { data } = useHouse();
  if (data.people.length < 2) return null;
  return (
    <div className="versus">
      {data.people.map((p) => {
        const mine = data.competitions.filter((c) => c.owner === p.id);
        const entered = mine.filter((c) => c.registration !== 'not-registered').length;
        const placed = mine.filter((c) => c.level !== 'none').length;
        return (
          <div key={p.id} className="versus__side">
            <Initial people={data.people} id={p.id} />
            <span>
              <b>{p.display_name}</b>
              <small>
                {mine.length} tracked · {entered} entered · {placed} placed
              </small>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function CompetitionRow({ c, mine, onEdit, onDelete }: { c: Competition; mine: boolean; onEdit: () => void; onDelete: () => void }) {
  const { data } = useHouse();
  const [open, setOpen] = useState(false);
  const days = daysUntil(c.date);
  const cat = c.catalog_id ? CATALOG_BY_ID[c.catalog_id] : null;
  const urgent = days !== null && days >= 0 && days <= 21 && c.registration === 'not-registered';
  return (
    <li className="card" data-urgent={urgent}>
      <button type="button" className="card__head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Initial people={data.people} id={c.owner} />
        <span className="card__title">
          <b>{c.name}</b>
          <small>
            {labelOf(REGISTRATIONS, c.registration)}
            {c.date ? ` · ${fmtDate(c.date)}` : cat ? ` · typically ${cat.season.split(',')[0].toLowerCase()}` : ' · no date set'}
          </small>
        </span>
        {days !== null && days >= 0 && c.registration !== 'competed' ? (
          <span className="countdown" data-urgent={urgent}>
            <b>{days}</b>
            <small>day{days === 1 ? '' : 's'}</small>
          </span>
        ) : c.level !== 'none' ? (
          <span className="stamp-sm" data-status="completed">
            {labelOf(LEVELS, c.level)}
          </span>
        ) : null}
      </button>
      {open && (
        <div className="card__body">
          {c.progress && (
            <p>
              <span className="meta">Progress:</span> {c.progress}
            </p>
          )}
          {c.result && (
            <p>
              <span className="meta">Result:</span> {c.result}
            </p>
          )}
          {c.notes && <p className="meta">{c.notes}</p>}
          {cat && (
            <p className="meta">
              Typical season: {cat.season}.{' '}
              <a href={cat.url} target="_blank" rel="noreferrer noopener">
                Confirm dates on the official site ↗
              </a>
            </p>
          )}
          {mine ? (
            <div className="card__actions">
              <button type="button" className="btn" onClick={onEdit}>
                Update
              </button>
              <button type="button" className="link link--danger" onClick={onDelete}>
                Delete
              </button>
            </div>
          ) : (
            <p className="meta">Only its owner can edit this one.</p>
          )}
          {mine && c.level !== 'none' && <p className="meta">Placed? Log it in the Archive too. Accomplishments are what score points.</p>}
        </div>
      )}
    </li>
  );
}

function CompetitionForm({ value, onSave, onCancel }: { value: Partial<Competition>; onSave: (v: Partial<Competition>) => Promise<void>; onCancel: () => void }) {
  const [v, setV] = useState<Partial<Competition>>(value);
  const set = <K extends keyof Competition>(k: K, val: Competition[K]) => setV((x) => ({ ...x, [k]: val }));
  return (
    <form
      className="editor"
      onSubmit={(e) => {
        e.preventDefault();
        if (v.name?.trim()) void onSave({ ...v, name: v.name.trim() });
      }}
    >
      <p className="editor__title">{v.id ? 'Update competition' : 'Track a competition'}</p>
      <div className="grid">
        <Field label="Competition" wide>
          <input required value={v.name ?? ''} onChange={(e) => set('name', e.target.value)} placeholder="e.g. USABO Open Exam" />
        </Field>
        <Field label="Category">
          <Select value={v.category ?? 'science'} options={COMPETITION_CATEGORIES} onChange={(c) => set('category', c)} />
        </Field>
        <Field label="Deadline or competition date">
          <input type="date" value={v.date ?? ''} onChange={(e) => set('date', e.target.value || null)} />
        </Field>
        <Field label="Registration">
          <Select value={v.registration ?? 'not-registered'} options={REGISTRATIONS} onChange={(r) => set('registration', r)} />
        </Field>
        <Field label="Placement level">
          <Select value={v.level ?? 'none'} options={LEVELS} onChange={(l) => set('level', l)} />
        </Field>
        <Field label="Current progress" wide>
          <input value={v.progress ?? ''} onChange={(e) => set('progress', e.target.value)} placeholder="e.g. 3 past papers done, abstract drafted" />
        </Field>
        <Field label="Result / placement" wide>
          <input value={v.result ?? ''} onChange={(e) => set('result', e.target.value)} placeholder="e.g. Semifinalist, 2nd in category" />
        </Field>
        <Field label="Notes" wide>
          <textarea rows={2} value={v.notes ?? ''} onChange={(e) => set('notes', e.target.value)} />
        </Field>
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

function ChartTable({ onTracked }: { onTracked: () => void }) {
  const { data, meId, save } = useHouse();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<'all' | 'competition' | 'program'>('all');
  const tracked = new Set(data.competitions.filter((c) => c.owner === meId).map((c) => c.catalog_id));
  const list = useMemo(() => {
    const needle = q.toLowerCase();
    return CATALOG.filter((c) => (kind === 'all' || c.kind === kind) && (!needle || `${c.name} ${c.fields.join(' ')} ${c.blurb}`.toLowerCase().includes(needle)));
  }, [q, kind]);

  return (
    <>
      <div className="toolbar">
        <input className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: biology, math, robotics, research…" aria-label="Search the catalog" />
        <div className="seg">
          {(['all', 'competition', 'program'] as const).map((k) => (
            <button key={k} type="button" data-on={kind === k} onClick={() => setKind(k)}>
              {k === 'all' ? 'All' : k === 'competition' ? 'Competitions' : 'Programs'}
            </button>
          ))}
        </div>
      </div>
      <p className="note">Seasons are typical, not exact. Dates move every year, so always confirm on the official site. Nothing here was scraped.</p>
      <ul className="catalog">
        {list.map((c) => (
          <li key={c.id}>
            <div>
              <b>{c.name}</b>
              <small>
                {c.kind === 'program' ? 'Program' : 'Competition'} · {c.fields.join(', ')}
              </small>
              <p>{c.blurb}</p>
              <p className="meta">
                Typically: {c.season} ·{' '}
                <a href={c.url} target="_blank" rel="noreferrer noopener">
                  official site ↗
                </a>
              </p>
            </div>
            {tracked.has(c.id) ? (
              <span className="stamp-sm" data-status="active">
                Tracking
              </span>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={async () => {
                  await save('competitions', { ...BLANK, name: c.name, category: c.category, catalog_id: c.id });
                  onTracked();
                }}
              >
                Track
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
