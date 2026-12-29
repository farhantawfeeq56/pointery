# Pointery - context

## What this is
Pointery = drop-in in-app ask-anything kit. Demo CRM proves it. No paywall yet.

## Pass 1 (feat/pointery-demo, 2026-11-25)
Built the whole loop: type → `/api/ask` → `{spot,go,action}` → pulse/navigate/execute.

- `components/Pointery.tsx` - engine: Shift+A + Cmd/K palette, toast, `pulse()`, guide walk (Next/Back), action confirm, CSS-var theme, props per README.
- `lib/pointery/resolver.ts` - keyword resolver + answer ("pipeline is $20,400"). `/api/ask` uses it; `POINTERY_LLM_URL` env forwards to customer's own LLM (BYOK seam).
- `pointery.context.json` - 10 targets, 3 guides (invite/export/close-deal), 3 actions (mark-won confirm, invite confirm, export).
- `app/demo/*` - CRM: dashboard, pipeline (Export CSV, mark-won via event+localStorage), contacts (invite, search), settings. All controls carry `data-pointery`.
- `app/page.tsx` - product landing (3 parts, 10-line snippet, try-phrases). `app/admin/ask` - Studio (color/radius/trigger/position/toggles → snippet copy, localStorage).
- `pointery.config.json`, `POINTERY_PROMPT.md` (map-maker prompt), theme CSS in `globals.css`.
- Build + lint clean. No new deps.

## Try
`npm run dev` → open `/`, press Shift+A → "where is export?" / "how do I invite a teammate?" / "what is my pipeline worth?" / "walk me through closing a deal".

## Pass 2 (same branch, 2026-11-25)
Demo CRM is dev-only now - production must not show it.

- `lib/demo.ts` - `isDemoEnabled()`: on when `POINTERY_DEMO=1/true` or any non-production env (`next dev` just works); off in production builds unless forced on.
- `app/demo/layout.tsx` - calls `notFound()` when disabled, so `/demo*` 404s in prod (verified: 404 on `next start`, 200 on `next dev`).
- `app/page.tsx` - landing renders demo links/CTAs only when enabled; prod shows Studio CTA + "How it works ↓" instead.
- `app/api/ask` - refuses demo navigation in prod (returns "demo disabled" answer instead of `go:/demo…`); verified via curl both envs.
- Known limit: demo route code still ships in the bundle (only served as 404). True exclusion = separate app; not done (see Next).

## Pass 3 (same branch, 2026-11-25)
Extracted the `pointery` package - no more publishing during design iteration.

- `packages/pointery/` - the product. `name: "pointery"` (not -kit), `src/Pointery.tsx`, `src/resolver.ts`, `src/types.ts`, `src/index.ts`, `src/styles.css`. No `@/` imports inside; context comes in as a `resolveQuery(query, context)` argument per README.
- `PointeryContext.answers[]` added - the "$20,400" answer moved out of kit code into `pointery.context.json`. Kit ships zero demo data.
- Root renamed `pointery-harness` (private) with `workspaces: ["packages/*"]`; app consumes `pointery` via symlink + `transpilePackages`. Edit kit source → dev hot-reloads, no build/publish (verified live on :3000).
- Kept ONE Next app as the harness (did not split apps/site+apps/demo): two servers can't navigate to each other, which would break the landing→demo funnel. Prod still 404s `/demo*` and hides demo links (re-verified). True repo-split later = `git subtree split`, ~10 min.
- Publish path (not done): kit needs a real build (tsup/tsc) replacing `main: ./src/index.ts` before npm publish.

## Pass 4 (same branch, 2026-11-25)
Package v0.1.0 starting point - publishable shape, zero new deps (tsc only).

- `src/server.ts` - `createAskHandler(context, { llm, guard })`: 3-line `/api/ask` for consumers, BYOK forward + local fallback. Route uses it via `pointery/server` subpath (keeps React/Next out of the server bundle).
- `src/validate.ts` - `validateContext()` (missing fields, dup keys, stale guide spots). CLI `--check` uses a slim copy.
- `bin/pointery.js` (ESM) - `init` drops starter context+config, never overwrites without `--force`.
- `Pointery.tsx` - generic now: `endpoint` prop (default `/api/ask`), `confirm` echoed from matched action (non-confirm actions run at once), default `onAction` = log + `pointery:action` event + toast. Demo CSV/mark-won/invite side-effects moved out (demo pages already consume the event).
- Harness: `app/pointery-mount.tsx` (client wrapper for server layout), `route.ts` down to `createAskHandler` + demo guard.
- `package.json` - real publish fields: `dist` main/types, subpath exports, `files`, MIT, `bin`, `engines`, keywords; `type: module` + `.js`-suffixed imports so Node ESM resolves (caught via plain-node check).
- `README.md`, `LICENSE`, package `tsconfig.json`. `dist/` gitignored - rebuild with `npm run kit:build`.
- Verified: `tsc` clean, eslint clean, `next build` clean, CLI init/check/fail-check, resolver+handler via plain node.

## Pass 5 (same branch, 2026-11-25)
Published `pointery@0.1.0` to npm (public, `latest` tag). Name claimed under farhantawfeeq56 (a `0.0.0-stage` stub existed first; 0.1.0 landed over it).

- Fixed `bin` path to `bin/pointery.js` (npm auto-corrects `./`-prefixed bin targets with a warning - published 0.1.0 already carries the corrected form).
- Verified the real registry tarball: `npm pack pointery@0.1.0` → CLI `init --check` ok; `validate`/`resolveQuery`/`createAskHandler` correct via subpath imports (`pointery/server`, `pointery/resolver`, `pointery/validate` - the barrel needs Next for `next/navigation`, by design).
- Harness stays on the workspace symlink for iteration (do not switch to registry dep until the API stabilizes).

## Pass 6 (same branch, 2026-11-25)
`npx pointery init` is now the whole starter: package + prompt + sync rule.

- `bin/pointery.js` - `init` drops four things: `pointery.context.json` (the LLM context `/api/ask` forwards as `{ query, context }`), `pointery.config.json`, `POINTERY_PROMPT.md` (map-maker prompt, embedded as `STARTER_PROMPT` so no extra publish file needed), and a delimited `<!-- pointery:start/end -->` sync block in `AGENTS.md`. Idempotent: creates/appends/skips, refreshes only with `--force`; pre-existing `AGENTS.md` content is never clobbered (verified: fresh init, re-init skip, append, --force refresh, `--check` fail exit 1 on stale spot).
- `POINTERY_PROMPT.md` (root) - rewritten around the context-file story: the prompt tells the agent `pointery.context.json` is what the LLM reads every ask, adds `answers[]` to the schema, adds step 5 (`npx pointery init --check`), and documents the AGENTS.md sync rule. Ends at the 10-line wiring diff.
- Package `README.md` - install section now describes the four dropped files.
- Naming note: canonical file is `pointery.context.json` (dot - already published, sent as `context` in server.ts). `pointery-context.json` (dash) means the same thing when it comes up in discussion.
- Not published yet: this changes the last published `0.1.0` CLI behavior, so next publish should bump (minor) - not done here.
- Known lint state: `npm run lint` reports 10 pre-existing errors in `dist/Pointery.js` (react-hooks/refs in compiled output); identical with these changes stashed, so unrelated.

## Next (done below)
Real LLM adapter wiring test, POINTERY_PROMPT per-stack versions.

## Pass 7 (feat/studio-context, 2026-11-25)
Single Studio page, disk is truth - branch renamed from `feat/pointery-demo`.

- `app/api/admin/config` + `app/api/admin/context` - GET reads the file from disk, PUT writes it back. Context PUT is gated by `validateContext` (400 + errors on stale spots); config PUT requires a JSON object.
- `app/admin/ask/page.tsx` - rewritten as the one page: status (`/api/ask` probe + `validateContext` errors + target/guide/answer/action counts), appearance (primary, radius, trigger, position, suggestions list, allowActions list, live CSS-var preview), Save-to-disk button, read-only content table from disk, snippet. Initial state loads from the admin API, not localStorage.
- `app/pointery-mount.tsx` - loads `pointery.config.json` via the admin API and passes it to `<Pointery/>`, so visitors get the saved theme/trigger/position. Falls back to kit defaults offline.
- `pointery.context.json` - 15 targets now (10 demo + 5 studio: status/appearance/content/save/snippet on `/admin/ask`). `validateContext` clean, `tsc` clean, `next build` clean.
- Row editing of targets/guides/answers/actions in the page is next (content is read-only this pass).

## Pass 8 (feat/studio-context, 2026-11-25)
API key = env file, agent teaches the steps. No key UI, no key storage.

- `POINTERY_PROMPT.md` + embedded `STARTER_PROMPT` in `bin/pointery.js` - new step 6 (Brain): agent walks the owner through `POINTERY_LLM_URL` + `POINTERY_LLM_KEY` in `.env.local`, restart, verify with “where is export?”, never prints/commits the key.
- `app/api/admin/llm` - read-only GET: `{ configured, host }` from env only (`force-dynamic` so it reflects runtime env). Key never leaves the server.
- Studio status card - new “LLM → host ✓ / keyword resolver (no key)” pill + hint pointing at prompt step 6 when unset.
- `tsc` clean, `next build` clean.

## Pass 9 (feat/studio-context, 2026-11-25)
`/pointery` SaaS settings - disk is truth, palette follows live.

- `app/pointery/page.tsx` - new settings page: Shortcut (Shift+A / Cmd+K cards), Brand (color + radius + live preview), Behavior (position, suggestions, allowActions, labels copy), status pills (ask/LLM/counts), auto-save (~700ms debounce PUT to `/api/admin/config`) + Save now. Every edit applies CSS vars and dispatches `pointery:config` so the mounted palette updates without reload.
- `app/pointery-mount.tsx` - listens for `pointery:config` and swaps cfg live (initial load still from disk via GET).
- `packages/pointery/src/Pointery.tsx` - trigger is now dynamic: Cmd/Ctrl+K always, Shift+A only when `trigger !== "cmd+k"` (was both-always). Effect deps `[open, cfg.trigger]`.
- `pointery.context.json` - 19 targets (15 + 4 `pointery-settings-*` on `/pointery`: shortcut/brand/behavior/save). Page carries matching `data-pointery` ids.
- `validateContext` clean, kit `tsc` clean.

## Pass 10 (feat/studio-context, 2026-11-25)
Prompt-only `/pointery` rollout (option 1) - no package code change.

- `POINTERY_PROMPT.md` + embedded `STARTER_PROMPT` in `bin/pointery.js` - new step 7: agent scaffolds a SaaS-style `/pointery` settings page (shortcut/brand/behavior), loading `pointery.config.json` via GET, auto-saving via PUT (debounced) + Save button, applying theme vars live, dispatching `pointery:config` for reload-free palette updates; tags controls with `data-pointery` ids + matching `pointery-settings-*` targets on `/pointery`; re-runs `--check`. Closing wiring diff now mentions the client wrapper + disk-save confirm. Verified: `node --check` clean, fresh `init` in temp dir ships step 7, generated prompt IDENTICAL to root.
- Not published: next publish carries the new CLI prompt behavior (minor bump).

## Pass 11 (feat/studio-context, 2026-11-25)
`init` scaffolds the settings page (option 2, done in-harness).

- `bin/pointery.js` - `init` now drops `app/pointery/page.tsx` (shortcut/brand/behavior, auto-save PUT debounced + Save, theme vars live, `pointery:config` dispatch) + `app/api/admin/config/route.ts` (GET/PUT disk truth), but only when `app/` exists (Next); otherwise skips with a pointer to prompt step 7. `write()` creates parent dirs. `STARTER_CONTEXT` gains the 4 `pointery-settings-*` targets so the starter map matches the starter page.
- Step 7 reworded in both `POINTERY_PROMPT.md` and `STARTER_PROMPT`: init already dropped the starter - agent verifies/adapts, keeps `pointery-settings-*` targets in sync, re-runs `--check`.
- Verified: `node --check` clean; Next-like tmp dir gets 6 files with working dispatch/route; bare tmp dir skips page; generated prompt IDENTICAL to root; starter context 5 targets.
- Not published: next minor bump carries new init + prompt behavior.

## Pass 12 (feat/studio-context, 2026-11-25)
Personalize-the-starter-page rule in step 7 (both prompt copies).

- Step 7 now orders first-run personalization: status probe + example suggestions use real queries from the context (guide title / answer keyword, never the "export" placeholder when the app has none); defaults (trigger, theme, position, allowActions) mirror `pointery.config.json`; `data-pointery` ids + `pointery-settings-*` targets stay in sync; re-run `--check`. (Brand colors need no code change - the page GET-loads config and applies theme vars live.)
- Verified: `node --check` clean, fresh Next-like `init` ships the rule, generated prompt matches root ignoring CRLF.

## Pass 13 (feat/studio-context, 2026-11-25)
Harness page is the shipped page - no fork.

- `app/pointery/page.tsx` is single source of truth. `scripts/sync-starter-page.mjs` (`npm run pointery:sync-page`) re-embeds it verbatim into `bin/pointery.js` as `STARTER_SETTINGS_PAGE`. Rule: edit the harness page, run sync, commit both.
- Verified: shipped `app/pointery/page.tsx` from fresh `init` is byte-identical to harness (ignoring CRLF); `node --check` clean.

## Pass 14 (feat/studio-context, 2026-11-25)
Security: unauthenticated admin PUT closed in production.

- `init` scaffolds `/api/admin/config` with no login - anyone could overwrite `pointery.config.json`. Fix: PUT refuses with 403 when `NODE_ENV=production` unless `POINTERY_ADMIN=1/true`. GET stays public (theme/trigger are client-visible by design). Applied to harness config + context PUTs and the scaffolded `STARTER_ADMIN_CONFIG_ROUTE` alike; step 7 documents the rule in both prompt copies.
- Verified: tsc clean, `node --check` clean, fresh `init` ships the guard.

## Next (not done)
Real LLM adapter wiring test, POINTERY_PROMPT per-stack versions, row editing of context tables in Studio.

## Pass 15 (feat/basic-changes, 2026-11-26)
Fixes 1-5: map holds stable UI anchors only, retriever sends candidates, admin writes dev-only.

