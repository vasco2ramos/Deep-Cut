-- More question types: country subsets from online sources, capitals, 2028 Olympic sports.
-- Sources (checked 2026-12-20):
--   Olympic hosts: en.wikipedia.org/wiki/List_of_Olympic_Games_host_cities
--   World Cup hosts and winners: en.wikipedia.org/wiki/FIFA_World_Cup_hosts
--   EU members and euro users: en.wikipedia.org/wiki/Member_state_of_the_European_Union
--   2028 sports: en.wikipedia.org/wiki/2028_Summer_Olympics

alter table public.prompt_defs add column extra_alts jsonb not null default '{}';
alter table public.prompt_defs drop constraint prompt_defs_kind_check;
alter table public.prompt_defs add constraint prompt_defs_kind_check
  check (kind in ('all', 'region', 'subregion', 'north_central', 'landlocked', 'borders', 'lang', 'codes', 'list'));

-- 'codes' = an explicit list of country codes; extra_alts = names accepted only for this prompt
-- (e.g. "England" for the UK in World Cup questions).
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
      when 'codes' then c.code = any(string_to_array(d.param, ','))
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
      union all
      select 'xx', e.alt, false, null::real
      from jsonb_array_elements_text(coalesce(d.extra_alts -> c.code, '[]'::jsonb)) as e(alt)
    ) as x(lang, name, is_primary, fam)
    where a.prompt_id = v_prompt;
  end loop;

  perform public.dc_recompute_tiers();
end;
$$;
revoke execute on function public.dc_build_country_prompts() from public, anon, authenticated;
