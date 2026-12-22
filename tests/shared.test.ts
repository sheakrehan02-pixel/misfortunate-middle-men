import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orderChat } from '../shared/chat.ts';
import { SIGNALS } from '../shared/patterns.ts';

const hits = (text: string) => SIGNALS.filter((s) => s.re.test(text)).map((s) => s.id);
const has = (id: string, text: string) => assert.ok(hits(text).includes(id), `${id} should match "${text}"`);
const not = (id: string, text: string) => assert.ok(!hits(text).includes(id), `${id} should not match "${text}"`);

test('international and internet are not internships', () => {
  for (const t of ['international club', 'internet safety talks', 'internal affairs', 'internist shadowing']) not('internship', t);
  for (const t of ['nasa intern', 'interned at a startup', 'two internships', 'summer internship']) has('internship', t);
});

test('near misses are not counted', () => {
  not('publication', 'unpublished novel');
  not('publication', 'journalism club');
  has('publication', 'published in a journal');
  not('leadership', 'presidential volunteer service award');
  has('leadership', 'vice president of key club');
  not('clinical', 'biomedical engineering club');
  has('clinical', 'medical assistant');
  not('founder', 'volunteer at a nonprofit');
  not('founder', 'founding member of chess club');
  has('founder', 'co-founder of a nonprofit');
  not('national-award', 'international cooking club');
  has('national-award', 'national merit semifinalist');
  has('national-award', 'international finalist');
  not('deca-fbla', 'helps at family business');
});

test('a question comes before its answer, even with the same timestamp', () => {
  const t1 = '2026-12-01T10:00:00Z';
  const t2 = '2026-12-02T10:00:00Z';
  const rows = [
    { role: 'assistant' as const, content: 'a2', created_at: t2 },
    { role: 'user' as const, content: 'q2', created_at: t2 },
    { role: 'assistant' as const, content: 'a1', created_at: t1 },
    { role: 'user' as const, content: 'q1', created_at: t1 },
  ];
  assert.deepEqual(orderChat(rows).map((m) => m.content), ['q1', 'a1', 'q2', 'a2']);
});