- **Fix 1 - no live data in the map:** `pointery.context.json` drops `deal-acme` (+`$8,000` hint), `$20,400` answer, `answers[]` → `[]`. New stable `pipeline-table` anchor (`/demo/pipeline`); `pipeline-value` hint/counts generalized; `close-deal` guide steps point at `nav-pipeline`/`pipeline-table`; `mark-won` is generic "Mark deal as Won". Demo `pipeline/page.tsx` adds `data-pointery="pipeline-table"`, drops the per-row `deal-acme` conditional (won-state now keys off `DEALS[0].id`, not a UI id). Suggestions (`resolver.getSuggestions`, `pointery.config.json`, landing `TRIES`) say "Show me the pipeline table", not "pipeline worth" / Acme.
- **Fix 2 - resolver:** `retrieveCandidates()` ranks top-K (8/3/3) with same-page boost; `resolveQuery` takes `page`, "where…" goes target-first ("where is export?" now navigates instead of firing the action), target threshold `>=3` kills single-word noise, action anchoring scores targets instead of first-hint-contains-word. `Pointery.tsx` POSTs `{ query, page }`.
- **Fix 4 - LLM gets a slice:** `server.ts` forwards `{ query, candidates, page }` and sanitizes LLM output (unknown spot/action/guide dropped, `confirm` re-echoed from the map). New `PointeryCandidates`/`RetrieveOptions` types, exported from the barrel.
- **Fix 3 - coupling guardrails:** `validateContext()` (+ CLI `--check`) now also fails on live `$`-data in hints/answers, guide `go` ≠ target `page`, and dangling `answers[].spot`.
- **Fix 5 - admin lockdown:** both admin PUTs + scaffolded `STARTER_ADMIN_CONFIG_ROUTE` refuse in production unconditionally (no `POINTERY_ADMIN` bypass). Prompt step 7, `AGENTS.md`, package README updated to match.
## Pass 16 (feat/basic-changes, 2026-11-26)
Facts-only v2 map: entries/flows/actions, wording generated. (`version: 2` - breaking shape, pre-1.0.)

- **Map holds identity + purpose + place, nothing else:** `entries[]` = `{ id, page, label, for, type?, aliases?, rows? }` - no sentences, no keyword phrasing, no live values. `label` = the element's own words, `for` = one stable purpose clause ("Downloads the pipeline as CSV"). `flows[]` = `{ id, title, steps: [entryId] }` (+ optional verb-form `aliases`); `actions[]` = `{ name, label, confirm, at }`. Harness file migrated (19 entries incl. `pipeline-table` rows-table, 3 flows, 3 actions, `answers[]` gone).
- **Resolver reads v2:** matching derives from id-words + label + for + aliases; `buildGuide()` templates step text (`Click {label}` for buttons, `Go to {label}` else) so stored flows carry no prose; strong action matches (exact label) outrank guides ("mark deal as won" → action again); `norm` strips punctuation ("deal?" matches); candidates favor recall (`>0`) while direct resolve keeps precision (`>=3`).
- **Every consumer updated:** `server.ts` sanitize rebuilds guides from flows, `validate.ts` + CLI `--check` check entries/flows/actions (+ live-`$` + dangling `at`), Studio + settings counts, `STARTER_CONTEXT`/`--check`/`STARTER_PROMPT`/`AGENTS_BLOCK`, `POINTERY_PROMPT.md`, both READMEs, `AGENTS.md` shape + sync block + dropped stale `answers` gap note, landing "Map your app" line, settings page re-synced into CLI.
- Verified: `tsc`, `eslint`, `next build` clean; `init --check` ok; fresh-`init` starter is v2 and prompt identical to root; resolver spot-checks (export→entry, invite→generated guide, deals→pipeline-table, won→action, closing→guide, acme→{} local + table in candidates).

