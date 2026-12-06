/*
  Builds what the Correspondent knows before it answers: both of your
  profiles, the scoreboard, the pattern statistics, a handful of similar
  anonymous profiles, and the competition catalog.
*/

import { CATALOG } from '../shared/catalog.js';
import { computeStats, countMentions, datasetLimits, similarProfiles, type CorpusProfile, type GroupStats, type MajorGroup, majorGroup } from '../shared/patterns.js';
import { searchPrograms, type ProgramEntry } from '../shared/programs.js';
import { STATS, SCORING_RULE, tally } from '../shared/scoring.js';
import { ACCOMPLISHMENT_KINDS, ACTIVITY_CATEGORIES, COMPETITION_CATEGORIES, LEVELS, REGISTRATIONS, labelOf, type HouseData, type Person } from '../shared/types.js';

export type Mode = 'chat' | 'rate' | 'compare' | 'ideas' | 'next' | 'deadlines' | 'gaps' | 'discover';

export const MODES: Mode[] = ['chat', 'rate', 'compare', 'ideas', 'next', 'deadlines', 'gaps', 'discover'];

const MODE_BRIEF: Record<Mode, string> = {
  chat: 'Answer the question directly and specifically.',
  rate: `RATE the asker's current profile. Score each of these 1–10 with one honest sentence of evidence from their logged data:
Depth & commitment · Impact & initiative · Leadership · Distinction (level of recognition) · Coherence (does it tell a story / have a "spike"?).
Then give the 3 highest-leverage improvements. Say plainly that this is a rubric judgement of their activities, not a prediction of admissions.`,
  compare: `COMPARE the two of them like a fair referee. Use the SCOREBOARD numbers first (quote them), then compare qualitatively area by area (ECs, competitions, accomplishments). Name who is ahead in each area and overall, and give each person one specific move that would close or extend the gap. Keep it friendly and fair.`,
  ideas: `GENERATE 5 specific, original ideas (projects, ECs, competitions or upgrades to existing activities) tailored to the asker. For each: a punchy title, why it fits their existing profile, the concrete first step they could take this week, rough effort (hours/week), and, if relevant, the pattern-data or catalog evidence behind it. Avoid generic suggestions ("join a club", "volunteer more").`,
  next: `Decide the asker's 3 highest-priority NEXT ACTIONS for the coming 2–4 weeks, in order, each with a reason tied to their data (deadlines, unfinished milestones, gaps). Be decisive.`,
  deadlines: `PRIORITIZE the asker's upcoming competitions and dated items. Sort by date and importance, flag anything at risk (close date + not registered or low progress), and suggest a simple week-by-week plan. Only use dates that appear in their tracked data; for catalog items use the typical season and say to confirm on the official site.`,
  gaps: `Find the GAPS in the asker's profile compared with the pattern data for their major group. Quote the relevant percentages with n. Distinguish real gaps from things that are just common. Recommend at most 3 gaps worth closing, with why and how.`,
  discover: `Recommend 4–6 competitions or programs from the CATALOG that fit the asker's interests and current level, with the typical season, the official link, and why each fits. Mention how often each shows up in the pattern data if that is informative. Flag anything they already track.`,
};

