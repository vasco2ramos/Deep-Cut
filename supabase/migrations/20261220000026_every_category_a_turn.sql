-- Rounds draw a category first and then one of its questions. Before, a category with
-- 60 questions came up twenty times as often as one with three.
do $$
declare f text := pg_get_functiondef('public.dc_room_start_round(text,uuid)'::regprocedure);
begin
  if f like '%luck%' then return; end if;
  f := replace(f, 'join public.dc_seen_counts(v_players) s on s.prompt_id = p.id',
    'join public.dc_seen_counts(v_players) s on s.prompt_id = p.id
  join (select c.category, random() as luck from (select distinct category from public.prompts) c) k on k.category = p.category');
  f := replace(f, 'xp.category = p.category),
           random()', 'xp.category = p.category),
           k.luck,
           random()');
  if f not like '%k.luck,%' or f not like '%as luck%' then raise exception 'dc_room_start_round changed'; end if;
  execute f;
end $$;
