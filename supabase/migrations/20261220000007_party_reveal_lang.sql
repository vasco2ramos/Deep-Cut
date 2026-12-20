-- TV reveal shows answers in the room's language; deep cut example falls back to the rarest unpicked answer.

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
               'nickname', p.nickname, 'input', s.raw_text,
               'matched', coalesce((select x.name from public.answer_names x
                                    where x.answer_id = s.answer_id and x.lang = r.lang and x.is_primary limit 1), s.matched_name),
               'tier', s.tier, 'points', s.points, 'outcome', s.outcome)
             order by s.points desc, s.tier desc nulls last, p.nickname)
        into v_reveal
      from public.submissions s join public.room_players p on p.room_id = r.id and p.player_id = s.player_id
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
               'nickname', p.nickname, 'lang', p.lang, 'score', p.score, 'me', p.player_id = p_player,
               'answered', rr.id is not null and exists (select 1 from public.submissions s where s.round_id = rr.id and s.player_id = p.player_id))
             order by p.score desc, p.joined_at)
      from public.room_players p where p.room_id = r.id), '[]'::jsonb),
    'round', v_round);
end;
$$;
