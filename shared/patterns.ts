/*
  Pattern recognition over the private profile dataset.

  Nothing here is invented: every number is a count of profiles whose
  self-reported text matches a keyword rule, with n always reported.
  The rules are crude on purpose so they are explainable.
*/

export interface CorpusProfile {
  id: string;
  source: string;
  major: string;
  major_group: MajorGroup;
  extracurriculars: string[];
  awards: string[];
}

export type MajorGroup = 'physics' | 'engineering' | 'life-sciences' | 'chemistry' | 'health' | 'cs' | 'math';

export const MAJOR_GROUP_LABEL: Record<MajorGroup, string> = {
  physics: 'Physics & astronomy',
  engineering: 'Engineering (mech/EE/aero/materials/chem/biomed)',
  'life-sciences': 'Life sciences (bio/neuro/biochem)',
  chemistry: 'Chemistry',
  health: 'Health & medicine',
  cs: 'Computer science',
  math: 'Mathematics & statistics',
};

export function majorGroup(major: string, category = ''): MajorGroup {
  const m = major.toLowerCase();
  if (/comput(er|ation)|biomedical computations|data science/.test(m) && !/computational biology/.test(m)) return 'cs';
  if (/engineer/.test(m)) return 'engineering';
  if (/physic|astro|astronom/.test(m) && !/biophysic/.test(m)) return 'physics';
  if (/\bmath|statistic/.test(m)) return 'math';
  if (/chemi/.test(m) && !/biochem/.test(m)) return 'chemistry';
  if (/health|nursing|medicine|pre-?med/.test(m)) return 'health';
  if (/bio|neuro|genet|ecolog|zoolog|marine|psycholog|kinesiolog/.test(m)) return 'life-sciences';
  // Fall back to the dataset's own category label, e.g. "Engineering; Biology".
  const first = category.split(';')[0].trim().toLowerCase();
  if (first.startsWith('engineer')) return 'engineering';
  if (first.startsWith('math')) return 'math';
  if (first.startsWith('physic')) return 'physics';
  if (first.startsWith('chem')) return 'chemistry';
  return 'life-sciences';
}

export interface Signal {
  id: string;
  label: string;
  /** Matched against the combined, lower-cased EC + award text. */
  re: RegExp;
}

