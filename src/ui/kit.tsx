/*
  Small building blocks shared by the working rooms: labelled fields,
  the whose-is-this switch, and empty states. Styled in rooms.css.
*/

import { useState, type ReactNode } from 'react';
import type { Person } from '../../shared/types';
import { useHouse } from '../data/store';

export function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={wide ? 'field field--wide' : 'field'}>
      <span className="field__label">{label}</span>
      {children}
    </label>
  );
}

export function Select<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export type Whose = 'mine' | 'theirs' | 'both';

/** Whose things are on show: yours, your friend's, or both. */
export function useWhose(initial: Whose = 'both') {
  return useState<Whose>(initial);
}

export function WhoseSwitch({ value, onChange }: { value: Whose; onChange: (w: Whose) => void }) {
  const { me, data } = useHouse();
  const friend = data.people.find((p) => p.id !== me?.id);
  const opts: { id: Whose; label: string }[] = [
    { id: 'mine', label: me?.display_name ? `${me.display_name} (you)` : 'Mine' },
    { id: 'theirs', label: friend?.display_name || 'Friend' },
    { id: 'both', label: 'Both' },
  ];
  return (
    <div className="seg" role="radiogroup" aria-label="Whose to show">
      {opts.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} data-on={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function filterWhose<T extends { owner: string }>(rows: T[], whose: Whose, meId: string | null): T[] {
  if (whose === 'both') return rows;
  return rows.filter((r) => (whose === 'mine' ? r.owner === meId : r.owner !== meId));
}

export function ownerName(people: Person[], id: string): string {
  return people.find((p) => p.id === id)?.display_name || 'Someone';
}

export function Initial({ people, id }: { people: Person[]; id: string }) {
  const name = ownerName(people, id);
  const idx = Math.max(0, people.findIndex((p) => p.id === id));
  return (
    <span className="initial" data-who={idx} title={name} aria-label={name}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}

/** Today where you are (YYYY-MM-DD). toISOString would give tomorrow on a Texas evening. */
export function today(): string {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export const fmtDate = (d: string | null) =>
  d ? new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';

export function daysUntil(d: string | null): number | null {
  if (!d) return null;
  const [y, m, day] = d.split('-').map(Number);
  const now = new Date();
  // Compare calendar days, so tomorrow is 1 day away all day long.
  return Math.round((Date.UTC(y, m - 1, day) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}
