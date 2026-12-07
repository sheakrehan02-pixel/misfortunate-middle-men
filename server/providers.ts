/*
  The free AI engines, tried in order:
    1. Gemini (Google AI Studio free tier): strongest, large context
    2. a lighter Gemini model (separate free quota)
    3. Groq (free tier): fast backup with a small daily token budget,
       so it gets a compact prompt

  Falls through to the next engine on rate limits (429), server errors or
  timeouts, but only before any text has been streamed.
*/

import type { ChatMessage } from '../shared/types.js';

export interface Engine {
  name: string;
  /** Use the compact prompt (small token budget). */
  compact: boolean;
  stream: (system: string, messages: ChatMessage[], signal: AbortSignal) => Promise<AsyncIterable<string>>;
}

class SkipError extends Error {}

async function* sse(res: Response): AsyncIterable<string> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line.startsWith('data:')) yield line.slice(5).trim();
    }
  }
}

async function check(res: Response, who: string) {
  if (res.ok) return;
  const body = (await res.text().catch(() => '')).slice(0, 300);
  if (res.status === 429 || res.status >= 500 || res.status === 404) throw new SkipError(`${who} ${res.status}: ${body}`);
  throw new Error(`${who} ${res.status}: ${body}`);
}

/** Gemini 2.x takes a token budget; Gemini 3 and later take a level. */
function thinkingFor(model: string): Record<string, unknown> {
  return /gemini-(1|2)\./.test(model) ? { thinkingBudget: 1024 } : { thinkingLevel: 'low' };
}

function gemini(model: string, key: string): Engine {
  return {
    name: `gemini:${model}`,
    compact: false,
    async stream(system, messages, signal) {
      const call = (thinking: boolean) =>
        fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
          method: 'POST',
          signal,
          headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
            generationConfig: {
              temperature: 0.7,
              // Thinking models spend part of this budget reasoning before they write,
              // so it must be generous or answers stop halfway.
              maxOutputTokens: 16384,
              // Thinking models send no text until they finish reasoning; on a big
              // prompt that can take longer than the whole Vercel time limit. Keep
              // the reasoning short so the first words arrive quickly.
              ...(thinking ? { thinkingConfig: thinkingFor(model) } : {}),
            },
          }),
        });
      let res = await call(true);
      // A model that rejects the thinking setting (400) gets a second try without it.
      if (res.status === 400) {
        const body = await res.text().catch(() => '');
        res = /thinking/i.test(body) ? await call(false) : new Response(body, { status: 400 });
      }
      await check(res, 'Gemini');
      return (async function* () {
        for await (const data of sse(res)) {
          try {
            const json = JSON.parse(data);
            const cand = json.candidates?.[0];
            for (const part of cand?.content?.parts ?? []) {
              if (part.text && !part.thought) yield part.text as string;
            }
            if (cand?.finishReason === 'MAX_TOKENS') yield '\n\n_(I ran out of room. Ask me to continue.)_';
          } catch {
            /* keep-alive or partial line */
          }
        }
      })();
    },
  };
}

function groq(model: string, key: string): Engine {
  return {
    name: `groq:${model}`,
    compact: true,
    async stream(system, messages, signal) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        signal,
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          stream: true,
          temperature: 0.7,
          max_completion_tokens: 4096,
          messages: [{ role: 'system', content: system }, ...messages.slice(-6)],
        }),
      });
      await check(res, 'Groq');
      return (async function* () {
        for await (const data of sse(res)) {
          if (data === '[DONE]') return;
          try {
            const choice = JSON.parse(data).choices?.[0];
            if (choice?.delta?.content) yield choice.delta.content as string;
            if (choice?.finish_reason === 'length') yield '\n\n_(I ran out of room. Ask me to continue.)_';
          } catch {
            /* ignore */
          }
        }
      })();
    },
  };
}

