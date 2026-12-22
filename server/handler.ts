/*
  The Correspondent's request handler (framework-free: takes a Request,
  returns a Response). Used by the Vercel function in /api and by the
  local dev server.
*/

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { CorpusProfile } from '../shared/patterns.js';
import type { ProgramEntry } from '../shared/programs.js';
import type { ChatMessage, HouseData } from '../shared/types.js';
import { buildSystemPrompt, MODES, type Mode } from './context.js';
import { engines, startStream } from './providers.js';

type Env = Record<string, string | undefined>;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

// Warm-instance caches.
let datasetCache: { at: number; corpus: CorpusProfile[]; programs: ProgramEntry[] } | null = null;
const recent = new Map<string, number[]>();

function throttled(key: string, perMinute = 15): boolean {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  recent.set(key, hits);
  return hits.length > perMinute;
}

/** Reads a whole server-only table; Supabase returns at most 1000 rows per request. */
async function readAll<T>(admin: SupabaseClient, table: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < 20_000; from += 1000) {
    const { data, error } = await admin.from(table).select('*').range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < 1000) break;
  }
  return out;
}

async function readLocal<T>(path: string | undefined): Promise<T[]> {
  if (!path) return [];
  try {
    const { readFile } = await import('node:fs/promises');
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return [];
  }
}

/** The private datasets (profiles for patterns, programs to recommend), cached per warm instance. */
async function loadDatasets(admin: SupabaseClient | null, env: Env): Promise<{ corpus: CorpusProfile[]; programs: ProgramEntry[] }> {
  if (datasetCache && Date.now() - datasetCache.at < 10 * 60_000) return datasetCache;
  let corpus: CorpusProfile[] = [];
  let programs: ProgramEntry[] = [];
  if (admin) {
    // A missing table (e.g. program_catalog not created yet) shouldn't break the AI.
    corpus = await readAll<CorpusProfile>(admin, 'corpus_profiles').catch(() => []);
    programs = await readAll<ProgramEntry>(admin, 'program_catalog').catch(() => []);
  } else {
    // Local development only: git-ignored files built by scripts/build-corpus.ts
    corpus = await readLocal<CorpusProfile>(env.LOCAL_CORPUS_PATH);
    programs = await readLocal<ProgramEntry>(env.LOCAL_PROGRAMS_PATH);
  }
  datasetCache = { at: Date.now(), corpus, programs };
  return datasetCache;
}

async function loadHouse(admin: SupabaseClient): Promise<HouseData> {
  const [people, activities, competitions, accomplishments] = await Promise.all([
    admin.from('profiles').select('*'),
    admin.from('activities').select('*').order('created_at'),
    admin.from('competitions').select('*').order('date', { nullsFirst: false }),
    admin.from('accomplishments').select('*').order('date', { ascending: false }),
  ]);
  return {
    people: people.data ?? [],
    activities: (activities.data ?? []).map((a) => ({ ...a, milestones: Array.isArray(a.milestones) ? a.milestones : [] })),
    competitions: competitions.data ?? [],
    accomplishments: accomplishments.data ?? [],
  } as HouseData;
}

/** Accept the browser's date only when it is within a day of the server's. */
export function usableDate(value: unknown, now = Date.now()): string | undefined {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  return Math.abs(Date.parse(`${value}T12:00:00Z`) - now) <= 36 * 3_600_000 ? value : undefined;
}

interface Body {
  messages?: ChatMessage[];
  mode?: string;
  askerId?: string;
  /** The asker's local date, YYYY-MM-DD. The server's clock is UTC. */
  today?: string;
  /** Demo mode only: the browser's local data. */
  house?: HouseData;
}

export async function handleAi(request: Request, env: Env): Promise<Response> {
  try {
    return await handle(request, env);
  } catch (err) {
    // Never fail silently: tell the page what went wrong (no secrets in here).
    const detail = err instanceof Error ? err.message : String(err);
    console.error('Correspondent failed:', err);
    return json(500, { error: `The Correspondent tripped over something: ${detail.slice(0, 300)}` });
  }
}

async function handle(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'POST only' });

  let body: Body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'Bad JSON' });
  }

  const messages = (body.messages ?? [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }));
  if (!messages.length || messages.at(-1)!.role !== 'user') return json(400, { error: 'Send at least one user message.' });
  const today = usableDate(body.today);
  const mode: Mode = MODES.includes(body.mode as Mode) ? (body.mode as Mode) : 'chat';

  const list = engines(env);
  if (!list.length) return json(503, { error: 'The AI is not configured yet: add GEMINI_API_KEY (and optionally GROQ_API_KEY) in Vercel.' });

  const supabaseReady = Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY && env.SUPABASE_SERVICE_ROLE_KEY);
  let house: HouseData;
  let askerId: string;
  let admin: SupabaseClient | null = null;

  if (supabaseReady) {
    const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) return json(401, { error: 'Sign in first.' });
    const anon = createClient(env.SUPABASE_URL!, env.SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
    const { data: user, error } = await anon.auth.getUser(token);
    if (error || !user.user) return json(401, { error: 'Your session expired. Sign in again.' });
    askerId = user.user.id;
    admin = createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
    house = await loadHouse(admin);
  } else {
    // Demo mode is for local development. Refuse on a real deployment so
    // strangers can't spend your free AI quota.
    if (env.VERCEL_ENV === 'production' && env.ALLOW_DEMO_AI !== 'true') {
      return json(503, { error: 'Connect Supabase (see SETUP.md) to use the AI on the live site.' });
    }
    if (!body.house || !Array.isArray(body.house.people)) return json(400, { error: 'Demo mode needs house data.' });
    house = body.house;
    askerId = body.askerId ?? house.people[0]?.id ?? 'demo';
  }

  if (throttled(askerId)) return json(429, { error: 'Easy, tiger: too many questions in a minute. Try again shortly.' });

  const { corpus, programs } = await loadDatasets(admin, env);
  const question = messages.at(-1)!.content;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 290_000);

  try {
    const { engine, chunks } = await startStream(
      list,
      (compact) => buildSystemPrompt(house, corpus, { mode, askerId, question, compact, programs, today }),
      messages,
      controller.signal,
    );
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(ctrl) {
        try {
          for await (const chunk of chunks) ctrl.enqueue(encoder.encode(chunk));
        } catch {
          ctrl.enqueue(encoder.encode('\n\n_(The answer was cut off. Ask me to continue.)_'));
        } finally {
          clearTimeout(timer);
          ctrl.close();
        }
      },
    });
    return new Response(stream, {
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-ai-engine': engine.name },
    });
  } catch (err) {
    clearTimeout(timer);
    const detail = err instanceof Error ? err.message : String(err);
    const limited = /429|quota|rate/i.test(detail);
    const slow = /timed out|abort/i.test(detail);
    return json(limited ? 429 : slow ? 504 : 502, {
      error: limited
        ? 'All free AI engines are rate-limited right now. Try again in a minute (daily quotas reset at midnight Pacific).'
        : slow
          ? 'The AI engines are slow to respond right now. Try again in a moment.'
          : 'The AI engines failed to answer.',
      detail: detail.replace(/(key|token)=[^&\s]+/gi, '$1=…').slice(0, 900),
    });
  }
}
