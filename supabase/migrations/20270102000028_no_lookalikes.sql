-- Two questions can differ and still feel like the same one: "borders Iran", "borders India" and
-- "landlocked" are all answered with countries. A question's pool is where its answers come from,
-- and a game now takes one question from each pool. It also remembers everything asked since the
-- room opened, rematches included, whoever has joined or left in the meantime.
create or replace function public.dc_pool(p_kind text, p_param text)
returns text language sql immutable set search_path = '' as $$
  select case
    when p_kind <> 'list' then 'countries'
    when p_param like 'syn\_%' then 'synonyms'
    else split_part(p_param, ':', 1)
  end;
$$;
revoke execute on function public.dc_pool(text, text) from public, anon, authenticated;

create or replace function public.dc_room_start_round(p_code text, p_secret uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r public.rooms;
  v_last public.room_rounds;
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

  select array_agg(player_id) into v_players from public.room_players where room_id = r.id and active;

  with asked as (
    -- A rematch is a new room with the same host secret.
    select x.prompt_id, x.n, x.room_id = r.id as this_game, p.category, public.dc_pool(d.kind, d.param) as pool
    from public.rooms o
    join public.room_rounds x on x.room_id = o.id
    join public.prompts p on p.id = x.prompt_id
    left join public.prompt_defs d on d.slug = p.slug
    where o.host_secret = r.host_secret
  ),
  topics as (
    select c.category, random() as luck,
      (select count(*) from asked a where a.this_game and a.category = c.category) as used,
      c.category is not distinct from (select a.category from asked a where a.this_game order by a.n desc limit 1) as just_had
    from (select distinct category from public.prompts) c
  )
  select p.id, p.timer_s into v_prompt, v_timer
  from public.prompts p
  join public.dc_seen_counts(v_players) s on s.prompt_id = p.id
  join topics t on t.category = p.category
  left join public.prompt_defs d on d.slug = p.slug
  where p.status = 'live'
    and not exists (select 1 from asked a where a.this_game and a.prompt_id = p.id)
  order by
    exists (select 1 from asked a where a.prompt_id = p.id),
    exists (select 1 from asked a where a.this_game and a.pool = public.dc_pool(d.kind, d.param)),
    t.used >= 2,
    t.just_had,
    s.seen,
    t.used,
    t.luck,
    random()
  limit 1;

  insert into public.room_rounds (room_id, n, prompt_id, ends_at)
  values (r.id, coalesce(v_last.n, 0) + 1, v_prompt, now() + make_interval(secs => v_timer));
  update public.rooms set status = 'playing' where id = r.id;

  return public.dc_room_state(p_code);
end;
$$;
