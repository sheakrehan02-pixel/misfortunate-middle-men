/*
  Loads your private datasets for the AI.

    node scripts/build-corpus.ts file1.csv [file2.csv ...] [--upload]

  It recognises each file by its columns:

  * Student profiles (r/collegeresults export): keeps ONLY intended major,
    extracurriculars, awards and competitions. Drops demographics, income,
    location, hooks, GPA/test scores, admissions decisions, post ids, titles,
    dates and links, so nothing can be traced back to a person and the AI
    can't make admissions predictions.
  * Opportunity database (programs / internships / competitions): keeps
    name, institution, type, subject, price, season, location, eligibility,
    official URL and a short summary used only for matching.

  Writes git-ignored files in data/ for local development. With --upload it
  also fills the server-only Supabase tables corpus_profiles and
  program_catalog (needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY).
*/

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parse } from 'csv-parse/sync';
import { majorGroup, type CorpusProfile } from '../shared/patterns.ts';
import type { ProgramEntry } from '../shared/programs.ts';

const args = process.argv.slice(2);
const upload = args.includes('--upload');
const files = args.filter((a) => !a.startsWith('--'));
if (!files.length) {
  console.error('Usage: node scripts/build-corpus.ts file1.csv [file2.csv ...] [--upload]');
  process.exit(1);
}

/** Cut to n characters without splitting an emoji, and drop characters Postgres rejects. */
const cut = (s: string, n: number) =>
  Array.from(s.replace(/\u0000/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, ''))
    .slice(0, n)
    .join('');
const hash = (s: string) => createHash('sha1').update(s).digest('hex').slice(0, 16);
const clean = (s: string) =>
  s
    // List markers like "*#1*", "\#2", "#3 & #4", "3." (but keep "1st place…").
    .replace(/^[\s*\\_]*((#\d+|\d+[.)])[\s*\\_]*(&|and|,)?[\s*\\_]*)+[\s*\\_:.)-]*/i, '')
    .replace(/^[\s*\\_:-]+/, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const isPlaceholder = (s: string) => /^\(?(write here|list here|n\/a|none|na|pm for details|-+)\)?\.?$/i.test(s) || s.length < 3;
const items = (s: string | undefined) =>
  (s || '')
    .split(/\s*\|\|\s*|\s\|\s/)
    .map(clean)
    .filter((x) => !isPlaceholder(x))
    .map((x) => cut(x, 320));

const profiles: CorpusProfile[] = [];
const programs: ProgramEntry[] = [];
const seen = new Set<string>();
let dropped = 0;

for (const file of files) {
  const records = parse(readFileSync(file), { columns: true, skip_empty_lines: true, bom: true, relax_quotes: true }) as Record<string, string>[];
  const cols = Object.keys(records[0] ?? {});
  const kind = cols.includes('extracurriculars') ? 'profiles' : cols.includes('URL') && cols.includes('Type') ? 'programs' : 'unknown';
  console.log(`${basename(file)}: ${records.length} rows → ${kind}`);
  if (kind === 'unknown') {
    console.error(`  Skipped: unrecognised columns (${cols.slice(0, 8).join(', ')}…)`);
    continue;
  }

  if (kind === 'profiles') {
    for (const r of records) {
      const major = cut(clean((r.intended_major_raw ?? r.major ?? '').replace(/\(write here\)/i, '')), 120);
      const extracurriculars = items(r.extracurriculars);
      const awards = [...new Set([...items(r.awards_honors ?? r.awards), ...items(r.competitions)])];
      if (!major || extracurriculars.length === 0) {
        dropped++;
        continue;
      }
      const key = `${major.toLowerCase()}|${extracurriculars.slice(0, 3).join('|').toLowerCase().replace(/[^a-z]/g, '').slice(0, 80)}`;
      if (seen.has(key)) {
        dropped++;
        continue;
      }
      seen.add(key);
      profiles.push({
        id: hash(key),
        source: 'collegeresults',
        major,
        major_group: majorGroup(major, r.major_category ?? ''),
        extracurriculars,
        awards,
      });
    }
  } else {
    for (const r of records) {
      // In this export "Details" is the program's name and "Name" its institution.
      const name = cut(clean(r.Details || r.Name || ''), 200);
      const url = (r.URL || '').trim();
      if (!name || !/^https?:\/\//.test(url)) {
        dropped++;
        continue;
      }
      const id = hash(`${name}|${url}`);
      // The sheet lists a few programs twice; keep the first copy.
      if (seen.has(id)) {
        dropped++;
        continue;
      }
      seen.add(id);
      programs.push({
        id,
        name,
        institution: (r.Name || '').trim(),
        org_type: (r.Organization || '').trim(),
        type: (r.Type || '').trim(),
        subject: (r.Subject || '').trim(),
        price: (r.Price || '').trim(),
        state: (r.FullState || r.State || '').trim(),
        location: (r.Location || '').trim(),
        eligibility: (r.International || '').trim(),
        season: (r.Season || '').replace('Spriing', 'Spring').trim(),
        url,
        summary: cut((r.Summary || '').replace(/\s+/g, ' ').trim(), 400),
      });
    }
  }
}

mkdirSync('data', { recursive: true });
if (profiles.length) {
  writeFileSync('data/corpus.local.json', JSON.stringify(profiles));
  const byGroup = profiles.reduce<Record<string, number>>((m, r) => ((m[r.major_group] = (m[r.major_group] || 0) + 1), m), {});
  console.log(`Kept ${profiles.length} profiles.`, byGroup);
}
if (programs.length) {
  writeFileSync('data/programs.local.json', JSON.stringify(programs));
  console.log(`Kept ${programs.length} opportunities.`);
}
if (dropped) console.log(`Dropped ${dropped} duplicate/empty rows.`);

if (upload) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to upload.');
    process.exit(1);
  }
  const { createClient } = await import('@supabase/supabase-js');
  const db = createClient(url, key, { auth: { persistSession: false } });
  const put = async (table: string, rows: object[]) => {
    if (!rows.length) return;
    // Replace the whole table so re-running never leaves stale rows.
    const { error: delError } = await db.from(table).delete().neq('id', '');
    if (delError) throw new Error(`${table}: ${delError.message}`);
    for (let i = 0; i < rows.length; i += 500) {
      const { error } = await db.from(table).upsert(rows.slice(i, i + 500));
      if (error) throw new Error(`${table}: ${error.message}`);
    }
    console.log(`Uploaded ${rows.length} rows to ${table} (server-only).`);
  };
  try {
    await put('corpus_profiles', profiles);
    await put('program_catalog', programs);
  } catch (e) {
    console.error('Upload failed:', (e as Error).message);
    process.exit(1);
  }
}
