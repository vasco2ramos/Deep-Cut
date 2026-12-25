-- The referee: when a game ends, an AI looks at the answers that weren't on the lists.
-- Good ones score, and join the list for every later game. The AI call lives in
-- supabase/functions/referee. Everything here that changes data is for the service role only.

create table if not exists public.answer_reviews (
  prompt_id uuid not null references public.prompts on delete cascade,
  norm text not null,
  raw_text text not null,
  ok boolean not null,
  name_en text, name_pt text, name_it text,
  rarity smallint check (rarity between 1 and 5),
  answer_key text,                 -- the answer it counts as
  created_at timestamptz not null default now(),
  primary key (prompt_id, norm)
);
alter table public.answer_reviews enable row level security;
alter table public.submissions add column if not exists revised boolean not null default false;

-- Closed lists are complete, so the referee may accept other spellings but no new entries.
alter table public.list_categories add column if not exists closed boolean not null default false;
insert into public.list_categories (list, category, closed) values
 ('capitals','capitals',true),('elements','science',true),('planets','science',true),('dwarf_planets','science',true),
 ('zodiac','myth',true),('greek','myth',true),('wonders','places',true),('us_states','places',true),('it_regions','places',true),
 ('pt_districts','places',true),('es_regions','places',true),('br_states','places',true),('de_states','places',true),
 ('ca_provinces','places',true),('olympic_sports','sport',true)
on conflict (list) do update set closed = true;

create or replace function public.dc_prompt_closed(p_prompt uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select d.kind <> 'list' or d.param in ('football_clubs:champions', 'water:ocean')
           or coalesce((select c.closed from public.list_categories c where c.list = split_part(d.param, ':', 1)), false)
    from public.prompts p join public.prompt_defs d on d.slug = p.slug where p.id = p_prompt), true);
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

  insert into public.answer_tiers (answer_id, lang, tier)
  select distinct on (a.id, l.code) a.id, l.code, r.rarity
  from public.answer_reviews r
  join public.answers a on a.prompt_id = r.prompt_id and a.key = r.answer_key
  cross join public.languages l
  where r.ok and r.answer_key like 'ai-%'
  order by a.id, l.code, r.created_at
  on conflict (answer_id, lang) do update set tier = excluded.tier;
end;
$$;

-- Same tiers as before for the lists. Referee answers keep the rarity the referee gave.
create or replace function public.dc_recompute_tiers()
returns void language plpgsql security definer set search_path = '' as $$
begin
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
    where a.key not like 'ai-%'
  ) ranked
  on conflict (answer_id, lang) do update set tier = excluded.tier;
  perform public.dc_reviews_apply();
end;
$$;

-- The submissions of one finished game: a room by code, or a solo trip by id.
create or replace function public.dc_game_submissions(p_code text, p_play uuid)
returns setof public.submissions language sql stable security definer set search_path = '' as $$
  select s.* from public.submissions s
  join public.room_rounds rr on rr.id = s.round_id
  join public.rooms r on r.id = rr.room_id
  where p_code is not null and r.code = upper(p_code) and r.status = 'finished'
  union all
  select s.* from public.submissions s
  where p_code is null and s.play_id = p_play
    and not exists (select 1 from public.play_prompts pp where pp.play_id = p_play
                    and not exists (select 1 from public.submissions x where x.play_id = p_play and x.idx = pp.idx));
$$;

-- What the referee still has to look at. The daily cap bounds the cost if someone floods the game.
create or replace function public.dc_review_pending(p_code text, p_play uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('prompt_id', prompt_id, 'norm', norm, 'answer', raw_text, 'prompt', prompt, 'closed', closed)), '[]'::jsonb)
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

