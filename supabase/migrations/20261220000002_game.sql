-- Deep Cut: game logic as SECURITY DEFINER functions.
-- Clients call dc_start_daily, dc_open_prompt and dc_submit through PostgREST RPC.
-- Everything else is internal and not executable by anon/authenticated.

-- Points per tier: 1 Chart Topper .. 5 Deep Cut
create or replace function public.dc_points(p_tier int)
returns int language sql immutable set search_path = '' as $$
  select (array[10, 25, 50, 75, 100])[p_tier];
$$;

-- Tiers per prompt and language from familiarity of the primary name in that
-- language (falls back to English). Most familiar 30% -> 1, then 25/20/15/10%.
create or replace function public.dc_recompute_tiers()
returns void language sql security definer set search_path = '' as $$
  insert into public.answer_tiers (answer_id, lang, tier)
  select answer_id, lang,
         case when pr < 0.30 then 1 when pr < 0.55 then 2 when pr < 0.75 then 3 when pr < 0.90 then 4 else 5 end
  from (
    select a.id as answer_id, l.code as lang,
           percent_rank() over (partition by a.prompt_id, l.code
             order by coalesce(loc.familiarity, en.familiarity, 0) desc, a.key) as pr
    from public.answers a
    cross join public.languages l
    left join public.answer_names loc on loc.answer_id = a.id and loc.lang = l.code and loc.is_primary
    left join public.answer_names en on en.answer_id = a.id and en.lang = 'en' and en.is_primary
  ) ranked
  on conflict (answer_id, lang) do update set tier = excluded.tier;
$$;

-- Match free text to an answer.
-- 1. exact normalised match on any name in any language
-- 2. 6+ chars: trigram similarity >= 0.8 against names in the player's language
-- 3. 4-5 chars: one edit away from a name in the player's language
-- Under 4 chars: exact only.
create or replace function public.dc_match(p_prompt uuid, p_lang text, p_input text)
returns table (answer_id uuid, matched_name text)
language plpgsql stable security definer set search_path = '' as $$
declare
  n text := public.dc_norm(p_input);
  v_answer uuid;
begin
  if n = '' then return; end if;

  select an.answer_id into v_answer
  from public.answer_names an
  where an.prompt_id = p_prompt and an.norm = n
  order by (an.lang = p_lang) desc
  limit 1;

  if v_answer is null and length(n) >= 6 then
    select an.answer_id into v_answer
    from public.answer_names an
    where an.prompt_id = p_prompt and an.lang = p_lang
      and extensions.similarity(an.norm, n) >= 0.8
    order by extensions.similarity(an.norm, n) desc
    limit 1;
  end if;

  if v_answer is null and length(n) between 4 and 5 then
    select an.answer_id into v_answer
    from public.answer_names an
    where an.prompt_id = p_prompt and an.lang = p_lang
      and abs(length(an.norm) - length(n)) <= 1
      and extensions.levenshtein(an.norm, n) <= 1
    order by extensions.levenshtein(an.norm, n), abs(length(an.norm) - length(n))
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

-- Today's set, created on first request: 7 live prompts, avoiding the last 14 days.
create or replace function public.dc_ensure_daily(p_day date)
returns uuid[] language plpgsql security definer set search_path = '' as $$
declare v uuid[];
begin
  select prompt_ids into v from public.daily_sets where day = p_day;
  if v is not null then return v; end if;

  insert into public.daily_sets (day, prompt_ids)
  select p_day, array(
    select p.id from public.prompts p
    where p.status = 'live'
    order by exists (
      select 1 from public.daily_sets d
      where d.day >= p_day - 14 and p.id = any(d.prompt_ids)
    ), random()
    limit 7)
  on conflict (day) do nothing;

  select prompt_ids into v from public.daily_sets where day = p_day;
  return v;
end;
$$;

create or replace function public.dc_play_state(p_play uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'play_id', dp.id,
    'day', dp.day,
    'lang', dp.lang,
    'total', (select count(*) from public.play_prompts pp where pp.play_id = dp.id),
    'score', coalesce((select sum(s.points) from public.submissions s where s.play_id = dp.id), 0),
    'next_idx', (select min(pp.idx) from public.play_prompts pp
                 where pp.play_id = dp.id
                   and not exists (select 1 from public.submissions s where s.play_id = dp.id and s.idx = pp.idx)),
    'results', coalesce((
      select jsonb_agg(jsonb_build_object(
               'idx', s.idx,
               'prompt', (select t.text from public.prompt_texts t where t.prompt_id = s.prompt_id and t.lang = dp.lang),
               'input', s.raw_text,
               'matched', s.matched_name,
               'tier', s.tier,
               'points', s.points,
               'outcome', s.outcome) order by s.idx)
      from public.submissions s where s.play_id = dp.id), '[]'::jsonb))
  from public.daily_plays dp
  where dp.id = p_play;
$$;

