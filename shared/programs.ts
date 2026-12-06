/*
  The private program database (opportunities: programs, internships,
  competitions, research). Server-only: the AI recommends from it by name
  with the official link; the site never lists or copies it.
*/

export interface ProgramEntry {
  id: string;
  name: string;
  institution: string;
  org_type: string;
  type: string;
  subject: string;
  price: string;
  state: string;
  location: string;
  eligibility: string;
  season: string;
  url: string;
  /** Short description, used only for matching. */
  summary: string;
}

const STOP = new Set('the a an and or of to in for on at with my me i is are was be it as by from this that what how should do which who about into we our you your program programs give find any some'.split(' '));
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

const STEM = /stem|engineering|computer|math|biology|physics|astronomy|chemistry|medicine|mixed/i;

/** Keyword match of programs to a question + the asker's interests. */
export function searchPrograms(rows: ProgramEntry[], query: string, k = 8): ProgramEntry[] {
  const q = new Set(words(query));
  if (!q.size) return [];
  return rows
    .map((p) => {
      const name = new Set(words(`${p.name} ${p.institution}`));
      const subject = new Set(words(`${p.subject} ${p.type}`));
      const body = new Set(words(p.summary));
      let score = 0;
      for (const w of q) {
        if (name.has(w)) score += 3;
        if (subject.has(w)) score += 2;
        if (body.has(w)) score += 1;
      }
      if (score > 0 && STEM.test(p.subject)) score += 1;
      if (score > 0 && /free/i.test(p.price)) score += 0.5;
      return { p, score };
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((x) => x.p);
}