-- Save verdicts: [{prompt_id, answer, ok, en, pt, it, rarity}]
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
    insert into public.answer_reviews (prompt_id, norm, raw_text, ok, name_en, name_pt, name_it, rarity, answer_key)
    values (v_prompt, public.dc_norm(e->>'answer'), left(e->>'answer', 80), v_ok,
            case when v_ok then v_en end, case when v_ok then v_pt end, case when v_ok then v_it end,
            case when v_ok then least(5, greatest(1, coalesce((e->>'rarity')::int, 3))) end, v_key)
    on conflict (prompt_id, norm) do nothing;
  end loop;
  perform public.dc_reviews_apply();
end;
$$;

-- Give the points. In a room, an answer somebody else also gave is still a duplicate.
create or replace function public.dc_review_score(p_code text, p_play uuid)
returns int language plpgsql security definer set search_path = '' as $$
declare v_n int;
begin
  -- One at a time per game, so nobody is paid twice.
  perform 1 from public.rooms where code = upper(p_code) for update;
  perform 1 from public.daily_plays where id = p_play and p_code is null for update;

  with hit as (
    select s.id, a.id as answer_id, t.tier,
           (select n.name from public.answer_names n where n.answer_id = a.id and n.lang = s.lang and n.is_primary limit 1) as name
    from public.dc_game_submissions(p_code, p_play) s
    join public.answer_reviews r on r.prompt_id = s.prompt_id and r.norm = public.dc_norm(s.raw_text) and r.ok
    join public.answers a on a.prompt_id = r.prompt_id and a.key = r.answer_key
    join public.answer_tiers t on t.answer_id = a.id and t.lang = s.lang
    where s.outcome = 'no_match'
  )
  update public.submissions s
  set answer_id = hit.answer_id, matched_name = hit.name, tier = hit.tier, points = public.dc_points(hit.tier), outcome = 'scored', revised = true
  from hit where s.id = hit.id;
  get diagnostics v_n = row_count;

  if v_n > 0 and p_code is not null then
    update public.submissions s set outcome = 'duplicate', points = 0
    where s.revised and s.id in (select id from public.dc_game_submissions(p_code, null))
      and exists (select 1 from public.submissions o where o.round_id = s.round_id and o.answer_id = s.answer_id and o.id <> s.id);
    update public.room_players p
    set score = coalesce((select sum(s.points) from public.submissions s join public.room_rounds rr on rr.id = s.round_id
                          where rr.room_id = p.room_id and s.player_id = p.player_id), 0)
    where p.room_id = (select id from public.rooms where code = upper(p_code));
  end if;
  return v_n;
end;
$$;

-- What changed, for the screens. Rooms: once finished. Solo: only your own trip.
create or replace function public.dc_second_look(p_code text default null, p_play uuid default null, p_player uuid default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'nickname', rp.nickname, 'input', s.raw_text, 'answer', s.matched_name, 'tier', s.tier,
           'points', s.points, 'outcome', s.outcome) order by s.points, s.id), '[]'::jsonb)
  from public.dc_game_submissions(p_code, p_play) s
  left join public.room_rounds rr on rr.id = s.round_id
  left join public.room_players rp on rp.room_id = rr.room_id and rp.player_id = s.player_id
  where s.revised and (p_code is not null and rp.active or p_code is null and s.player_id = p_player);
$$;

revoke execute on function public.dc_prompt_closed(uuid) from public, anon, authenticated;
revoke execute on function public.dc_reviews_apply() from public, anon, authenticated;
revoke execute on function public.dc_recompute_tiers() from public, anon, authenticated;
revoke execute on function public.dc_game_submissions(text, uuid) from public, anon, authenticated;
revoke execute on function public.dc_review_pending(text, uuid) from public, anon, authenticated;
revoke execute on function public.dc_review_store(jsonb) from public, anon, authenticated;
revoke execute on function public.dc_review_score(text, uuid) from public, anon, authenticated;
grant execute on function public.dc_review_pending(text, uuid) to service_role;
grant execute on function public.dc_review_store(jsonb) to service_role;
grant execute on function public.dc_review_score(text, uuid) to service_role;
revoke execute on function public.dc_second_look(text, uuid, uuid) from public;
grant execute on function public.dc_second_look(text, uuid, uuid) to anon, authenticated;
