-- Source data for country prompts. Not client-readable.
create table if not exists public.countries (
  code text primary key,
  name_en text not null,
  name_pt text not null,
  name_it text not null,
  fam_en real,
  fam_pt real,
  fam_it real,
  alts text[] not null default '{}',
  region text not null,
  subregion text,
  landlocked boolean not null,
  borders text[] not null default '{}',
  langs text[] not null default '{}'
);
alter table public.countries enable row level security;
