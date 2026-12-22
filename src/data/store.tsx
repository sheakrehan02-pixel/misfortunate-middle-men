/*
  The house's memory.

  Cloud mode (Supabase configured): you sign in; both of you read
  everything, each edits only your own rows (enforced by the database).
  Demo mode (no keys yet): sample data kept in this browser only.
*/

import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Accomplishment, Activity, ChatMessage, Competition, HouseData, Person } from '../../shared/types';
import { orderChat, type StoredMessage } from '../../shared/chat';
import { DEMO_DATA, DEMO_REHAN } from './demo';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabase: SupabaseClient | null = URL_ && KEY ? createClient(URL_, KEY) : null;

type Table = 'activities' | 'competitions' | 'accomplishments';
type RowOf<T extends Table> = T extends 'activities' ? Activity : T extends 'competitions' ? Competition : Accomplishment;

const EMPTY: HouseData = { people: [], activities: [], competitions: [], accomplishments: [] };

/* ---------- tiny safe localStorage wrapper ---------- */
const local = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable: demo still works in memory */
    }
  },
};

const DEMO_KEY = 'mmm.demo.v1';
const DEMO_ME = 'mmm.demo.me';
const chatKey = (id: string) => `mmm.chat.${id}`;

export interface HouseApi {
  mode: 'cloud' | 'demo';
  ready: boolean;
  session: Session | null;
  meId: string | null;
  me: Person | null;
  data: HouseData;
  error: string | null;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  /** Demo only: whose shoes you are standing in. */
  setDemoMe: (id: string) => void;
  /** Both return false when nothing was saved, so a form can stay open. */
  saveProfile: (p: Partial<Person>) => Promise<boolean>;
  save: <T extends Table>(table: T, row: Partial<RowOf<T>> & { id?: string }) => Promise<boolean>;
  remove: (table: Table, id: string) => Promise<void>;
  loadChat: () => Promise<ChatMessage[]>;
  appendChat: (messages: ChatMessage[], mode: string) => Promise<void>;
  clearChat: () => Promise<void>;
  reload: () => Promise<void>;
}

const Ctx = createContext<HouseApi | null>(null);

const normalise = (d: HouseData): HouseData => ({
  ...d,
  activities: d.activities.map((a) => ({ ...a, milestones: Array.isArray(a.milestones) ? a.milestones : [] })),
});

