-- The solo game is gone: nothing can start or play a solo trip any more.
-- What was played stays in the tables, because it counts towards how rare each answer is.
drop function if exists public.dc_start_daily(uuid, text);
drop function if exists public.dc_start_random(uuid, text, text);
drop function if exists public.dc_get_play(uuid, uuid);
drop function if exists public.dc_open_prompt(uuid, uuid, int);
drop function if exists public.dc_submit(uuid, uuid, int, text);
drop function if exists public.dc_play_state(uuid);
drop function if exists public.dc_ensure_daily(date);
drop function if exists public.dc_answer_context(uuid, text, uuid);
drop function if exists public.dc_categories();
