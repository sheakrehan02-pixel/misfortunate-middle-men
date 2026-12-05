/*
  The Correspondence Room: talk to the AI strategist.
*/

import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../../shared/types';
import { askCorrespondent, useHouse } from '../data/store';
import { Markdown } from '../ui/Markdown';
import { ProfileSetup } from '../ui/ProfileForm';

const ACTIONS: { mode: string; label: string; prompt: string }[] = [
  { mode: 'rate', label: 'Rate my profile', prompt: 'Rate my profile honestly.' },
  { mode: 'compare', label: 'Who’s ahead?', prompt: 'Who is ahead right now, and what should each of us do about it?' },
  { mode: 'ideas', label: '5 ideas for me', prompt: 'Give me 5 specific ideas I could start.' },
  { mode: 'next', label: 'What next?', prompt: 'What should I do next?' },
  { mode: 'deadlines', label: 'Prioritise deadlines', prompt: 'Prioritise my upcoming competitions and deadlines.' },
  { mode: 'gaps', label: 'Find my gaps', prompt: 'What gaps does my profile have compared with the patterns for my major?' },
  { mode: 'discover', label: 'Competitions for me', prompt: 'Which competitions or programs should I look at?' },
];

/** A question typed on the front page, waiting to be sent once we arrive. */
let pending: string | null = null;
export function queueQuestion(q: string) {
  pending = q;
}

export function Strategist() {
  const house = useHouse();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [streaming, setStreaming] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [engine, setEngine] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  const loadedFor = useRef<string | null>(null);

  // Load this person's conversation.
  useEffect(() => {
    if (!house.meId || loadedFor.current === house.meId) return;
    loadedFor.current = house.meId;
    void house.loadChat().then((m) => {
      setMessages(m);
      if (pending) {
        const q = pending;
        pending = null;
        void send(q, 'chat', m);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [house.meId]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [messages, streaming]);

  useEffect(() => () => abort.current?.abort(), []);

  async function send(text: string, mode = 'chat', base = messages) {
    const content = text.trim();
    if (!content || busy) return;
    const next: ChatMessage[] = [...base, { role: 'user', content }];
    setMessages(next);
    setDraft('');
    setBusy(true);
    setError(null);
    setStreaming('');
    abort.current = new AbortController();
    try {
      let answer = '';
      const res = await askCorrespondent(
        house,
        next,
        mode,
        (t) => {
          answer = t;
          setStreaming(t);
        },
        abort.current.signal,
      );
      setEngine(res.engine);
      const done: ChatMessage[] = [...next, { role: 'assistant', content: answer || '_(no answer)_' }];
      setMessages(done);
      void house.appendChat(done.slice(-2), mode);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message);
      setMessages(base);
      setDraft(content);
    } finally {
      setStreaming('');
      setBusy(false);
    }
  }

  async function clear() {
    abort.current?.abort();
    await house.clearChat();
    setMessages([]);
    setError(null);
  }

  const first = house.me?.display_name || 'there';

  return (
    <div className="strategist">
      {editingProfile && (
        <div className="profile-pop">
          <ProfileSetup onDone={() => setEditingProfile(false)} />
          <button type="button" className="link" onClick={() => setEditingProfile(false)}>
            Close
          </button>
        </div>
      )}
      <div className="letters" ref={scroller} aria-live="polite">
        {messages.length === 0 && !busy && (
          <div className="letter letter--ai letter--welcome">
            <p className="letter__from">From the Correspondent</p>
            <p>
              Dear {first}, I’ve read every room of the house: your extracurriculars, competitions and accomplishments, and your friend’s. I also know the
              patterns across a few hundred anonymous STEM profiles. Ask me for ideas, an honest rating, or who’s ahead.
            </p>
            <p className="letter__small">I won’t make up statistics or deadlines, and I don’t predict admissions.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'letter letter--you' : 'letter letter--ai'}>
            {m.role === 'assistant' && <p className="letter__from">The Correspondent</p>}
            {m.role === 'assistant' ? <Markdown text={m.content} /> : <p>{m.content}</p>}
          </div>
        ))}
        {busy && (
          <div className="letter letter--ai">
            <p className="letter__from">The Correspondent {streaming ? 'writes…' : 'is reading the files…'}</p>
            {streaming ? <Markdown text={streaming} /> : <p className="typing" aria-label="Thinking">▍</p>}
          </div>
        )}
      </div>

      {error && (
        <p className="ai-error" role="alert">
          {error}
        </p>
      )}

      <div className="actions" role="group" aria-label="Quick requests">
        {ACTIONS.map((a) => (
          <button key={a.mode} type="button" className="chip" disabled={busy} onClick={() => void send(a.prompt, a.mode)}>
            {a.label}
          </button>
        ))}
      </div>

      <form
        className="compose"
        onSubmit={(e) => {
          e.preventDefault();
          void send(draft);
        }}
      >
        <textarea
          value={draft}
          rows={2}
          placeholder="Write to the Correspondent… e.g. “Is my research strong enough for ISEF?”"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send(draft);
            }
          }}
          aria-label="Your message"
        />
        {busy ? (
          <button type="button" className="btn" onClick={() => abort.current?.abort()}>
            Stop
          </button>
        ) : (
          <button type="submit" className="btn btn--ink" disabled={!draft.trim()}>
            Send
          </button>
        )}
      </form>

      <p className="ai-foot">
        <span>
          Uses your house data and private pattern stats{engine ? ` · answered by ${engine.replace(/^(\w+):/, '$1 ')}` : ''}
        </span>
        <span className="ai-foot__links">
          <button type="button" className="link" onClick={() => setEditingProfile((v) => !v)}>
            Edit what it knows about you
          </button>
          {messages.length > 0 && (
            <button type="button" className="link" onClick={() => void clear()}>
              Clear conversation
            </button>
          )}
        </span>
      </p>
    </div>
  );
}
