-- Looser typo tolerance, still strict on short input.
--   4-7 chars: one edit, or two swapped letters
--   6-7 chars: also trigram similarity >= 0.8
--   8+ chars:  two edits, or trigram similarity >= 0.7
-- Exact matches (any language) always win; fuzzy against the player's language and English.
-- Ties prefer the longer name (typos drop letters more often than they add them).

create or replace function public.dc_sorted(t text)
returns text language sql immutable parallel safe set search_path = '' as $$
  select string_agg(c, '' order by c) from regexp_split_to_table(t, '') as c;
$$;

create or replace function public.dc_match(p_prompt uuid, p_lang text, p_input text)
returns table (answer_id uuid, matched_name text)
language plpgsql stable security definer set search_path = '' as $$
declare
  n text := public.dc_norm(p_input);
  len int := length(public.dc_norm(p_input));
  v_answer uuid;
begin
  if n = '' then return; end if;

  select an.answer_id into v_answer
  from public.answer_names an
  where an.prompt_id = p_prompt and an.norm = n
  order by (an.lang = p_lang) desc
  limit 1;

  if v_answer is null and len >= 4 then
    select an.answer_id into v_answer
    from public.answer_names an
    cross join lateral (select extensions.levenshtein(an.norm, n) as d,
                               extensions.similarity(an.norm, n) as s) m
    where an.prompt_id = p_prompt and an.lang in (p_lang, 'en')
      and abs(length(an.norm) - len) <= 2
      and (
        m.d <= 1
        or (m.d = 2 and length(an.norm) = len and public.dc_sorted(an.norm) = public.dc_sorted(n))
        or (len between 6 and 7 and m.s >= 0.8)
        or (len >= 8 and (m.d <= 2 or m.s >= 0.7))
      )
    order by m.d, (length(an.norm) >= len) desc, (an.lang = p_lang) desc, m.s desc
    limit 1;
  end if;

  if v_answer is null then return; end if;

  return query
  select v_answer,
         coalesce(
           (select x.name from public.answer_names x where x.answer_id = v_answer and x.lang = p_lang and x.is_primary limit 1),
           (select x.name from public.answer_names x where x.answer_id = v_answer and x.lang = 'en' and x.is_primary limit 1));
end;
$$;

revoke execute on function public.dc_sorted(text) from public, anon, authenticated;
revoke execute on function public.dc_match(uuid, text, text) from public, anon, authenticated;

-- "Irak" is one edit from both Iran and Iraq; it's also Iraq's name in several languages.
update public.countries set alts = array_append(alts, 'Irak') where code = 'IRQ' and not 'Irak' = any(alts);
select public.dc_build_country_prompts();
