-- Deep Cut test suite. Runs inside a transaction and rolls back, so it is safe
-- against any database. CI: psql -v ON_ERROR_STOP=1 -f supabase/tests/game_test.sql
-- A failing check raises an exception with its label.

begin;

create function pg_temp.check(cond boolean, label text) returns void language plpgsql as $$
begin
  if cond is not true then raise exception 'FAIL: %', label; end if;
  update pg_temp.t_count set n = n + 1;
end $$;

create table pg_temp.t_count (n int);
insert into pg_temp.t_count values (0);
grant select, update on pg_temp.t_count to public;

-- Matching cases: prompt slug, player language, input, expected answer key (null = no match)
create table pg_temp.t_match (slug text, lang text, input text, expected text);
insert into pg_temp.t_match values
  -- exact, any language
  ('country-europe', 'it', 'germany', 'DEU'), ('country-europe', 'it', 'Germania', 'DEU'),
  ('country-europe', 'pt', 'Alemanha', 'DEU'), ('country-europe', 'en', 'UK', 'GBR'),
  ('country-europe', 'pt', 'Poland', 'POL'), ('country-europe', 'it', 'Czech Republic', 'CZE'),
  -- accents and articles
  ('country-europe', 'pt', 'Polonia', 'POL'), ('country-any', 'it', 'l''Italia', 'ITA'),
  ('country-any', 'pt', 'Sao Tome e Principe', 'STP'),
  -- typos
  ('country-europe', 'en', 'Portgual', 'PRT'), ('country-europe', 'en', 'Itlay', 'ITA'),
  ('country-europe', 'en', 'Lichtenstein', 'LIE'), ('country-europe', 'en', 'Spian', 'ESP'),
  ('country-any', 'en', 'Austrlia', 'AUS'), ('country-any', 'en', 'Omen', 'OMN'),
  ('country-africa', 'en', 'Nigera', 'NGA'), ('country-asia', 'en', 'Irak', 'IRQ'),
  ('country-europe', 'pt', 'Frnce', 'FRA'), ('country-any', 'it', 'Spian', 'ESP'),
  -- wrong category or nonsense
  ('country-europe', 'en', 'Brazil', null), ('country-europe', 'en', 'xyz', null),
  ('country-any', 'en', 'New Caledonia', null), ('country-any', 'en', 'Narnia', null),
  -- short inputs stay strict
  ('country-any', 'en', 'Pe', null),
  -- per-prompt aliases
  ('world-cup-winner', 'en', 'England', 'GBR'), ('world-cup-winner', 'pt', 'Inglaterra', 'GBR'),
  ('country-any', 'en', 'England', null),
  -- lists
  ('element-noble', 'en', 'Argon', 'Ar'), ('element-noble', 'it', 'Xeno', 'Xe'), ('element-noble', 'en', 'Iron', null),
  ('element-any', 'pt', 'Ferro', 'Fe'), ('element-any', 'en', 'Au', 'Au'),
  ('planet', 'it', 'Giove', 'jupiter'), ('planet', 'en', 'Pluto', null),
  ('capital-europe', 'pt', 'Lisboa', 'PRT'), ('capital-europe', 'it', 'Lisbona', 'PRT'),
  ('capital-europe', 'en', 'Roma', 'ITA'), ('capital-any', 'en', 'La Paz', 'BOL'),
  ('olympic-sport-2028', 'en', 'Swimming', 'aquatics'), ('olympic-sport-2028', 'pt', 'Futebol', 'football'),
  ('language', 'it', 'Portoghese', 'pt'), ('greek-letter', 'en', 'Lamda', 'lambda'),
  -- big hand-written lists
  ('animal-forest', 'pt', 'Ouriço', 'hedgehog'), ('animal-forest', 'it', 'scoiattolo', 'squirrel'), ('animal-forest', 'en', 'Shark', null),
  ('pasta', 'pt', 'esparguete', 'spaghetti'), ('pasta', 'en', 'strozzapreti', 'strozzapreti'),
  ('dinosaur', 'en', 'T-Rex', 'tyrannosaurus'), ('car-italy', 'it', 'Lamborgini', 'lamborghini'), ('car-italy', 'en', 'BMW', null),
  ('river-europe', 'pt', 'Tejo', 'tagus'), ('god-norse', 'en', 'Odin', 'odin'), ('cheese', 'pt', 'Queijo da Serra', 'serra-da-estrela'),
  ('capital-sub-south-america', 'en', 'Lima', 'PER'), ('capital-sub-south-america', 'en', 'Paris', null),
  ('borders-ita', 'pt', 'Suíça', 'CHE'), ('element-alkali', 'en', 'Sodium', 'Na'), ('landlocked-europe', 'it', 'Austria', 'AUT'),
  -- fashion and brands
  ('fashion-luxury', 'it', 'Dolce e Gabbana', 'dolce-gabbana'), ('fashion-chain', 'pt', 'Zara', 'zara'), ('fashion-chain', 'en', 'H&M', 'h-m'),
  ('fashion-italian', 'en', 'Balenciaga', null), ('fashion-sport', 'en', 'Addidas', 'adidas'), ('beauty-brand', 'en', 'Loreal', 'oreal'),
  ('clothing', 'pt', 'Calças', 'trousers'), ('clothing', 'it', 'Gonna', 'skirt'), ('footwear', 'pt', 'Ténis', 'trainers'), ('fabric', 'it', 'Seta', 'silk'),
  ('airline-lowcost', 'en', 'Ryan air', 'ryanair'), ('football-italy', 'pt', 'Juventus', 'juventus'), ('football-champions', 'en', 'Arsenal', null),
  ('dog-breed', 'pt', 'Pastor alemão', 'german-shepherd'), ('video-game', 'en', 'GTA', 'grand-theft-auto'),
  -- answers players gave that should count
  ('instrument-wind', 'it', 'Ocarina', 'ocarina'), ('body-organ', 'it', 'Ovaie', 'ovary'), ('country-sub-western-europe', 'en', 'Portugal', 'PRT'), ('sport-water', 'it', 'Sci d''acqua', 'water-skiing');

