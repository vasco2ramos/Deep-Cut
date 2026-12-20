-- Many more prompts so games repeat less.
-- 1. An importer for list payloads (used for the big hand-written lists).
-- 2. Prompts derived from data already loaded: subregions, more borders, landlocked by
--    continent, capitals by subregion, element groups.

create extension if not exists http with schema extensions;

-- Lists roll up into a handful of categories so the home page stays tidy.
create table if not exists public.list_categories (list text primary key, category text not null);
alter table public.list_categories enable row level security;
insert into public.list_categories values
 ('animals','nature'),('trees','nature'),('flowers','nature'),('dinosaurs','nature'),
 ('fruits','food'),('vegetables','food'),('spices','food'),('pasta','food'),('cheeses','food'),
 ('composers','arts'),('painters','arts'),('instruments','arts'),('colours','arts'),
 ('gods','myth'),('greek','myth'),('zodiac','myth'),
 ('sports','sport'),('olympic_sports','sport'),('cars','sport'),
 ('water','places'),('mountains','places'),('islands','places'),('wonders','places'),('us_states','places'),
 ('it_regions','places'),('pt_districts','places'),('es_regions','places'),('br_states','places'),('de_states','places'),('ca_provinces','places'),
 ('elements','science'),('planets','science'),('moons','science'),('dwarf_planets','science'),('body','science'),('gems','science')
on conflict (list) do update set category = excluded.category;

create or replace function public.dc_build_list_prompts()
returns void language plpgsql security definer set search_path = '' as $$
declare
  d record;
  v_prompt uuid;
  v_list text;
  v_tag text;
  v_cat text;
begin
  for d in select * from public.prompt_defs where kind = 'list' loop
    v_list := split_part(d.param, ':', 1);
    v_tag := nullif(split_part(d.param, ':', 2), '');
    select coalesce((select category from public.list_categories where list = v_list), v_list) into v_cat;

    insert into public.prompts (slug, category) values (d.slug, v_cat)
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
revoke execute on function public.dc_build_list_prompts() from public, anon, authenticated;