## Pass 17 (feat/basic-changes, 2026-11-26)
Runtime row search (fixes #14): `PointeryResult.filter?` for instance queries. Server keeps it only on `rows:true` spots (trimmed, ≤80 chars); fallback never sets it. `pulse(spot, filter)` pulses the matching row (`tr/li/[role=row]`, else children), container on miss, toasts first hit on multi-match (cells joined with `·`). Prompt + starter document the contract; demo suggests "Where is the Acme deal?". Verified live vs stub LLM; eslint, kit tsc, `next build`, `init --check` clean.

## Pass 18 (feat/basic-changes, 2026-11-26)
Actions blocked by default, fall through to spot/go/guide.

- `Pointery.tsx`: `DEFAULTS.allowActions` `["mark-won",…]` → `[]`; blocked action no longer returns early - toasts "needs approval - taking you there instead", strips `action`, continues to `go/spot/guide` handling. Also drops the CRM demo leak from kit defaults.
- `server.ts` + `types.ts`: new `AskHandlerOptions.allowActions`; `sanitizeResult` drops non-listed actions but keeps `spot/go/guide/hint` (verified: `[]` → `{spot,hint}`, allowed → full `{action,confirm,spot,hint}`); local path now also sanitized. Unset = back-compat (allows all) so harness demo keeps working; UI default `[]` is the block.
- Package README `allowActions` row updated. Lint clean (dist removed per repo rule), `kit:build` clean.

## Pass 19 (feat/basic-changes, 2026-11-26)
Hybrid brain: local first, LLM only where it wins.

- `server.ts` `createAskHandler` was LLM-first (every ask hit the model when configured). Now: resolve locally first; confident hit (`spot/go/action/guide`) returns at once with `guard` - fast, free, no key spend. Only on a local miss (empty) and non-blank query does it forward `{ query, candidates, page }` to `opts.llm`, sanitize + guard that too, and fall back to the local miss when the LLM misses/fails.
- Local covers `where/how/do` navigation, guides, allowlisted actions. LLM covers only what keywords can't: `answer`, `filter` row search on `rows:true`, paraphrase/fuzzy. `guard` now applies to both paths (was local-only, so an LLM `go:/demo…` could bypass the prod demo block).
- Package README brain row reworded to match. Verified: `kit:build` clean; stub-host check - local hit returns without touching LLM, nonsense query falls through to `{}` when host dead, guard overrides both paths.

## Pass 20 (feat/basic-changes, 2026-11-26)
Palette gated off the landing page.

- `app/pointery-mount.tsx`: `usePathname` + `HIDDEN = ["/"]` - returns null on marketing pages, mounts `<Pointery/>` everywhere else. Single mount preserved (no per-page mounts). Harness-only; package untouched so no release triggered.
- Verified: `npm run lint` clean.

## Pass 21 (feat/basic-changes, 2026-11-26)
Package fix: buyers now gate the palette off marketing pages.

- `POINTERY_PROMPT.md` + `packages/pointery/bin/pointery.js` (STARTER_PROMPT, kept in sync): wiring-diff step now says mount via client wrapper "gated off marketing pages (wrapper returns null on `/`, or mount only in the `(app)` group layout)". Harness `app/pointery-mount.tsx` (Pass 20) is the reference implementation.
- No component/API change - guidance only, so no new props or bundle impact. Note: touches `packages/pointery`, so merging this to main will trigger a release build; hold the PR until release is wanted.
- Verified: `node --check` on CLI, `npm run lint` clean.

## Pass 22 (feat/basic-changes, 2026-11-26)
Standing rule: package-first.

- `AGENTS.md` "Rules for that code" now leads with: buyer-facing changes go in `packages/pointery`, never only in the harness (`app/` is the demo, nothing there ships). Harness updated to match, not vice versa; `app/`-only changes must be called out as demo-specific. (This rule itself lives in the harness repo's AGENTS.md, not the npm package - correctly, since it's a contributor rule.)

## Pass 24 (feat/basic-changes, 2026-11-26)
Settings union: A∪B in /pointery, /admin/ask deleted.

- `app/pointery/page.tsx` now carries everything the Studio had: status pill + context-validity pill + error list + LLM hint (`pointery-settings-status`), read-only entries/flows/actions table (`pointery-settings-context`), snippet + copy (`pointery-settings-snippet`). Kept its own shortcut cards, live brand preview, auto-save + Save now, labels.
- Prod guard lives in the page itself (`notFound()` when `NODE_ENV === "production"`) so it ships to buyers via `pointery:sync-page` - re-synced into `STARTER_SETTINGS_PAGE`.
- `app/admin/` route deleted (it was only the page). Landing + demo-settings links now point at `/pointery` ("Settings" copy). README + AGENTS.md route mentions updated.
- `pointery.context.json`: 5 `studio-*` entries replaced with `pointery-settings-status/context/snippet`. Same 3 added to `STARTER_CONTEXT` in `bin/pointery.js` (hand-kept in sync - no sync script for it).
- Verified: `init --check` ok, `tsc` clean (after `next typegen` to drop stale `/admin/ask` route types), `npm run build` clean (`/pointery` prerenders as not-found in prod), lint unchanged (only pre-existing `dist/` noise).

## Pass 25 (feat/basic-changes, 2026-11-26)
Pins: curated keyword fast-path (Tier 0), generic scoring unchanged.

- `packages/pointery/src/types.ts` - new `PointeryPin { match, aliases?, spot?, go?, action?, guide?, hint? }`; `PointeryContext.pins?` (optional, so existing maps stay valid).
- `resolver.ts` - new `matchPin()`: strict exact-or-substring match (term `>=4` chars, no word-overlap fallback), best-longest-term wins; guide pins rebuild steps via `buildGuide()`, action pins echo `confirm` from the map. `resolveQuery()` checks pins before generic scoring; a pin hit returns instantly and skips the LLM in `server.ts` (same as any local hit). No pin match → generic path exactly as before (entry `>=3`, action/guide `>=12`).
- `validate.ts` + CLI `--check` slim copy - pins validated (missing `match`, no target, dangling `spot/action/guide/go`); stale pin fails the check (verified).
- `POINTERY_PROMPT.md` + embedded `STARTER_PROMPT` - shape line gains `pins?[]` + fast-path bullet; verified the prompt body matches the root (only pre-existing tail difference remains). Package README map row mentions `pins?`.
- Harness `pointery.context.json` - 2 demo pins (`where is export` → `export-button`, `how do I invite` → `invite-teammate` flow).
- Verified: `kit:build` clean, `validate` clean, pin exact/alias/guide resolve, generic queries and misses unchanged, `createAskHandler` serves pins with no LLM, fresh `init` ok, `npm run lint` clean (dist removed first).
- Deliberately not done: weak-hit LLM rerank (Tier 1) - pins-only was asked for; generic keeps its current bar. Next publish carries this (minor).

## Pass 26 (feat/basic-changes, 2026-11-27)
LLM compulsory: fail closed without key instead of guessing from keywords.

- `packages/pointery/src/server.ts` - `createAskHandler` returns 503 + "LLM not configured…" when `opts.llm.url` or `key` is missing (matches `/api/admin/llm`'s `configured = url && key`); configured path unchanged (local-first, LLM on miss). JSDoc + example updated to the required `{ llm: { url, key } }` form.
- Harness `app/api/ask/route.ts` always passes both env vars; `app/pointery/page.tsx` pill goes red ("LLM required - missing key") with a fail-closed hint.
- `POINTERY_PROMPT.md` + embedded `STARTER_PROMPT` + `SNIPPET`: step 6 and wiring diff now say required (no keyless mode).
- `scripts/sync-starter-page.mjs` - terminator search fixed to backtick-semicolon alone on its line; the old plain `` `; `` match hit the page's nested `snippet` template literal and left a duplicated tail in `bin/pointery.js` (repaired by deleting the orphan).
- Verified: no-key and url-without-key → 503; configured exact query → 200 local hit without fetch; `kit:build`, `tsc`, `npm run lint`, `npm run build` clean; sync re-run is idempotent.

## Pass 27 (feat/basic-changes, 2026-11-27)
Custom keyboard shortcut on /pointery: presets + recorder, generic trigger match.

- `packages/pointery/src/Pointery.tsx` - hardcoded shift+a check replaced with generic `parseTrigger`/`triggerMatches` ("+"-joined combo, ctrl/cmd treated as same primary mod cross-platform; single-char triggers like "?" ignore shift). Cmd/Ctrl+K stays hardwired as secondary. Fab title + palette hint now show the actual trigger via `prettyTrigger`.
- `packages/pointery/src/types.ts` - `trigger` comment updated to custom-combo form.
- `app/pointery/page.tsx` - shortcut section keeps Shift+A / ⌘-Ctrl+K as recommended presets, adds "Record your own…" (captures next full combo, Esc cancels, bare modifiers ignored) + current-shortcut kbd with a "custom" badge.
- Synced installer copy via `npm run pointery:sync-page`; verified `kit:build`, `lint`, `build` clean. Committed locally (4 files).
- Noted: `pointery.config.json` first suggestion keeps getting re-corrupted with helper text appended (bad textarea state from an open /pointery tab auto-saving?) - fixed the string twice, left radius/position alone, file uncommitted.
- Deliberately not done: context-table changes (left for last, as asked).

## Pass 28 (feat/basic-changes, 2026-11-27)
One brain setup step: URL + key + model together, single OpenAI-compatible wire.

- `packages/pointery/src/server.ts` - LLM forward is now OpenAI-compatible `{ model, messages }` (candidates slice as system context, strict JSON instruction); `model` passes through verbatim so OpenAI/OpenRouter/Ollama/any compatible URL works with no per-provider code. `gpt-4o-mini` default on api.openai.com, otherwise 503 names all three vars. Legacy custom-endpoint JSON responses still parse; cache key includes model.
- `src/types.ts` - `PointeryLLMAdapter` gains `model?`; JSDoc + example updated.
- Harness `app/api/ask/route.ts` passes `POINTERY_LLM_MODEL`; `app/api/admin/llm/route.ts` reports `{ configured, host, model }` (key never leaves server); `/pointery` pill shows `host / model` and prints the 3-line `.env.local` block when unconfigured.
- `POINTERY_PROMPT.md` step 6 + wiring diff, package README brain row, CLI `SNIPPET`/`STARTER_PROMPT`: URL + key + model in one step. Installer settings page re-synced via `npm run pointery:sync-page` (canonical source: `app/pointery/page.tsx`).
- Docs wording updated to the new wire (`AGENTS.md` pointery block + CLI `AGENTS_BLOCK`, `POINTERY_PARTS.md`); `context.md` history left untouched.
- Verified: mocked 503 on missing model, OpenAI-shape + legacy-shape parses → 200; `node --check` bin, `kit:build`, `lint`, `build` clean.
- Deliberately not done: native Anthropic/Gemini translators, live `/models` picker, CLI init wizard prompts.

## Pass 29 (feat/basic-changes, 2026-11-27)
Native Anthropic + Gemini translators, auto-detected from the URL host.

- `packages/pointery/src/server.ts` - `providerFor(url)`: `anthropic.com` → Messages wire (`x-api-key` + `anthropic-version`, `max_tokens`, top-level `system`, `content[].text` parse); `googleapis.com` → generateContent wire (`x-goog-api-key`, `system_instruction` + `generationConfig`, `candidates[0].content.parts[].text` parse); everything else keeps the OpenAI-compatible wire. Same prompt + same `sanitizeResult` on all three; shared `parseJsonText` also strips ``` fences.
- `src/types.ts` - adapter doc lists the three wires + example native model ids.
- Buyer docs (package README brain row, `POINTERY_PROMPT.md` step 6 + CLI mirror): native `…/v1/messages` / `…:generateContent` URLs work with the same 3 env vars.
- Verified: mocked Anthropic/Gemini/OpenAI requests carry the right headers + bodies and parse to 200s; `node --check` bin, `kit:build`, `lint`, `build` clean.
- Deliberately not done: per-provider model defaults beyond OpenAI (copy the id from the dashboard), live `/models` picker.

## Pass 30 (feat/basic-changes, 2026-11-27)
/pointery preview: mock browser with closed/open palette states, live-bound to config.

- `app/pointery/page.tsx` - new Preview section (first section, above shortcut/brand/behavior): faux browser (sidebar + pipeline rows) with `?` fab; closed state hides the palette, open state shows it positioned per `cfg.position` with `theme.primary/radius`, `labels.placeholder`, top-3 `suggestions`, and the trigger hint. All values read `cfg` directly so edits render instantly.
- `pointery.context.json` + `STARTER_CONTEXT` - new `pointery-settings-preview` entry on `/pointery`; re-synced via `npm run pointery:sync-page`; `init --check` ok.
- Verified: preview moved above per ask; `init --check` clean. Lint/build not re-run (eslint timed out last attempt).
- Deliberately not done: toast/guide/confirm preview states, keyboard 1/2 switching.

## Pass 31 (feat/basic-changes, 2026-11-27)
/pointery two-column layout: controls left, preview right (sticky).

- `app/pointery/page.tsx` - container widened to `max-w-6xl`; Shortcut/Brand/Behavior + save row wrapped in a left column, preview section on the right (`lg:grid-cols-[minmax(0,1fr)_400px]`, `lg:sticky lg:top-6`). Preview stays first in DOM so it shows up top on mobile. Removed the small duplicate "Live preview" box from Brand (the full panel covers it).
- Re-synced via `npm run pointery:sync-page`; `init --check`, `tsc`, `lint`, `next build` all clean.
- Noted again: a running dev server + open /pointery tab re-dirties `pointery.config.json` `position` via auto-save - reverted, not committed.
- Deliberately not done: toast/guide/confirm preview states.

## Pass 32 (feat/basic-changes, 2026-11-27)
/pointery controls merged into one panel (page feedback: remove box-per-setting look).

- `app/pointery/page.tsx` - left column is now a single `rounded-2xl border bg-white divide-y` panel; Shortcut/Brand/Behavior are plain padded sections separated by dividers, save row included. Preview, context table, and snippet blocks untouched (preview mock needs its frame; snippet is a code block).
- Re-synced via `npm run pointery:sync-page`; `init --check`, `tsc`, `lint`, `next build` clean.
- Not committed: `pointery.config.json` keeps changing in the working tree (looks like live testing of the controls) - left dirty deliberately.

## Pass 33 (feat/basic-changes, 2026-11-27)
/pointery fully flattened (page feedback: no boxes).

- `app/pointery/page.tsx` - zero `rounded-2xl` cards left: controls are full-bleed sections split by `divide-zinc-200` hairlines, preview lost its card (mock keeps its own single hairline frame), context table sits under a top hairline, snippet + env sample are light bordered code blocks instead of dark boxes, LLM warning is a red left-rule with no fill. Borders remain only where functional (inputs, buttons, mock frame, code).
- Re-synced via `npm run pointery:sync-page`; `init --check`, `tsc`, `lint`, `next build` clean.

## Pass 34 (feat/basic-changes, 2026-11-27)
/pointery error-state vartest toolbar (temporary, local only).

- `app/pointery/page.tsx` - floating bottom-right toolbar with checkboxes (Save fail [1], Ask down [2], LLM missing [3]) + ctx 0/1/3 segmented [4] + reset [0]; keys ignored while typing. Forces the four failure states (save badge, ask pill, LLM pill + brain block, context pill + error list) with realistic sample `validateContext` messages.
- Deliberately NOT re-synced into `STARTER_SETTINGS_PAGE` - remove the toolbar before the next `pointery:sync-page` so it never ships to buyers.
- Verified: `tsc` clean. `pointery.config.json` left dirty (live testing).

## Pass 35 (feat/basic-changes, 2026-11-27)
Vartest toolbar removed; ctx `+N more` collapse kept.

- `app/pointery/page.tsx` - back to live values everywhere (save/ask/LLM/context); only kept change is the error list shows first 3 + `+N more` line.
- Not yet re-synced into `STARTER_SETTINGS_PAGE` - run `npm run pointery:sync-page` when ready to ship the collapse to buyers.
- Verified: `tsc` clean, no vartest references left. `pointery.config.json` still dirty (live testing).

## Pass 36 (feat/basic-changes, 2026-11-27)
/pointery error/preview division vartest (temporary, local only).

- `app/pointery/page.tsx` - floating bottom-right 1-5 toolbar + 1-5 keys (ignored while typing): 1 baseline, 2 labeled hairline rule, 3 status card, 4 numbered sections w/ top border, 5 pills + Show/Hide issues fold. Single-copy wrapper, no content duplication.
- Deliberately NOT re-synced into `STARTER_SETTINGS_PAGE` - remove toolbar before sync so it never ships.
- Verified: `tsc` clean. `pointery.config.json` left dirty (live testing).

## Pass 37 (feat/basic-changes, 2026-11-27)
Variant 4 applied: /pointery error/preview division permanent.

- `app/pointery/page.tsx` - vartest toolbar + variant/showIssues state + key handler removed; section stays split with `01 - System status` eyebrow over pills/brain/errors and a hairline + `02 - Customize and preview` eyebrow before the grid.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean, lint shows only pre-existing `dist/` noise.
- `pointery.config.json` left dirty (live testing).

## Pass 38 (feat/basic-changes, 2026-11-28)
Stripped section headings in /pointery customize zone.

- `app/pointery/page.tsx` - removed the Keyboard shortcut / Brand / Behavior / Preview h2s + gray sub descriptions; field labels (Primary color, Corner radius, Palette position, etc.) carry the meaning now. Preview tabs right-aligned in the freed header row.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 39 (feat/basic-changes, 2026-11-28)
Removed section dividers in /pointery customize zone.

- `app/pointery/page.tsx` - dropped `divide-y divide-zinc-200` from the controls column; sections now separated by padding alone.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 40 (feat/basic-changes, 2026-11-28)
Arranged /pointery customize zone: uniform rhythm + paired fields.

- `app/pointery/page.tsx` - dropped orphan `mt-3` on each group's first row (leftover heading gaps); Palette position + Allowed actions now sit side-by-side (`sm:grid-cols-2`), Suggestions full-width below, label inputs keep their 3-col row.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 41 (feat/basic-changes, 2026-11-28)
Shortcut section rework per page feedback: live card + pencil + chips.

- `app/pointery/page.tsx` - preset cards + Record button + Current line replaced by: current-shortcut card (label + mono value) with pencil icon button to start/stop recording; Shift+A and Cmd/Ctrl+K moved below as "Suggestions:" chips (active chip filled); custom badge kept. Recorder shows live progress (`Shift + …`) incl. bare-modifier presses, Esc cancels, hint line switches to "Press keys… (Esc to cancel)" while recording.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 42 (feat/basic-changes, 2026-11-28)
Tightened shortcut-box padding per page feedback.

- `app/pointery/page.tsx` - current-shortcut card `px-4 py-3` → `px-3 py-2`, pencil `p-2` → `p-1.5`, suggestion chips `px-3 py-1` → `px-2.5 py-0.5`.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 43 (feat/basic-changes, 2026-11-28)
Behavior section rework per page feedback (4 items).

- `app/pointery/page.tsx` - position select shortened to `w-40`; Allowed actions editor removed; Suggestions textarea replaced by boxes (3 by default, pad-to-3 when empty, + adds up to 4, − per stored row); Placeholder/Empty/Confirm grid removed. Live preview now filters blank suggestions so half-typed boxes never render empty chips.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 44 (feat/basic-changes, 2026-11-28)
Padding tightening per page feedback (2 items).

- `app/pointery/page.tsx` - position select `w-40` → `w-fit` (hugs biggest option); sections + save row `py-8` → `py-6`; inputs/select `px-3 py-2` → `px-2.5 py-1.5`; color swatch `h-10 w-14` → `h-8 w-12`; shortcut card `px-3 py-2` → `px-2.5 py-1.5 gap-2`; + button and save button slimmed. Preview mock untouched.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 45 (feat/basic-changes, 2026-11-28)
Narrowed boxes per page feedback.

- `app/pointery/page.tsx` - suggestion boxes into 2-col grid (half-width each), + button on its own row; shortcut card capped at `max-w-md`.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 46 (feat/basic-changes, 2026-11-28)
Shortcut card hugs content per page feedback.

- `app/pointery/page.tsx` - current-shortcut card `max-w-md` → `w-fit min-w-60` (fits "Shift + A", stable width while recording), gap widened for breathing room.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 47 (feat/basic-changes, 2026-11-28)
Fixed stuck label/control pairs per page feedback.

- `app/pointery/page.tsx` - the `w-fit` position select fit on the same line as its inline label title; title is now `mb-2 block` so the dropdown sits on its own line with an 8px gap (select's own `mt-2` removed to avoid doubling). Audited the rest: every other title is already followed by a block-level control, so no other stickers.
- Re-synced via `npm run pointery:sync-page`; `init --check` ok, `tsc` clean.

## Pass 48 (feat/basic-changes, 2026-11-28)
Custom brand controls per page feedback.

- `app/pointery/page.tsx` - replaced native color/range inputs with `ColorPicker` (custom shade square + hue bar, pointer + arrow-key support, hex field; zero native color UI) and `RadiusSlider` (primary-filled track, Soft/Round/Pill presets), styled to the page's card/pill language.
- Fixed a `set-state-in-effect` lint error in the shortcut recorder (moved reset into the toggle handler). Re-synced via `npm run pointery:sync-page`; lint + build clean.

## Pass 49 (feat/basic-changes, 2026-11-28)
Unified brand row per page feedback.

- `app/pointery/page.tsx` - color, radius, and palette position now sit in one hugging flex row (`w-56` color/slider boxes, `w-fit` position card, equal height via stretch + `h-full` trigger button); slider stripped to label + value + track (no min/max captions, no preset pills); custom shade square + hue bar kept as the only picker, preset swatches removed.
- Re-synced via `npm run pointery:sync-page`; lint + build clean.

## Pass 50 (feat/basic-changes, 2026-11-28)
Restyled /pointery in lintapple's design language (repo used as reference only, not installed).

- Type: chrome semibold/bold → medium (h1 stays 24px tight); all rendered text ≥12px (10/11/13px bumps); snippet code 14px.
- Controls: position select → light segmented radiogroup; preview toggle + shortcut pills → light active pill (surface + border + shadow); buttons 14px/medium; brand cards, shortcut card, popover, snippet box → 14px radius; 8px gap rhythm.
- Re-synced via `npm run pointery:sync-page`; lint + build clean.

## Pass 51 (feat/basic-changes, 2026-11-28)
Shortcut line cleanup per page feedback.

- `app/pointery/page.tsx` - removed the shortcut suggestion pills + "try it now" hint; palette position segmented control moved up onto the shortcut line (hugging flex row with the shortcut card); brand row back to color + radius.
- Re-synced via `npm run pointery:sync-page`; lint + build clean.

## Pass 52 (feat/basic-changes, 2026-11-28)
Shortcut line alignment per page feedback.

- `app/pointery/page.tsx` - shortcut + position cards share one anatomy (label on top, fixed `h-8` control row, same padding/radius); record button is now a 32px grid-centered target.
- Re-synced via `npm run pointery:sync-page`; lint + build clean.

## Pass 53 (feat/basic-changes, 2026-11-28)
vartest10: 10 controls variants on /pointery (dev-only test chrome).

- `app/pointery/page.tsx` - V1 keeps the current controls untouched; V2-V10 recompose the same state (shortcut, position, color, radius, suggestions, save) in new layouts: Cards, Rows, Stacked, Big touch, Compact, Appearance first, Suggestions first, Action bar, Descriptive. Same Figtree/colors, preview mock untouched, single subtle enter per variant. Floating toolbar bottom-right + keys 1-9/0 switch variants. All data-pointery ids preserved in every variant.
- tsc + eslint clean. Deliberately NOT running `pointery:sync-page` - test chrome must not ship in the CLI starter.

## Pass 54 (feat/basic-changes, 2026-11-28)
Removed all vartest scaffolding from /pointery.

- `app/pointery/page.tsx` - deleted variant state/keys, floating toolbar, header badge, variant CSS, shared pieces + renderControls. File is byte-identical to pre-vartest (diff vs fbd8009^ is empty). tsc + eslint clean.

## Pass 55 (feat/basic-changes, 2026-11-28)
vartest5: click-to-edit preview variants on /pointery (dev-only test chrome).

- `app/pointery/page.tsx` - V1 current layout untouched; V2 popover, V3 inspector, V4 dock, V5 inline-direct. Shared cfg/autosave/broadcast, clickPalette + editorBody reused. Floating toolbar bottom-right, keys 1-5. tsc + eslint clean, no sync-page (test chrome stays out of CLI starter).

## Pass 56 (feat/basic-changes, 2026-11-28)
Removed vartest5 scaffolding from /pointery.

- `app/pointery/page.tsx` - restored to pre-vartest (15186dc); variant state/keys, floating toolbar, clickPalette/editorBody/fakeApp helpers and variant CSS removed. tsc + eslint clean.

## Pass 57 (feat/basic-changes, 2026-11-28)
/pointery is status-only; customization moved to `<Pointery/>` props.

- `app/pointery/page.tsx` - removed the customize + preview section and all dead code (ColorPicker, RadiusSlider, shortcut recorder, autosave, broadcast, unused CSS). Page keeps system status, brain setup, context table, install snippet with copy button. Header retitled "Pointery status", enter animation dropped from header.
- `pointery.context.json` - removed stale shortcut/brand/behavior/preview/save entries on `/pointery`.
- `POINTERY_PROMPT.md` + `packages/pointery/bin/pointery.js` (STARTER_PROMPT) - step 7 rewritten: page is read-only by design, customization lives in props.
- Ran `npm run pointery:sync-page`; lint + tsc + `init --check` clean.

## Pass 58 (feat/basic-changes, 2026-11-28)
Removed the install snippet from `/pointery` - page is now status + context table only.

- `app/pointery/page.tsx` - dropped snippet section, config load, and dead state/CSS (Config, copied, copyTimer, snippet, loaded gate, py-press/swap/stack). Props editing lives entirely in code now.
- `pointery.context.json` + CLI `STARTER_CONTEXT` - removed snippet entry. Prompt step 7 updated in both files. Re-synced CLI starter; lint + tsc + `init --check` clean.

## Pass 59 (feat/basic-changes, 2026-11-28)
Prompt: brand-sync the palette at init.

- `POINTERY_PROMPT.md` + CLI `STARTER_PROMPT` - wiring-diff paragraph now tells the agent to lift primary color + radius from the app's theme/tokens into `pointery.config.json` and `<Pointery/>` props at init (native on day one, still user-configurable). Also fixed stale "confirm `/pointery` saves to disk" (page is read-only now). No code touched; `node --check` + `init --check` clean.

## Pass 60 (feat/basic-changes, 2026-11-28)
Brand-synced the palette.

- `pointery.config.json` - theme to brand green `#00A878`, radius 14 (matches landing tokens + card radius). Mount reads config, so no code change needed for the palette itself.
- `app/pointery-mount.tsx` - comment-only: no longer claims the /pointery page drives live updates; documents the `pointery:config` contract instead.

## Pass 61 (feat/basic-changes, 2026-11-28)
Single trigger: removed the hardcoded Cmd/Ctrl+K secondary shortcut.

- `packages/pointery/src/Pointery.tsx` - only `cfg.trigger` toggles the palette now; meta copy drops "⌘K works too". `triggerMatches` already parses `ctrl+k`.
- `pointery.config.json` - trigger `s` → `ctrl+k`. Package README updated. `kit:build` + lint + tsc clean.

## Pass 62 (feat/basic-changes, 2026-11-28)
Palette close: Esc always works, trigger toggles, exit animation, footer copy removed.

- `packages/pointery/src/Pointery.tsx` - Esc now closes even while typing in the palette input (old guard swallowed it); `cfg.trigger` toggles closed from anywhere including the input. All palette closes route through a `close()` helper that plays a 160ms exit animation before unmount (`leaving` state); instant when `animation: "none"` or reduced-motion. Removed the "… toggles · Esc closes" footer line and dead `prettyTrigger`.
- `packages/pointery/src/styles.css` - exit keyframes mirroring each entrance (`fade`/`slide`/`scale`, slide reuses the position-aware `--pointery-slide-from`) + overlay fade-out; reduced-motion covers the leaving classes.
- `kit:build` + lint + full `build` clean.

## Pass 63 (feat/basic-changes, 2026-11-28)
Palette content states animate: suggestions, loading, result, toast.

- `packages/pointery/src/Pointery.tsx` - palette body wrapped in a keyed `.pointery-view` (`loading` / `result-<n>` / `suggest` / `empty`) so every state swap remounts and replays the enter animation; stale results hide while loading. New answers bump `resSeq` so result→result re-animates. Toast keyed by message id and carries the palette's anim class, so answers/errors/hints arriving as toasts animate too.
- `packages/pointery/src/styles.css` - `pointery-view-in` rise for slide/scale modes, fade for fade mode; suggestion chips cascade with staggered delays; toast rises from its bottom anchor. All gated on the `animation` config (`none` = no motion) and zeroed under reduced-motion.
- `kit:build` + lint + full `build` clean.

## Pass 64 (feat/basic-changes, 2026-11-28)
Config gaps 1-5: labels/timing/fab/hiddenRoutes/theme/brain all configurable via pointery.config.json.

- `types.ts` - extended `PointeryLabels` (asking/blocked/done/unreachable/pressEnter/guideComplete/ambiguous/confirmBody/back/next/doneBtn/cancel/confirmBtn/fabLabel), `PointeryTheme` (+accent/background/text/border), new `PointeryTiming`, props (+cssVars/zIndex/paletteWidth/overlayBlur/fab/hiddenRoutes/timing/endpoint passthrough); `AskHandlerOptions` (+limits/cache) and `LLMAdapter` (+temperature/maxTokens).
- `Pointery.tsx` - all copy via `fmt()` templates, all timeouts via `timing`, theme/cssVars/zIndex/width/blur applied as CSS vars, `pulse(ms)`, fab false|string, guide/confirm buttons from labels.
- `server.ts`/`resolver.ts` - `queryMax/planMax` caps, temp/maxTokens wired to all three providers, cache ttl/max (0 disables), `splitClauses/buildPlan/resolveCombo/sanitizePlan` take max.
- `styles.css` - `--pointery-accent/z/width/overlay-blur` vars; overlay/palette/toast/guide/fab use them.
- `app/pointery-mount.tsx` - forwards endpoint/timing/fab/cssVars/zIndex/width/blur/labels; `hiddenRoutes` from config (default ["/"]).
- `app/api/ask/route.ts` - reads `brain {retrieve,limits,cache,llm}` from pointery.config.json.
- `pointery.config.json` + `bin/pointery.js` STARTER_CONFIG - new defaults shipped.
- `kit:build` + lint + full `build` clean.

## Pass 65 (feat/basic-changes, 2026-11-28)
Config discoverability: schema is truth, validated everywhere.

- `packages/pointery/schema.json` (new, shipped in `files` + `exports`) - full `pointery.config.json` reference with enums (position top|center|bottom, animation fade|slide|scale|none). Editors get autocomplete via the `$schema` key `init` writes; agents read one file.
- `src/validate.ts` - new `validateConfig()` (unknown keys, bad enums, non-number timing/zIndex/width/blur + brain numbers); exported from index. Zero deps.
- `bin/pointery.js` - `config --validate` command; `init --check` also validates config; STARTER `$schema`; prompt step 5/7 + AGENTS block say "schema is truth".
- Root `POINTERY_PROMPT.md` + `AGENTS.md` pointery block - same schema lines (kept in sync with CLI strings).
- `app/api/admin/config/route.ts` (+ starter route) - PUT validates, 400 with reasons instead of silent save.
- `pointery.config.json` - `$schema` pointer added.
- Verified: `config --validate` ok, bad config fails 3 ways (exit 1), `init --check` ok, `kit:build` + lint + full `build` clean.

## Pass 66 (feat/basic-changes, 2026-11-28)
Demo-only loading-state test hook: type "1" + Enter holds the "Asking…" toast.

- `app/api/ask/route.ts` - wrapped `createAskHandler` output; exact query "1" sleeps 5s before delegating, so the palette's `labels.asking` toast stays visible for inspection. Harness-only, never synced to CLI starter, no package change (no release triggered).
- Current loading UX (unchanged): palette closes on submit, pending state lives in the toast slot (`say(labels.asking)` → "Asking…"), replaced by answer/hint/empty/unreachable.
- Verified: `tsc` + `lint` clean.

## Pass 67 (feat/basic-changes, 2026-11-28)
Removed the "1" loading-state test hook.

- `app/api/ask/route.ts` - back to direct `export const POST = createAskHandler(...)`; no stall, no wrapper.
- Verified: `tsc` + `lint` clean.

## Pass 68 (feat/basic-changes, 2026-11-28)
Guide card final polish (page feedback on /demo/contacts): close ✕ moved from action row to upper-right corner, Back/Next pinned right, width 300px → 260px.

- `packages/pointery/src/Pointery.tsx` - close is now `.pointery-guide-close` as first child of the card (absolute-positioned).
- `packages/pointery/src/styles.css` - close absolute top-right; title 0.95rem; row `justify-content: flex-end`; guide `width: 260px` + `max-width: calc(100vw - 2.5rem)` (confirm stays 300px).
- Temp `1-7` palette hooks in `app/api/ask/route.ts` kept for feedback previews (delete before merge).
- Verified: `kit:build` + `lint` clean.

## Pass 69 (feat/basic-changes, 2026-11-28)
Single-toast rule: one ask fires at most one toast; guide Next/Back are silent (card already shows the step).

- `packages/pointery/src/Pointery.tsx` - `announced` flag in `ask()`; first message (answer / guide step-1 / blocked) wins, trailing `hint` suppressed when something already said; walkthroughs skip the redundant top-level `goSpot` (was double-navigating + double-toasting); Next passes no hint like Back; blocked-without-target no longer overwritten by empty text.
- Verified: `kit:build` + `lint` clean.

## Pass 70 (feat/basic-changes, 2026-11-28)
Fixed `useEffect` deps-size crash (theme effect): HEAD added `theme.fontFamily` (10 -> 11 deps), dev server held the old module across HMR so React saw the size change. Effect now deps on a single `themeKey` JSON string - future theme keys change the key, never the deps size.

- `packages/pointery/src/Pointery.tsx` - `themeKey` + `}, [themeKey]);` with exhaustive-deps disable.
- Verified: `kit:build` + `lint` clean. Needs a full page reload to clear the thrown HMR error.

## Pass 71 (feat/basic-changes, 2026-11-28)
Temp 1-15 palette hooks to preview each package empty state (delete before merge).

- `app/api/ask/route.ts` - `tempEmptyDemo()` bypass (dev-only): exact queries 1-15 return canned payloads; all else rebuilds the request into the real handler. 3 = non-JSON body (unreachable), 5 = 1.5s delayed (asking), 4/9 = blocked/confirm split.
- `pointery.config.json` - `allowActions` temp-trimmed to `["mark-won"]` so hook 4 (invite-teammate) hits the blocked path.
- Verified: `lint` + `tsc` clean; all hooks curled live on :3000, normal queries unaffected.

## Pass 72 (feat/basic-changes, 2026-11-28)
Removed the `pressEnter` ("No match - press Enter to ask anyway") line: Pointery is agent-style, free text always submits, so the message framed it wrongly as search-with-permission.

- `packages/pointery/src/Pointery.tsx` - dropped the default + the `rows.length === 0 && q.trim()` render block; typed-but-unmatched input now shows a clean empty view.
- `packages/pointery/src/types.ts` - `pressEnter` kept as `@deprecated` so existing buyer configs still validate (schema uses `additionalProperties: false`); `schema.json` + `.pointery-meta` CSS left untouched.
- Verified: `lint` + `kit:build` + `tsc` clean. Temp hook 2 now previews the clean empty view.

## Pass 73 (feat/basic-changes, 2026-11-28)
Three empty-state fixes in the kit (all buyer-facing, harness untouched).

- Multi-row matches now pulse every matching row, not just the first (`pulse()` in `packages/pointery/src/Pointery.tsx`); ambiguous toast unchanged. Temp hook 6 shows it.
- Missing anchor now toasts instead of failing silently: `pulse()` dispatches `pointery:missing`, new `labels.missing` ("Sorry - we can't locate that on this page.") + `types.ts` + `schema.json`. Temp hook 7 shows it.
- Zero-step guide/plan walkthroughs are dropped client-side and fall through to the miss path (empty toast) - the broken "1/0" card can no longer render. Temp hook 8 now proves it (empty toast, no card).
- Verified: `lint` + `kit:build` + `tsc` clean.

## Pass 74 (feat/basic-changes, 2026-11-28)
No-stranding + support-referable error codes. Every failure now shows a plain user sentence plus a stable code; README has the code -> cause -> fix table for support.

- `packages/pointery/src/Pointery.tsx` - blank submit toasts new `labels.emptyQuery` ("Type anything to ask...") instead of silence; ask fetch wrapped in AbortController (`timing.askMs`, 30s) -> `labels.timeout` (ASK_TIMEOUT); non-JSON body -> `labels.badResponse` (ASK_BAD_RESPONSE); `unreachable` reworded for users (ASK_UNREACHABLE, endpoint token dropped from default).
- `packages/pointery/src/server.ts` - `{ error, answer }` contract (`PointeryResult.error`); 503 LLM_NOT_CONFIGURED with friendly copy; provider 401/403 -> LLM_UNAUTHORIZED, 429 -> LLM_RATE_LIMITED, other non-ok -> LLM_UPSTREAM_ERROR, throw -> LLM_REQUEST_FAILED; local-miss + llmError returns the error payload instead of a lying "no match".
- `types.ts` + `schema.json` + `validate.ts` - new labels (`timeout`, `badResponse`, `emptyQuery`) and `timing.askMs`.
- `README.md` - "Error codes - support lookup" table.
- Temp hook 15 copy synced to the new 503 text.
- Verified: `lint` + `kit:build` + `tsc` clean; live 503 payload curled on :3000.

## Pass 75 (feat/basic-changes, 2026-11-28)
Extended temp hooks 1-19 so every changed behavior is previewable (delete before merge).

- Hooks 16/17/18 return the new `{ error, answer }` payloads verbatim (LLM_UNAUTHORIZED / LLM_RATE_LIMITED / LLM_UPSTREAM_ERROR).
- Hook 19 sleeps 35s so the client-side 30s abort fires ASK_TIMEOUT first; the late reply is ignored.
- Verified: `lint` clean; 16-18 + 19 curled live on :3000 (19 returned at ~35s as designed).

## Pass 76 (feat/basic-changes, 2026-11-28)
Blocked-first + fixed multi-row pulse. No hook changes (payloads already drive the paths).

- `packages/pointery/src/Pointery.tsx` - allowlist enforced at the top of `ask()`: blocked action toasts, navigates if a destination exists, else returns immediately (no guide card, no further processing). `subjectOf` untouched, just runs earlier.
- Same file - multi-row pulse: contiguous sibling run pulses the container once (box-shadow/outline don't paint on `<tr>`); scattered matches still pulse individually. Hook 6 now shows one clean ring around the pipeline table.
- Verified: `lint` + `kit:build` + `tsc` clean. No live visual check (no browser here) - retest 4 + 6 in the app.

## Pass 77 (feat/basic-changes, 2026-11-28)
Past-tense completions, plain-words hook 13, zero dashes.

- `packages/pointery/src/Pointery.tsx` - `labels.done` is now past-tense framed ("Completed ..."), `labels.guideComplete` is "Guide completed." (Also fixed two commas my earlier edit dropped, which had broken the build.)
- Temp hook 13 answer rewritten for non-technical users with the buyer detail parenthesized: user sentence first, "(Support: empty candidate slice...)" second. Audited every other default/server string - all already plain.
- Removed every em/en dash in product files ("3-5" in `POINTERY_PROMPT.md` + embedded CLI copy, "1-5" in `context.md`).
- Verified: `lint` + `kit:build` + `tsc` clean; hook 13 curled live.

## Pass 78 (feat/basic-changes, 2026-11-28)
Removed the temp 1-19 hooks (route wrapper + impossible-anchor/signpost payloads) and restored `allowActions` to all three demo actions.

- `app/api/ask/route.ts` - back to a bare `createAskHandler` export; `pointery.config.json` - full allowActions.
- Verified: `lint` + `npm run build` clean; live check shows numeric queries now hit the real handler (503 LLM_NOT_CONFIGURED in this env, no LLM vars).

## Pass 79 (feat/basic-changes, 2026-11-28)
Two-way map check: code anchors without entries AND entries without anchors.

- `packages/pointery/bin/pointery.js` (`init --check`) - walks `app/**` for static `data-pointery="..."` literals plus `key: "..."` literals (covers `data-pointery={n.key}` tables), diffs both ways against `pointery.context.json`. Also mirrors new `validate.ts` rules in its slim copy: size caps (>40 entries, >10 flows), `for` hygiene (questions/phrasings, >140 chars), `?` in aliases. Step 5 + `AGENTS_BLOCK` reworded to two-way (kept in sync with root `POINTERY_PROMPT.md` + root `AGENTS.md` block, no sync script).
- `packages/pointery/src/validate.ts` - same rules via `validateContext()` so the `/pointery` status page and admin PUT enforce them too. Verb-start excluded from the instruction test on purpose ("Ask health" is a legit purpose).
- `pointery.context.json` + `STARTER_CONTEXT` - added missing `pointery-settings-brain` entry (the page rendered that anchor with no map entry; the new check caught it here first).
- `packages/pointery/src/Pointery.tsx` - `pulse()` logs a dev-only `console.warn` naming the dead anchor (users still get the missing toast via `pointery:missing`).
- `.github/workflows/ci.yml` - new `node packages/pointery/bin/pointery.js init --check` step after install, so map drift fails the PR.
- Verified: `init --check` ok on harness, fails both directions in a scratch dir (ghost entry + unmapped anchor), `lint` + `kit:build` + `npm run build` clean.

## Pass 80 (feat/basic-changes, 2026-11-28)
Brand tokens across harness (app-only, no kit change).

- `app/globals.css` + `app/layout.tsx` - single brand source (`--color-primary`/`--color-surface`/`--color-muted-foreground`/`--color-border`/`--color-success`), body uses `bg-background text-foreground`.
- `app/demo/**` + `app/page.tsx` - landing and demo CRM share the tokens (`bg-surface`, `text-muted-foreground`, `bg-primary`); blue `#235789` primary, red `#ED1C24` secondary; `pointery.config.json` theme primary matches.
- Verified: `lint` + `npm run build` clean.

## Pass 81 (feat/basic-changes, 2026-11-28)
vartest-closed: 10 closed-state launcher ideas on one lab page.

- `app/vartest-closed/page.tsx` - mock canvas (fake CRM) + 1 rule-switchable launchers: classic ?, ask pill, search stub, spark, nudge bubble, live dot, edge tab, helper online, ghost hint, command btn. Click previews a mock open palette; real kit fab hidden on this page via injected style.
- Switcher: floating segmented 1..0 pill bottom-right + keys 1-9/0, arrows, prev/next.
- Verified: `lint` + `tsc` clean. Not built (lab page, no kit change).

## Pass 82 (feat/basic-changes, 2026-11-28)
Closed-state vartest moved into the real demo.

- `app/demo/variant-switcher.tsx` (new, demo-only) - same 10 launchers as `/vartest-closed`, fixed-positioned above a floating 1..0 switcher (keys 1-9/0, choice persists in localStorage). Kit fab hidden on demo pages; variant 1 is its pixel-twin. Clicking any launcher dispatches the configured trigger (fetched from `/api/admin/config`) so the REAL palette opens.
- `app/demo/layout.tsx` - mounts `<VariantSwitcher/>`.
- Verified: `lint` + `tsc` clean, `/demo` 200 on dev with switcher in HTML. No kit change.

## Pass 83 (feat/basic-changes, 2026-11-28)
Closed state is config: `closed` in pointery.config.json. Lab removed.

- Kit (`packages/pointery`): new `closed` key - `variant` fab|pill|tab|helper|ghost (3 search-stub/nudge/dot dropped, ?/✦ and ask/command merged into options), `icon` (glyph/emoji or image: `/logo.png`, `https://…`, `data:…` renders <img>), `label`, `hint` (defaults to pretty trigger), `showHint`. Legacy `fab` still honored when `closed` is absent. `Pointery.tsx` renders all five, `styles.css` adds `pointery-closed-*` classes, `schema.json` + `validate.ts` enforce it.
- Harness `pointery.config.json`: `"closed": { "variant": "fab", "icon": "?", "label": "Ask" }` replaces `fab: true` (same look, new canonical form).
- Removed the lab: `app/vartest-closed/` and `app/demo/variant-switcher.tsx` deleted, demo layout back to plain. Variants are now plain config options like the rest - edit the file, `npx pointery config --validate`.
- Left UNCOMMITTED (another pass in tree): `bin/pointery.js` + `POINTERY_PROMPT.md` carry my `closed` hunks (STARTER_CONFIG, known-keys, slim validate, key list) mixed with their starter-page removal - fold in after that pass lands.
- Verified: `lint` + `tsc` clean, `config --validate` ok.

## Pass 84 (feat/basic-changes, 2026-11-28)
`init` no longer ships the `/pointery` page - harness-only debug now.

- `packages/pointery/bin/pointery.js` - dropped `STARTER_SETTINGS_PAGE` + `STARTER_ADMIN_CONFIG_ROUTE`, the 3 `pointery-settings-*` starter entries, and the `app/` write block; step 7 is now first-run copy (`suggestions` + `labels` from real entries), closing line confirms `init --check` clean. `closed` hunks from the parallel pass preserved.
- `POINTERY_PROMPT.md` (root) - same step 7 + closing-line rewrite.
- Deleted `scripts/sync-starter-page.mjs` + `pointery:sync-page` npm script; `AGENTS.md` (app row, release rule) and `POINTERY_PARTS.md` (§8, §10) updated - harness `/pointery` never ships.
- Verified: `node --check` bin, fresh `init` writes 3 files + `AGENTS.md` (no page), harness `init --check` ok, `lint` + `kit:build` + `tsc` + full `build` clean.

## Pass 85 (feat/basic-changes, 2026-11-28)
Per-page settings via `routes` in pointery.config.json.

- Kit (`packages/pointery`): new `routes` key - `Record<path, override>` where override is every UI prop except the global/router ones (trigger/theme/cssVars/zIndex/paletteWidth/overlayBlur/closed/fab/timing/position/animation/suggestions/allowActions/labels/endpoint). Exact path wins, `"/demo/*"` matches anything under it (longest first). Merged over base props on the current route (theme/labels/timing/closed merge key-by-key, arrays replace). New `route` prop for the current path, defaults to `window.location.pathname` so buyers get it with zero wiring.
- `schema.json` is truth (override refs the same definitions), `validate.ts` + CLI slim `validateConfigJson` enforce enums/unknown keys inside overrides.
- `bin/pointery.js` STARTER_CONFIG ships `routes: {}` with a commented example.
- Harness `app/pointery-mount.tsx` forwards `routes` + live `route={path}` (also fixed: `closed` is now forwarded, and route follows navigation instead of load-time only); `pointery.config.json` has a `/demo/pipeline` example with pipeline-specific suggestions.
- Verified: `kit:build`, `tsc`, `lint`, `config --validate` clean.

## Pass 86 (feat/basic-changes, 2026-11-28)
AGENTS.md new-page rule: brand + visibility per page, user wins.

- New bullet in the `<!-- pointery:start -->` block (root `AGENTS.md` + CLI `AGENTS_BLOCK` kept identical, verified via fresh-`init` block diff): when the agent adds a new page where Pointery mounts, give it a `routes` entry (brand primary/radius from theme tokens, position/animation that keeps key UI visible). Only for pages being added - never restyle existing pages unprompted. Explicit user instructions always win.
- Drive-by: fixed one-phrase drift between the two block copies ("for in-app ask-anything" was in `AGENTS.md` but missing from `AGENTS_BLOCK`).
- Verified: `node --check` bin, fresh-`init` block identical, `lint` clean.

## Pass 87 (feat/basic-changes, 2026-11-28)
AGENTS.md config-reminder rule: point users at config.json.

- New bullet in the pointery block (both copies, verified identical via fresh-`init`): when the user asks to change Pointery's look/behavior, remind them it is all configurable in `pointery.config.json` - trigger, theme, closed launcher, position, animation, suggestions, allowActions, labels, timing, zIndex/width/blur, endpoint, per-page `routes` (`schema.json` lists everything). Apply to config, never hardcode.
- Verified: `node --check` bin, fresh-`init` block identical.

## Pass 88 (feat/basic-changes, 2026-11-28)
Launcher-variant discoverability: prompt first-run + init message (options 2+3).

- Step 7 (`POINTERY_PROMPT.md` + CLI `STARTER_PROMPT`, both copies): agent now tells the owner the launcher comes in 5 shapes (`closed.variant`: fab circle, pill labeled button, tab edge tab, helper avatar row, ghost hint-only - default fab), sets the one picked, re-runs `--check` + `config --validate`.
- `init` success message: new `Launcher shapes: closed.variant = fab (circle, default) | pill | tab | helper | ghost (hint only).` line after the snippet.
- Drive-by: two one-phrase prompt drifts fixed (config-errors dash, model-id examples) so the shipped prompt is byte-identical to root again (excluding the intentional root-only trailing docs).
- Verified: `node --check` bin, shipped-prompt identical, `lint` clean.

## Pass 89 (16-llm-context, 2026-11-28)
Cheaper-per-item, wider-coverage model context (#16). Kit change.

- `resolver.ts` - filler words no longer count as matches; the same-page boost applies only to real matches, so one shared word can't skip the model ("what is the weather today" used to pulse Dashboard). `retrieveCandidates` never exceeds its budget (combos took +4) and clauses take turns.
- `server.ts` - compact `|` lines instead of JSON; matched entries described, other entries named only (max 40); actions still offered only when matched; a spot's `go` now comes from the map.
- Demo + starter config drop `brain.retrieve` (8/3/3 overrode the 5/2/2 single-query default). Setting it still works.
- `npm run golden` (`-- --live` uses `.env.local`): 20 queries. Right anchor available 9/19 -> 18/18; live (z-ai/glm-5.3-flash, 3 runs) 30/60 -> 59/60.
- Cost went up: avg prompt per call 162 -> 204 tokens (o200k), and more asks reach the model (33 -> 42 of 60) because wrong local hits are gone. Combo prompts 243 -> 237.
- Full prompts did shrink: wordy demo question 409 -> 298; synthetic 40-entry map 542 -> 463 (one question), 1016 -> 543 (two-part).

## Pass 90 (animation-local, 2026-11-29)
Logo animation lab: `/animations` index + `/animations/1` with 5 logo variants.

- `app/animations/page.tsx` - index listing animation tests (1 so far).
- `app/animations/1/page.tsx` (client) - logo lockup (SVG mark + "Pointery" wordmark in Figtree, loaded via Google Fonts like the landing page) with 5 CSS-only variants: 1 draw-on, 2 pulse halo, 3 orbit dot, 4 shimmer sweep (gradient text on wordmark, glint on mark), 5 drop bounce. Floating segmented toolbar bottom-right + keys 1-5. `prefers-reduced-motion` disables motion.
- Verified: `next typegen` + `tsc --noEmit` clean, `eslint app/animations` clean.

## Pass 90b (animation-local, 2026-11-29)
Logo intros play once from nothing (were infinite loops).

- All 5 variants now `both`-fill intro animations starting at opacity 0 / empty stroke and holding the final lockup: draw-on, halo arrive, orbit sweep-then-fade, wordmark fade + single sheen, drop bounce.
- Replay: click the stage, or press the current variant's number (key remounts via `variant:nonce`).
- `prefers-reduced-motion` shows the static lockup (halos/orbit hidden, wordmark forced visible).

## Pass 90c (animation-local, 2026-11-29)
Replaced rejected logo variants 2-5 (kept 1 draw-on). All intros from blank, play once:

- 2 focus pull (unblur + settle), 3 letter stagger (mark draws fast, "Pointery" letters rise each 55ms), 4 iris reveal (clip-path circle grows), 5 spring pop (scale overshoot, no bounce).
- Removed halo/orbit/sheen/drop keyframes; reduced-motion shows static lockup.

## Pass 90d (animation-local, 2026-11-29)
Second replacement of variants 2-5 (mark-only, no text). Kept 1 draw-on.

- 2 wipe (curtain reveal), 3 rise (fade + rise), 4 radar sweep (conic mask sweep via @property, graceful fallback to fade), 5 stamp (zoom-out settle).
- Reduced-motion unmasks v4.

## Pass 90e (animation-local, 2026-11-29)
New concept for /animations/1: full rounded square arrives, a vertex escapes and becomes the wordmark.

- Scene: square path with top-right corner left out + separate corner piece overlapping the gap (seamless whole square at rest). Shared phase 2 for all variants: anticipation dip, jerk up with overshoot/rotate, hover float (delay), gravity drop arcing to center, squash-fade as Figtree "Pointery" crossfades in below. End state = open square + wordmark.
- 5 phase-1 entrance variants: 1 draw-on, 2 wipe, 3 rise, 4 radar (conic @property mask, fades where unsupported), 5 stamp. Keys 1-5 + click replay; reduced-motion shows whole square + wordmark.

## Pass 90f (animation-local, 2026-11-29)
Vertex now becomes a dot before the wordmark (was direct squash-fade).

- Shared phase 2: escape → hover → piece condenses (scale 0.15 + fade) as a dot pops in at the hover point → dot beats, drops with acceleration to text center, landing squash, horizontal stretch-fade as "Pointery" crossfades in. Timeline 5.2s → 5.6s.

## Pass 91 (brand-assets, 2026-11-29)
Removed logo animation lab; renamed branch for brand-asset work.

- Deleted `app/animations/` (index + `/animations/1`) - animation exploration dropped.
- Renamed local branch `animation-local` -> `brand-assets` (local only, not pushed).

## Pass 92 (brand-assets, 2026-11-29)
/brand/1: standalone palette showcase, no shortcut or overlay.

- `app/brand/1/page.tsx` renders the open-palette markup directly as a component (same `.pointery-palette` classes, suggestions + placeholder from `pointery.config.json`, filter-as-you-type with arrow/mouse active state, submit is a no-op).
- Page-local `<style>` hides the global mount's closed launchers so only this palette shows. No package or config changes.
- `pointery init --check` ok (note: its `key: "..."` scan false-positives on synthetic KeyboardEvent literals - avoided by not dispatching one here).

## Pass 93 (brand-assets, 2026-11-29)
/brand/2-7: standalone feedback showcases, same pattern as /brand/1.

- /brand/2 toast (answer/asking/empty/unreachable switcher), /brand/3 pulse (kit `pulse()` on a mock anchor), /brand/4 navigate (mock URL bar + go-then-pulse), /brand/5 guide card (3-step Back/Next/Done), /brand/6 confirm dialog (Cancel/Confirm -> done), /brand/7 action outcomes (done/blocked/missing/ambiguous stacked, static-position demo override).
- Each page hides the global mount's closed launchers like /brand/1. No package or config changes. `npm run lint` clean.

## Pass 94 (brand-assets, 2026-11-29)
/brand/3: mock app screen with static pulse.

- Replaced the click-to-pulse button with a fake browser window (/demo/pipeline: toolbar + Export anchor + deal rows). The anchor carries the kit's `.pointery-pulse` class with animation frozen and a static ring shadow so the full highlight is visible in the still. `npm run lint` clean.

## Pass 95 (cloudflare deploy, 2026-11-30)
vinext Cloudflare Workers setup (minimal). Still needs `npx cf auth login`, then `npm run deploy:vinext`.

- `vinext init --platform=cloudflare --cdn-cache=none --data-cache=none --image-optimization=none --no-prerender` (non-destructive; `next dev` still works, adds `dev/build/start/deploy:vinext` scripts, `vite.config.ts`, `cloudflare.config.ts`, `postcss.config.mjs`, `"type": "module"`, react 19.3.0 -> ^19.3.1).
- Deploy demanded a persistent cache backend (`cacheComponents: true` in next.config counts as ISR): added KV data adapter (`kvDataAdapter()` in vite.config + `VINEXT_KV_CACHE: bindings.kv()` in cloudflare.config). Deploy will provision one KV namespace.
- `postcss.config.mjs` (Tailwind for vinext) broke `next dev` until `@tailwindcss/postcss` finished installing (init's install hit EPERM); restart dev server after install.
- `eslint.config.mjs` now ignores `.cloudflare/**`, `.vinext/**`, `dist/**` (same pattern as `packages/pointery/dist`).
- Verified: `npm run build:vinext` ok, `vinext-cloudflare deploy --dry-run` ok, `npm run lint` clean, `npm run build` ok (all routes).
- Blocked: `cf` CLI has no auth (`wrangler login` does not transfer). Raw `cf deploy --temporary-account` also fails: cf autoconfig refuses workspace roots. Only `cf auth login` (or CLOUDFLARE_API_TOKEN) unblocks `npm run deploy:vinext`.

## Pass 96 (cloudflare deploy, 2026-11-30)
Deployed live: https://pointery-harness.webdesignbyft.workers.dev

- Unblocked by `npx cf auth login` (wrangler login does not transfer to cf; raw `cf deploy --temporary-account` is also a dead end: cf autoconfig refuses workspace roots).
- `npm run deploy:vinext` green: 53 assets uploaded, KV namespace `pointery-harness-vinext-kv-cache` auto-provisioned for VINEXT_KV_CACHE, Worker `pointery-harness` version 850a10bd.
- Verified: `/` 200, `/api/ask` 503 LLM_NOT_CONFIGURED (fail-closed by design; no POINTERY_LLM_* secrets set on the Worker - keyword resolver still answers locally).

## Pass 97 (custom domain, 2026-11-30)
Live on https://pointery.farhantawfeeq.com (200, valid SSL, correct title).

- DNS was on GoDaddy; Workers custom domains need the name on Cloudflare, and the dashboard "add site" flow rejects subdomains, so onboarded the root `farhantawfeeq.com` (Connect/free, registration stays at GoDaddy). Cloudflare auto-imported records; Vercel-hosted subdomain CNAMEs kept byte-identical and grey-clouded (proxy OFF - orange breaks Vercel SSL). Nameservers switched at GoDaddy (evelyn/brad).
- Deleted the interim GoDaddy CNAME `pointery -> workers.dev` (obsolete once DNS moved). Workers > pointery-harness > Domains & Routes > Add custom domain `pointery.farhantawfeeq.com`: attached (enabled, cert provisioned, took ~3 min to serve 200).
- No code changes: repo has no hardcoded host (no metadataBase/canonical), so the app serves from any hostname as-is. Note: wrangler OAuth token is read-only for workers/domains (POST 10405), so the attach itself was a dashboard click; verification done via API + curl from here.

## Pass 98 (brand-assets, 2026-11-30)
/design: app color system as a swatch sheet.

- `app/design/page.tsx` - static server component; every swatch mirrors a `:root` token in `app/globals.css` (brand, backgrounds, text, borders, states; notes the destructive=secondary / success=primary aliases). Hides the global Pointery launchers like /brand/*; no package or config changes.
- Verified: `npm run lint` clean, `npm run build` ok (route `/design` prerendered).

## Pass 99 (brand-assets, 2026-11-30)
Secondary background token for the color system.

- `app/globals.css` - new `--color-surface-secondary: #ECF2F3` (pale brand-blue tint of primary) in `:root` + `@theme inline` (so `bg-surface-secondary` works) + pinned in `.demo-crm`. Named `surface-secondary` because the landing page already claims `--color-background-secondary` as a page-local `:root` override - reusing that name would let the hidden landing route override the global value.
- `app/design/page.tsx` - "Surface secondary" swatch added to Backgrounds.
- Verified: `npm run lint` clean, `npm run build` ok (route `/design` prerendered).

## Pass 100 (brand-assets, 2026-11-30)
/brand/stage-show: bento of everything in /brand/1-7.

- `app/brand/stage-show/page.tsx` - client component, no new deps. 3-col bento (2-col at sm, stacked mobile): hero pipeline window spanning 2 with the grid's only motion (Export ↔ table pulse loop, frozen under prefers-reduced-motion), stat tile ($20,400), palette / dark guide / confirm components, outcomes collection (covers toast + outcomes stills), statement tile. One window chrome in the grid; run-in copy; each tile links its still(s). Reuses existing `data-pointery` ids only (export-button, pipeline-table), so `npx pointery init --check` stays ok; no config/context changes.
- Verified: `npx tsc --noEmit` + `npm run lint` clean, `/brand/stage-show` 200 on dev.

## Pass 101 (brand-assets, 2026-11-30)
Landing hero mock below the CTAs.

- `public/hero-mock.png` - copied from `D:/farhan/Downloads/Pointery/assets/Website mock - 1.png` (palette + toasts + confirm + guide over the demo pipeline).
- `app/page.tsx` - `next/image` (1440x900, priority) right below the hero CTA / try-phrase pills, full-width up to max-w-5xl. Harness-only landing change, no package or context changes.
- Verified: `npm run lint` clean, `npm run build` ok.

## Pass 102 (brand-assets, 2026-11-30)
Hero tighten: pills removed, mock in fold.

- `app/page.tsx` - removed the "Drop-in kit" badge pill and the try-phrase pills row (incl. unused TRIES const); hero is now h1 + sub + CTAs only with tightened rhythm (main pt-8, h1 no top margin, sub mt-4, CTAs mt-6, mock mt-8) so the mock starts inside a 608px fold. Harness-only, no package/context changes.
- Verified: `npm run lint` clean, `npm run build` ok.

## Pass 103 (brand-assets, 2026-11-30)
Hero mock refresh to latest asset.

- `public/hero-mock.png` - re-copied from `D:/farhan/Downloads/Pointery/assets/Website mock - 1.png` (md5-verified identical; new version adds the query list top-right). Now 5760x3600, 2.7MB.
- `app/page.tsx` - Image dims updated to 5760x3600 (same 8:5 ratio, layout unchanged).
- Verified: `npm run lint` clean, `npm run build` ok.

## Pass 104 (brand-assets, 2026-11-30)
Hero mock cache-bust: rename to hero-mock-v2.png.

- Root cause for "can't see the change": `next/image` caches optimized bytes by URL, so swapping `public/hero-mock.png` kept serving the stale render. Renamed to `public/hero-mock-v2.png` (`git mv`) + `src` update in `app/page.tsx` - new URL forces a fresh optimize everywhere (dev, browser, CDN).
- Verified live: dev HTML references hero-mock-v2, `GET /hero-mock-v2.png` md5-matches disk, optimized `/_next/image` URL returns 200. `npm run lint` clean, `npm run build` ok.

## Pass 105 (brand-assets, 2026-11-30)
Landing stripped to blank for brick-by-brick rebuild.

- `app/page.tsx` - replaced full landing with empty full-height div.
- Verified: not run (trivial JSX, no lint/build).

## Pass 106 (brand-assets, 2026-11-30)
Landing brick 1: hero line.

- `app/page.tsx` - Figtree 400 line "Let your users search & take actions inside your app" at left 51 / top 56, foreground color.
- Verified: not run (trivial JSX).

## Pass 107 (brand-assets, 2026-11-30)
Landing brick 1 tweak: hero line to h1.

- `app/page.tsx` - p to h1, text-5xl font-medium, Figtree 500/600 added.
- Verified: not run (trivial JSX).

## Pass 108 (brand-assets, 2026-11-30)
Selection palette deepened to brand depth, shown in /design.

- `app/globals.css` - 8 `--color-sel-*` tokens (blue/teal/green/yellow/orange/red/purple/slate), all dots dark like `#235789`; pastel bg fills kept for Clay-style tags.
- `app/design/page.tsx` - new Selection section rendering each as dot pill on its fill with token + use.
- Verified: `npm run lint` clean, `tsc` clean.

## Pass 108 (brand-assets, 2026-11-30)
Landing brick 2: minimal nav.

- `app/page.tsx` - nav with logo+text left, Docs + Install links right; h1 kept at 51/56.
- Verified: not run (trivial JSX).

## Pass 109 (brand-assets, 2026-12-01)
Hero corner: biplane bg + live mini collage.

- `public/brand/vintage-biplane.png` - copied from Downloads (2.8M, unoptimized - Next Image handles serve; skipped compression).
- `app/brand-full-mini.tsx` (new) - 340px cut of /brand/full: 3-row pipeline card, live-filter palette (top 3), answer toast + 3/3 guide chip. Same real classes, pulse softened.
- `app/page.tsx` - right-corner card (420px, lg-only): biplane cover + white/25 wash, mini centered above it (px-6 py-8). h1 capped max-w-xl so it clears the card.
- Verified: `npm run lint` + `tsc` clean. Not run: build, browser.

## Pass 110 (brand-assets, 2026-12-01)
Hero corner: wider backdrop, smaller unclamped mini.

- `app/page.tsx` - backdrop 420px → 560px, inner air px-6/py-8 → px-10/py-10.
- `app/brand-full-mini.tsx` - mini 320-340px → 280px; palette un-overlapped (mx-4 mt-2, no -mt cover of table rows), suggestion truncate removed so text wraps, toast + guide stacked full-width instead of squeezed side-by-side.
- Verified: lint + tsc clean. Not run: build, browser.

## Pass 111 (brand-assets, 2026-12-01)
Hero mini mirrors /brand/full collage at small type.

- `app/brand-full-mini.tsx` - rewritten as a 400x330 absolute collage in full-page positions: pipeline base right, palette overlapping center (live filter), confirm top-left (toggles), answer toast top-right, outcome toast mid-left, query list bottom-left (drives palette), guide bottom-center (Back/Next live). Type cut to 9-11px, kit paddings overridden.
- Verified: lint + tsc clean. Not run: build, browser.

## Pass 112 (brand-assets, 2026-12-01)
Hero: mock out, biplane runs to the fold.

- `app/page.tsx` - BrandFullMini unmounted (file kept), visual is the biplane image alone stretching top-56px to bottom-0, rounded-t-2xl.
- Verified: lint + tsc clean. Not run: build, browser.

## Pass 113 (brand-assets, 2026-12-01)
Hero vartest3 + lock-in.

- vartest3: image right (current) / left (mirror) / center (conventional stacked) with floating toolbar + keys 1-3.
- Picked variant 3: centered text, biplane centered below (max-w-4xl, 52vh). Vartest state + toolbar removed, page back to server component.
- Verified: lint + tsc clean. Not run: build, browser.

## Pass 114 (brand-assets, 2026-12-01)
Hero heading in Gambetta.

- `public/fonts/gambetta/` - Regular + Medium woff2 copied from Downloads (Fontshare WEB pack).
- `app/page.tsx` - h1 uses `next/font/local` Gambetta (400/500); nav/body stay Figtree.
- Verified: lint + tsc clean. Not run: build, browser.

## Pass 115 (brand-assets, 2026-12-01)
Hero back to plain text on default bg.

- Dropped the vartest5 inline treatments + the brand-blue bg override (separate bg color lives elsewhere). Plain Gambetta headline, &-break, 1.1 leading, centered image.
- Verified: lint + tsc clean. Not run: build, browser.

## Pass 116 (brand-assets, 2026-12-01)
Navbar vartest10 + lock-in.

- 10 variants tried (toolbar + keys 1-9/0); kept #2 floating pill, Install as brand-blue (#235789) pill button.
- Verified: lint + tsc clean. Not run: build, browser.

## Pass 117 (brand-assets, 2026-12-01)
Sticky navbar with pill-to-bar morph.

- Fixed `fixed` nav; inner bar morphs max-width/radius/padding on scroll (500ms expo ease-out), pill centered at rest, full-width bar when scrolled. Shadow stays subtle.
- Also fixed a dropped closing backtick that broke the build.
- Verified: tsc + lint clean. Not run: browser.

## Pass 118 (brand-assets, 2026-12-01)
Navbar morph snap fixed.

- Inner bar kept one anatomy in both states (`justify-between` always): logo left, links right. The old `justify-center gap-8` pill state snapped the logo from center to left on scroll since justify/gap don't animate. Only size/shape/background/border morph now.
- Replaced magic `px-[51px]` bar padding with `px-6 sm:px-10` to match hero rhythm.
- Verified: eslint + tsc clean (two pre-existing stale `.next` type errors for deleted brand/full route, unrelated). Not run: build, browser.

## Pass 119 (brand-assets, 2026-12-01)
Navbar animation: hysteresis + true full-width bar.

- Scroll toggle was a single 24px threshold firing raw scroll events - hovering near it restarted the 500ms morph back and forth. Now rAF-throttled with hysteresis (engage past 40px, release below 16px); updater form bails out when unchanged.
- Outer nav animates `px-4` to `px-0` on the same 500ms expo ease, so the scrolled bar truly spans edge to edge instead of stopping 16px short with a floating underline.
- Verified: eslint clean; tsc shows only the pre-existing stale brand/full route errors. Not run: build, browser.

## Pass 120 (brand-assets, 2026-12-01)
Navbar shadow: bar state drops to shadow-none.

- Scrolled bar carried border-b + shadow-sm together, muddying the hairline edge. Floating pill keeps shadow-sm (it needs the lift); docked bar relies on the border alone.
- Verified: eslint clean. Not run: tsc, build, browser.

## Pass 121 (brand-assets, 2026-12-01)
Hero palette bigger (page feedback: Ask Pointery size).

- `app/brand-full-mini.tsx` - palette 230px/11px → 320px/15px (input 15px, rows 13px, more padding), wrapper 330px → 370px tall so the guide keeps clearance.
- `app/page.tsx` - hero visual height 380/420px → 400/440px to fit the taller mini.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 122 (brand-assets, 2026-12-01)
Hero mock upsized (page feedback: CRM + everything else).

- `app/brand-full-mini.tsx` - demo CRM 300px → 330px, top 64px → 84px, type bumped (title 11→13, table 9→11, dots bigger); confirm/toasts/guide all 9px → 11px (guide title 10→12, card 140px → 170px, confirm 128px → 150px).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 123 (brand-assets, 2026-12-01)
Hero CRM bigger + lower again (repeat page feedback).

- `app/brand-full-mini.tsx` - demo CRM 330px → 350px, top 84px → 100px, title 13→14, table 11→12.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 124 (brand-assets, 2026-12-01)
Hero CRM right so Export clears the palette (page feedback).

- `app/brand-full-mini.tsx` - mock 400px → 460px wide, CRM docked flush right (spans 110-460, Export ~370+ sits past the palette edge at 360 instead of under it).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 124b (brand-assets, 2026-12-01)
Hero base swapped to /brand/3 (page feedback: remove demo-crm).

- `app/brand-full-mini.tsx` - base window is now a compact /brand/3 mirror (dots + path + Ctrl-K kbd, Pipeline header with count + Add deal + Export pulse, stage pills, Deal/Stage/Value/Status table with all 4 deals) instead of the old 3-row mini card.

## Pass 125 (brand-assets, 2026-12-01)
Hero mock wider so the /brand/3 card sits further right (page feedback).

- `app/brand-full-mini.tsx` - mock 460px → 490px wide, pipeline card stays flush right (moves +15px right, Export stays unclipped).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 126 (brand-assets, 2026-12-01)
Hero mock synced to brand pages (page feedback, 3 items).

- Status toast nudged left (left-0 → -14px) so it sits off the palette edge.
- Confirm mirrors /brand/6: config title, "on Pipeline table needs your confirmation" copy, stock kit buttons (custom size overrides dropped), matching done toast.
- Guide mirrors /brand/5: full title + step count, ✕ close, Done closes to "Guide completed." toast (click reopens), stock kit sizing (300px).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 127 (brand-assets, 2026-12-01)
Hero confirm/guide shrunk (page feedback: too big).

- Guide 300px → 210px, 11px body / 12px title, brand-5 structure kept (✕, full title, Done).
- Confirm 230px → 200px, 11px body, short two-line copy (title + “Mark deal Acme as Won”.), stock kit buttons kept.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 128 (brand-assets, 2026-12-01)
Hero toast-buttons synced (page feedback: meant the two button-toasts, not CRM).

- Reverted the CRM button upsizing (card back to 350px compact buttons, mock 370px, panel 400px).
- Confirm-done + guide-done toast-buttons dropped `!text-[11px]` → stock kit size like /brand/5 + /brand/6. Plain answer/outcome toasts stay 11px.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 129 (brand-assets, 2026-12-01)
Hero toast-buttons back to 11px (page feedback: bigger than sibling toasts).

- Confirm-done + guide-done buttons match the plain toasts at `!text-[11px]`.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 130 (brand-assets, 2026-12-01)
Hero card buttons to 11px (page feedback: kit 12.8px buttons vs 11px text).

- Guide Back/Next/Done + confirm Cancel/Confirm all `!text-[11px]`.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 131 (brand-assets, 2026-12-01)
Hero palette centered, confirm moved aside (page feedback, 2 items).

- Palette left-40/top-32 → left-85/top-70: centered in the 490px mock, vertically middled (3 rows ≈ 222px tall).
- Confirm left-0 → left--120px: floats left of the mock, palette fully clear.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 132 (brand-assets, 2026-12-01)
Hero nudge pass (page feedback, 3 items).

- CRM a bit right: mock 490px → 510px, card stays flush right (no clipping).
- Confirm almost touches palette: 2px gap (left--107px vs palette at 95).
- Palette re-centered in the wider mock (left-95px); guide down 8px (bottom-2px).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 133 (brand-assets, 2026-12-01)
Hero nudge pass 2 (page feedback, repeat 3 items).

- Mock 510px → 530px, CRM flush right (+10px). Palette re-centered (left-105px).
- Confirm exactly touches palette edge (left--95px = palette left − width).
- Guide down another 8px (bottom--6px, slight bleed off mock).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 134 (brand-assets, 2026-12-01)
Hero rightward pass (page feedback: even right + the toast).

- Mock 530px → 550px, CRM flush right (+10px); palette re-centered (left-115px); confirm keeps 0px gap (left--85px).
- Answer toast floats off the mock's right edge (right--30px), mirroring confirm on the left.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 135 (brand-assets, 2026-12-01)
Hero correction (page feedback: wrong toast moved).

- Answer toast back to original spot (right-0).
- Confirm nudged right 8px (left--77px, slight overlap onto palette edge).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 136 (brand-assets, 2026-12-01)
Hero copy + nudge (page feedback, 2 items).

- `pointery.config.json` placeholder → "ask anything" (source of truth, mock + real palette stay synced).
- Guide down another 8px (bottom--14px, near panel edge).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 137 (brand-assets, 2026-12-01)
Hero copy + toast nudge (page feedback, 4 items).

- Confirm copy → "Mark Deal Acme as won" (body + done toast, mock only).
- Guide title → "Closing a deal" (mock only, count kept).
- Outcome toast left 8px + down 8px (left--22px, top-156px).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 138 (brand-assets, 2026-12-01)
Hero copy-prompt button below heading.

- `app/page.tsx` - "Copy prompt to get started" button under the h1; click copies "Run npx pointery in ths app and initialize with the prompt in POINTERY_PROMPT.md." via clipboard, shows "Copied!" for 2s. No data-pointery id (palette hidden on /).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 139 (brand-assets, 2026-12-01)
Hero uses interior CopyButton, brand blue.

- `components/interior/copy-button.tsx` (new) - verbatim interior CopyButton (MIT) + `useCopyToClipboard`: copy-to-tick, width locked via shared grid cell, reverts after 2s, clipboard fallback, live-region announce. One deviation: latest-callback refs assigned in an effect - render-time ref writes fail this repo's lint.
- `app/page.tsx` - hero button replaced with `<CopyButton value=prompt label="Copy prompt to get started">`, `className` override to brand blue (`bg-[#235789]!`, white text, `hover:bg-[#1b456e]!`; `!` so it beats the white default in the cascade).
- `motion` 14.14.0 added (npm) - required by the component.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 140 (brand-assets, 2026-12-02)
Bento vartest5 (page feedback: make bento + inside elements visually appealing).

- `app/bento-variants.tsx` (new) - 5 bento variants behind keys 1-5 + floating toolbar: V1 soft pastel (ref, finished), V2 white hairline cards with tall finder rail, V3 dark, V4 photo-led hero + trio, V5 editorial numbered rows (Act row brand-blue). Shared mini UI inside every card: steps pills, ask bar + pulse dot, confirm row, answer bubbles; both brand photos kept.
- `app/page.tsx` - bento grid replaced with `<BentoVariants />`.
- Verified: eslint clean. Not run: build, browser.

## Pass 141 (brand-assets, 2026-12-02)
Bento locked to variant 2.

- `app/page.tsx` - V2 inlined as permanent `<Bento />` (white hairline cards, tall Retrieve rail with pulse target, pill tags, Act/Clarify split); vartest helpers trimmed to light-only.
- `app/bento-variants.tsx` - removed (vartest over).
- Verified: eslint clean. Not run: build, browser.

## Pass 142 (brand-assets, 2026-12-02)
Bento stripped (page feedback, 9 items).

- `app/page.tsx` - removed Find/Guide/Do/Answer pills, AskBar, pulse-target row, ActionRow, AnswerBubble; unused helpers deleted. Cards now title + copy + photos only.
- Verified: eslint clean. Not run: build, browser.

## Pass 143 (brand-assets, 2026-12-02)
Bento swap.

- `app/page.tsx` - Process takes the tall left rail (road photo), Retrieve moves top-right (hay thumb).
- Verified: eslint clean. Not run: build, browser.

## Pass 144 (brand-assets, 2026-12-02)
Bento a1/a2 visuals.

- `app/page.tsx` - a1 (Process rail): road photo backdrop with the live brand/5 walkthrough guide overlaid (Back/Next/Done loop, static-positioned). a2 (Retrieve thumb): hay photo backdrop with a Canva-like mini toolbar (Text, Elements, pulsing Export via kit `pointery-pulse`, infinite iterations). Thumb grown to h-36 w-52, a1 to h-72.
- Verified: eslint clean. Not run: build, browser.

## Pass 145 (brand-assets, 2026-12-02)
Bento a1/a2 feedback.

- `app/page.tsx` - a1 guide now a note-taking flow ("Walk me through tagging a note", notebook/trip-plan/tag steps), scaled to 0.82. a2 toolbar rebuilt as B/I/U text formatting with Bold carrying the infinite `pointery-pulse`.
- Verified: eslint clean. Not run: build, browser.

## Pass 146 (brand-assets, 2026-12-02)
Bento to equal cards.

- `app/page.tsx` - asymmetric grid replaced with 2-col equal cards; Retrieve stacks vertically like Process (full-width h-72 shot); Act / Clarify gain h-72 backdrops with no overlay yet.
- `public/brand/golden-fields-beyond-gate.webp` (Act), `public/brand/golden-hour-barn-country.webp` (Clarify) - copied from Downloads webp.
- Verified: eslint + build clean. Not run: browser.

## Pass 147 (brand-assets, 2026-12-02)
Act copy.

- `app/page.tsx` - Act line extended: major actions run only after user confirmation.
- Verified: eslint clean. Not run: build, browser.

## Pass 148 (brand-assets, 2026-12-02)
Card overlays.

- `app/page.tsx` - Act: confirm dialog over gate shot. Clarify: answer toast over barn shot. Retrieve back to B/I/U toolbar over hay shot.
- Verified: eslint clean. Not run: build, browser.

## Pass 149 (brand-assets, 2026-12-02)
Retrieve toolbar.

- `app/page.tsx` - toolbar moved to backdrop center; pulsing target split from I/U by a divider, I/U muted.
- Verified: eslint clean. Not run: build, browser.

## Pass 150 (brand-assets, 2026-12-02)
Cards test switcher.

- `app/cards-variants.tsx` (new) - 5 layouts behind keys 1-5 + floating switcher: 1 current 2x2, 2 four-across, 3 single stack, 4 feature Process + trio, 5 alternating image top/bottom. Same copy, shots and overlays in all.
- `app/page.tsx` - renders the switcher instead of the inline grid.
- Verified: eslint clean. Not run: build, browser.

## Pass 151 (brand-assets, 2026-12-02)
Cards second set.

- `app/cards-variants.tsx` - replaced with 5 new layouts: 1 wide alternating rows, 2 text on photo, 3 dark cards, 4 numbered rows with compact shots, 5 staggered columns.
- Verified: eslint clean. Not run: build, browser.

## Pass 152 (brand-assets, 2026-12-02)
Cards switcher removed.

- `app/cards-variants.tsx` - deleted; `app/page.tsx` back to the plain 2x2 grid (guide / toolbar / confirm / toast overlays kept).
- Verified: eslint clean. Not run: build, browser.

## Pass 153 (brand-assets, 2026-12-02)
Retrieve pulse retarget.

- `app/page.tsx` - pulse moved from Bold to Italic, 1s infinite loop.
- Verified: eslint clean. Not run: build, browser.

## Pass 154 (brand-assets, 2026-12-02)
Retrieve chat input.

- `app/page.tsx` - B/I/U toolbar replaced with a mini chat box: pulsing + (ring flash every 1s, plain otherwise), textarea, up-arrow send.
- Verified: eslint clean. Not run: build, browser.

## Pass 155 (brand-assets, 2026-12-02)
Landing final CTA + image footer.

- `app/page.tsx` - final CTA after the bento (headline + subcopy + brand-blue CopyButton reusing the hero prompt), then a full-bleed footer: `public/brand/footer.webp` (night countryside panorama) with a dark overlay and giant tracked-out "POINTERY" in white.
- `public/brand/footer.webp` - copied from Downloads brand webp.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 156 (brand-assets, 2026-12-02)
Footer gradient lead-in.

- `app/page.tsx` - top fade inside the footer (`from-[#FDFFFC]` to transparent, h-28/md:h-40) so the page background melts into the photo instead of a hard cut.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 157 (brand-assets, 2026-12-02)
Final CTA breathing room (page feedback).

- `app/page.tsx` - CTA section `pb-28` → `pt-16 pb-40`, subcopy `mt-4` → `mt-5`, button row `mt-6` → `mt-8`. No longer clamped between bento and footer.

## Pass 158 (brand-assets, 2026-12-02)
Final CTA vartest5 (page feedback, temporary test chrome).

- `app/cta-variants.tsx` (new) - 5 CTA variants behind keys 1-5 + floating bottom-right segmented toolbar (keys ignored while typing): 1 centered (current), 2 left split with eyebrow, 3 brand-blue panel, 4 minimal inline row, 5 photo-backed card. Same headline/sub/button copy in all.
- `app/page.tsx` - renders `<CtaVariants />` instead of the inline CTA.
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 159 (brand-assets, 2026-12-02)
V5 photo swap (page feedback).

- `public/brand/crimson-tree-beneath-stormy-skies.webp` - copied from Downloads brand webp.
- Vartest V5 photo-backed card now uses the crimson-tree photo.

## Pass 160 (brand-assets, 2026-12-02)
Vartest removed, V5 locked in (page feedback).

- `app/cta-variants.tsx` - deleted; `app/page.tsx` inlines the V5 photo-backed card as the permanent final CTA (crimson-tree backdrop, white copy + white button).
- Verified: tsc + eslint clean. Not run: build, browser.

## Pass 161 (brand-assets, 2026-12-03)
Navbar vartest2 (page feedback, temporary test chrome).

- `app/page.tsx` - 2 nav variants behind keys 1-2 + floating bottom-right segmented toolbar (keys ignored while typing): 1 current scroll-morph (pill → full-width bar), 2 pill retained on scroll (`visualScrolled = variant===1 && scrolled`).
- Verified: eslint clean. Not run: build, browser.

## Pass 162 (brand-assets, 2026-12-03)
Navbar vartest locked to V1 + mock bleed fix (page feedback).

- `app/page.tsx` - removed vartest2 chrome (variant state, keys 1-2, floating toolbar); scroll-morph stays the behavior.
- Nav `z-20` → `z-50`: hero collage mocks (`BrandFullMini` draggables at z-20/z-30) painted over the fixed nav when the hero scrolled underneath; bento mocks are static/z-auto so the raised nav now wins unconditionally.
- Verified: eslint clean. Not run: build, browser.

## Pass 163 (brand-assets, 2026-12-03)
Navbar bleed real fix + prerender `new Date()` fix (page feedback).

- `app/page.tsx` - scrolled bar `bg-white/90` → solid `bg-white`. `elementFromPoint` proved the nav (z-50) was already on top everywhere - the "mocks coming out of the navbar" was scrolling content ghosting through the translucent bar, not z-index over-paint. Verified via agent-browser screenshots at 1239x608: bar is clean, cards clip at its edge.
- Same file - footer `new Date().getFullYear()` moved into a `queueMicrotask`-deferred effect (`year` state, renders empty pre-mount). Fixes the blocking-prerender error on `/`; unrelated to the navbar bleed. `npm run build` green (`○ /` static), `npm run lint` clean (direct setState-in-effect needed the callback form).

## Pass 164 (brand-assets, 2026-12-03)
Navbar baseline-ui cleanup (no redesign, pill → bar behavior kept).

- `app/page.tsx` - nav: dropped `transition-all duration-500` + custom cubic-bezier (was animating layout props max-w/mt/px). Layout now snaps, only paint props transition (`background-color,border-color,box-shadow`, 200ms ease-out). `backdrop-blur` kept static off the transition. Added `pt-[env(safe-area-inset-top)]`, `aria-label="Primary"`, logo `<span>` → home `Link`, focus-visible rings on all three links. Install highlight fade 300ms → 200ms.
- Verified: eslint clean. Not run: build, browser.

## Pass 165 (brand-assets, 2026-12-03)
Navbar morph restored per feedback (tuned, not removed).

- `app/page.tsx` - pill → bar glide is back: scoped transitions instead of `transition-all` (outer: `padding`; inner: `max-width,margin-top,padding,border-radius,background-color,border-color,box-shadow`), 500ms custom bezier → 300ms `ease-out`. `backdrop-blur` stays static off the transition. Safe-area + a11y fixes from pass 164 kept.
- Verified: eslint clean. Not run: build, browser.

## Pass 166 (brand-assets, 2026-12-03)
Landing links + copy cursor.

- `app/page.tsx` - nav Install `#get-started` → `#install` (final CTA; smooth scroll already global in `globals.css` with reduced-motion guard). Footer Docs GitHub URL → internal `/docs` via `Link` (nav Docs already pointed there).
- `components/interior/copy-button.tsx` - base class gains `cursor-pointer` (both "Copy prompt to get started" buttons inherit it).
- Verified: eslint clean. Not run: build, browser.

## Pass 167 (brand-assets, 2026-12-03)
Install smooth scroll that actually works.

- `app/page.tsx` - Install keeps `href="#install"` but now scrolls via `scrollIntoView({behavior:"smooth"})` (reduced-motion guarded, hash synced via `replaceState`). The `globals.css` `scroll-behavior: smooth` rule (from 783c567) never reaches the browser: computed style is `auto` and the served CSS chunk has zero `scroll-behavior` declarations even after hard reload - the :3000 dev pipeline is serving stale CSS while HTML is fresh. The explicit handler bypasses that.
- Verified: agent-browser click → scrollY samples `0,9,254,2231,2556,2596,2612,2615` (animated glide, not a jump), hash `#install`. eslint clean. Not run: build.

## Pass 168 (28-non-next-react, 2026-12-05)
Issue #28: Pointery UI outside the Next App Router. Decision: the next target is plain React, not one framework. One router-free entry covers Vite + React Router, the Pages Router and Remix, since the only Next coupling was `useRouter` for `go`.

- `packages/pointery/src/PointeryUI.tsx` (moved from `Pointery.tsx`) - no Next import; navigates with the new `navigate` prop, default full page load (`window.location.assign`).
- `src/Pointery.tsx` - thin App Router wrapper: `router.push` as `navigate` unless one is passed. Root `pointery` import unchanged for buyers.
- `src/react.ts` + `exports["./react"]` - `pointery/react` entry (UI, resolver, validate, types). `next` peer is now optional (`peerDependenciesMeta`), so non-Next installs don't pull Next.
- `bin/pointery.js` - `--check` anchor scan covers `app/`, `pages/` and `src/` (was `app/` only, so src-layout and Vite apps skipped the drift check silently).
- Non-goals: Vue/Svelte/Angular; a second map-maker prompt (README tells non-Next users how to adapt it).
- Docs: package README "Without the Next.js App Router" (React Router, Pages Router, Express wrapper for `createAskHandler`); root README "Frameworks".
- Verified: `npm test` (new `test/react-entry.test.mjs`: no `next/*` in the `pointery/react` import graph, SSR render without an app router, `--check` finds `src/` anchors), lint, build; harness browser check: "how do I invite a teammate" soft-navigates to `/demo/contacts` with the guide open.

## Pass 169 (feat/v1.2.0, 2026-12-28)
Default shortcut + single-key trigger safety.

- `packages/pointery/src/PointeryUI.tsx` - default trigger `shift+a` → `cmd+k`. `triggerMatches` now requires Shift for `shift+<letter>` (was skipped for single-char triggers), and ignores single-key shortcuts while typing in `INPUT`/`TEXTAREA`/`SELECT`/contenteditable (including the palette input). Dev-only console warning when a single-key/Shift+letter trigger is configured.
- Default/example/docs updated to `cmd+k`: `types.ts`, `bin/pointery.js` starter config, `schema.json`, both READMEs, harness `/docs`, `AGENTS.md` + sync block, `POINTERY_PROMPT.md` (and embedded CLI copy).
- `bin/pointery.js` - `config --validate` and `--check` print a non-fatal warning for single-key/Shift+letter triggers suggesting a modifier combo.
- `test/trigger.test.mjs` (new) - trigger matching, field-typing guard, default trigger render; `test/prompt-sync.test.mjs` normalizes CRLF for Windows checkouts.
- Verified: `npm test` (31 pass), `npm run lint`, `npm run build`; CLI warning check with a temp `shift+a` config. Browser not checked.

## Pass 170 (feat/v1.2.0, 2026-12-30)
Config interview before any config write.

- `POINTERY_PROMPT.md` + embedded `STARTER_PROMPT` in `packages/pointery/bin/pointery.js` - new step 5: the agent lists every configurable knob in `pointery.config.json` with a proposed value for the app, asks the user item by item, and writes only approved values (ask again on re-runs only when changing a value). Old first-run copy step (suggestions/labels/launcher variant) folded into it; check is now step 6, brain step 7; wiring section points theme at the approved values. Rule line adds "ask before writing `pointery.config.json`".
- Verified: `node --test test/prompt-sync.test.mjs` passes (both copies match).
- Refined step 5 per knob: `trigger` always asked; theme/copy/timing proposed from the app's own design system + voice; closed launcher explained before the 5 shapes; position/animation = recommend global vs per-page `routes`; scope (`hiddenRoutes`/`routes`/`allowActions`) inferred from code then confirmed, asked directly if not inferable; `brain`/zIndex/paletteWidth/overlayBlur/endpoint left to agent defaults.

## Pass 171 (feat/v1.2.0, 2026-12-28)
Keyword search works without an API key.

- `packages/pointery/src/server.ts` - removed the fail-closed 503 when `llm.url`/`key`/`model` is missing. The handler now runs keyword resolution first and only calls the LLM when all three are configured; without them local hits answer and misses return `{}`.
- `packages/pointery/src/types.ts`, both READMEs, `AGENTS.md`, `POINTERY_PROMPT.md` + embedded CLI copy, harness `/docs`, `/pointery` status and landing FAQ updated to describe optional LLM / keyword-only mode. Removed `LLM_NOT_CONFIGURED` from the docs error table.
- `test/handler.test.mjs` (new) - local hit without LLM config, unmatched query returns 200 `{}` instead of 503, partial config stays keyword-only.
- Verified: `npm test` (34 pass), `npm run lint`. Browser not checked.

## Pass 172 (feat/v1.2.0, 2026-12-28)
Rate limit on `/api/ask`.

- `packages/pointery/src/server.ts` - in-memory per-handler fixed-window limiter in `createAskHandler` (default 60 requests / 60s per client IP from `X-Forwarded-For` first hop, `X-Real-IP`, `CF-Connecting-IP`, else a shared `local` bucket). Over the limit returns `429` JSON `{ error: "RATE_LIMITED", answer }` with `Retry-After`. Expired buckets are swept when the map exceeds 1000 entries. Disable with `rateLimit: false`.
- `packages/pointery/src/types.ts`, `schema.json`, `src/validate.ts` - `brain.rateLimit: { windowMs?, max? } | false` option, schema `anyOf` allowing `false`, validator rejects unknown keys/non-positive numbers.
- `app/api/ask/route.ts`, `pointery.config.json` - harness reads `brain.rateLimit` and sets 60/60000 explicitly.
- `POINTERY_PROMPT.md` + embedded CLI `STARTER_PROMPT` - step 5 now always asks the user for `brain.rateLimit` (max per minute or off, propose 60), instead of leaving it to agent defaults; wiring section passes `rateLimit`. Starter config in `bin/pointery.js` includes `rateLimit`.
- Docs: both READMEs, harness `/docs` error table (`RATE_LIMITED`), package README handler note.
- `test/handler.test.mjs` - 429/Retry-After per-IP bucket test and disabled-limiter test.
- Verified: `npm test` (38 pass), `npm run lint`. Browser not checked.

## Pass 173 (feat/v1.2.0, 2026-12-28)
Framework-free UI entry: Vue, Svelte, Angular and plain JS.

- `packages/pointery/src/ui-core.ts` (new) - React-free shared config resolution, theme vars, labels/trigger helpers, `pulse`, `actionSubject`; `PointeryUI.tsx` now imports and re-exports them (no behavior change for React).
- `packages/pointery/src/vanilla.ts` (new) - `createPointery(options)` returns `{ open, close, update, destroy }`; imperative DOM build of the same palette, suggestions, toast, guide, confirm/action, launcher variants, route overrides, hidden routes, theme vars and keyboard shortcut. Exports the same resolver/validate/types surface as `pointery/react`; no React/Next imports.
- `packages/pointery/package.json` - `./vanilla` export; React/ReactDOM peers marked optional so non-React installs do not pull React; vanilla/Vue/Svelte keywords.
- `packages/pointery/bin/pointery.js` - `--check` scans the whole app (excluding build/vendor/test dirs) for JS/TS, JSX/TSX, Vue, Svelte and HTML anchors; `key: "..."` IDs only read from files that use `data-pointery`; skips when no source files exist (fresh init).
- Docs: package README plain-JS/CDN/Vue/Svelte/Angular usage and `hiddenRoutes` note; root README frameworks paragraph.
- Tests: `test/react-entry.test.mjs` checks vanilla export, optional peers, no React import, SSR error; `test/init-install.test.mjs` covers HTML/Vue/Svelte `--check` pass and unmapped-anchor failure.
- Verified: `npm run kit:build`, `npm test` (40 pass), `pointery --check`; browser smoke test of vanilla palette open/filter/Enter, navigate/pulse/toast, guide next/done. Not checked: installing Vue/Svelte/Angular apps.

## Pass 174 (feat/v1.2.0, 2026-12-29)
Auto-updates for existing installs.

- `packages/pointery/bin/pointery.js` - new `sync` command: refreshes managed files (`POINTERY_PROMPT.md` + `AGENTS.md` block) from the installed package, writes `.pointery/state.json` (package version + managed-file hashes), never touches `pointery.context.json` / `pointery.config.json`. `init` now runs it, adds `predev`/`prebuild`: `pointery sync --quiet` (skips + notes existing scripts), creates grouped `.github/dependabot.yml` when absent (notes snippet when present), and `config --validate` nudges installs without sync hooks or with stale state version.
- `AGENTS.md` block header now says `npx pointery sync` refreshes it (matches embedded block).
- Docs: both READMEs (auto-update wiring + Updating section) and harness `/docs`.
- `test/sync.test.mjs` (new) - init wiring (hooks/dependabot/state), existing script + dependabot preserved, sync refreshes managed files only, old-install migration keeps context/config, nudge on missing hooks/drift.
- Verified: `node --test test/sync.test.mjs` (6 pass), full `npm test`, `npm run lint`.
