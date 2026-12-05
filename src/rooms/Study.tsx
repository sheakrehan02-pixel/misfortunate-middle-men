/*
  The Study: the head-to-head chalkboard.
*/

import { LEVEL_POINTS, SCORING_RULE, STATS, tally } from '../../shared/scoring';
import { LEVELS } from '../../shared/types';
import { useHouse } from '../data/store';
import { Empty } from '../ui/kit';

export function Study() {
  const { data } = useHouse();
  const t = tally(data);
  if (t.length === 0) return <Empty>No one has moved in yet.</Empty>;
  const [a, b] = t;
  const leader = b ? (a.score === b.score ? null : a.score > b.score ? a : b) : a;

  return (
    <div className="room-ui">
      <div className="chalkboard">
        <p className="chalk__head">Head · to · head</p>
        <div className="chalk__scores">
          {t.map((p) => (
            <div key={p.personId} className="chalk__person" data-lead={leader?.personId === p.personId}>
              <span className="chalk__name">{p.name}</span>
              <span className="chalk__score">{p.score}</span>
              <span className="chalk__tally" aria-hidden="true">
                {Array.from({ length: Math.min(Math.floor(p.score / 5), 12) }, (_, i) => (
                  <span key={i} className="five">
                    ||||
                  </span>
                ))}
                {'|'.repeat(p.score % 5)}
              </span>
            </div>
          ))}
        </div>
        <p className="chalk__verdict">{leader ? `${leader.name} leads by ${Math.abs(a.score - (b?.score ?? 0))}.` : b ? 'Dead level. Somebody do something.' : ''}</p>
      </div>

      <table className="ledger">
        <thead>
          <tr>
            <th scope="col">Category</th>
            {t.map((p) => (
              <th key={p.personId} scope="col">
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {STATS.map((s) => {
            const vals = t.map((p) => p.stats[s.id]);
            const max = Math.max(...vals);
            return (
              <tr key={s.id}>
                <th scope="row">
                  {s.label}
                  <small>{s.hint}</small>
                </th>
                {t.map((p) => (
                  <td key={p.personId} data-win={t.length > 1 && p.stats[s.id] === max && max > 0 && vals.filter((v) => v === max).length === 1}>
                    {p.stats[s.id]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="rule">
        <p className="section-label">How the score works</p>
        <p>{SCORING_RULE}</p>
        <ul className="rule__levels">
          {LEVELS.map((l) => (
            <li key={l.id}>
              <span>{l.label}</span>
              <b>+{LEVEL_POINTS[l.id]}</b>
            </li>
          ))}
        </ul>
        <p className="meta">Counts in the table don’t score, they just show the shape of each profile. Ask the Correspondent “Who’s ahead?” for the qualitative take.</p>
      </div>
    </div>
  );
}
