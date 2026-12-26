-- Deep cuts you have to earn.
--
-- Rarity used to come from how often a word shows up in general text, and the bottom tenth of
-- every list was a deep cut whatever it was, so a donkey was a deep cut among farm animals.
-- Now every answer has a recall: of 100 ordinary people given this question and a few minutes,
-- how many would come up with it. Two raters judged each one for each language; this is their mean.
-- A deep cut is an answer about 1 in 100 would find, among the rarest 15% of its list. If a question has none, its rarest answer is it.
--
-- Also here: answers count in any language, 900+ new answers, and fixes to wrong ones.

create table public.answer_recall (
  slug text not null,
  key text not null,
  en real not null, pt real not null, it real not null,
  primary key (slug, key)
);
alter table public.answer_recall enable row level security;
revoke all on public.answer_recall from anon, authenticated;

-- Countries a region question accepts beyond the UN's grouping.
alter table public.prompt_defs add column if not exists also text[] not null default '{}';

create or replace function public.dc_recompute_tiers(p_prompt uuid)
returns void language sql security definer set search_path = '' as $$
  insert into public.answer_tiers (answer_id, lang, tier)
  select id, lang,
         case when place = 1 or (v <= 1.25 and pr < 0.15) then 5
              else least(4, ceil((
                case when v >= 45 then 1 when v >= 20 then 2 when v >= 8 then 3 else 4 end
                + case when pr < 0.15 then 4 when pr < 0.35 then 3 when pr < 0.65 then 2 else 1 end) / 2.0)) end
  from (
    select s.*, row_number() over w as place,
           (rank() over (partition by prompt_id, lang order by v) - 1)::real / count(*) over (partition by prompt_id, lang) as pr
    from (
      select a.id, a.prompt_id, a.key, l.code as lang,
             greatest(
               coalesce(case l.code when 'pt' then r.pt when 'it' then r.it else r.en end, near.v / 2, 3),
               -- What players really do wins: said by 1 in 25 of them, it is no deep cut, whatever the raters thought.
               case when picks.total >= 30 and st.picks >= 3 then 200.0 * st.picks / picks.total end) as v
      from public.answers a
      join public.prompts p on p.id = a.prompt_id
      cross join public.languages l
      left join public.answer_recall r on r.slug = p.slug and r.key = a.key
      -- Not rated for this question: half of what it got in a narrower one.
      left join lateral (
        select max(case l.code when 'pt' then o.pt when 'it' then o.it else o.en end) as v
        from public.prompt_defs me
        join public.prompt_defs d on d.kind = 'list' and split_part(d.param, ':', 1) = split_part(me.param, ':', 1)
        join public.answer_recall o on o.slug = d.slug and o.key = a.key
        where r.key is null and me.slug = p.slug and me.kind = 'list'
      ) near on true
      left join public.answer_stats st on st.answer_id = a.id
      left join lateral (
        select sum(x.picks) as total from public.answer_stats x join public.answers y on y.id = x.answer_id where y.prompt_id = a.prompt_id
      ) picks on true
      where p_prompt is null or a.prompt_id = p_prompt
    ) s
    window w as (partition by prompt_id, lang order by v, key)
  ) ranked
  on conflict (answer_id, lang) do update set tier = excluded.tier where public.answer_tiers.tier <> excluded.tier;
$$;

-- Put accepted answers back after a list rebuild. Safe to run any number of times.
create or replace function public.dc_reviews_apply()
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.answers (prompt_id, key)
  select distinct prompt_id, answer_key from public.answer_reviews where ok and answer_key like 'ai-%'
  on conflict (prompt_id, key) do nothing;

  insert into public.answer_names (answer_id, prompt_id, lang, name, is_primary, familiarity)
  select distinct on (a.id, x.lang) a.id, r.prompt_id, x.lang, x.name, true, null::real
  from public.answer_reviews r
  join public.answers a on a.prompt_id = r.prompt_id and a.key = r.answer_key
  cross join lateral (values ('en', r.name_en), ('pt', r.name_pt), ('it', r.name_it)) x(lang, name)
  where r.ok and r.answer_key like 'ai-%'
    and not exists (select 1 from public.answer_names n where n.answer_id = a.id and n.lang = x.lang and n.is_primary)
  order by a.id, x.lang, r.created_at;

  -- What the player typed, when that differs from the proper names.
  insert into public.answer_names (answer_id, prompt_id, lang, name, is_primary, familiarity)
  select a.id, r.prompt_id, 'xx', r.raw_text, false, null::real
  from public.answer_reviews r
  join public.answers a on a.prompt_id = r.prompt_id and a.key = r.answer_key
  where r.ok and not exists (select 1 from public.answer_names n where n.prompt_id = r.prompt_id and n.norm = r.norm);

  -- The referee's own estimate, unless the answer has been rated.
  insert into public.answer_recall (slug, key, en, pt, it)
  select distinct on (p.slug, r.answer_key) p.slug, r.answer_key, x.v, x.v, x.v
  from public.answer_reviews r
  join public.prompts p on p.id = r.prompt_id
  cross join lateral (select coalesce(r.recall, (array[60, 30, 12, 4, 1])[r.rarity]) as v) x
  where r.ok and r.answer_key like 'ai-%'
  order by p.slug, r.answer_key, r.created_at
  on conflict (slug, key) do nothing;
