-- Many more prompts so games repeat less.
-- 1. An importer for list payloads (used for the big hand-written lists).
-- 2. Prompts derived from data already loaded: subregions, more borders, landlocked by
--    continent, capitals by subregion, element groups.

create extension if not exists http with schema extensions;

-- Lists roll up into a handful of categories so the home page stays tidy.
create table if not exists public.list_categories (list text primary key, category text not null);
alter table public.list_categories enable row level security;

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
