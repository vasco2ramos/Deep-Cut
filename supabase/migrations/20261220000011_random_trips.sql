-- Random trips: unlimited 7-prompt games alongside the one daily game.
-- Prompts and results now carry their category so the UI can show an icon.

alter table public.daily_plays add column kind text not null default 'daily' check (kind in ('daily', 'random'));
alter table public.daily_plays drop constraint daily_plays_player_id_day_key;
create unique index daily_plays_one_daily on public.daily_plays (player_id, day) where kind = 'daily';

create or replace function public.dc_play_state(p_play uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'play_id', dp.id,
    'kind', dp.kind,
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
               'category', (select p.category from public.prompts p where p.id = s.prompt_id),
               'input', s.raw_text,
               'matched', s.matched_name,
               'tier', s.tier,
               'points', s.points,
               'outcome', s.outcome) order by s.idx)
      from public.submissions s where s.play_id = dp.id), '[]'::jsonb))
  from public.daily_plays dp
  where dp.id = p_play;
$$;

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

  insert into public.daily_plays (player_id, day, lang, kind)
  values (p_player, v_day, p_lang, 'daily')
  on conflict (player_id, day) where kind = 'daily' do nothing;

  select id into v_play from public.daily_plays where player_id = p_player and day = v_day and kind = 'daily';

  insert into public.play_prompts (play_id, idx, prompt_id)
  select v_play, (o - 1)::smallint, pid
  from unnest(v_set) with ordinality as u(pid, o)
  on conflict do nothing;

  return public.dc_play_state(v_play);
end;
$$;

-- A fresh random trip every call. Optional category filter.
create or replace function public.dc_start_random(p_player uuid, p_lang text, p_category text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_play uuid;
begin
  if p_player is null then raise exception 'player_required'; end if;
  if not exists (select 1 from public.languages where code = p_lang) then raise exception 'bad_lang'; end if;

  insert into public.daily_plays (player_id, day, lang, kind)
  values (p_player, (now() at time zone 'utc')::date, p_lang, 'random')
  returning id into v_play;

  insert into public.play_prompts (play_id, idx, prompt_id)
  select v_play, (row_number() over () - 1)::smallint, id
  from (
    select p.id from public.prompts p
    where p.status = 'live' and (p_category is null or p.category = p_category)
    order by random() limit 7
  ) picked;

  return public.dc_play_state(v_play);
end;
$$;

-- Resume a specific play (used by random trips after a page reload).
create or replace function public.dc_get_play(p_play uuid, p_player uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.daily_plays where id = p_play and player_id = p_player) then
    raise exception 'play_not_found';
  end if;
  return public.dc_play_state(p_play);
end;
$$;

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
      'category', p.category,
      'timer_s', p.timer_s,
      'seconds_left', greatest(0, p.timer_s - extract(epoch from now() - r.opened_at)))
    from public.prompts p
    join public.prompt_texts t on t.prompt_id = p.id and t.lang = v_lang
    where p.id = r.prompt_id);
end;
$$;

-- Categories for the home screen's random-trip picker.
create or replace function public.dc_categories()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('category', category, 'prompts', n) order by n desc), '[]'::jsonb)
  from (select category, count(*) n from public.prompts where status = 'live' group by category) c;
$$;

revoke execute on function public.dc_play_state(uuid) from public, anon, authenticated;
grant execute on function public.dc_start_random(uuid, text, text) to anon, authenticated;
grant execute on function public.dc_get_play(uuid, uuid) to anon, authenticated;
grant execute on function public.dc_categories() to anon, authenticated;
