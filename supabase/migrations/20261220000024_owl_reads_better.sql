-- The owl reads bad typing better and files answers more carefully.

-- Save verdicts: [{prompt_id, answer, ok, en, pt, it, recall}]
create or replace function public.dc_review_store(p jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare e jsonb; v_prompt uuid; v_ok boolean; v_key text; v_en text; v_pt text; v_it text;
begin
  for e in select * from jsonb_array_elements(p) loop
    v_prompt := (e->>'prompt_id')::uuid;
    v_en := left(btrim(coalesce(e->>'en', '')), 60);
    v_pt := coalesce(nullif(left(btrim(coalesce(e->>'pt', '')), 60), ''), v_en);
    v_it := coalesce(nullif(left(btrim(coalesce(e->>'it', '')), 60), ''), v_en);
    v_en := upper(left(v_en, 1)) || substr(v_en, 2); v_pt := upper(left(v_pt, 1)) || substr(v_pt, 2); v_it := upper(left(v_it, 1)) || substr(v_it, 2);
    v_ok := coalesce((e->>'ok')::boolean, false) and public.dc_norm(v_en) <> '';
    v_key := null;
    if v_ok then
      -- Already on the list? Then this is just another spelling. The English name decides, or the other two
      -- together: one slip in translation (barnacle as "balena") must not turn it into another answer.
      select a.key into v_key from public.answers a
      cross join lateral (
        select bool_or(n.norm = public.dc_norm(v_en)) as en, bool_or(n.norm = public.dc_norm(v_pt)) as pt, bool_or(n.norm = public.dc_norm(v_it)) as it
        from public.answer_names n where n.answer_id = a.id) m
      where a.prompt_id = v_prompt and (m.en or m.pt and m.it)
      order by m.en desc limit 1;
      if v_key is null and public.dc_prompt_closed(v_prompt) then v_ok := false; end if;
      if v_ok and v_key is null then v_key := 'ai-' || replace(public.dc_norm(v_en), ' ', '-'); end if;
    end if;
    insert into public.answer_reviews (prompt_id, norm, raw_text, ok, name_en, name_pt, name_it, recall, answer_key)
    values (v_prompt, public.dc_norm(e->>'answer'), left(e->>'answer', 80), v_ok,
            case when v_ok then v_en end, case when v_ok then v_pt end, case when v_ok then v_it end,
            case when v_ok then least(case when v_key like 'ai-%' then 20 else 100 end, greatest(0, coalesce((e->>'recall')::real, 12))) end, v_key)
    on conflict (prompt_id, norm) do nothing;
  end loop;
  perform public.dc_reviews_apply();
  for v_prompt in select distinct (x->>'prompt_id')::uuid from jsonb_array_elements(p) x where (x->>'ok')::boolean loop
    perform public.dc_recompute_tiers(v_prompt);
  end loop;
end;
$$;
