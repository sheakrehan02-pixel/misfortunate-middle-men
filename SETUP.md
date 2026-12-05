# Setting up Misfortunate Middle Men

Everything here is on free tiers. It takes about 20 minutes, once.

Until you finish, the live site runs in **demo mode**: sample data, saved in the browser only, and the AI turned off on the live site so strangers can't use up your quota.

---

## 1. Supabase: the shared database and the two logins

1. Create a free project at <https://supabase.com> and name it whatever you like.
2. **SQL Editor → New query**: paste all of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   This creates the tables, the security rules (you both read everything, but each of you edits only your own items), and the private table for the profile dataset.
3. **Authentication → Users → Add user → Create new user**: create one user for Rehan and one for Vihaan, each with an email and password. Tick *Auto confirm*.
4. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up". Now only the two of you can ever get in.
5. **Project Settings → API**: note the **Project URL**, the **anon / publishable** key, and the **service_role / secret** key.
   The service_role key is a master key. It only ever goes into Vercel's server settings, never into the code.

## 2. The free AI keys

- **Gemini** (main engine): <https://aistudio.google.com/apikey> → *Create API key*. No card needed.
- **Groq** (backup engine, optional but recommended): <https://console.groq.com/keys> → *Create API Key*.

The site tries Gemini Flash, then Gemini Flash-Lite (a separate free quota), then Groq. You can check your live free limits at <https://aistudio.google.com/rate-limit> and <https://console.groq.com/settings/limits>.

> Note: on Gemini's free tier, Google may use prompts to improve its products. Groq's free tier doesn't train on your data.

## 3. Vercel: environment variables

In your Vercel project, go to **Settings → Environment Variables** and add:

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon / publishable key |
| `SUPABASE_URL` | Supabase Project URL (same again, for the server) |
| `SUPABASE_ANON_KEY` | anon / publishable key (same again) |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key (**server only**) |
| `GEMINI_API_KEY` | your Gemini key |
| `GROQ_API_KEY` | your Groq key (optional) |

Optional model overrides (defaults shown): `GEMINI_MODEL=gemini-flash-latest`, `GEMINI_FALLBACK_MODEL=gemini-flash-lite-latest`, `GROQ_MODEL=openai/gpt-oss-120b`.

Then **Deployments → ⋯ → Redeploy**.

## 4. Load the profile dataset (private)

Your Applica CSVs are **not** in the repo (they're git-ignored) and never reach the browser. You upload them once, from your own computer, into the server-only `corpus_profiles` table:

```bash
npm install
SUPABASE_URL="https://YOUR-PROJECT.supabase.co" \
SUPABASE_SERVICE_ROLE_KEY="YOUR-SERVICE-ROLE-KEY" \
node scripts/build-corpus.ts path/to/applica-physics-profiles.csv path/to/applica-med-profiles.csv --upload
```

(Needs Node 22.18 or newer.) The script keeps only the major, extracurriculars and awards. It drops demographics, test scores and acceptances on purpose, removes duplicate posts, and prints how many profiles it kept (429 from your two files). Run it again whenever you get new CSVs.

## 5. First visit

Open the site and enter any room. Sign in, fill in your profile (name, grade, intended major, interests, goals), and the Correspondent reads it before every answer.

---

## Running it on your own computer

```bash
npm install
cp .env.example .env.local   # fill in what you have; leave Supabase blank for demo mode
node scripts/build-corpus.ts physics.csv med.csv   # builds the local pattern file
npm run dev
```

With no keys at all, set `AI_PROVIDER=mock` in `.env.local` to test the AI plumbing with a fake engine.

## What lives where

```
api/ai.ts             Vercel function: POST /api/ai
server/handler.ts     auth, rate limit, loads data, streams the answer
server/context.ts     what the AI is told (rules, both profiles, scoreboard, patterns, catalog)
server/providers.ts   Gemini → Gemini-Lite → Groq fallback
shared/patterns.ts    keyword pattern stats over the private dataset
shared/catalog.ts     hand-checked competitions & programs (official links)
shared/scoring.ts     the scoreboard rule
src/rooms/*           the five rooms' interfaces
supabase/schema.sql   database + security rules
scripts/build-corpus.ts  CSV → private dataset
```
