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

## 4. Load the AI's private datasets

Two CSVs feed the AI. Neither is in the repo (`*.csv` and `data/` are git-ignored) and neither ever reaches the browser:

- **Student profiles** (`r_collegeresults_STEM_ECs_awards_competitions.csv`): the script keeps only intended major, ECs, awards and competitions. It drops demographics, income, location, hooks, scores, admissions decisions and post links, so nothing traces back to a person. The AI uses it for counted patterns ("X% of N profiles").
- **Opportunity database** (`Capplicas_Database_-_capplica-programs-….csv`, ~1,140 programs, internships and competitions, made public by Capplica's founder): the AI recommends from it by name with the official link.

First make sure the `program_catalog` table exists. Re-running `supabase/schema.sql` in the SQL Editor is safe. Then, from the project folder on your computer (zsh):

```bash
npm install
read "SUPABASE_URL?Supabase Project URL: "; export SUPABASE_URL
read -s "SUPABASE_SERVICE_ROLE_KEY?Service role key: "; export SUPABASE_SERVICE_ROLE_KEY; echo
node scripts/build-corpus.ts path/to/r_collegeresults….csv path/to/Capplicas_Database….csv --upload
unset SUPABASE_URL SUPABASE_SERVICE_ROLE_KEY
```

(Needs Node 22.18 or newer.) Expect about 2,436 profiles and 1,141 opportunities. Re-running replaces the old rows. The AI picks up new data within about 10 minutes.

## 5. First visit

Open the site and enter any room. Sign in, fill in your profile (name, grade, intended major, interests, goals), and the Correspondent reads it before every answer.

---

## Running it on your own computer

```bash
npm install
cp .env.example .env.local   # fill in what you have; leave Supabase blank for demo mode
node scripts/build-corpus.ts profiles.csv programs.csv   # builds the local data files
npm run dev
```

With no keys at all, set `AI_PROVIDER=mock` in `.env.local` to test the AI plumbing with a fake engine.

## What lives where

```
api/ai.ts             Vercel function: POST /api/ai
server/handler.ts     auth, rate limit, loads data, streams the answer
server/context.ts     what the AI is told (rules, both profiles, scoreboard, patterns, catalog)
server/providers.ts   Gemini → Gemini-Lite → Groq fallback
shared/patterns.ts    keyword pattern stats over the private profile dataset
shared/programs.ts    keyword matching over the private opportunity database
shared/catalog.ts     hand-checked competitions & programs (official links)
shared/scoring.ts     the scoreboard rule
src/rooms/*           the five rooms' interfaces
supabase/schema.sql   database + security rules
scripts/build-corpus.ts  CSVs → private datasets (strips personal details)
```
