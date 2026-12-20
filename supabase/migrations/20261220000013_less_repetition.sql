-- Pick questions the players have seen least, and spread them across categories.
-- Before this, random trips and party rounds were plain random(), so the same
-- prompts came back quickly.

create index if not exists play_prompts_prompt on public.play_prompts (prompt_id);
create index if not exists room_rounds_prompt on public.room_rounds (prompt_id);
create index if not exists room_players_player on public.room_players (player_id);
create index if not exists daily_plays_player on public.daily_plays (player_id);

-- How many times each live prompt was shown to any of these players, solo or in a room.
create or replace function public.dc_seen_counts(p_players uuid[])
returns table (prompt_id uuid, seen int) language sql stable security definer set search_path = '' as $$
  select p.id, (
    (select count(*) from public.play_prompts pp join public.daily_plays dp on dp.id = pp.play_id
      where pp.prompt_id = p.id and dp.player_id = any(p_players))
    + (select count(*) from public.room_rounds rr join public.room_players rp on rp.room_id = rr.room_id
      where rr.prompt_id = p.id and rp.player_id = any(p_players))
  )::int
  from public.prompts p where p.status = 'live';
$$;
revoke execute on function public.dc_seen_counts(uuid[]) from public, anon, authenticated;

create or replace function public.dc_start_random(p_player uuid, p_lang text, p_category text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_play uuid;
begin
  if p_player is null then raise exception 'player_required'; end if;
  if not exists (select 1 from public.languages where code = p_lang) then raise exception 'bad_lang'; end if;

  insert into public.daily_plays (player_id, day, lang, kind)
  values (p_player, (now() at time zone 'utc')::date, p_lang, 'random')
  returning id into v_play;

  -- Least-seen first; at most two per category unless a category was chosen.
  insert into public.play_prompts (play_id, idx, prompt_id)
  select v_play, (row_number() over (order by random()) - 1)::smallint, id
  from (
    select id from (
      select p.id, s.seen,
             row_number() over (partition by p.category order by s.seen, random()) as rk
      from public.prompts p
      join public.dc_seen_counts(array[p_player]) s on s.prompt_id = p.id
      where p.status = 'live' and (p_category is null or p.category = p_category)
    ) c
    order by (p_category is null and rk > 2), seen, random()
    limit 7
  ) picked;

  return public.dc_play_state(v_play);
end;
$$;
grant execute on function public.dc_start_random(uuid, text, text) to anon, authenticated;

create or replace function public.dc_room_start_round(p_code text, p_secret uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r public.rooms;
  v_last public.room_rounds;
  v_last_cat text;
  v_players uuid[];
  v_prompt uuid;
  v_timer int;
begin
  select * into r from public.rooms where code = upper(p_code) and host_secret = p_secret order by created_at desc limit 1;
  if r.id is null then raise exception 'not_host'; end if;
  if r.status = 'finished' then return public.dc_room_state(p_code); end if;
  if not exists (select 1 from public.room_players where room_id = r.id) then raise exception 'no_players'; end if;

  select * into v_last from public.room_rounds where room_id = r.id order by n desc limit 1;
  if v_last.id is not null and not v_last.revealed then raise exception 'round_in_progress'; end if;
  if coalesce(v_last.n, 0) >= r.rounds_total then
    update public.rooms set status = 'finished' where id = r.id;
    return public.dc_room_state(p_code);
  end if;

  select category into v_last_cat from public.prompts where id = v_last.prompt_id;
  select array_agg(player_id) into v_players from public.room_players where room_id = r.id;

  -- Not used in this room, not the same category twice in a row, least seen by
  -- anyone at the table, and categories this room has had least.
  select p.id, p.timer_s into v_prompt, v_timer
  from public.prompts p
  join public.dc_seen_counts(v_players) s on s.prompt_id = p.id
  where p.status = 'live'
    and not exists (select 1 from public.room_rounds x where x.room_id = r.id and x.prompt_id = p.id)
  order by (p.category is not distinct from v_last_cat),
           s.seen,
           (select count(*) from public.room_rounds x join public.prompts xp on xp.id = x.prompt_id
             where x.room_id = r.id and xp.category = p.category),
           random()
  limit 1;

  insert into public.room_rounds (room_id, n, prompt_id, ends_at)
  values (r.id, coalesce(v_last.n, 0) + 1, v_prompt, now() + make_interval(secs => v_timer));
  update public.rooms set status = 'playing' where id = r.id;

  return public.dc_room_state(p_code);
end;
$$;
grant execute on function public.dc_room_start_round(text, uuid) to anon, authenticated;

-- Daily set: skip anything used in the last 25 days and mix categories (at most two each).
create or replace function public.dc_ensure_daily(p_day date)
returns uuid[] language plpgsql security definer set search_path = '' as $$
declare v uuid[];
begin
  select prompt_ids into v from public.daily_sets where day = p_day;
  if v is not null then return v; end if;

  insert into public.daily_sets (day, prompt_ids)
  select p_day, array(
    select id from (
      select id, recent, row_number() over (partition by category order by recent, random()) as rk
      from (
        select p.id, p.category, exists (
                 select 1 from public.daily_sets d
                 where d.day >= p_day - 25 and d.day < p_day and p.id = any(d.prompt_ids)) as recent
        from public.prompts p
        where p.status = 'live'
      ) b
    ) c
    order by recent, (rk > 2), random()
    limit 7)
  on conflict (day) do nothing;

  select prompt_ids into v from public.daily_sets where day = p_day;
  return v;
end;
$$;
