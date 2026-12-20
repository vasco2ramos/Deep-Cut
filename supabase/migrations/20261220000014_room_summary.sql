-- End-of-game summary for a party room: one row per player with the numbers
-- the finale screen turns into a podium and awards. Only available once the
-- room is finished, so it can't leak anything mid-game.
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
      where p.room_id = r.id
      group by p.id
    ) q
  ), '[]'::jsonb);
end;
$$;
revoke execute on function public.dc_room_summary(text) from public;
grant execute on function public.dc_room_summary(text) to anon, authenticated;
