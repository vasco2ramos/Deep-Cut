-- Deep Cut: initial schema
-- All tables have RLS on with no client policies. Clients only call the
-- SECURITY DEFINER functions in 20261220000002_game.sql, so answer lists
-- never leave the database.

create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;
create extension if not exists fuzzystrmatch with schema extensions;

-- Normalise text for matching: lowercase, no accents, alphanumerics only,
-- leading articles in EN/PT/IT dropped.
create or replace function public.dc_norm(t text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select btrim(regexp_replace(
           regexp_replace(
             regexp_replace(lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(t, ''))),
               '[^a-z0-9]+', ' ', 'g'),
             '^\s*(the|o|a|os|as|il|lo|la|i|gli|le|l)\s+', ''),
           '\s+', ' ', 'g'));
$$;

create table public.languages (
  code text primary key,
  name text not null
);
insert into public.languages values ('en', 'English'), ('pt', 'Português'), ('it', 'Italiano');

create table public.prompts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null,
  status text not null default 'live' check (status in ('draft', 'live', 'retired')),
  timer_s int not null default 25,
  created_at timestamptz not null default now()
);

create table public.prompt_texts (
  prompt_id uuid not null references public.prompts on delete cascade,
  lang text not null references public.languages,
  text text not null,
  primary key (prompt_id, lang)
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references public.prompts on delete cascade,
  key text not null,
  unique (prompt_id, key)
);

-- lang 'xx' = alias accepted as an exact match in any language (codes, native names)
create table public.answer_names (
  id bigint generated always as identity primary key,
  answer_id uuid not null references public.answers on delete cascade,
  prompt_id uuid not null references public.prompts on delete cascade,
  lang text not null,
  name text not null,
  is_primary boolean not null default false,
  familiarity real,
  norm text generated always as (public.dc_norm(name)) stored
);
create index answer_names_prompt_norm on public.answer_names (prompt_id, norm);
create index answer_names_trgm on public.answer_names using gin (norm extensions.gin_trgm_ops);
create index answer_names_answer on public.answer_names (answer_id);

-- Rarity tier per answer and language: 1 (most common) .. 5 (rarest)
create table public.answer_tiers (
  answer_id uuid not null references public.answers on delete cascade,
  lang text not null references public.languages,
  tier smallint not null check (tier between 1 and 5),
  primary key (answer_id, lang)
);

create table public.answer_stats (
  answer_id uuid primary key references public.answers on delete cascade,
  picks int not null default 0
);

create table public.daily_sets (
  day date primary key,
  prompt_ids uuid[] not null
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  lang text not null default 'en' references public.languages
);

create table public.daily_plays (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null,
  day date not null,
  lang text not null references public.languages,
  created_at timestamptz not null default now(),
  unique (player_id, day)
);

create table public.play_prompts (
  play_id uuid not null references public.daily_plays on delete cascade,
  idx smallint not null,
  prompt_id uuid not null references public.prompts,
  opened_at timestamptz,
  primary key (play_id, idx)
);

create table public.submissions (
  id bigint generated always as identity primary key,
  play_id uuid references public.daily_plays on delete cascade,
  idx smallint,
  round_id uuid,
  player_id uuid not null,
  prompt_id uuid not null references public.prompts,
  lang text not null,
  raw_text text not null,
  answer_id uuid references public.answers,
  matched_name text,
  tier smallint,
  points int not null default 0,
  outcome text not null check (outcome in ('scored', 'no_match', 'late', 'duplicate', 'empty')),
  created_at timestamptz not null default now()
);
create unique index submissions_one_per_prompt on public.submissions (play_id, idx) where play_id is not null;
create index submissions_unmatched on public.submissions (prompt_id) where answer_id is null;

-- Party mode (M2). Created now so the schema is stable.
create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_secret uuid not null default gen_random_uuid(),
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'finished')),
  created_at timestamptz not null default now()
);

create table public.room_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms on delete cascade,
  player_id uuid not null,
  nickname text not null,
  lang text not null references public.languages,
  score int not null default 0,
  joined_at timestamptz not null default now(),
  unique (room_id, player_id)
);

create table public.room_rounds (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms on delete cascade,
  n smallint not null,
  prompt_id uuid not null references public.prompts,
  ends_at timestamptz not null,
  revealed boolean not null default false,
  unique (room_id, n)
);

do $$
declare t text;
begin
  foreach t in array array['languages','prompts','prompt_texts','answers','answer_names','answer_tiers',
    'answer_stats','daily_sets','profiles','daily_plays','play_prompts','submissions','rooms','room_players','room_rounds']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- The only client-readable table: the language list.
create policy "languages are public" on public.languages for select using (true);
-- Signed-in users can read and update their own profile.
create policy "own profile read" on public.profiles for select using ((select auth.uid()) = id);
create policy "own profile write" on public.profiles for update using ((select auth.uid()) = id);
