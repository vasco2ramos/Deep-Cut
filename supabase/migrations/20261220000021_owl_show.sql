-- What the owl's show needs, and questions that are complete on their own.

-- Everything the owl judged in a finished game, the ones it turned down included.
create or replace function public.dc_owl_show(p_code text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'nickname', rp.nickname, 'input', s.raw_text, 'answer', s.matched_name, 'tier', s.tier,
           'points', s.points, 'outcome', s.outcome,
           'tv', (select t.text from public.prompt_texts t where t.prompt_id = s.prompt_id and t.lang = r.lang)) order by s.points, s.id), '[]'::jsonb)
  from public.dc_game_submissions(p_code, null) s
  join public.room_rounds rr on rr.id = s.round_id
  join public.rooms r on r.id = rr.room_id
  join public.room_players rp on rp.room_id = rr.room_id and rp.player_id = s.player_id and rp.active
  where s.revised or (s.outcome = 'no_match' and exists (
    select 1 from public.answer_reviews v where v.prompt_id = s.prompt_id and v.norm = public.dc_norm(s.raw_text) and not v.ok));
$$;
revoke execute on function public.dc_owl_show(text) from public;
grant execute on function public.dc_owl_show(text) to anon, authenticated;

-- One question can be complete while the rest of its list is open: every Pixar film, but not every film.
alter table public.prompt_defs add column if not exists closed boolean not null default false;
create or replace function public.dc_prompt_closed(p_prompt uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select d.closed or d.kind <> 'list' or d.param in ('football_clubs:champions', 'water:ocean')
           or coalesce((select c.closed from public.list_categories c where c.list = split_part(d.param, ':', 1)), false)
    from public.prompts p join public.prompt_defs d on d.slug = p.slug where p.id = p_prompt), true);
$$;

do $$
declare f text := pg_get_functiondef('public.dc_build_country_prompts()'::regprocedure);
begin
  f := replace(f, 'values (d.slug, ''geography'')', 'values (d.slug, case when d.slug = ''eurovision-winner'' then ''pop'' else ''geography'' end)');
  if f not like '%eurovision-winner%' then raise exception 'dc_build_country_prompts changed'; end if;
  execute f;
end $$;