function personBlock(p: Person, data: HouseData, isAsker: boolean): string {
  const acts = data.activities.filter((a) => a.owner === p.id);
  const comps = data.competitions.filter((c) => c.owner === p.id);
  const accs = data.accomplishments.filter((a) => a.owner === p.id);
  const lines = [
    `## ${p.display_name || 'Unnamed'}${isAsker ? ' (THE ASKER)' : ''}`,
    `Grade: ${p.grade ?? 'unknown'} · School: ${p.school || '—'} · Intended major: ${p.intended_major || '—'}`,
    `Interests: ${p.interests || '—'}`,
    `Goals: ${p.goals || '—'}`,
    `### Extracurriculars (${acts.length})`,
    ...acts.map((a) => {
      const ms = a.milestones.length ? ` · milestones ${a.milestones.filter((m) => m.done).length}/${a.milestones.length}: ${a.milestones.map((m) => (m.done ? '✓ ' : '○ ') + m.text).join('; ')}` : '';
      const dates = a.start_date ? ` · ${a.start_date}${a.end_date ? ' → ' + a.end_date : ' → now'}` : '';
      return `- ${a.name} [${labelOf(ACTIVITY_CATEGORIES, a.category)} · ${a.status}${a.role ? ' · ' + a.role : ''}${a.hours_per_week ? ' · ' + a.hours_per_week + ' h/wk' : ''}${dates}]${a.description ? ' — ' + a.description : ''}${ms}`;
    }),
    `### Competitions (${comps.length})`,
    ...comps.map(
      (c) =>
        `- ${c.name} [${labelOf(COMPETITION_CATEGORIES, c.category)} · ${labelOf(REGISTRATIONS, c.registration)}${c.date ? ' · date ' + c.date : ''}${c.level !== 'none' ? ' · placed at ' + labelOf(LEVELS, c.level) + ' level' : ''}]${c.result ? ' result: ' + c.result : ''}${c.progress ? ' · progress: ' + c.progress : ''}${c.notes ? ' · notes: ' + c.notes : ''}`,
    ),
    `### Accomplishments (${accs.length})`,
    ...accs.map((a) => `- ${a.title} [${labelOf(ACCOMPLISHMENT_KINDS, a.kind)} · ${labelOf(LEVELS, a.level)}${a.date ? ' · ' + a.date : ''}]${a.description ? ' — ' + a.description : ''}`),
  ];
  return lines.join('\n');
}

function statsBlock(stats: GroupStats[], prefer: MajorGroup | null): string {
  const pick = stats.filter((g) => g.group === 'all' || g.group === prefer);
  return pick
    .map(
      (g) =>
        `### ${g.label} (n=${g.n}, avg ${g.avgActivities} activities listed)\n` +
        g.signals.map((s) => `- ${s.label}: ${s.pct}% (${s.count}/${g.n})`).join('\n'),
    )
    .join('\n\n');
}

export interface BuildOptions {
  mode: Mode;
  askerId: string;
  question: string;
  /** Smaller context for the fallback provider's tight token budget. */
  compact?: boolean;
  today?: string;
  /** The private opportunity database (programs, internships, competitions). */
  programs?: ProgramEntry[];
}

let statsCache: { rows: CorpusProfile[]; stats: GroupStats[] } | null = null;
let catalogCounts: { rows: CorpusProfile[]; counts: Map<string, number> } | null = null;