/** Local-only fake engine so the plumbing can be tested without keys. */
function mock(): Engine {
  return {
    name: 'mock',
    compact: false,
    async stream(system, messages) {
      const asker = /## (.+) \(THE ASKER\)/.exec(system)?.[1] ?? 'you';
      const n = /n=(\d+)/.exec(system)?.[1];
      const task = /# TASK FOR THIS MESSAGE\n([^\n]+)/.exec(system)?.[1] ?? '';
      const text = `**[mock engine: no AI key configured]**\n\nHi ${asker}, the request reached the server with your full context.\n\n- Last message: “${messages.at(-1)?.content.slice(0, 120)}”\n- Task: ${task.slice(0, 90)}…\n- Pattern dataset: ${n ? `${n} profiles loaded` : 'not loaded'}\n\nAdd \`GEMINI_API_KEY\` to get real answers.`;
      return (async function* () {
        for (const word of text.split(/(?<=\s)/)) {
          await new Promise((r) => setTimeout(r, 8));
          yield word;
        }
      })();
    },
  };
}

export function engines(env: Record<string, string | undefined>): Engine[] {
  if (env.AI_PROVIDER === 'mock') return [mock()];
  const list: Engine[] = [];
  if (env.GEMINI_API_KEY) {
    // Google renames models often, and each model has its own free quota.
    // A retired or unknown name fails instantly (404), so a few spares cost
    // nothing and keep the house answering. Override with GEMINI_MODEL.
    const models = [
      env.GEMINI_MODEL,
      'gemini-3.5-flash',
      'gemini-flash-latest',
      'gemini-2.5-flash',
      env.GEMINI_FALLBACK_MODEL,
      'gemini-3.5-flash-lite',
      'gemini-flash-lite-latest',
    ].filter((m, i, all): m is string => Boolean(m) && all.indexOf(m) === i);
    for (const m of models) list.push(gemini(m, env.GEMINI_API_KEY));
  }
  if (env.GROQ_API_KEY) list.push(groq(env.GROQ_MODEL || 'openai/gpt-oss-120b', env.GROQ_API_KEY));
  return list;
}

/** How long one engine may take to send its first words before we try the next. */
const FIRST_WORDS_MS = 90_000;

/**
 * Try each engine until one starts streaming. Returns the engine used and
 * an iterator that already has its first chunk ready (so failures that
 * happen before any output can still fall through).
 *
 * Each engine gets its own deadline for the first words, so one slow or
 * stuck engine can't use up the whole request and stop the backups from
 * being tried. The outer signal still ends everything (Vercel's time limit).
 */
export async function startStream(
  list: Engine[],
  buildSystem: (compact: boolean) => string,
  messages: ChatMessage[],
  signal: AbortSignal,
): Promise<{ engine: Engine; chunks: AsyncIterable<string> }> {
  const errors: string[] = [];
  const queue = [...list];
  while (queue.length) {
    const engine = queue.shift()!;
    if (signal.aborted) break;
    const own = new AbortController();
    const forward = () => own.abort();
    signal.addEventListener('abort', forward, { once: true });
    let slow = false;
    const timer = setTimeout(() => {
      slow = true;
      own.abort();
    }, FIRST_WORDS_MS);
    try {
      const it = (await engine.stream(buildSystem(engine.compact), messages, own.signal))[Symbol.asyncIterator]();
      const first = await it.next();
      clearTimeout(timer);
      if (first.done) throw new SkipError(`${engine.name} returned nothing`);
      return {
        engine,
        chunks: (async function* () {
          try {
            yield first.value;
            for (;;) {
              const next = await it.next();
              if (next.done) return;
              yield next.value;
            }
          } finally {
            signal.removeEventListener('abort', forward);
          }
        })(),
      };
    } catch (err) {
      clearTimeout(timer);
      signal.removeEventListener('abort', forward);
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(slow ? `${engine.name} timed out (no answer within ${FIRST_WORDS_MS / 1000}s)` : `${engine.name}: ${msg}`);
      // A slow provider is usually slow for all its models, so try the
      // other providers (e.g. Groq) next, before its remaining models.
      if (slow) {
        const provider = engine.name.split(':')[0];
        queue.sort((a, b) => Number(a.name.startsWith(provider + ':')) - Number(b.name.startsWith(provider + ':')));
      }
      // otherwise fall through to the next engine
    }
  }
  throw new Error(errors.join(' | ') || 'No AI engine configured');
}
