/*
  The scoreboard. Deliberately small and fully visible on the page:
  points come ONLY from logged accomplishments (real outcomes), never from
  how many things you signed up for. Everything else is shown as plain counts.
*/

import type { Accomplishment, HouseData, Level } from './types.js';

/** Points per accomplishment, by the highest level it was recognised at. */
export const LEVEL_POINTS: Record<Level, number> = {
  none: 1,
  school: 1,
  regional: 2,
  state: 3,
  national: 5,
  international: 8,
};

export const SCORING_RULE =
  'Each accomplishment earns points by the level it was recognised at: local/none 1 · regional 2 · state 3 · national 5 · international 8. Entering things earns nothing; outcomes do.';

export function pointsFor(a: Pick<Accomplishment, 'level'>): number {
  return LEVEL_POINTS[a.level] ?? 1;
}

export interface Tally {
  personId: string;
  name: string;
  score: number;
  stats: Record<StatId, number>;
}

export type StatId =
  | 'competitions'
  | 'placements'
  | 'awards'
  | 'activeEcs'
  | 'completedEcs'
  | 'milestones'
  | 'projects'
  | 'publications'
  | 'national';

export const STATS: { id: StatId; label: string; hint: string }[] = [
  { id: 'competitions', label: 'Competitions entered', hint: 'registered, submitted or competed' },
  { id: 'placements', label: 'Competition placements', hint: 'accomplishments of kind "placement"' },
  { id: 'awards', label: 'Awards', hint: 'accomplishments of kind "award"' },
  { id: 'national', label: 'National+ recognitions', hint: 'national or international level' },
  { id: 'activeEcs', label: 'Active extracurriculars', hint: 'status "active"' },
  { id: 'completedEcs', label: 'Completed extracurriculars', hint: 'status "completed"' },
  { id: 'milestones', label: 'EC milestones hit', hint: 'ticked milestones across all ECs' },
  { id: 'projects', label: 'Projects completed', hint: 'completed independent projects + project milestones' },
  { id: 'publications', label: 'Publications & finished research', hint: 'kinds "publication" and "research"' },
];

export function tally(data: HouseData): Tally[] {
  return data.people.map((person) => {
    const mine = <T extends { owner: string }>(rows: T[]) => rows.filter((r) => r.owner === person.id);
    const acts = mine(data.activities);
    const comps = mine(data.competitions);
    const accs = mine(data.accomplishments);

    const stats: Record<StatId, number> = {
      competitions: comps.filter((c) => c.registration !== 'not-registered').length,
      placements: accs.filter((a) => a.kind === 'placement').length,
      awards: accs.filter((a) => a.kind === 'award').length,
      national: accs.filter((a) => a.level === 'national' || a.level === 'international').length,
      activeEcs: acts.filter((a) => a.status === 'active').length,
      completedEcs: acts.filter((a) => a.status === 'completed').length,
      milestones: acts.reduce((n, a) => n + a.milestones.filter((m) => m.done).length, 0),
      projects:
        acts.filter((a) => a.category === 'project' && a.status === 'completed').length +
        accs.filter((a) => a.kind === 'project').length,
      publications: accs.filter((a) => a.kind === 'publication' || a.kind === 'research').length,
    };

    return {
      personId: person.id,
      name: person.display_name || 'Unnamed',
      score: accs.reduce((n, a) => n + pointsFor(a), 0),
      stats,
    };
  });
}