-- Upsert list items and prompt definitions from a JSON payload, then rebuild prompts.
-- Payload: {"items": [[list,key,en,pt,it,fam_en,fam_pt,fam_it,[alts],[tags]], ...],
--           "prompts": [[slug,kind,param,en,pt,it], ...]}
create or replace function public.dc_import_lists(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare n_items int; n_prompts int;
begin
  insert into public.list_items (list, key, name_en, name_pt, name_it, fam_en, fam_pt, fam_it, alts, tags)
  select e->>0, e->>1, e->>2, e->>3, e->>4, (e->>5)::real, (e->>6)::real, (e->>7)::real,
         array(select jsonb_array_elements_text(e->8)), array(select jsonb_array_elements_text(e->9))
  from jsonb_array_elements(p->'items') e
  on conflict (list, key) do update set name_en = excluded.name_en, name_pt = excluded.name_pt, name_it = excluded.name_it,
    fam_en = excluded.fam_en, fam_pt = excluded.fam_pt, fam_it = excluded.fam_it, alts = excluded.alts, tags = excluded.tags;
  get diagnostics n_items = row_count;

  insert into public.prompt_defs (slug, kind, param, text_en, text_pt, text_it)
  select e->>0, e->>1, e->>2, e->>3, e->>4, e->>5 from jsonb_array_elements(p->'prompts') e
  on conflict (slug) do update set kind = excluded.kind, param = excluded.param,
    text_en = excluded.text_en, text_pt = excluded.text_pt, text_it = excluded.text_it;
  get diagnostics n_prompts = row_count;

  -- Homonyms inflate familiarity; cap PT/IT at one point above English.
  update public.list_items set fam_pt = least(fam_pt, fam_en + 1.0), fam_it = least(fam_it, fam_en + 1.0);
  perform public.dc_build_list_prompts();
  return jsonb_build_object('items', n_items, 'prompts', n_prompts);
end;
$$;
revoke execute on function public.dc_import_lists(jsonb) from public, anon, authenticated;

-- Element groups
update public.list_items set tags = tags || array['alkali'] where list = 'elements' and key in ('Li','Na','K','Rb','Cs','Fr') and not 'alkali' = any(tags);
update public.list_items set tags = tags || array['alkaline'] where list = 'elements' and key in ('Be','Mg','Ca','Sr','Ba','Ra') and not 'alkaline' = any(tags);
update public.list_items set tags = tags || array['gas'] where list = 'elements' and key in ('H','He','N','O','F','Ne','Cl','Ar','Kr','Xe','Rn') and not 'gas' = any(tags);
update public.list_items set tags = tags || array['precious'] where list = 'elements' and key in ('Au','Ag','Pt','Pd','Rh','Ir','Os','Ru') and not 'precious' = any(tags);
update public.list_items set tags = tags || array['lanthanide'] where list = 'elements' and key in ('La','Ce','Pr','Nd','Pm','Sm','Eu','Gd','Tb','Dy','Ho','Er','Tm','Yb','Lu') and not 'lanthanide' = any(tags);
update public.list_items set tags = tags || array['actinide'] where list = 'elements' and key in ('Ac','Th','Pa','U','Np','Pu','Am','Cm','Bk','Cf','Es','Fm','Md','No','Lr') and not 'actinide' = any(tags);
update public.list_items set tags = tags || array['place'] where list = 'elements' and key in ('Am','Bk','Cf','Ds','Db','Eu','Fr','Ga','Ge','Hf','Ho','Lv','Lu','Mg','Mc','Nh','Po','Re','Ru','Sc','Sr','Ts','Tm','Yb','Y','Er','Tb','Cu','Hs') and not 'place' = any(tags);
update public.list_items set tags = tags || array['person'] where list = 'elements' and key in ('Cm','Es','Fm','Md','No','Lr','Rf','Sg','Bh','Mt','Rg','Cn','Fl','Og','Gd','Sm') and not 'person' = any(tags);

-- Capitals get their country's subregion as a tag (e.g. 'south-america')
update public.list_items li
   set tags = array(select distinct unnest(li.tags || array[lower(replace(c.subregion, ' ', '-'))]))
  from public.countries c
 where li.list = 'capitals' and li.key = c.code and c.subregion is not null;

-- Place phrases per subregion: (subregion, EN "in ...", PT "da/do ...", IT "dell'/del ...")
create temp table t_places (sub text, en text, pt text, it text) on commit drop;
insert into t_places values
('Eastern Africa', 'in East Africa', 'da África Oriental', 'dell''Africa orientale'),
('Middle Africa', 'in Central Africa', 'da África Central', 'dell''Africa centrale'),
('Northern Africa', 'in North Africa', 'do Norte de África', 'del Nord Africa'),
('Southern Africa', 'in Southern Africa', 'da África Austral', 'dell''Africa australe'),
('Western Africa', 'in West Africa', 'da África Ocidental', 'dell''Africa occidentale'),
('Central America', 'in Central America', 'da América Central', 'dell''America centrale'),
('Central Asia', 'in Central Asia', 'da Ásia Central', 'dell''Asia centrale'),
('Eastern Asia', 'in East Asia', 'da Ásia Oriental', 'dell''Asia orientale'),
('South-Eastern Asia', 'in Southeast Asia', 'do Sudeste Asiático', 'del Sud-est asiatico'),
('Southern Asia', 'in South Asia', 'do Sul da Ásia', 'dell''Asia meridionale'),
('Western Asia', 'in Western Asia (Middle East and Caucasus)', 'da Ásia Ocidental (Médio Oriente e Cáucaso)', 'dell''Asia occidentale (Medio Oriente e Caucaso)'),
('Central Europe', 'in Central Europe', 'da Europa Central', 'dell''Europa centrale'),
('Northern Europe', 'in Northern Europe', 'do Norte da Europa', 'del Nord Europa'),
('Southeast Europe', 'in Southeast Europe (the Balkans)', 'do Sudeste da Europa (Balcãs)', 'dell''Europa sud-orientale (Balcani)'),
('Southern Europe', 'in Southern Europe', 'do Sul da Europa', 'dell''Europa meridionale'),
('Western Europe', 'in Western Europe', 'da Europa Ocidental', 'dell''Europa occidentale'),
('South America', 'in South America', 'da América do Sul', 'del Sud America'),
('Caribbean', 'in the Caribbean', 'das Caraíbas', 'dei Caraibi');

insert into public.prompt_defs (slug, kind, param, text_en, text_pt, text_it)
select 'country-sub-' || lower(replace(sub, ' ', '-')), 'subregion', sub,
       'Name a country ' || en, 'Diz um país ' || pt, 'Indica un paese ' || it
from t_places where sub not in ('South America', 'Caribbean')
on conflict (slug) do nothing;

insert into public.prompt_defs (slug, kind, param, text_en, text_pt, text_it)
select 'capital-sub-' || lower(replace(sub, ' ', '-')), 'list', 'capitals:' || lower(replace(sub, ' ', '-')),
       'Name a capital ' || en, 'Diz uma capital ' || pt, 'Indica una capitale ' || it
from t_places
where sub in ('South America', 'Western Europe', 'Northern Europe', 'Southern Europe', 'Central Europe', 'Southeast Europe',
              'Western Asia', 'South-Eastern Asia', 'Western Africa', 'Eastern Africa', 'Central America', 'Caribbean')
on conflict (slug) do nothing;

insert into public.prompt_defs (slug, kind, param, text_en, text_pt, text_it) values
('capital-oceania', 'list', 'capitals:oceania', 'Name a capital in Oceania', 'Diz uma capital da Oceânia', 'Indica una capitale dell''Oceania')
on conflict (slug) do nothing;

-- Landlocked by continent, stored as explicit code lists
insert into public.prompt_defs (slug, kind, param, text_en, text_pt, text_it)
select 'landlocked-' || lower(region), 'codes', string_agg(code, ',' order by code),
       'Name a landlocked country in ' || region,
       'Diz um país sem acesso ao mar ' || case region when 'Africa' then 'em África' when 'Asia' then 'na Ásia' else 'na Europa' end,
       'Indica un paese senza sbocco sul mare ' || case region when 'Africa' then 'in Africa' when 'Asia' then 'in Asia' else 'in Europa' end
from public.countries where landlocked and region in ('Africa', 'Asia', 'Europe')
group by region
on conflict (slug) do nothing;

-- More neighbours: (code, PT "com ...", IT "con ...")
insert into public.prompt_defs (slug, kind, param, text_en, text_pt, text_it)
select 'borders-' || lower(c.code), 'borders', c.code,
       'Name a country that borders ' || coalesce(v.en, c.name_en),
       'Diz um país que faz fronteira com ' || v.pt,
       'Indica un paese che confina con ' || v.it
from (values
  ('TZA', null, 'a Tanzânia', 'la Tanzania'), ('ZMB', null, 'a Zâmbia', 'lo Zambia'), ('SDN', null, 'o Sudão', 'il Sudan'),
  ('MLI', null, 'o Mali', 'il Mali'), ('SAU', null, 'a Arábia Saudita', 'l''Arabia Saudita'), ('UKR', null, 'a Ucrânia', 'l''Ucraina'),
  ('IRN', null, 'o Irão', 'l''Iran'), ('HUN', null, 'a Hungria', 'l''Ungheria'), ('SRB', null, 'a Sérvia', 'la Serbia'),
  ('POL', null, 'a Polónia', 'la Polonia'), ('NER', null, 'o Níger', 'il Niger'), ('MOZ', null, 'Moçambique', 'il Mozambico'),
  ('CMR', null, 'os Camarões', 'il Camerun'), ('DZA', null, 'a Argélia', 'l''Algeria'), ('ETH', null, 'a Etiópia', 'l''Etiopia'),
  ('IND', null, 'a Índia', 'l''India'), ('ITA', null, 'a Itália', 'l''Italia'), ('AFG', null, 'o Afeganistão', 'l''Afghanistan'),
  ('ZAF', null, 'a África do Sul', 'il Sudafrica'), ('IRQ', null, 'o Iraque', 'l''Iraq'), ('CHE', null, 'a Suíça', 'la Svizzera'),
  ('PER', null, 'o Peru', 'il Perù'), ('COL', null, 'a Colômbia', 'la Colombia'), ('ARG', null, 'a Argentina', 'l''Argentina'),
  ('ROU', null, 'a Roménia', 'la Romania'), ('KAZ', null, 'o Cazaquistão', 'il Kazakistan'), ('KEN', null, 'o Quénia', 'il Kenya'),
  ('CAF', 'the Central African Republic', 'a República Centro-Africana', 'la Repubblica Centrafricana'), ('TCD', null, 'o Chade', 'il Ciad')
) as v(code, en, pt, it)
join public.countries c on c.code = v.code
on conflict (slug) do nothing;

-- Element groups
insert into public.prompt_defs (slug, kind, param, text_en, text_pt, text_it) values
('element-alkali', 'list', 'elements:alkali', 'Name an alkali metal', 'Diz um metal alcalino', 'Indica un metallo alcalino'),
('element-alkaline', 'list', 'elements:alkaline', 'Name an alkaline earth metal', 'Diz um metal alcalino-terroso', 'Indica un metallo alcalino-terroso'),
('element-gas', 'list', 'elements:gas', 'Name an element that is a gas at room temperature', 'Diz um elemento que é gasoso à temperatura ambiente', 'Indica un elemento gassoso a temperatura ambiente'),
('element-precious', 'list', 'elements:precious', 'Name a precious metal', 'Diz um metal precioso', 'Indica un metallo prezioso'),
('element-lanthanide', 'list', 'elements:lanthanide', 'Name a lanthanide', 'Diz um lantanídeo', 'Indica un lantanide'),
('element-actinide', 'list', 'elements:actinide', 'Name an actinide', 'Diz um actinídeo', 'Indica un attinide'),
('element-place', 'list', 'elements:place', 'Name an element named after a place', 'Diz um elemento com nome de um lugar', 'Indica un elemento che prende il nome da un luogo'),
('element-person', 'list', 'elements:person', 'Name an element named after a person', 'Diz um elemento com nome de uma pessoa', 'Indica un elemento che prende il nome da una persona')
on conflict (slug) do nothing;

select public.dc_build_country_prompts();
select public.dc_build_list_prompts();
