-- The referee's model rarely goes under 3 in 100, even for answers hardly anyone knows, so it could
-- never find a deep cut. Below 10 its estimates are stretched: 3 becomes 0.9, 5 becomes 2.5, 2 becomes 0.4.
create or replace function public.dc_owl_scale() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.recall < 10 then new.recall := round((new.recall * new.recall / 10)::numeric, 2); end if;
  return new;
end;
$$;
create trigger owl_scale before insert on public.answer_reviews for each row execute function public.dc_owl_scale();
revoke execute on function public.dc_owl_scale() from public, anon, authenticated;

-- The answers judged before this.
update public.answer_reviews set recall = round((recall * recall / 10)::numeric, 2) where recall < 10;
update public.answer_recall r set en = v.recall, pt = v.recall, it = v.recall
from public.answer_reviews v join public.prompts p on p.id = v.prompt_id
where r.slug = p.slug and r.key = v.answer_key and v.answer_key like 'ai-%' and v.recall is not null;
select public.dc_recompute_tiers();