end;
$$;

-- All questions, after a rebuild.
create or replace function public.dc_recompute_tiers()
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.dc_reviews_apply();
  perform public.dc_recompute_tiers(null::uuid);
end;
$$;

-- As people play, their answers correct the raters. One recount per question at a time.
create or replace function public.dc_learn_rarity()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_prompt uuid;
begin
  if new.picks % 3 = 0 then
    select prompt_id into v_prompt from public.answers where id = new.answer_id;
    if pg_try_advisory_xact_lock(hashtext(v_prompt::text))
       and (select sum(s.picks) from public.answer_stats s join public.answers a on a.id = s.answer_id where a.prompt_id = v_prompt) >= 30 then
      perform public.dc_recompute_tiers(v_prompt);
    end if;
  end if;
  return null;
end;
$$;
create trigger learn_rarity after insert or update of picks on public.answer_stats
  for each row execute function public.dc_learn_rarity();

-- An answer counts in any language. Exact names first (your own language wins), then typos:
-- the usual tolerance in your language and English, one letter in the others.
create or replace function public.dc_match(p_prompt uuid, p_lang text, p_input text)
returns table(answer_id uuid, matched_name text)
language plpgsql stable security definer set search_path = '' as $$
declare
  n text := public.dc_norm(p_input);
  len int := length(public.dc_norm(p_input));
  v_answer uuid;
begin
  if n = '' then return; end if;

  select an.answer_id into v_answer
  from public.answer_names an
  where an.prompt_id = p_prompt and an.norm = n
  order by (an.lang = p_lang) desc, an.is_primary desc, (an.lang = 'en') desc
  limit 1;

  if v_answer is null and len >= 4 then
    select an.answer_id into v_answer
    from public.answer_names an
    cross join lateral (select extensions.levenshtein(an.norm, n) as d,
                               extensions.similarity(an.norm, n) as s,
                               an.lang in (p_lang, 'en') as near) m
    where an.prompt_id = p_prompt
      and abs(length(an.norm) - len) <= 2
      and case when m.near then
        m.d <= 1
        or (m.d = 2 and length(an.norm) = len and public.dc_sorted(an.norm) = public.dc_sorted(n))
        or (len between 6 and 7 and m.s >= 0.8)
        or (len >= 8 and (m.d <= 2 or m.s >= 0.7))
      else len >= 6 and m.d <= 1 end
    order by m.near desc, m.d, (length(an.norm) >= len) desc, (an.lang = p_lang) desc, m.s desc
    limit 1;
  end if;

  if v_answer is null then return; end if;

  return query
  select v_answer,
         coalesce(
           (select x.name from public.answer_names x where x.answer_id = v_answer and x.lang = p_lang and x.is_primary limit 1),
           (select x.name from public.answer_names x where x.answer_id = v_answer and x.lang = 'en' and x.is_primary limit 1));
end;
$$;

-- The referee now estimates recall too, and sees how a few listed answers were rated.
alter table public.answer_reviews add column if not exists recall real check (recall between 0 and 100);

