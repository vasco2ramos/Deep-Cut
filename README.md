# Deep Cut

A trivia road trip: get from A to B, and rarer answers are shortcuts that cover more ground. A party game: one TV or laptop hosts, everyone answers on their phone in English, Portuguese or Italian.

## Run it

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

## How it's built

- **Next.js 15** (App Router), three pages: home, `/host` for the TV, `/join` for phones.
- **Supabase** project `deep-cut` (`hjsrvupryxoeoynwpzeo`, eu-west-3).
- The browser calls the `dc_room_*` Postgres functions through RPC. They are `SECURITY DEFINER`; every table has RLS on with no client policies, so answer lists never reach the browser.
- Timing is server-side: late answers are rejected after the timer plus a few seconds' grace.
- There was a solo game until December 2026. Its plays stay in `daily_plays` and `play_prompts`, because they count towards rarity.

### Matching (`dc_match`)

1. Normalise: lowercase, strip accents and punctuation, drop leading articles (EN/PT/IT).
2. Exact match on any name in any language (so "Germany" counts for an Italian player).
3. 6+ characters: trigram similarity ≥ 0.8 against names in the player's language.
4. 4 to 5 characters: one edit away from a name in the player's language.
5. Under 4 characters: exact only.

### Rarity

Every answer has a *recall* per language in `answer_recall`: of 100 ordinary people given that exact question and a few minutes, how many would come up with it. Two raters judged each one independently (they agree on the order at 0.96) and the mean is stored. Tiers (1 = most common, 5 = deep cut; 10/25/50/75/100 points) come from `dc_recompute_tiers`:

- a deep cut is recalled by about 1 in 100 and sits in the rarest 15% of its question; if no answer is that rare, the single rarest one is the deep cut
- the other tiers mix the recall itself with its rank in the question
- once a question has 30 real answers, what players say overrules the raters (`dc_learn_rarity`), so an answer people keep giving stops being a deep cut

Questions whose rarest answer a quarter of the room would know (planets, oceans) are retired. Answers count in any language.

## Content

The questions and answers live only in the production database (`prompt_defs`, `list_items`, `countries`, `answer_recall`, `answer_reviews`), never in this repository. The migrations here hold structure and code. `supabase/tests/sample_questions.sql` has a handful of questions for tests and local games.

To add questions, insert into `list_categories`, `prompt_defs`, `list_items` and `answer_recall`, then run `dc_build_country_prompts()` and `dc_build_list_prompts()`.

## Tests

`supabase/tests/game_test.sql` checks matching (accents, typos, aliases, wrong answers), content integrity (every prompt and answer has text, tiers and names in all three languages), party mode (duplicates, host-only actions, finishing) and security (anon can't read answers or call internal functions). It runs in a transaction and rolls back.

- On every push and pull request, GitHub Actions starts a fresh local Supabase, applies all migrations and runs the suite, plus typecheck and build.
- Nightly (and on demand) it runs the same suite against production if the `SUPABASE_DB_URL` repository secret is set.

Run it yourself: `psql "$DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/game_test.sql`. On an empty database, load `sample_questions.sql` first.

Note: the production database was migrated through the Supabase connector, so its migration history names don't match these filenames one to one. The schema matches; don't run `supabase db push` against production without reconciling first.

## Content and repetition (Dec 2026)

- 289 live questions in 21 categories. The six newest are history, books, home, games, life and travel.
- Every round draws a category first and then one of its questions, so small categories come up as often as big ones.
- Rounds avoid repeats for everyone at the table and never use the same category twice in a row.

## Look and feel

Storybook woodland: each player is a forest animal with a scarf in their colour, racing along trails from home to
Grandma's cottage. Shortcuts leap over the trees; a deep cut is a huge leap with a burst of leaves and a full-screen moment.
When a party game ends, the TV shows a podium and awards
(`dc_room_summary`), and each phone shows the player's place, numbers and best answer.


## Screens (Dec 2026)

- TV screens are drawn for 1600 x 900 and scaled with `--tv` (`useTvScale` in `app/host/page.tsx`), so they fit any TV with up to 12 players.
- `lib/cast.ts` decides each player's animal and colour. `components/AnswerForm.tsx` is the answer box on phones.
- The TV broadcasts `finale` when its podium appears, and phones wait for it (60 s fallback) so they don't give away the result.
- Per-frame movement (timer ring, animals) runs on the graphics chip. React renders only when something changes.
- The device's "reduce motion" setting is respected in `play()` (`components/Stage.tsx`) and at the end of `app/globals.css`'s animations.

## Rooms

- Players pick their animal in the lobby (`room_players.critter`). The scarf colour goes with the animal.
- The host can remove players and end a round early. Removed players stay in the table as inactive, so rejoining restores their score.
- Play again (`dc_room_rematch`) starts a new room under the same code and archives the old one, so its questions still count as seen.

## The referee

When a game ends, answers that weren't on the lists go to an AI referee (the owl). Accepted ones score at once and join the list for later games.

- Flow: `app/api/referee` (Vercel) → `supabase/functions/referee` → `dc_review_pending`, the model, `dc_review_store`, `dc_review_score`.
- The function only answers our own Vercel project, which it checks with Vercel's OIDC token.
- The models run on Groq's free plan (100 requests a day per model, one request per game). Three are tried in order; change them with the `REFEREE_MODELS` secret.
- Every verdict is kept in `answer_reviews`, so each answer is judged once per question. To undo one, set `ok = false` and delete its `ai-...` row from `answers`.
- Closed lists (countries, capitals, elements...) accept other spellings but never new entries. See `list_categories.closed`.
- To switch it on, add a `GROQ_API_KEY` secret to the Supabase Edge Functions. To switch it off, remove it. No deploy needed.
- If the referee can't answer, the game ends as normal.

## Keeping it smooth on a TV

- The forest is a set of pictures in `public/`, painted from `components/ForestArt.tsx` by `scripts/paint-forest.tsx`. After changing the art, run the script and commit the pictures.
- Whatever moves on top is its own layer and only changes `transform` or `opacity` (`components/Stage.tsx`), so nothing is redrawn per frame. Please don't animate anything inside a large SVG, or `top`, `height`, `filter` and the like.

- There is no animation library. Ways to come in are CSS classes (`rise`, `fade`, `slide`, `pop`); `Stage.tsx` has `Fx` for anything special, `Swap` to change screens, `Presence` to fade out and `useFlip` for lists that re-sort.
- The live connection (`lib/realtime.ts`) loads once a room is open. With it, phones only ask for news every 5 s and the TV every 3 s; without it, every 2 s.

## The owl's show

When a party game ends and the referee has judged something, the TV puts on `components/OwlShow.tsx` before the podium: each unknown answer goes on stage, the owl (lines in `lib/owlLines.ts`) keeps everyone waiting, and the animal is paid or dropped through the trapdoor. `programme()` picks the order: good and bad news are shuffled for every show, never more than two alike in a row if it can be helped. The best win closes the show a little over half the time, and now and then a verdict is announced the wrong way round first. After every win the race map drops in and that player travels on; the winner only walks into the house once the owl is done. More than three rejections get a quick round, at any point. `dc_owl_show` feeds it. Nothing judged, no show. Its music is in `lib/audio.ts`, synthesised like the rest: a cabaret while the owl talks, a hush under the drumroll, a chase over the map and a march home. A game is 7, 10 or 15 rounds.