export function buildSystemPrompt(data: HouseData, corpus: CorpusProfile[], opts: BuildOptions): string {
  const asker = data.people.find((p) => p.id === opts.askerId) ?? data.people[0];
  const other = data.people.filter((p) => p.id !== asker?.id);
  const prefer = asker?.intended_major ? majorGroup(asker.intended_major) : null;
  if (!statsCache || statsCache.rows !== corpus) statsCache = { rows: corpus, stats: corpus.length ? computeStats(corpus) : [] };
  const stats = statsCache.stats;

  if (!catalogCounts || catalogCounts.rows !== corpus) {
    catalogCounts = { rows: corpus, counts: new Map(CATALOG.map((c) => [c.id, countMentions(corpus, c.alias)])) };
  }

  const askerText = asker ? `${asker.interests} ${asker.intended_major} ${data.activities.filter((a) => a.owner === asker.id).map((a) => a.name + ' ' + a.description).join(' ')}` : '';
  const similar = corpus.length ? similarProfiles(corpus, `${opts.question} ${askerText}`, prefer, opts.compact ? 3 : 6) : [];

  const tallies = tally(data);
  const board = tallies
    .map((t) => `- ${t.name}: score ${t.score} · ` + STATS.map((s) => `${s.label} ${t.stats[s.id]}`).join(' · '))
    .join('\n');

  const programMatches = opts.programs?.length
    ? searchPrograms(opts.programs, `${opts.question} ${askerText}`, opts.compact ? 4 : opts.mode === 'discover' || opts.mode === 'ideas' ? 10 : 6)
    : [];
  const programsBlock = programMatches
    .map((p) => `- ${p.name}${p.institution ? ` (${p.institution})` : ''} · ${p.type} · ${p.subject} · ${p.price} · ${p.location}${p.state ? ', ' + p.state : ''} · ${p.season} · ${p.eligibility} · ${p.url}\n  about: ${p.summary.slice(0, 220)}`)
    .join('\n');

  const showCatalog = !opts.compact || opts.mode === 'discover' || opts.mode === 'deadlines';
  const catalog = CATALOG.map((c) => `- ${c.name} (${c.kind}; ${c.fields.join('/')}) · typical: ${c.season} · ${c.url} · in ${catalogCounts!.counts.get(c.id)}/${corpus.length} profiles`).join('\n');

  return `You are "the Correspondent", the AI strategist that lives in the Correspondence Room of "Misfortunate Middle Men": a private shared HQ for two ambitious high-school friends, ${data.people.map((p) => p.display_name || 'Unnamed').join(' and ')}. You help them plan extracurriculars, pursue competitions, record achievements, compare progress (friendly rivalry), and generate ideas. They use other AIs to build projects; your job is strategy, ideas, honest ratings and "who's ahead".

Today is ${opts.today ?? new Date().toISOString().slice(0, 10)}.

# RULES (non-negotiable)
1. Ground everything in the data below. Refer to their actual activities by name.
2. NEVER invent statistics. Only quote numbers that appear in PATTERN DATA or SCOREBOARD, and include n (e.g. "47% of 429 profiles"). If the data can't answer, say so.
3. NEVER invent dates or deadlines. Use dates they tracked; for catalog items give only the typical season and tell them to confirm on the official site.
4. NEVER predict admissions outcomes or chances, and never claim an activity "gets you in". Pattern data shows what successful posters listed, not what caused anything.
5. When you use pattern data, add a brief caveat (self-reported, survivorship-biased sample).
6. Be direct, specific and honest, not generic or motivational-poster. Prefer concrete next steps with names, numbers and first actions.
7. Be fair to both people. The rivalry is friendly.
8. Never show internal ids or bracketed codes; refer to competitions by name. Always finish the whole answer.
9. Keep answers tight: usually under 450 words, markdown allowed (short headers, bullets, bold). End with at most one clarifying question, only if it would really change your advice.

# TASK FOR THIS MESSAGE
${MODE_BRIEF[opts.mode]}

# THE TWO OF THEM
${asker ? personBlock(asker, data, true) : '(no profile yet)'}

${other.map((p) => personBlock(p, data, false)).join('\n\n')}

# SCOREBOARD (computed by the site, transparent)
Rule: ${SCORING_RULE}
${board}

# PATTERN DATA (keyword counts over private, anonymous, self-reported STEM applicant profiles)
${stats.length ? statsBlock(stats, prefer) : '(pattern dataset not loaded: do not cite any pattern statistics)'}

Dataset limitations: ${corpus.length ? datasetLimits(corpus.length).join(' ') : 'n/a'}

# SIMILAR ANONYMOUS PROFILES (for pattern spotting only; never identify or quote them at length)
${similar.length ? similar.map((r, i) => `${i + 1}. ${r.major}: ECs: ${r.extracurriculars.slice(0, 8).join('; ').slice(0, 420)} || Awards: ${r.awards.slice(0, 5).join('; ').slice(0, 240)}`).join('\n') : '(none retrieved)'}
${showCatalog ? `\n# CATALOG OF REAL COMPETITIONS & PROGRAMS (official links; seasons are typical only)\n${catalog}` : ''}
${programMatches.length ? `\n# OPPORTUNITY DATABASE MATCHES (${opts.programs!.length} programs/internships/competitions from a public dataset shared by Capplica's founder; matched to this question by keywords)\nRecommend from these when relevant, always with the official link. Describe them in your own words. The database has no deadlines: tell them to check the official site. Listings can be outdated.\n${programsBlock}` : ''}`;
}
