/*
  Turns your private Applica CSV exports into the AI's pattern dataset.

    node scripts/build-corpus.ts path/to/physics.csv path/to/med.csv [--upload]

  - Keeps ONLY: major, extracurriculars, awards. Demographics, scores and
    acceptances are dropped on purpose (no admissions predictions).
  - Removes duplicate posts.
  - Writes data/corpus.local.json (git-ignored, never committed).
  - With --upload, also writes the rows to the private corpus_profiles table
    in Supabase (needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in env).
*/

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parse } from 'csv-parse/sync';
import { majorGroup, type CorpusProfile } from '../shared/patterns.ts';

const args = process.argv.slice(2);
const upload = args.includes('--upload');
const files = args.filter((a) => !a.startsWith('--'));
if (!files.length) {
  console.error('Usage: node scripts/build-corpus.ts file1.csv [file2.csv ...] [--upload]');
  process.exit(1);
}

const split = (s: string) =>
  (s || '')
    .split(/\s\|\s|;\s/)
    .map((x) => x.trim().replace(/^(?:#\d+\s+|\d+\.\s+|-\s+)/, ''))
    .filter((x) => x && !/^(n\/a|none|pm for details)$/i.test(x));

const seen = new Set<string>();
const rows: CorpusProfile[] = [];
let dropped = 0;

for (const file of files) {
  const source = basename(file).match(/applica-[a-z]+-profiles/i)?.[0] ?? 'applica-profiles';
  const records = parse(readFileSync(file), { columns: true, skip_empty_lines: true }) as Record<string, string>[];
  for (const rec of records) {
    const major = (rec.major || '').replace(/\s*Major.*$/i, '').trim();
    const extracurriculars = split(rec.extracurriculars);
    const awards = split(rec.awards);
    if (!major || extracurriculars.length === 0) {
      dropped++;
      continue;
    }
    // Same person re-posted (often with tiny edits): key on major + first ECs.
    const key = `${major.toLowerCase()}|${extracurriculars.slice(0, 3).join('|').toLowerCase().replace(/[^a-z]/g, '').slice(0, 80)}`;
    if (seen.has(key)) {
      dropped++;
      continue;
    }
    seen.add(key);
    rows.push({
      id: createHash('sha1').update(key).digest('hex').slice(0, 16),
      source,
      major,
      major_group: majorGroup(major),
      extracurriculars,
      awards,
    });
  }
}

mkdirSync('data', { recursive: true });
writeFileSync('data/corpus.local.json', JSON.stringify(rows, null, 1));
const byGroup = rows.reduce<Record<string, number>>((m, r) => ((m[r.major_group] = (m[r.major_group] || 0) + 1), m), {});
console.log(`Kept ${rows.length} profiles (dropped ${dropped} duplicates/empty).`, byGroup);
console.log('Wrote data/corpus.local.json (git-ignored).');

if (upload) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to upload.');
    process.exit(1);
  }
  const { createClient } = await import('@supabase/supabase-js');
  const db = createClient(url, key, { auth: { persistSession: false } });
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await db.from('corpus_profiles').upsert(rows.slice(i, i + 200));
    if (error) {
      console.error('Upload failed:', error.message);
      process.exit(1);
    }
  }
  console.log(`Uploaded ${rows.length} rows to corpus_profiles (server-only table).`);
}
