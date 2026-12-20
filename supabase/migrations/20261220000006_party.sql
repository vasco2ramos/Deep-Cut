-- Party mode: a TV hosts a room, phones join with a code, everyone answers the
-- same prompt in their own language. An answer someone else in the room also
-- gave scores 0. Host actions need the room's host_secret.

alter table public.rooms
  add column lang text not null default 'en' references public.languages,
  add column rounds_total smallint not null default 7;

alter table public.submissions
  add constraint submissions_round_fk foreign key (round_id) references public.room_rounds on delete cascade;
create unique index submissions_one_per_round on public.submissions (round_id, player_id) where round_id is not null;

-- Rarity context for an answer: how many answers sit in each tier for this
-- prompt and language, and what share of players picked this answer.
create or replace function public.dc_answer_context(p_prompt uuid, p_lang text, p_answer uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'tier_counts', (
      select jsonb_agg(coalesce(c.n, 0) order by g.t)
      from generate_series(1, 5) g(t)
      left join (
        select t.tier, count(*) n from public.answer_tiers t
        join public.answers a on a.id = t.answer_id
        where a.prompt_id = p_prompt and t.lang = p_lang group by t.tier
      ) c on c.tier = g.t),
    'total_answers', (select count(*) from public.answers where prompt_id = p_prompt),
    'pick_share', (
      select case when sum(s.picks) > 0
        then round(coalesce(max(s.picks) filter (where s.answer_id = p_answer), 0)::numeric / sum(s.picks), 3)
      end
      from public.answer_stats s join public.answers a on a.id = s.answer_id
      where a.prompt_id = p_prompt));
$$;

-- Solo submit now also returns rarity context.
create or replace function public.dc_submit(p_play uuid, p_player uuid, p_idx int, p_text text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_lang text; v_prompt uuid; v_opened timestamptz; v_timer int;
  v_answer uuid; v_name text; v_tier smallint; v_points int := 0; v_outcome text;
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
    select m.answer_id, m.matched_name into v_answer, v_name from public.dc_match(v_prompt, v_lang, v_text) m;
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

  select n.name into v_deep
  from public.answers a
  join public.answer_tiers t on t.answer_id = a.id and t.lang = v_lang and t.tier = 5
  join public.answer_names n on n.answer_id = a.id and n.lang = v_lang and n.is_primary
  where a.prompt_id = v_prompt and a.id is distinct from v_answer
  order by md5(a.id::text || p_play::text)
  limit 1;

  return jsonb_build_object(
    'idx', p_idx, 'outcome', v_outcome, 'matched', v_name, 'tier', v_tier, 'points', v_points,
    'deep_cut_example', v_deep,
    'context', public.dc_answer_context(v_prompt, v_lang, v_answer),
    'state', public.dc_play_state(p_play));
end;
$$;

create or replace function public.dc_room_code()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  c text;
begin
  loop
    select string_agg(substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1), '')
      into c from generate_series(1, 4);
    exit when not exists (select 1 from public.rooms where code = c and created_at > now() - interval '1 day');
  end loop;
  return c;
end;
$$;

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
      'answered', (select count(*) from public.submissions where round_id = rr.id));

    if rr.revealed then
      select jsonb_agg(jsonb_build_object(
               'nickname', p.nickname, 'input', s.raw_text, 'matched', s.matched_name,
               'tier', s.tier, 'points', s.points, 'outcome', s.outcome)
             order by s.points desc, s.tier desc nulls last, p.nickname)
        into v_reveal
      from public.submissions s join public.room_players p on p.room_id = r.id and p.player_id = s.player_id
      where s.round_id = rr.id;

      v_round := v_round || jsonb_build_object(
        'reveal', coalesce(v_reveal, '[]'::jsonb),
        'deep_cut_example', (
          select n.name from public.answers a
          join public.answer_tiers t on t.answer_id = a.id and t.lang = r.lang and t.tier = 5
          join public.answer_names n on n.answer_id = a.id and n.lang = r.lang and n.is_primary
          where a.prompt_id = rr.prompt_id
            and not exists (select 1 from public.submissions s where s.round_id = rr.id and s.answer_id = a.id)
          order by md5(a.id::text || rr.id::text) limit 1));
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
               'nickname', p.nickname, 'lang', p.lang, 'score', p.score, 'me', p.player_id = p_player,
               'answered', rr.id is not null and exists (select 1 from public.submissions s where s.round_id = rr.id and s.player_id = p.player_id))
             order by p.score desc, p.joined_at)
      from public.room_players p where p.room_id = r.id), '[]'::jsonb),
    'round', v_round);
end;
$$;

create or replace function public.dc_room_create(p_lang text, p_rounds int default 7)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.rooms;
begin
  if not exists (select 1 from public.languages where code = p_lang) then raise exception 'bad_lang'; end if;
  insert into public.rooms (code, lang, rounds_total)
  values (public.dc_room_code(), p_lang, least(greatest(coalesce(p_rounds, 7), 1), 15))
  returning * into r;
  return jsonb_build_object('code', r.code, 'host_secret', r.host_secret);
end;
$$;

create or replace function public.dc_room_join(p_code text, p_player uuid, p_nickname text, p_lang text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_room uuid;
  v_nick text := left(btrim(coalesce(p_nickname, '')), 16);
begin
  if v_nick = '' then raise exception 'nickname_required'; end if;
  if not exists (select 1 from public.languages where code = p_lang) then raise exception 'bad_lang'; end if;
  select id into v_room from public.rooms where code = upper(p_code) and status <> 'finished' order by created_at desc limit 1;
  if v_room is null then raise exception 'room_not_found'; end if;
  if (select count(*) from public.room_players where room_id = v_room and player_id <> p_player) >= 12 then
    raise exception 'room_full';
  end if;

  insert into public.room_players (room_id, player_id, nickname, lang)
  values (v_room, p_player, v_nick, p_lang)
  on conflict (room_id, player_id) do update set nickname = excluded.nickname, lang = excluded.lang;

  return public.dc_room_state(p_code, p_player);
end;
$$;

create or replace function public.dc_room_start_round(p_code text, p_secret uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r public.rooms;
  v_last public.room_rounds;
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

  select p.id, p.timer_s into v_prompt, v_timer
  from public.prompts p
  where p.status = 'live'
    and not exists (select 1 from public.room_rounds x where x.room_id = r.id and x.prompt_id = p.id)
  order by random() limit 1;

  insert into public.room_rounds (room_id, n, prompt_id, ends_at)
  values (r.id, coalesce(v_last.n, 0) + 1, v_prompt, now() + make_interval(secs => v_timer));
  update public.rooms set status = 'playing' where id = r.id;

  return public.dc_room_state(p_code);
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
  select lang into v_lang from public.room_players where room_id = r.id and player_id = p_player;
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

-- Score the round. Allowed once time is up or everyone has answered.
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
     and (select count(*) from public.submissions where round_id = rr.id)
       < (select count(*) from public.room_players where room_id = r.id) then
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

revoke execute on function public.dc_answer_context(uuid, text, uuid) from public, anon, authenticated;
revoke execute on function public.dc_room_code() from public, anon, authenticated;
grant execute on function public.dc_room_state(text, uuid) to anon, authenticated;
grant execute on function public.dc_room_create(text, int) to anon, authenticated;
grant execute on function public.dc_room_join(text, uuid, text, text) to anon, authenticated;
grant execute on function public.dc_room_start_round(text, uuid) to anon, authenticated;
grant execute on function public.dc_room_submit(text, uuid, text) to anon, authenticated;
grant execute on function public.dc_room_reveal(text, uuid) to anon, authenticated;
