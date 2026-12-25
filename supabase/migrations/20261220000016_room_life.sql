-- Rooms that last a whole evening: pick your own animal, remove people who left,
-- end a round early, and play again with the same code and players.

alter table public.room_players add column if not exists critter smallint check (critter between 0 and 11);
alter table public.room_players add column if not exists active boolean not null default true;
create unique index if not exists room_players_critter on public.room_players (room_id, critter) where active;

create or replace function public.dc_room_state(p_code text, p_player uuid default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  r public.rooms;
  rr public.room_rounds;
  v_lang text;
  v_round jsonb;
  v_reveal jsonb;
  v_me jsonb;
begin
  select * into r from public.rooms where code = upper(p_code) order by created_at desc limit 1;
  if r.id is null then raise exception 'room_not_found'; end if;

  select * into rr from public.room_rounds where room_id = r.id order by n desc limit 1;
  select lang into v_lang from public.room_players where room_id = r.id and player_id = p_player;
  v_lang := coalesce(v_lang, r.lang);

  if rr.id is not null then
    v_round := jsonb_build_object(
      'id', rr.id,
      'n', rr.n,
      'revealed', rr.revealed,
      'seconds_left', greatest(0, extract(epoch from rr.ends_at - now())),
      'timer_s', (select timer_s from public.prompts where id = rr.prompt_id),
      'prompt', (select text from public.prompt_texts where prompt_id = rr.prompt_id and lang = v_lang),
      'answered', (select count(*) from public.submissions s join public.room_players p on p.room_id = r.id and p.player_id = s.player_id and p.active
                   where s.round_id = rr.id));

    if rr.revealed then
      select jsonb_agg(jsonb_build_object(
               'nickname', p.nickname, 'input', s.raw_text,
               'matched', coalesce((select x.name from public.answer_names x
                                    where x.answer_id = s.answer_id and x.lang = r.lang and x.is_primary limit 1), s.matched_name),
               'tier', s.tier, 'points', s.points, 'outcome', s.outcome)
             order by s.points desc, s.tier desc nulls last, p.nickname)
        into v_reveal
      from public.submissions s join public.room_players p on p.room_id = r.id and p.player_id = s.player_id and p.active
      where s.round_id = rr.id;

      v_round := v_round || jsonb_build_object(
        'reveal', coalesce(v_reveal, '[]'::jsonb),
        'deep_cut_example', (
          select n.name from public.answers a
          join public.answer_tiers t on t.answer_id = a.id and t.lang = r.lang
          join public.answer_names n on n.answer_id = a.id and n.lang = r.lang and n.is_primary
          where a.prompt_id = rr.prompt_id
            and not exists (select 1 from public.submissions s where s.round_id = rr.id and s.answer_id = a.id)
          order by t.tier desc, md5(a.id::text || rr.id::text) limit 1));
    end if;

    if p_player is not null then
      select jsonb_build_object('answered', true, 'input', s.raw_text,
               'matched', case when rr.revealed then s.matched_name end,
               'tier', case when rr.revealed then s.tier end,
               'points', case when rr.revealed then s.points end,
               'outcome', case when rr.revealed then s.outcome end)
        into v_me
      from public.submissions s where s.round_id = rr.id and s.player_id = p_player;
      v_round := v_round || jsonb_build_object('me', coalesce(v_me, jsonb_build_object('answered', false)));
    end if;
  end if;

  return jsonb_build_object(
    'room', jsonb_build_object('code', r.code, 'status', r.status, 'lang', r.lang, 'rounds_total', r.rounds_total),
    'players', coalesce((
      select jsonb_agg(jsonb_build_object(
               'nickname', p.nickname, 'lang', p.lang, 'score', p.score, 'critter', p.critter, 'me', p.player_id = p_player,
               'answered', rr.id is not null and exists (select 1 from public.submissions s where s.round_id = rr.id and s.player_id = p.player_id))
             order by p.score desc, p.joined_at)
      from public.room_players p where p.room_id = r.id and p.active), '[]'::jsonb),
    'round', v_round);
end;
$$;

create or replace function public.dc_room_submit(p_code text, p_player uuid, p_text text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r public.rooms;
  rr public.room_rounds;
  v_lang text;
  v_text text := left(btrim(coalesce(p_text, '')), 80);
  v_answer uuid; v_name text; v_tier smallint; v_outcome text; v_points int := 0;
begin
  select * into r from public.rooms where code = upper(p_code) order by created_at desc limit 1;
  if r.id is null then raise exception 'room_not_found'; end if;
  select lang into v_lang from public.room_players where room_id = r.id and player_id = p_player and active;
  if v_lang is null then raise exception 'not_in_room'; end if;
  select * into rr from public.room_rounds where room_id = r.id order by n desc limit 1;
  if rr.id is null or rr.revealed then raise exception 'no_live_round'; end if;
  if exists (select 1 from public.submissions where round_id = rr.id and player_id = p_player) then
    raise exception 'already_answered';
  end if;

  if now() > rr.ends_at + interval '3 seconds' then
    v_outcome := 'late';
  elsif v_text = '' then
    v_outcome := 'empty';
  else
    select m.answer_id, m.matched_name into v_answer, v_name from public.dc_match(rr.prompt_id, v_lang, v_text) m;
    if v_answer is null then
      v_outcome := 'no_match';
    else
      select tier into v_tier from public.answer_tiers where answer_id = v_answer and lang = v_lang;
      v_tier := coalesce(v_tier, 1);
      v_points := public.dc_points(v_tier);
      v_outcome := 'scored';
    end if;
  end if;

  insert into public.submissions (round_id, player_id, prompt_id, lang, raw_text, answer_id, matched_name, tier, points, outcome)
  values (rr.id, p_player, rr.prompt_id, v_lang, v_text, v_answer, v_name, v_tier, v_points, v_outcome);

  return public.dc_room_state(p_code, p_player);
end;
$$;

create or replace function public.dc_room_reveal(p_code text, p_secret uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r public.rooms;
  rr public.room_rounds;
begin
  select * into r from public.rooms where code = upper(p_code) and host_secret = p_secret order by created_at desc limit 1;
  if r.id is null then raise exception 'not_host'; end if;
  select * into rr from public.room_rounds where room_id = r.id order by n desc limit 1;
  if rr.id is null or rr.revealed then return public.dc_room_state(p_code); end if;

  if now() < rr.ends_at
     and exists (select 1 from public.room_players p where p.room_id = r.id and p.active
                   and not exists (select 1 from public.submissions s where s.round_id = rr.id and s.player_id = p.player_id)) then
    raise exception 'round_not_over';
  end if;

  update public.submissions s set outcome = 'duplicate', points = 0
  where s.round_id = rr.id and s.answer_id in (
    select answer_id from public.submissions
    where round_id = rr.id and answer_id is not null
    group by answer_id having count(*) > 1);

  insert into public.answer_stats (answer_id, picks)
  select answer_id, count(*) from public.submissions where round_id = rr.id and answer_id is not null group by answer_id
  on conflict (answer_id) do update set picks = public.answer_stats.picks + excluded.picks;

  update public.room_players p set score = p.score + s.points
  from public.submissions s
  where s.round_id = rr.id and s.player_id = p.player_id and p.room_id = r.id;

  update public.room_rounds set revealed = true where id = rr.id;
  if rr.n >= r.rounds_total then
    update public.rooms set status = 'finished' where id = r.id;
  end if;

  return public.dc_room_state(p_code);
end;
$$;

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
  if not exists (select 1 from public.room_players where room_id = r.id and active) then raise exception 'no_players'; end if;

  select * into v_last from public.room_rounds where room_id = r.id order by n desc limit 1;
  if v_last.id is not null and not v_last.revealed then raise exception 'round_in_progress'; end if;
  if coalesce(v_last.n, 0) >= r.rounds_total then
    update public.rooms set status = 'finished' where id = r.id;
    return public.dc_room_state(p_code);
  end if;

  select category into v_last_cat from public.prompts where id = v_last.prompt_id;
  select array_agg(player_id) into v_players from public.room_players where room_id = r.id and active;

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

create or replace function public.dc_room_summary(p_code text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r public.rooms;
begin
  select * into r from public.rooms where code = upper(p_code) order by created_at desc limit 1;
  if r.id is null then raise exception 'room_not_found'; end if;
  if r.status <> 'finished' then raise exception 'not_finished'; end if;

  return coalesce((
    select jsonb_agg(x order by (x->>'score')::int desc, x->>'joined')
    from (
      select jsonb_build_object(
        'nickname', p.nickname,
        'joined', p.joined_at,
        'score', p.score,
        'deep_cuts', count(*) filter (where s.outcome = 'scored' and s.tier = 5),
        'shortcuts', count(*) filter (where s.outcome = 'scored' and s.tier >= 3),
        'scored', count(*) filter (where s.outcome = 'scored'),
        'duplicates', count(*) filter (where s.outcome = 'duplicate'),
        'misses', count(*) filter (where s.outcome in ('no_match', 'empty', 'late'))
                  + (select count(*) from public.room_rounds rr2 where rr2.room_id = r.id
                       and not exists (select 1 from public.submissions s2 where s2.round_id = rr2.id and s2.player_id = p.player_id)),
        'best', (
          select jsonb_build_object('answer', b.matched_name, 'tier', b.tier, 'points', b.points,
                   'prompt', (select t.text from public.prompt_texts t where t.prompt_id = b.prompt_id and t.lang = p.lang))
          from public.submissions b join public.room_rounds br on br.id = b.round_id
          where br.room_id = r.id and b.player_id = p.player_id and b.outcome = 'scored'
          order by b.points desc, b.tier desc, b.created_at limit 1)
      ) as x
      from public.room_players p
      left join public.room_rounds rr on rr.room_id = r.id
      left join public.submissions s on s.round_id = rr.id and s.player_id = p.player_id
      where p.room_id = r.id and p.active
      group by p.id
    ) q
  ), '[]'::jsonb);
end;
$$;

-- Joining gives a free animal at random. Coming back keeps the old score and, if still free, the old animal.
create or replace function public.dc_room_join(p_code text, p_player uuid, p_nickname text, p_lang text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_room uuid;
  v_nick text := left(btrim(coalesce(p_nickname, '')), 16);
  v_critter smallint;
begin
  if v_nick = '' then raise exception 'nickname_required'; end if;
  if not exists (select 1 from public.languages where code = p_lang) then raise exception 'bad_lang'; end if;
  select id into v_room from public.rooms where code = upper(p_code) and status <> 'finished' order by created_at desc limit 1 for update;
  if v_room is null then raise exception 'room_not_found'; end if;
  if (select count(*) from public.room_players where room_id = v_room and player_id <> p_player and active) >= 12 then
    raise exception 'room_full';
  end if;
  if exists (select 1 from public.room_players where room_id = v_room and player_id <> p_player and active and lower(nickname) = lower(v_nick)) then
    raise exception 'name_taken';
  end if;

  select g into v_critter
  from generate_series(0, 11) g
  where not exists (select 1 from public.room_players x where x.room_id = v_room and x.critter = g and x.active and x.player_id <> p_player)
  order by (g is not distinct from (select critter from public.room_players y where y.room_id = v_room and y.player_id = p_player)) desc, random()
  limit 1;

  insert into public.room_players (room_id, player_id, nickname, lang, critter)
  values (v_room, p_player, v_nick, p_lang, v_critter)
  on conflict (room_id, player_id) do update
    set nickname = excluded.nickname, lang = excluded.lang, critter = excluded.critter, active = true;

  return public.dc_room_state(p_code, p_player);
end;
$$;

-- Choose an animal, in the lobby only so nobody changes lanes mid-race.
create or replace function public.dc_room_pick(p_code text, p_player uuid, p_critter int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room uuid;
begin
  if p_critter is null or p_critter not between 0 and 11 then raise exception 'bad_critter'; end if;
  select id into v_room from public.rooms where code = upper(p_code) and status = 'lobby' order by created_at desc limit 1 for update;
  if v_room is null then raise exception 'not_in_lobby'; end if;
  if exists (select 1 from public.room_players where room_id = v_room and critter = p_critter and active and player_id <> p_player) then
    raise exception 'critter_taken';
  end if;
  update public.room_players set critter = p_critter where room_id = v_room and player_id = p_player and active;
  if not found then raise exception 'not_in_room'; end if;
  return public.dc_room_state(p_code, p_player);
end;
$$;

create or replace function public.dc_room_leave(p_code text, p_player uuid)
returns void language sql security definer set search_path = '' as $$
  update public.room_players set active = false
  where player_id = p_player
    and room_id = (select id from public.rooms where code = upper(p_code) order by created_at desc limit 1);
$$;

create or replace function public.dc_room_kick(p_code text, p_secret uuid, p_nickname text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room uuid;
begin
  select id into v_room from public.rooms where code = upper(p_code) and host_secret = p_secret;
  if v_room is null then raise exception 'not_host'; end if;
  update public.room_players set active = false where room_id = v_room and nickname = p_nickname;
  return public.dc_room_state(p_code);
end;
$$;

-- The host doesn't want to wait for the clock.
create or replace function public.dc_room_end_round(p_code text, p_secret uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room uuid;
begin
  select id into v_room from public.rooms where code = upper(p_code) and host_secret = p_secret;
  if v_room is null then raise exception 'not_host'; end if;
  update public.room_rounds set ends_at = least(ends_at, now()) where room_id = v_room and not revealed;
  return public.dc_room_reveal(p_code, p_secret);
end;
$$;

-- Same code, host and players, fresh scores. The finished game is kept under an
-- archived code, so its questions still count as seen.
create or replace function public.dc_room_rematch(p_code text, p_secret uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.rooms; v_new uuid;
begin
  select * into r from public.rooms where code = upper(p_code) and host_secret = p_secret for update;
  if r.id is null then raise exception 'not_host'; end if;
  if r.status = 'lobby' then return public.dc_room_state(p_code); end if; -- pressed twice
  if r.status <> 'finished' then raise exception 'not_finished'; end if;

  update public.rooms set code = r.code || '-' || r.id where id = r.id;
  insert into public.rooms (code, host_secret, lang, rounds_total)
  values (r.code, r.host_secret, r.lang, r.rounds_total) returning id into v_new;
  insert into public.room_players (room_id, player_id, nickname, lang, critter, joined_at)
  select v_new, player_id, nickname, lang, critter, joined_at from public.room_players where room_id = r.id and active;
  return public.dc_room_state(p_code);
end;
$$;

revoke execute on function public.dc_room_pick(text, uuid, int) from public;
revoke execute on function public.dc_room_leave(text, uuid) from public;
revoke execute on function public.dc_room_kick(text, uuid, text) from public;
revoke execute on function public.dc_room_end_round(text, uuid) from public;
revoke execute on function public.dc_room_rematch(text, uuid) from public;
grant execute on function public.dc_room_pick(text, uuid, int) to anon, authenticated;
grant execute on function public.dc_room_leave(text, uuid) to anon, authenticated;
grant execute on function public.dc_room_kick(text, uuid, text) to anon, authenticated;
grant execute on function public.dc_room_end_round(text, uuid) to anon, authenticated;
grant execute on function public.dc_room_rematch(text, uuid) to anon, authenticated;