do $$
declare
  m record;
  got text;
  p uuid := '00000000-0000-4000-8000-00000000aaaa';
  q uuid := '00000000-0000-4000-8000-00000000bbbb';
  st jsonb; o jsonb; r jsonb; play uuid; play2 uuid; i int;
  answer text;
  room jsonb; v_code text; secret uuid; pid uuid;
  denied boolean;
begin
  -- 1. Normalisation
  perform pg_temp.check(public.dc_norm('  L''Italia ') = 'italia', 'norm strips article and punctuation');
  perform pg_temp.check(public.dc_norm('São Tomé') = 'sao tome', 'norm strips accents');
  perform pg_temp.check(public.dc_norm('The Netherlands') = 'netherlands', 'norm strips English article');

  -- 2. Matching table
  for m in select * from pg_temp.t_match loop
    select a.key into got
    from public.dc_match((select id from public.prompts where slug = m.slug), m.lang, m.input) x
    join public.answers a on a.id = x.answer_id;
    perform pg_temp.check(got is not distinct from m.expected,
      format('match %s/%s "%s" expected %s got %s', m.slug, m.lang, m.input, coalesce(m.expected, 'none'), coalesce(got, 'none')));
    got := null;
  end loop;

  -- 3. Content integrity
  perform pg_temp.check((select count(*) from public.prompts where status = 'live') >= 195, 'at least 195 live prompts');
  perform pg_temp.check((select count(distinct category) from public.prompts where status = 'live') >= 8, 'at least 8 categories');
  perform pg_temp.check(not exists (
    select 1 from public.prompts p cross join public.languages l
    where not exists (select 1 from public.prompt_texts t where t.prompt_id = p.id and t.lang = l.code)),
    'every prompt has text in every language');
  perform pg_temp.check(not exists (
    select 1 from public.answers a cross join public.languages l
    where not exists (select 1 from public.answer_tiers t where t.answer_id = a.id and t.lang = l.code)),
    'every answer has a tier in every language');
  perform pg_temp.check(not exists (
    select 1 from public.answers a cross join public.languages l
    where not exists (select 1 from public.answer_names n where n.answer_id = a.id and n.lang = l.code and n.is_primary)),
    'every answer has a primary name in every language');
  perform pg_temp.check(not exists (
    select 1 from public.prompts p where (select count(*) from public.answers a where a.prompt_id = p.id) < 5),
    'every prompt has at least 5 answers');
  perform pg_temp.check(not exists (
    select 1 from public.answer_names where norm = ''), 'no empty normalised names');

  -- 4. Daily game
  st := public.dc_start_daily(p, 'pt');
  play := (st->>'play_id')::uuid;
  perform pg_temp.check((st->>'total')::int = 7, 'daily has 7 prompts');
  perform pg_temp.check(st->>'kind' = 'daily', 'daily kind');
  perform pg_temp.check((public.dc_start_daily(p, 'pt')->>'play_id')::uuid = play, 'daily resumes the same play');

  o := public.dc_open_prompt(play, p, 0);
  perform pg_temp.check(o->>'prompt' is not null and (o->>'seconds_left')::numeric > 20, 'open prompt returns text and time');
  perform pg_temp.check(o->>'category' is not null, 'open prompt returns category');
  select n.name into answer
  from public.play_prompts pp join public.answer_names n on n.prompt_id = pp.prompt_id and n.lang = 'pt' and n.is_primary
  where pp.play_id = play and pp.idx = 0 limit 1;
  r := public.dc_submit(play, p, 0, answer);
  perform pg_temp.check(r->>'outcome' = 'scored' and (r->>'points')::int > 0, 'correct answer scores');
  perform pg_temp.check(jsonb_array_length(r->'context'->'tier_counts') = 5, 'submit returns tier counts');

  begin
    perform public.dc_submit(play, p, 0, answer);
    perform pg_temp.check(false, 'resubmit should fail');
  exception when others then
    perform pg_temp.check(sqlerrm = 'already_answered', 'resubmit blocked');
  end;
  begin
    perform public.dc_open_prompt(play, q, 1);
    perform pg_temp.check(false, 'other player should fail');
  exception when others then
    perform pg_temp.check(sqlerrm = 'play_not_found', 'other player blocked');
  end;

  perform public.dc_open_prompt(play, p, 1);
  update public.play_prompts set opened_at = now() - interval '60 seconds' where play_id = play and idx = 1;
  r := public.dc_submit(play, p, 1, answer);
  perform pg_temp.check(r->>'outcome' = 'late' and (r->>'points')::int = 0, 'late answer scores 0');

  perform public.dc_open_prompt(play, p, 2);
  r := public.dc_submit(play, p, 2, '');
  perform pg_temp.check(r->>'outcome' = 'empty', 'empty answer');

  -- 5. Random trips
  st := public.dc_start_random(p, 'it');
  play2 := (st->>'play_id')::uuid;
  perform pg_temp.check(st->>'kind' = 'random' and (st->>'total')::int = 7, 'random trip has 7 prompts');
  perform pg_temp.check((public.dc_start_random(p, 'it')->>'play_id')::uuid <> play2, 'each random trip is new');
  st := public.dc_start_random(p, 'en', 'sport');
  perform pg_temp.check(not exists (
    select 1 from public.play_prompts pp join public.prompts x on x.id = pp.prompt_id
    where pp.play_id = (st->>'play_id')::uuid and x.category <> 'sport'), 'category filter limits prompts');
  -- a fresh player gets no repeats across three trips, and no more than two per category
  for i in 1..3 loop
    perform public.dc_start_random('00000000-0000-4000-8000-00000000dddd', 'en');
  end loop;
  perform pg_temp.check((
    select count(*) = count(distinct pp.prompt_id) and count(*) = 21
    from public.play_prompts pp join public.daily_plays d on d.id = pp.play_id
    where d.player_id = '00000000-0000-4000-8000-00000000dddd'), 'random trips avoid repeats');
  perform pg_temp.check(not exists (
    select 1 from public.play_prompts pp join public.daily_plays d on d.id = pp.play_id join public.prompts x on x.id = pp.prompt_id
    where d.player_id = '00000000-0000-4000-8000-00000000dddd'
    group by pp.play_id, x.category having count(*) > 2), 'random trips mix categories');
  perform pg_temp.check(not exists (
    select 1 from unnest(public.dc_ensure_daily(current_date + 400)) as u(dp_id) join public.prompts x on x.id = u.dp_id
    group by x.category having count(*) > 2), 'daily set mixes categories');
  perform pg_temp.check((public.dc_get_play(play2, p)->>'play_id')::uuid = play2, 'get_play resumes');

  -- 6. Party mode
  room := public.dc_room_create('en', 2);
  v_code := room->>'code'; secret := (room->>'host_secret')::uuid;
  perform public.dc_room_join(v_code, p, 'Ana', 'pt');
  perform public.dc_room_join(v_code, q, 'Bruno', 'it');
  perform public.dc_room_join(v_code, '00000000-0000-4000-8000-00000000cccc', 'Carl', 'en');
  st := public.dc_room_start_round(v_code, secret);
  perform pg_temp.check((st->'round'->>'n')::int = 1, 'round 1 starts');
  perform pg_temp.check(public.dc_room_state(v_code, p)->'round'->>'prompt'
                        <> public.dc_room_state(v_code, q)->'round'->>'prompt', 'players see prompt in own language');
  begin
    perform public.dc_room_start_round(v_code, gen_random_uuid());
    perform pg_temp.check(false, 'wrong secret should fail');
  exception when others then
    perform pg_temp.check(sqlerrm = 'not_host', 'host secret required');
  end;
  begin
    perform public.dc_room_reveal(v_code, secret);
    perform pg_temp.check(false, 'early reveal should fail');
  exception when others then
    perform pg_temp.check(sqlerrm = 'round_not_over', 'early reveal blocked');
  end;

  select rr.prompt_id into pid from public.room_rounds rr join public.rooms x on x.id = rr.room_id
  where x.code = v_code order by x.created_at desc, rr.n desc limit 1;
  select n.name into answer from public.answer_names n join public.answer_tiers t on t.answer_id = n.answer_id and t.lang = 'en'
  where n.prompt_id = pid and n.lang = 'en' and n.is_primary order by t.tier, n.name limit 1;
  perform public.dc_room_submit(v_code, p, answer);
  perform public.dc_room_submit(v_code, q, answer);
  perform public.dc_room_submit(v_code, '00000000-0000-4000-8000-00000000cccc', 'not a real answer');
  st := public.dc_room_reveal(v_code, secret);
  perform pg_temp.check((select count(*) from jsonb_array_elements(st->'round'->'reveal') e where e->>'outcome' = 'duplicate') = 2,
    'same answer twice is a duplicate');
  perform pg_temp.check((select sum((e->>'points')::int) from jsonb_array_elements(st->'round'->'reveal') e) = 0,
    'duplicates and misses score 0');
  begin
    perform public.dc_room_summary(v_code);
    perform pg_temp.check(false, 'summary before the end should fail');
  exception when others then
    perform pg_temp.check(sqlerrm = 'not_finished', 'summary hidden until the game ends');
  end;
  perform pg_temp.check((select x.category from public.room_rounds rr join public.rooms r3 on r3.id = rr.room_id join public.prompts x on x.id = rr.prompt_id
                         where r3.code = v_code order by r3.created_at desc, rr.n desc limit 1) is not null, 'round has a category');
  st := public.dc_room_start_round(v_code, secret);
  perform pg_temp.check((select count(distinct x.category) from public.room_rounds rr join public.rooms r3 on r3.id = rr.room_id join public.prompts x on x.id = rr.prompt_id
                         where r3.id = (select id from public.rooms r4 where r4.code = v_code order by created_at desc limit 1)) = 2,
    'party rounds change category');
  update public.room_rounds set ends_at = now() - interval '10 seconds'
  where room_id = (select id from public.rooms r2 where r2.code = v_code order by created_at desc limit 1) and n = 2;
  st := public.dc_room_reveal(v_code, secret);
  perform pg_temp.check(st->'room'->>'status' = 'finished', 'room finishes after last round');
  o := public.dc_room_summary(v_code);
  perform pg_temp.check(jsonb_array_length(o) = 3, 'summary has every player');
  perform pg_temp.check((select (e->>'duplicates')::int from jsonb_array_elements(o) e where e->>'nickname' = 'Ana') = 1, 'summary counts duplicates');
  perform pg_temp.check((select (e->>'misses')::int from jsonb_array_elements(o) e where e->>'nickname' = 'Carl') = 2, 'summary counts misses and skipped rounds');

  -- Rooms that last: animals, removing players, ending early, rematch
  perform pg_temp.check((select count(distinct e->>'critter') from jsonb_array_elements(st->'players') e) = 3, 'every player has their own animal');
  st := public.dc_room_rematch(v_code, secret);
  perform pg_temp.check(st->'room'->>'status' = 'lobby' and st->'room'->>'code' = v_code, 'rematch keeps the code');
  perform pg_temp.check(jsonb_array_length(st->'players') = 3 and jsonb_typeof(st->'round') = 'null', 'rematch keeps the players, not the rounds');
  perform pg_temp.check(public.dc_room_rematch(v_code, secret)->'room'->>'status' = 'lobby', 'pressing play again twice is harmless');
  begin
    perform public.dc_room_join(v_code, '00000000-0000-4000-8000-00000000eeee', 'ana', 'en');
    perform pg_temp.check(false, 'same name should fail');
  exception when others then
    perform pg_temp.check(sqlerrm = 'name_taken', 'names are unique in a room');
  end;
  i := (select (e->>'critter')::int from jsonb_array_elements(st->'players') e where e->>'nickname' = 'Bruno');
  begin
    perform public.dc_room_pick(v_code, p, i);
    perform pg_temp.check(false, 'taken animal should fail');
  exception when others then
    perform pg_temp.check(sqlerrm = 'critter_taken', 'an animal has one owner');
  end;
  i := (select g from generate_series(0, 11) g where g not in (select (e->>'critter')::int from jsonb_array_elements(st->'players') e) limit 1);
  o := public.dc_room_pick(v_code, p, i);
  perform pg_temp.check((select (e->>'critter')::int from jsonb_array_elements(o->'players') e where (e->>'me')::boolean) = i, 'picking a free animal');
  perform public.dc_room_start_round(v_code, secret);
  begin
    perform public.dc_room_pick(v_code, p, 0);
    perform pg_temp.check(false, 'picking mid-game should fail');
  exception when others then
    perform pg_temp.check(sqlerrm = 'not_in_lobby', 'no animal swaps mid-game');
  end;
  o := public.dc_room_kick(v_code, secret, 'Carl');
  perform pg_temp.check(jsonb_array_length(o->'players') = 2, 'host can remove a player');
  begin
    perform public.dc_room_submit(v_code, '00000000-0000-4000-8000-00000000cccc', 'x');
    perform pg_temp.check(false, 'removed player should not answer');
  exception when others then
    perform pg_temp.check(sqlerrm = 'not_in_room', 'removed player cannot answer');
  end;
  perform public.dc_room_submit(v_code, p, 'x');
  begin
    perform public.dc_room_end_round(v_code, gen_random_uuid());
    perform pg_temp.check(false, 'only the host ends a round');
  exception when others then
    perform pg_temp.check(sqlerrm = 'not_host', 'only the host ends a round');
  end;
  perform pg_temp.check((public.dc_room_end_round(v_code, secret)->'round'->>'revealed')::boolean, 'host can end a round early');
  perform public.dc_room_leave(v_code, q);
  perform pg_temp.check(jsonb_array_length(public.dc_room_state(v_code)->'players') = 1, 'a player can leave');
  perform pg_temp.check(jsonb_array_length(public.dc_room_join(v_code, q, 'Bruno', 'it')->'players') = 2, 'and come back');
  perform public.dc_room_start_round(v_code, secret);
  perform public.dc_room_submit(v_code, p, 'x');
  perform public.dc_room_submit(v_code, q, 'y');
  perform pg_temp.check((public.dc_room_reveal(v_code, secret)->'round'->>'revealed')::boolean, 'the round ends without waiting for a removed player');

  -- The referee, with verdicts written by hand (the AI call itself isn't tested here)
  room := public.dc_room_create('en', 1);
  v_code := room->>'code'; secret := (room->>'host_secret')::uuid;
  perform public.dc_room_join(v_code, p, 'Ana', 'pt');
  perform public.dc_room_join(v_code, q, 'Bruno', 'it');
  perform public.dc_room_join(v_code, '00000000-0000-4000-8000-00000000cccc', 'Carl', 'en');
  perform public.dc_room_start_round(v_code, secret);
  select id into pid from public.prompts where slug = 'cheese';
  update public.room_rounds set prompt_id = pid where room_id = (select id from public.rooms where code = v_code);
  perform public.dc_room_submit(v_code, p, 'queijo de evora');
  perform public.dc_room_submit(v_code, q, 'Evora Cheese');
  perform public.dc_room_submit(v_code, '00000000-0000-4000-8000-00000000cccc', 'xqzwv');
  perform pg_temp.check(public.dc_review_pending(v_code, null) = '[]'::jsonb, 'nothing to review before the end');
  perform public.dc_room_reveal(v_code, secret);
  perform pg_temp.check(jsonb_array_length(public.dc_review_pending(v_code, null)) = 3, 'rejected answers go to the referee');
  perform public.dc_review_store(jsonb_build_array(
    jsonb_build_object('prompt_id', pid, 'answer', 'queijo de evora', 'ok', true, 'en', 'Evora', 'pt', 'Queijo de Évora', 'it', 'Evora', 'recall', 0.02),
    jsonb_build_object('prompt_id', pid, 'answer', 'xqzwv', 'ok', false)));
  perform pg_temp.check(public.dc_review_score(v_code, null) = 1, 'accepted answer is paid');
  perform pg_temp.check(public.dc_review_score(v_code, null) = 0, 'and only once');
  perform pg_temp.check((select (e->>'score')::int from jsonb_array_elements(public.dc_room_summary(v_code)) e where e->>'nickname' = 'Ana') = 100, 'score is fixed');
  perform pg_temp.check(jsonb_array_length(public.dc_review_pending(v_code, null)) = 1, 'verdicts are remembered');
  perform public.dc_review_store(jsonb_build_array(jsonb_build_object('prompt_id', pid, 'answer', 'Evora Cheese', 'ok', true, 'en', 'Evora', 'pt', 'Evora', 'it', 'Evora', 'recall', 30)));
  perform public.dc_review_score(v_code, null);
  perform pg_temp.check((select count(distinct answer_key) from public.answer_reviews where prompt_id = pid and ok and raw_text ilike '%evora%') = 1, 'two spellings are one answer');
  perform pg_temp.check((select e->>'outcome' from jsonb_array_elements(public.dc_second_look(v_code)) e where e->>'nickname' = 'Bruno') = 'duplicate', 'same accepted answer is a duplicate');
  perform public.dc_build_list_prompts();
  select a.key into got from public.dc_match(pid, 'en', 'Evora') x join public.answers a on a.id = x.answer_id;
  perform pg_temp.check(got = 'ai-evora', 'accepted answers survive a rebuild');
  perform pg_temp.check((select t.tier from public.answer_tiers t join public.answers a on a.id = t.answer_id where a.prompt_id = pid and a.key = 'ai-evora' and t.lang = 'en') = 5, 'with their rarity');
  -- closed lists take spellings, not new entries
  select id into pid from public.prompts where slug = 'country-oceania';
  perform public.dc_review_store(jsonb_build_array(
    jsonb_build_object('prompt_id', pid, 'answer', 'new caledonia', 'ok', true, 'en', 'New Caledonia'),
    jsonb_build_object('prompt_id', pid, 'answer', 'kiwi land', 'ok', true, 'en', 'New Zealand')));
  perform pg_temp.check(not (select ok from public.answer_reviews where prompt_id = pid and norm = 'new caledonia'), 'closed list refuses a new entry');
  perform pg_temp.check((select answer_key from public.answer_reviews where prompt_id = pid and norm = 'kiwi land') = 'NZL', 'closed list accepts another name');

  -- Deep cuts are earned
  perform pg_temp.check(not exists (
    select 1 from public.prompts p cross join public.languages l where p.status = 'live' and not exists (
      select 1 from public.answers a join public.answer_tiers t on t.answer_id = a.id where a.prompt_id = p.id and t.lang = l.code and t.tier = 5)),
    'every question has a deep cut in every language');
  perform pg_temp.check((select count(*) filter (where t.tier = 5)::real / count(*) from public.answer_tiers t) < 0.15, 'deep cuts are rare');
  perform pg_temp.check(not exists (select 1 from public.answers a where not exists (select 1 from public.answer_names n where n.answer_id = a.id and n.is_primary)), 'every answer has a name');
  select a.prompt_id into pid from public.answers a join public.prompts p on p.id = a.prompt_id where p.slug = 'animal-farm' and a.key = 'donkey';
  perform pg_temp.check((select t.tier from public.answer_tiers t join public.answers a on a.id = t.answer_id where a.prompt_id = pid and a.key = 'donkey' and t.lang = 'en') < 4, 'a donkey is no deep cut');
  -- Once enough people have played, what they say corrects the raters
  insert into public.answer_stats (answer_id, picks) select id, 40 from public.answers where prompt_id = pid and key = 'cow' on conflict (answer_id) do update set picks = 40;
  perform pg_temp.check((select t.tier from public.answer_tiers t join public.answers a on a.id = t.answer_id where a.prompt_id = pid and a.key = 'quail' and t.lang = 'en') = 5, 'quail starts as a deep cut');
  insert into public.answer_stats (answer_id, picks) select id, 9 from public.answers where prompt_id = pid and key = 'quail' on conflict (answer_id) do update set picks = 9;
  perform pg_temp.check((select t.tier from public.answer_tiers t join public.answers a on a.id = t.answer_id where a.prompt_id = pid and a.key = 'quail' and t.lang = 'en') < 5, 'until players keep saying it');
  perform pg_temp.check(exists (select 1 from public.answer_tiers t join public.answers a on a.id = t.answer_id where a.prompt_id = pid and t.lang = 'en' and t.tier = 5), 'and another takes its place');

  -- Any language counts
  perform pg_temp.check((select matched_name from public.dc_match((select id from public.prompts where slug = 'god-greek'), 'pt', 'nike')) = 'Nike', 'Nike in Portuguese');
  perform pg_temp.check((select matched_name from public.dc_match((select id from public.prompts where slug = 'fruit-any'), 'en', 'limone')) = 'Lemon', 'Italian answer in an English game');
  perform pg_temp.check((select matched_name from public.dc_match((select id from public.prompts where slug = 'country-europe'), 'pt', 'alemania')) = 'Alemanha', 'Spanish answer in a Portuguese game');

  -- 7. Security: clients cannot read answers or call internal functions
  set local role anon;
  perform pg_temp.check((select count(*) from public.answers) = 0, 'anon sees no answers');
  perform pg_temp.check((select count(*) from public.answer_names) = 0, 'anon sees no answer names');
  denied := false;
  begin
    perform count(*) from public.answer_recall;
  exception when insufficient_privilege then denied := true;
  end;
  perform pg_temp.check(denied, 'anon sees no ratings');
  denied := false;
  begin
    perform public.dc_match((select null::uuid), 'en', 'x');
  exception when insufficient_privilege then denied := true;
  end;
  perform pg_temp.check(denied, 'anon cannot call dc_match');
  denied := false;
  begin
    perform public.dc_review_store('[]'::jsonb);
  exception when insufficient_privilege then denied := true;
  end;
  perform pg_temp.check(denied, 'anon cannot write verdicts');
  denied := false;
  begin
    perform public.dc_review_score('ABCD', null);
  exception when insufficient_privilege then denied := true;
  end;
  perform pg_temp.check(denied, 'anon cannot change scores');
  perform pg_temp.check((public.dc_start_random(q, 'en')->>'total')::int = 7, 'anon can start a random trip');
  reset role;

  raise notice 'ALL % CHECKS PASSED', (select n from pg_temp.t_count);
end $$;

rollback;
