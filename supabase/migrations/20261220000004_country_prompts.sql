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

insert into public.prompt_defs values
('country-any', 'all', null, 'Name a country', 'Diz um país', 'Indica un paese'),
('country-europe', 'region', 'Europe', 'Name a country in Europe', 'Diz um país da Europa', 'Indica un paese europeo'),
('country-africa', 'region', 'Africa', 'Name a country in Africa', 'Diz um país de África', 'Indica un paese africano'),
('country-asia', 'region', 'Asia', 'Name a country in Asia', 'Diz um país da Ásia', 'Indica un paese asiatico'),
('country-oceania', 'region', 'Oceania', 'Name a country in Oceania', 'Diz um país da Oceânia', 'Indica un paese dell''Oceania'),
('country-south-america', 'subregion', 'South America', 'Name a country in South America', 'Diz um país da América do Sul', 'Indica un paese del Sud America'),
('country-caribbean', 'subregion', 'Caribbean', 'Name a Caribbean country', 'Diz um país das Caraíbas', 'Indica un paese dei Caraibi'),
('country-north-central-america', 'north_central', null, 'Name a country in North or Central America or the Caribbean', 'Diz um país da América do Norte, da América Central ou das Caraíbas', 'Indica un paese del Nord America, del Centro America o dei Caraibi'),
('country-landlocked', 'landlocked', null, 'Name a country with no coastline', 'Diz um país sem acesso ao mar', 'Indica un paese senza sbocco sul mare'),
('borders-germany', 'borders', 'DEU', 'Name a country that borders Germany', 'Diz um país que faz fronteira com a Alemanha', 'Indica un paese che confina con la Germania'),
('borders-france', 'borders', 'FRA', 'Name a country that borders France', 'Diz um país que faz fronteira com a França', 'Indica un paese che confina con la Francia'),
('borders-austria', 'borders', 'AUT', 'Name a country that borders Austria', 'Diz um país que faz fronteira com a Áustria', 'Indica un paese che confina con l''Austria'),
('borders-brazil', 'borders', 'BRA', 'Name a country that borders Brazil', 'Diz um país que faz fronteira com o Brasil', 'Indica un paese che confina con il Brasile'),
('borders-china', 'borders', 'CHN', 'Name a country that borders China', 'Diz um país que faz fronteira com a China', 'Indica un paese che confina con la Cina'),
('borders-russia', 'borders', 'RUS', 'Name a country that borders Russia', 'Diz um país que faz fronteira com a Rússia', 'Indica un paese che confina con la Russia'),
('borders-turkey', 'borders', 'TUR', 'Name a country that borders Turkey', 'Diz um país que faz fronteira com a Turquia', 'Indica un paese che confina con la Turchia'),
('borders-dr-congo', 'borders', 'COD', 'Name a country that borders the DR Congo', 'Diz um país que faz fronteira com a RD Congo', 'Indica un paese che confina con la Repubblica Democratica del Congo'),
('lang-spanish', 'lang', 'spa', 'Name a country where Spanish is an official language', 'Diz um país onde o espanhol é língua oficial', 'Indica un paese in cui lo spagnolo è lingua ufficiale'),
('lang-portuguese', 'lang', 'por', 'Name a country where Portuguese is an official language', 'Diz um país onde o português é língua oficial', 'Indica un paese in cui il portoghese è lingua ufficiale'),
('lang-french', 'lang', 'fra', 'Name a country where French is an official language', 'Diz um país onde o francês é língua oficial', 'Indica un paese in cui il francese è lingua ufficiale'),
('lang-arabic', 'lang', 'ara', 'Name a country where Arabic is an official language', 'Diz um país onde o árabe é língua oficial', 'Indica un paese in cui l''arabo è lingua ufficiale'),
('lang-english', 'lang', 'eng', 'Name a country where English is an official language', 'Diz um país onde o inglês é língua oficial', 'Indica un paese in cui l''inglese è lingua ufficiale');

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

select public.dc_build_country_prompts();