create or replace function public.dc_review_pending(p_code text, p_play uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('prompt_id', q.prompt_id, 'norm', norm, 'answer', raw_text, 'prompt', prompt, 'closed', closed,
    'rated', (
      select jsonb_object_agg(e.name, e.v) from (
        select n.name, round(r.en::numeric, 1) as v, row_number() over (order by r.en desc) as i, count(*) over () as c
        from public.answer_recall r
        join public.prompts p on p.slug = r.slug
        join public.answers a on a.prompt_id = p.id and a.key = r.key
        join public.answer_names n on n.answer_id = a.id and n.lang = 'en' and n.is_primary
        where p.id = q.prompt_id
      ) e where e.i in (1, 1 + e.c / 4, 1 + e.c / 2, 1 + e.c * 3 / 4, e.c)))), '[]'::jsonb)
  from (
    select distinct on (s.prompt_id, public.dc_norm(s.raw_text))
           s.prompt_id, public.dc_norm(s.raw_text) as norm, s.raw_text,
           (select t.text from public.prompt_texts t where t.prompt_id = s.prompt_id and t.lang = 'en') as prompt,
           public.dc_prompt_closed(s.prompt_id) as closed
    from public.dc_game_submissions(p_code, p_play) s
    where s.outcome = 'no_match' and length(public.dc_norm(s.raw_text)) >= 2
      and not exists (select 1 from public.answer_reviews r where r.prompt_id = s.prompt_id and r.norm = public.dc_norm(s.raw_text))
      and (select count(*) from public.answer_reviews where created_at > now() - interval '1 day') < 1000
    limit 60
  ) q;
$$;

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
    v_ok := coalesce((e->>'ok')::boolean, false) and public.dc_norm(v_en) <> '';
    v_key := null;
    if v_ok then
      -- Already on the list under its proper name? Then this is just another spelling.
      select a.key into v_key from public.answer_names n join public.answers a on a.id = n.answer_id
      where n.prompt_id = v_prompt and n.norm in (public.dc_norm(v_en), public.dc_norm(v_pt), public.dc_norm(v_it))
      order by (n.norm = public.dc_norm(v_en)) desc limit 1;
      if v_key is null and public.dc_prompt_closed(v_prompt) then v_ok := false; end if;
      if v_ok and v_key is null then v_key := 'ai-' || replace(public.dc_norm(v_en), ' ', '-'); end if;
    end if;
    insert into public.answer_reviews (prompt_id, norm, raw_text, ok, name_en, name_pt, name_it, recall, answer_key)
    values (v_prompt, public.dc_norm(e->>'answer'), left(e->>'answer', 80), v_ok,
            case when v_ok then v_en end, case when v_ok then v_pt end, case when v_ok then v_it end,
            case when v_ok then least(100, greatest(0, coalesce((e->>'recall')::real, 12))) end, v_key)
    on conflict (prompt_id, norm) do nothing;
  end loop;
  perform public.dc_reviews_apply();
  for v_prompt in select distinct (x->>'prompt_id')::uuid from jsonb_array_elements(p) x where (x->>'ok')::boolean loop
    perform public.dc_recompute_tiers(v_prompt);
  end loop;
end;
$$;

-- What changed, for the screens, now with the question: 'prompt' as the player saw it, 'tv' as the TV did.
create or replace function public.dc_second_look(p_code text default null, p_play uuid default null, p_player uuid default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'nickname', rp.nickname, 'input', s.raw_text, 'answer', s.matched_name, 'tier', s.tier,
           'points', s.points, 'outcome', s.outcome,
           'prompt', (select t.text from public.prompt_texts t where t.prompt_id = s.prompt_id and t.lang = s.lang),
           'tv', (select t.text from public.prompt_texts t where t.prompt_id = s.prompt_id and t.lang = r.lang)) order by s.points, s.id), '[]'::jsonb)
  from public.dc_game_submissions(p_code, p_play) s
  left join public.room_rounds rr on rr.id = s.round_id
  left join public.rooms r on r.id = rr.room_id
  left join public.room_players rp on rp.room_id = rr.room_id and rp.player_id = s.player_id
  where s.revised and (p_code is not null and rp.active or p_code is null and s.player_id = p_player);
$$;

revoke execute on function public.dc_recompute_tiers(uuid) from public, anon, authenticated;
revoke execute on function public.dc_recompute_tiers() from public, anon, authenticated;
revoke execute on function public.dc_learn_rarity() from public, anon, authenticated;

-- Region questions take the extra countries.
do $$
declare f text := pg_get_functiondef('public.dc_build_country_prompts()'::regprocedure);
begin
  f := replace(f, 'where case d.kind', 'where c.code = any(d.also) or case d.kind');
  if f not like '%any(d.also)%' then raise exception 'dc_build_country_prompts changed'; end if;
  execute f;
end $$;
