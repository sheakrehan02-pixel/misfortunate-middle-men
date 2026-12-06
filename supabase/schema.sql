-- Misfortunate Middle Men: database schema.
-- Paste this whole file into Supabase -> SQL Editor -> New query -> Run.
-- It is safe to run more than once.

-- ---------------------------------------------------------------
-- People
-- ---------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  grade int,
  school text default '',
  intended_major text default '',
  interests text default '',
  goals text default '',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Extracurriculars (the Workshop)
-- ---------------------------------------------------------------
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  category text not null default 'other',
  role text default '',
  description text default '',
  status text not null default 'active',
  start_date date,
  end_date date,
  hours_per_week numeric,
  milestones jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Competitions (the Observatory)
-- ---------------------------------------------------------------
create table if not exists public.competitions (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  category text not null default 'other',
  date date,
  registration text not null default 'not-registered',
  progress text default '',
  result text default '',
  level text not null default 'none',
  notes text default '',
  catalog_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Accomplishments (the Archive)
-- ---------------------------------------------------------------
create table if not exists public.accomplishments (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  kind text not null default 'award',
  level text not null default 'none',
  date date,
  description text default '',
  evidence_url text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Conversations with the Correspondent (private to each person)
-- ---------------------------------------------------------------
create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  mode text default 'chat',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- The private profile dataset the AI learns patterns from.
-- Only the server (service role key) can read it. Never exposed to the browser.
-- ---------------------------------------------------------------
create table if not exists public.corpus_profiles (
  id text primary key,
  source text not null,
  major text not null,
  major_group text not null,
  extracurriculars text[] not null default '{}',
  awards text[] not null default '{}'
);

-- ---------------------------------------------------------------
-- The private program database the AI recommends from.
-- Server-only, like corpus_profiles.
-- ---------------------------------------------------------------
create table if not exists public.program_catalog (
  id text primary key,
  name text not null,
  institution text default '',
  org_type text default '',
  type text default '',
  subject text default '',
  price text default '',
  state text default '',
  location text default '',
  eligibility text default '',
  season text default '',
  url text default '',
  summary text default ''
);

-- ---------------------------------------------------------------
-- Row level security
--   * both of you can READ everything the two of you track (it's a shared HQ)
--   * each of you can only WRITE your own rows
--   * AI chats are private to their owner
--   * the corpus is server-only
-- ---------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.activities enable row level security;
alter table public.competitions enable row level security;
alter table public.accomplishments enable row level security;
alter table public.ai_messages enable row level security;
alter table public.corpus_profiles enable row level security;
alter table public.program_catalog enable row level security;

do $$
declare t text;
begin
  foreach t in array array['activities', 'competitions', 'accomplishments'] loop
    execute format('drop policy if exists "read shared" on public.%I', t);
    execute format('create policy "read shared" on public.%I for select to authenticated using (true)', t);
    execute format('drop policy if exists "write own" on public.%I', t);
    execute format(
      'create policy "write own" on public.%I for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid())',
      t
    );
  end loop;
end $$;

drop policy if exists "read shared" on public.profiles;
create policy "read shared" on public.profiles for select to authenticated using (true);
drop policy if exists "write own" on public.profiles;
create policy "write own" on public.profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "own chats" on public.ai_messages;
create policy "own chats" on public.ai_messages for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());

-- corpus_profiles and program_catalog intentionally have no policies: RLS on + no policy = no browser access.

create index if not exists activities_owner_idx on public.activities (owner);
create index if not exists competitions_owner_idx on public.competitions (owner);
create index if not exists accomplishments_owner_idx on public.accomplishments (owner);
create index if not exists ai_messages_owner_idx on public.ai_messages (owner, created_at);

-- Live updates: when one of you logs something, the other's screen refreshes.
do $$
declare t text;
begin
  foreach t in array array['profiles', 'activities', 'competitions', 'accomplishments'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
