-- Country prompts in EN/PT/IT, built from public.countries.
-- Re-runnable: dc_build_country_prompts() upserts prompts and rebuilds their answers.

create table public.prompt_defs (
  slug text primary key,
  kind text not null check (kind in ('all', 'region', 'subregion', 'north_central', 'landlocked', 'borders', 'lang')),
  param text,
  text_en text not null,
  text_pt text not null,
  text_it text not null
);
alter table public.prompt_defs enable row level security;

create or replace function public.dc_build_country_prompts()
returns void language plpgsql security definer set search_path = '' as $$
declare
  d record;
  v_prompt uuid;
begin
  for d in select * from public.prompt_defs loop
    insert into public.prompts (slug, category) values (d.slug, 'geography')
    on conflict (slug) do update set category = excluded.category
    returning id into v_prompt;

    insert into public.prompt_texts (prompt_id, lang, text) values
      (v_prompt, 'en', d.text_en), (v_prompt, 'pt', d.text_pt), (v_prompt, 'it', d.text_it)
    on conflict (prompt_id, lang) do update set text = excluded.text;

    -- Rebuild names; answers keep their ids so stats and submissions survive.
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

revoke execute on function public.dc_build_country_prompts() from public, anon, authenticated;