export function HouseProvider({ children }: { children: ReactNode }) {
  const mode = supabase ? 'cloud' : 'demo';
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(mode === 'demo');
  const [data, setData] = useState<HouseData>(() => (mode === 'demo' ? normalise(local.get(DEMO_KEY, DEMO_DATA)) : EMPTY));
  const [demoMe, setDemoMeState] = useState<string>(() => local.get(DEMO_ME, DEMO_REHAN));
  const [error, setError] = useState<string | null>(null);

  const meId = mode === 'demo' ? demoMe : (session?.user.id ?? null);

  /* ---------- cloud loading ---------- */
  const reload = useCallback(async () => {
    if (!supabase) return;
    const [people, activities, competitions, accomplishments] = await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('activities').select('*').order('created_at'),
      supabase.from('competitions').select('*').order('date', { nullsFirst: false }),
      supabase.from('accomplishments').select('*').order('date', { ascending: false }),
    ]);
    const firstError = [people, activities, competitions, accomplishments].find((r) => r.error)?.error;
    // Keep what is on screen: a failed refresh should not look like an empty house.
    if (firstError) {
      setError(firstError.message);
      return;
    }
    setError(null);
    setData(
      normalise({
        people: (people.data ?? []) as Person[],
        activities: (activities.data ?? []) as Activity[],
        competitions: (competitions.data ?? []) as Competition[],
        accomplishments: (accomplishments.data ?? []) as Accomplishment[],
      }),
    );
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: s }) => {
      setSession(s.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) void reload();
    else if (mode === 'cloud') setData(EMPTY);
  }, [session, reload, mode]);

  // Live updates: when your friend logs something, it appears for you too.
  useEffect(() => {
    if (!supabase || !session) return;
    const channel = supabase
      .channel('house')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => void reload())
      .subscribe();
    return () => {
      void supabase!.removeChannel(channel);
    };
  }, [session, reload]);

  /* ---------- demo persistence ---------- */
  const setDemo = useCallback((update: (d: HouseData) => HouseData) => {
    setData((d) => {
      const next = update(d);
      local.set(DEMO_KEY, next);
      return next;
    });
  }, []);

  const api = useMemo<HouseApi>(() => {
    const me = data.people.find((p) => p.id === meId) ?? null;

    return {
      mode,
      ready,
      session,
      meId,
      me,
      data,
      error,
      reload,

      async signIn(email, password) {
        if (!supabase) return 'Not connected to Supabase.';
        const { error: e } = await supabase.auth.signInWithPassword({ email, password });
        return e ? e.message : null;
      },
      async signOut() {
        await supabase?.auth.signOut();
      },
      setDemoMe(id) {
        setDemoMeState(id);
        local.set(DEMO_ME, id);
      },

      async saveProfile(patch) {
        if (!meId) return false;
        if (mode === 'demo') {
          setDemo((d) => ({ ...d, people: d.people.map((p) => (p.id === meId ? { ...p, ...patch } : p)) }));
          return true;
        }
        const existing = data.people.find((p) => p.id === meId);
        const row = { ...(existing ?? { display_name: '', grade: null, school: '', intended_major: '', interests: '', goals: '' }), ...patch, id: meId, updated_at: new Date().toISOString() };
        const { error: e } = await supabase!.from('profiles').upsert(row);
        if (e) {
          setError(`Not saved: ${e.message}`);
          return false;
        }
        await reload();
        return true;
      },

      async save(table, row) {
        if (!meId) return false;
        if (mode === 'demo') {
          setDemo((d) => {
            const list = d[table] as { id: string; owner: string }[];
            const exists = row.id && list.some((r) => r.id === row.id);
            const next = exists
              ? list.map((r) => (r.id === row.id ? { ...r, ...row } : r))
              : [...list, { ...row, id: row.id ?? crypto.randomUUID(), owner: meId }];
            return { ...d, [table]: next };
          });
          return true;
        }
        const payload: Record<string, unknown> = { ...row, updated_at: new Date().toISOString() };
        delete payload.owner;
        const query = row.id ? supabase!.from(table).update(payload).eq('id', row.id) : supabase!.from(table).insert(payload);
        const { error: e } = await query;
        if (e) {
          setError(`Not saved: ${e.message}`);
          return false;
        }
        await reload();
        return true;
      },

      async remove(table, id) {
        if (mode === 'demo') {
          setDemo((d) => ({ ...d, [table]: (d[table] as { id: string }[]).filter((r) => r.id !== id) }));
          return;
        }
        const { error: e } = await supabase!.from(table).delete().eq('id', id);
        if (e) {
          setError(`Not deleted: ${e.message}`);
          return;
        }
        await reload();
      },

      async loadChat() {
        if (!meId) return [];
        if (mode === 'demo') return local.get<ChatMessage[]>(chatKey(meId), []);
        const { data: rows } = await supabase!.from('ai_messages').select('role, content, created_at').order('created_at', { ascending: false }).limit(200);
        // Newest 200, shown oldest first. A question and its answer saved before
        // December 2026 share a timestamp, so put the question first.
        return orderChat((rows ?? []) as StoredMessage[]);
      },
      async appendChat(messages, chatMode) {
        if (!meId) return;
        if (mode === 'demo') {
          local.set(chatKey(meId), [...local.get<ChatMessage[]>(chatKey(meId), []), ...messages].slice(-200));
          return;
        }
        const now = Date.now();
        const { error: e } = await supabase!
          .from('ai_messages')
          .insert(messages.map((m, i) => ({ ...m, mode: chatMode, created_at: new Date(now + i).toISOString() })));
        if (e) setError(`This chat was not saved: ${e.message}`);
      },
      async clearChat() {
        if (!meId) return;
        if (mode === 'demo') {
          local.set(chatKey(meId), []);
          return;
        }
        await supabase!.from('ai_messages').delete().eq('owner', meId);
      },
    };
  }, [mode, ready, session, meId, data, error, reload, setDemo]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useHouse(): HouseApi {
  const value = useContext(Ctx);
  if (!value) throw new Error('useHouse must be used inside <HouseProvider>');
  return value;
}

/** Today where you are, so an evening question does not count from tomorrow. */
function localDate(): string {
  const d = new Date();
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10);
}

/** Calls the Correspondent and streams its answer. */
export async function askCorrespondent(
  api: HouseApi,
  messages: ChatMessage[],
  mode: string,
  onText: (text: string) => void,
  signal?: AbortSignal,
): Promise<{ engine: string | null }> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (api.session) headers.authorization = `Bearer ${api.session.access_token}`;
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers,
    signal,
    body: JSON.stringify({ messages, mode, today: localDate(), askerId: api.meId, house: api.mode === 'demo' ? api.data : undefined }),
  });
  if (!res.ok || !res.body) {
    let msg = `The Correspondent couldn't answer (${res.status}).`;
    try {
      const j = await res.json();
      if (j.error) msg = j.error + (j.detail ? ` (${String(j.detail).slice(0, 600)})` : '');
    } catch {
      /* not JSON */
    }
    throw new Error(msg);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onText(text);
  }
  return { engine: res.headers.get('x-ai-engine') };
}
