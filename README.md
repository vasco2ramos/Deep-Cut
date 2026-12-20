# Deep Cut

A trivia game where any correct answer scores, and rarer answers score more. Players pick English, Portuguese or Italian. Party mode (TV + phones) comes next.

## Run it

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

## How it's built

- **Next.js 15** (App Router), client pages only for now.
- **Supabase** project `deep-cut` (`hjsrvupryxoeoynwpzeo`, eu-west-3).
- The browser calls three Postgres functions through RPC: `dc_start_daily`, `dc_open_prompt`, `dc_submit`. They are `SECURITY DEFINER`; every table has RLS on with no client policies, so answer lists never reach the browser.
- Timing is server-side: `dc_open_prompt` stamps `opened_at`, `dc_submit` rejects answers after the timer plus 3 s grace.

### Matching (`dc_match`)

1. Normalise: lowercase, strip accents and punctuation, drop leading articles (EN/PT/IT).
2. Exact match on any name in any language (so "Germany" counts for an Italian player).
3. 6+ characters: trigram similarity ≥ 0.8 against names in the player's language.
4. 4 to 5 characters: one edit away from a name in the player's language.
5. Under 4 characters: exact only.

### Rarity

Each answer has a tier per language (1 = most common, 5 = rarest; 10/25/50/75/100 points), set by percentile of a familiarity score (`wordfreq` Zipf frequency of the name in that language). `answer_stats` counts real picks; blending those into tiers is milestone M3.

## Content

`content/build_countries_seed.py` turns the [world-countries](https://github.com/mledoze/countries) dataset (ODbL) into `supabase/migrations/20261220000003_countries_seed.sql`. `dc_build_country_prompts()` builds 22 geography prompts from it in all three languages; add more in `prompt_defs` and re-run it.

```bash
pip install wordfreq
npm pack world-countries && tar xzf world-countries-*.tgz
python3 content/build_countries_seed.py package/countries.json
```

## Roadmap

- [x] M0: schema, RLS, seed, deploy-ready app
- [x] M1: solo daily in EN/PT/IT (in progress: playtesting)
- [ ] M2: party mode (TV host screen, phone controllers, Supabase Realtime)
- [ ] M3: content pipeline, admin review queue, blended rarity
- [ ] M4: accounts, streaks, launch