-- Start (or resume) today's run for a player.
create or replace function public.dc_start_daily(p_player uuid, p_lang text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_day date := (now() at time zone 'utc')::date;
  v_set uuid[];
  v_play uuid;
begin
  if p_player is null then raise exception 'player_required'; end if;
  if not exists (select 1 from public.languages where code = p_lang) then raise exception 'bad_lang'; end if;

  v_set := public.dc_ensure_daily(v_day);

  insert into public.daily_plays (player_id, day, lang)
  values (p_player, v_day, p_lang)
  on conflict (player_id, day) do nothing;

  select id into v_play from public.daily_plays where player_id = p_player and day = v_day;

  insert into public.play_prompts (play_id, idx, prompt_id)
  select v_play, (o - 1)::smallint, pid
  from unnest(v_set) with ordinality as u(pid, o)
  on conflict do nothing;

  return public.dc_play_state(v_play);
end;
$$;

-- Reveal a prompt and start its clock. Reopening keeps the original start time.
create or replace function public.dc_open_prompt(p_play uuid, p_player uuid, p_idx int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_lang text;
  r record;
begin
  select lang into v_lang from public.daily_plays where id = p_play and player_id = p_player;
  if v_lang is null then raise exception 'play_not_found'; end if;
  if exists (select 1 from public.submissions where play_id = p_play and idx = p_idx) then
    raise exception 'already_answered';
  end if;

  update public.play_prompts
     set opened_at = coalesce(opened_at, now())
   where play_id = p_play and idx = p_idx
  returning prompt_id, opened_at into r;
  if r.prompt_id is null then raise exception 'prompt_not_found'; end if;

  return (
    select jsonb_build_object(
      'idx', p_idx,
      'prompt', t.text,
      'timer_s', p.timer_s,
      'seconds_left', greatest(0, p.timer_s - extract(epoch from now() - r.opened_at)))
    from public.prompts p
    join public.prompt_texts t on t.prompt_id = p.id and t.lang = v_lang
    where p.id = r.prompt_id);
end;
$$;

-- Submit one answer. 3 s grace for network lag.
create or replace function public.dc_submit(p_play uuid, p_player uuid, p_idx int, p_text text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_lang text;
  v_prompt uuid;
  v_opened timestamptz;
  v_timer int;
  v_answer uuid;
  v_name text;
  v_tier smallint;
  v_points int := 0;
  v_outcome text;
  v_text text := left(btrim(coalesce(p_text, '')), 80);
  v_deep text;
begin
  select dp.lang, pp.prompt_id, pp.opened_at, p.timer_s
    into v_lang, v_prompt, v_opened, v_timer
  from public.daily_plays dp
  join public.play_prompts pp on pp.play_id = dp.id and pp.idx = p_idx
  join public.prompts p on p.id = pp.prompt_id
  where dp.id = p_play and dp.player_id = p_player;

  if v_prompt is null then raise exception 'play_not_found'; end if;
  if v_opened is null then raise exception 'not_opened'; end if;
  if exists (select 1 from public.submissions where play_id = p_play and idx = p_idx) then
    raise exception 'already_answered';
  end if;

  if now() > v_opened + make_interval(secs => v_timer + 3) then
    v_outcome := 'late';
  elsif v_text = '' then
    v_outcome := 'empty';
  else
    select m.answer_id, m.matched_name into v_answer, v_name
    from public.dc_match(v_prompt, v_lang, v_text) m;
    if v_answer is null then
      v_outcome := 'no_match';
    else
      select tier into v_tier from public.answer_tiers where answer_id = v_answer and lang = v_lang;
      v_tier := coalesce(v_tier, 1);
      v_points := public.dc_points(v_tier);
      v_outcome := 'scored';
    end if;
  end if;

  insert into public.submissions (play_id, idx, player_id, prompt_id, lang, raw_text, answer_id, matched_name, tier, points, outcome)
  values (p_play, p_idx, p_player, v_prompt, v_lang, v_text, v_answer, v_name, v_tier, v_points, v_outcome);

  if v_answer is not null then
    insert into public.answer_stats (answer_id, picks) values (v_answer, 1)
    on conflict (answer_id) do update set picks = public.answer_stats.picks + 1;
  end if;

  -- One example of a top-tier answer, shown after answering.
  select n.name into v_deep
  from public.answers a
  join public.answer_tiers t on t.answer_id = a.id and t.lang = v_lang and t.tier = 5
  join public.answer_names n on n.answer_id = a.id and n.lang = v_lang and n.is_primary
  where a.prompt_id = v_prompt and a.id is distinct from v_answer
  order by md5(a.id::text || p_play::text)
  limit 1;

  return jsonb_build_object(
    'idx', p_idx,
    'outcome', v_outcome,
    'matched', v_name,
    'tier', v_tier,
    'points', v_points,
    'deep_cut_example', v_deep,
    'state', public.dc_play_state(p_play));
end;
$$;

-- Lock down: only the three game entry points are callable by clients.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.dc_start_daily(uuid, text) to anon, authenticated;
grant execute on function public.dc_open_prompt(uuid, uuid, int) to anon, authenticated;
grant execute on function public.dc_submit(uuid, uuid, int, text) to anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
