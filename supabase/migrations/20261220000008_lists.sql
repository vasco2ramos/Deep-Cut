-- Non-geography answer lists (elements, planets, zodiac, Greek letters, languages).
-- prompt_defs with kind 'list' use param '<list>' or '<list>:<tag>'.

create table public.list_items (
  list text not null,
  key text not null,
  name_en text not null,
  name_pt text not null,
  name_it text not null,
  fam_en real,
  fam_pt real,
  fam_it real,
  alts text[] not null default '{}',
  tags text[] not null default '{}',
  primary key (list, key)
);
alter table public.list_items enable row level security;

alter table public.prompt_defs drop constraint prompt_defs_kind_check;
alter table public.prompt_defs add constraint prompt_defs_kind_check
  check (kind in ('all', 'region', 'subregion', 'north_central', 'landlocked', 'borders', 'lang', 'list'));

insert into public.prompt_defs values
('element-any', 'list', 'elements', 'Name a chemical element', 'Diz um elemento químico', 'Indica un elemento chimico'),
('element-noble', 'list', 'elements:noble', 'Name a noble gas', 'Diz um gás nobre', 'Indica un gas nobile'),
('element-halogen', 'list', 'elements:halogen', 'Name a halogen', 'Diz um halogéneo', 'Indica un alogeno'),
('element-one-letter', 'list', 'elements:onesym', 'Name an element whose symbol is a single letter', 'Diz um elemento cujo símbolo tem uma só letra', 'Indica un elemento il cui simbolo è una sola lettera'),
('planet', 'list', 'planets', 'Name a planet in the Solar System', 'Diz um planeta do Sistema Solar', 'Indica un pianeta del Sistema Solare'),
('zodiac', 'list', 'zodiac', 'Name a zodiac sign', 'Diz um signo do zodíaco', 'Indica un segno zodiacale'),
('greek-letter', 'list', 'greek', 'Name a letter of the Greek alphabet', 'Diz uma letra do alfabeto grego', 'Indica una lettera dell''alfabeto greco'),
('language', 'list', 'languages', 'Name a language', 'Diz uma língua', 'Indica una lingua');

-- Country builder skips list prompts.
create or replace function public.dc_build_country_prompts()
returns void language plpgsql security definer set search_path = '' as $$
declare
  d record;
  v_prompt uuid;
begin
  for d in select * from public.prompt_defs where kind <> 'list' loop
    insert into public.prompts (slug, category) values (d.slug, 'geography')
    on conflict (slug) do update set category = excluded.category
    returning id into v_prompt;

    insert into public.prompt_texts (prompt_id, lang, text) values
      (v_prompt, 'en', d.text_en), (v_prompt, 'pt', d.text_pt), (v_prompt, 'it', d.text_it)
    on conflict (prompt_id, lang) do update set text = excluded.text;

    delete from public.answer_names where prompt_id = v_prompt;

    insert into public.answers (prompt_id, key)
    select v_prompt, c.code
    from public.countries c
    where case d.kind
      when 'all' then true
      when 'region' then c.region = d.param
      when 'subregion' then c.subregion = d.param
      when 'north_central' then c.region = 'Americas' and c.subregion <> 'South America'
      when 'landlocked' then c.landlocked
      when 'borders' then d.param = any(c.borders)
      when 'lang' then d.param = any(c.langs)
    end
    on conflict (prompt_id, key) do nothing;

    insert into public.answer_names (answer_id, prompt_id, lang, name, is_primary, familiarity)
    select a.id, v_prompt, x.lang, x.name, x.is_primary, x.fam
    from public.answers a
    join public.countries c on c.code = a.key
    cross join lateral (
      values ('en', c.name_en, true, c.fam_en), ('pt', c.name_pt, true, c.fam_pt), ('it', c.name_it, true, c.fam_it)
      union all
      select 'xx', alt, false, null::real from unnest(c.alts) alt
    ) as x(lang, name, is_primary, fam)
    where a.prompt_id = v_prompt;
  end loop;

  perform public.dc_recompute_tiers();
end;
$$;

create or replace function public.dc_build_list_prompts()
returns void language plpgsql security definer set search_path = '' as $$
declare
  d record;
  v_prompt uuid;
  v_list text;
  v_tag text;
begin
  for d in select * from public.prompt_defs where kind = 'list' loop
    v_list := split_part(d.param, ':', 1);
    v_tag := nullif(split_part(d.param, ':', 2), '');

    insert into public.prompts (slug, category) values (d.slug, v_list)
    on conflict (slug) do update set category = excluded.category
    returning id into v_prompt;

    insert into public.prompt_texts (prompt_id, lang, text) values
      (v_prompt, 'en', d.text_en), (v_prompt, 'pt', d.text_pt), (v_prompt, 'it', d.text_it)
    on conflict (prompt_id, lang) do update set text = excluded.text;

    delete from public.answer_names where prompt_id = v_prompt;

    insert into public.answers (prompt_id, key)
    select v_prompt, li.key from public.list_items li
    where li.list = v_list and (v_tag is null or v_tag = any(li.tags))
    on conflict (prompt_id, key) do nothing;

    insert into public.answer_names (answer_id, prompt_id, lang, name, is_primary, familiarity)
    select a.id, v_prompt, x.lang, x.name, x.is_primary, x.fam
    from public.answers a
    join public.list_items li on li.list = v_list and li.key = a.key
    cross join lateral (
      values ('en', li.name_en, true, li.fam_en), ('pt', li.name_pt, true, li.fam_pt), ('it', li.name_it, true, li.fam_it)
      union all
      select 'xx', alt, false, null::real from unnest(li.alts) alt
    ) as x(lang, name, is_primary, fam)
    where a.prompt_id = v_prompt;
  end loop;

  perform public.dc_recompute_tiers();
end;
$$;

revoke execute on function public.dc_build_country_prompts() from public, anon, authenticated;
revoke execute on function public.dc_build_list_prompts() from public, anon, authenticated;