export const SIGNALS: Signal[] = [
  { id: 'research', label: 'Any research experience', re: /research|\blab\b|laborator/ },
  { id: 'publication', label: 'Publication / paper / conference presentation', re: /\bpublish|\bself-publish|publication|\bjournals?\b|first author|co-?author|preprint|paper (being|under|was)|presented (at|research)|conference present/ },
  { id: 'internship', label: 'Internship', re: /\bintern(s|ed|ing|ships?)?\b/ },
  { id: 'selective-program', label: 'Selective summer program (SSP, RSI, MITES, COSMOS, PROMYS, governor’s school…)', re: /\bssp\b|summer science program|\brsi\b|research science institute|mites|mostec|cosmos|promys|ross program|simr|clark scholar|governor'?s school|governors school|summer research (program|academy)|selective (summer|research|stem)/ },
  { id: 'scioly', label: 'Science Olympiad', re: /sci(ence)? ?oly|science olympiad/ },
  { id: 'science-bowl', label: 'Science Bowl / Quiz Bowl', re: /science bowl|quiz ?bowl|scholars bowl/ },
  { id: 'science-fair', label: 'Science fair / ISEF', re: /isef|science fair|science and engineering fair|science & engineering fair|sef\b/ },
  { id: 'sts-jshs', label: 'Regeneron STS / JSHS / MIT THINK', re: /\bsts\b|science talent search|jshs|junior science and humanities|mit think/ },
  { id: 'olympiad', label: 'National olympiad track (AMC/AIME, USABO, USAPhO, USNCO, USACO…)', re: /\baime\b|\bamc ?1[02]|usamo|usajmo|usabo|biology olympiad|biolympiad|usapho|physics olympiad|f=ma|physics ?bowl|usnco|chemistry olympiad|usaco|usaaao|ioaa|astronomy olympiad/ },
  { id: 'math-comp', label: 'Math competitions / math team', re: /\baime\b|\bamc\b|math (team|club|league|competition|olympiad)|mathlete|mu alpha theta|hmmt|arml/ },
  { id: 'robotics', label: 'Robotics (FRC/FTC/VEX/FLL)', re: /robotic|\bfrc\b|\bftc\b|\bvex\b|\bfll\b|first lego/ },
  { id: 'cs-build', label: 'Coding / apps / hackathons', re: /hackathon|app challenge|\bapps?\b|software|coding|programm|machine learning|\bml\b|website/ },
  { id: 'hosa', label: 'HOSA', re: /\bhosa\b/ },
  { id: 'deca-fbla', label: 'DECA / FBLA / business comps', re: /\bdeca\b|\bfbla\b|business (professionals|olympiad|competition|case)|case competition/ },
  { id: 'debate', label: 'Debate / MUN / mock trial / speech', re: /debate|model un|\bmun\b|mock trial|speech/ },
  { id: 'founder', label: 'Founded or started something', re: /\b(co-?)?found(er|ers|ed|ing)\b(?! member)|started (a|my|an)\b/ },
  { id: 'leadership', label: 'Leadership title (president/captain/lead…)', re: /presidents?\b|captain|\bchair|directors?\b|\bhead\b|\blead(er)?\b|editors?\b|\bvp\b/ },
  { id: 'clinical', label: 'Hospital / clinical / shadowing', re: /hospital|clinic|shadow|\bemt\b|\bcna\b|nursing home|\bmedical/ },
  { id: 'tutoring', label: 'Tutoring / teaching / mentoring', re: /tutor|teach|mentor|instructor|coach/ },
  { id: 'volunteering', label: 'Volunteering / community service', re: /volunteer|community service|service club|key club|red cross/ },
  { id: 'music', label: 'Music', re: /orchestra|\bband\b|piano|violin|cello|viola|choir|music|guitar|trumpet|flute|saxophone|clarinet/ },
  { id: 'sport', label: 'Sport', re: /varsity|\btrack\b|cross country|\bxc\b|swim|soccer|tennis|basketball|football|volleyball|rowing|wrestling|golf|lacrosse|fencing|karate|taekwondo/ },
  { id: 'job', label: 'Paid job / family responsibilities', re: /\bjob\b|\bpaid\b|cashier|barista|employee|restaurant|retail|family responsib|crew member|fast food/ },
  { id: 'national-award', label: 'National/international-level award (keyword)', re: /national(ly)? (winner|finalist|medal|champion|qualifi|award|semi-?finalist|merit)|international(ly)? (winner|finalist|medal|champion|qualifi|award|semi-?finalist)|worlds?\b.{0,20}(qualif|champion|finalist|place)|\bnationals\b|usamo|isef (grand|finalist|first)|top \d+ (nation|in the (us|country))/ },
];

const textOf = (p: CorpusProfile) => `${p.extracurriculars.join(' | ')} || ${p.awards.join(' | ')}`.toLowerCase();

export interface SignalStat {
  id: string;
  label: string;
  count: number;
  pct: number;
}

export interface GroupStats {
  group: MajorGroup | 'all';
  label: string;
  n: number;
  avgActivities: number;
  signals: SignalStat[];
}

function statsFor(rows: CorpusProfile[], group: MajorGroup | 'all'): GroupStats {
  const n = rows.length;
  const texts = rows.map(textOf);
  return {
    group,
    label: group === 'all' ? 'All STEM profiles' : MAJOR_GROUP_LABEL[group],
    n,
    avgActivities: n ? Math.round((rows.reduce((s, r) => s + r.extracurriculars.length, 0) / n) * 10) / 10 : 0,
    signals: SIGNALS.map((sig) => {
      const count = texts.filter((t) => sig.re.test(t)).length;
      return { id: sig.id, label: sig.label, count, pct: n ? Math.round((count / n) * 100) : 0 };
    }).sort((a, b) => b.count - a.count),
  };
}

export function computeStats(rows: CorpusProfile[]): GroupStats[] {
  const groups = [...new Set(rows.map((r) => r.major_group))];
  return [statsFor(rows, 'all'), ...groups.map((g) => statsFor(rows.filter((r) => r.major_group === g), g))].filter((g) => g.n > 0);
}

/** How many profiles mention a given phrase pattern (used to annotate the catalog). */
export function countMentions(rows: CorpusProfile[], re: RegExp): number {
  return rows.filter((r) => re.test(textOf(r))).length;
}

/** Dataset caveats the AI must always keep visible. */
export const datasetLimits = (n: number) => [
  'Self-reported, anonymised posts from r/collegeresults (2020–2026): unverified and often abbreviated.',
  'Only students who chose to share results: biased toward successful, online, competitive applicants (survivorship bias).',
  `${n} STEM profiles after de-duplication; subgroups under ~40 profiles are noisy.`,
  'Keyword matching is crude: a "research" match can mean anything from a weekend course to a published paper.',
  'Correlation only. Nothing here predicts admissions or proves that an activity caused a result.',
];

const STOP = new Set('the a an and or of to in for on at with my me i is are was be it as by from this that what how should do which who about into we our you your'.split(' '));

function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9+ ]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
}

/** Keyword retrieval: the profiles most similar to a query. */
export function similarProfiles(rows: CorpusProfile[], query: string, prefer: MajorGroup | null, k = 8): CorpusProfile[] {
  const q = new Set(tokens(query));
  const qSignals = SIGNALS.filter((s) => s.re.test(query.toLowerCase())).map((s) => s.id);
  const scored = rows.map((r) => {
    const t = textOf(r);
    const words = new Set(tokens(t));
    let score = 0;
    for (const w of q) if (words.has(w)) score += 1;
    for (const id of qSignals) if (SIGNALS.find((s) => s.id === id)!.re.test(t)) score += 2;
    if (prefer && r.major_group === prefer) score += 3;
    return { r, score };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((s) => s.r);
}
