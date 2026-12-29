# POINTERY_PROMPT.md - the map-maker (ships with `npx pointery`, Next.js)

Paste this into your coding agent (Cursor / Claude / Copilot). It scans your
app and fills `pointery.context.json` - the ship-time index of stable UI anchors
your LLM (or keyword resolver) ranks on every ask (`/api/ask` sends the top-ranked
slice as system context in an OpenAI-compatible `{ model, messages }` call to your own model when
configured - without a key, keyword search still works). Re-run whenever your UI changes.

---

**Prompt:**

> My app uses Pointery (in-app ask-anything: palette → /api/ask → pulse /
> navigate / guide / action). The file `pointery.context.json` is the context
> my LLM gets with every query - keep it accurate and small. Do this:
>
> 1. Scan `app/**` (routes, components). Find every user-facing control a user
>    might ask for: nav items, buttons, tables, search inputs. Index stable
>    anchors only - never per-record ids (no `deal-acme`), never live values
>    (no `$8,000`, counts, totals). For lists, index the container
>    (`pipeline-table`), not the rows; the client finds the row text at runtime.
>    Mark the container with rows:true so the model can answer instance queries
>    ("where is the Acme deal") with filter ("Acme") alongside that spot -
>    the client pulses the matching row, else the container.
> 2. Add a stable `data-pointery="kebab-id"` to each. Only real selectors that
>    exist in the rendered DOM - never invent ids. Keep ids stable across
>    refactors.
> 3. Update `pointery.context.json` to match - identity + purpose + place,
>    no sentences, no live values:
>    `{ version: 2, entries: [{ id, page, label, for, type, aliases?, rows? }],
>    flows: [{ id, title, steps: [entryId...], aliases? }],
>    actions: [{ name, label, confirm, at, aliases? }],
>    pins?: [{ match, aliases?, spot?, go?, action?, guide?, hint? }] }`
>    - `pins[]` = curated fast-path (optional): exact-phrase wins checked
>      before generic scoring, served locally with no LLM. Strict match only
>      (no word-overlap). Use for golden demo paths; the rest still
>      resolves generically. Every `spot`/`action`/`guide` must reference a real
>      entry id / action name / flow id, and every `go` a real entry page.
>    - `label`: the element's own words ("Export"). `for`: stable purpose,
>      one clause ("Downloads the pipeline as CSV") - never an instruction.
>    - `aliases`: non-obvious synonyms only ("csv"). Matching derives from
>      label + for; never list phrasings ("where is export" doesn't belong here).
>    - `flows[].steps` = entry ids in walk order; wording is generated, not stored.
>    - `actions[].at` = the entry id it runs against.
>    - `confirm: true` for anything destructive (delete, charge, send, close).
>    - rows:true on containers whose children are runtime data (deal, contact,
>      chat rows). Only then may the model set filter alongside that spot -
>      the server drops it otherwise, and the keyword fallback never sets it.
> 4. Keep it small: max ~40 entries, ~10 flows, only allowlisted actions.
>    Delete stale ids for removed UI.
> 5. Config - ask me BEFORE changing anything in `pointery.config.json`.
>    Never write or edit that file first: tell me what's configurable there,
>    each with your proposed value for THIS app and why in a few words, then
>    ask me item by item ("should I put trigger `cmd+k`, primary #235789,
>    radius 14, position top, closed variant pill, ...?") and wait for my
>    answer. Write only the values I approve, and keep every key the starter
>    sets. The knobs:
>    - `trigger`: ALWAYS ask, never pick it for me (default `cmd+k`). If I pick
>      a single key or Shift+letter, tell me it can affect typing in my app's
>      text fields and suggest a modifier combo like `cmd+k`.
>    - `theme`, copy and `timing`: get context from my existing design system
>      (CSS vars, Tailwind theme, tokens, type scale) and propose `primary`,
>      `accent`, `background`, `text`, `border`, `radius`, `fontFamily`, plus
>      `timing` values that match my app's motion feel, and `suggestions` /
>      `labels` copy in my app's voice - say which token each value came from.
>      `suggestions` = 3-5 real questions for THIS app built from the entry
>      labels and flow titles you just indexed (the palette shows them as its
>      default list) - never the "export" placeholder if the app has no export;
>      rewrite the starter `labels` (placeholder, empty, confirm…) the same way.
>    - `closed` launcher: explain first what it is - the button/hint that sits
>      in the corner while the palette is closed - then the 5 `variant` shapes:
>      fab (floating circle), pill (labeled floating button), tab (edge tab),
>      helper (small avatar row), ghost (hint-only, no button) - default fab -
>      plus `icon`, `label`, `hint`, `showHint`. Set the shape I pick properly.
>    - `position` (top|center|bottom) and `animation` (fade|slide|scale|none):
>      recommend one global setting or per-page `routes` overrides and say why
>      (e.g. a page whose key UI the palette or launcher would cover).
>    - Scope - `hiddenRoutes`, per-page `routes`, `allowActions`: infer from my
>      code where you can (public/marketing routes to hide, real safe actions,
>      destructive ones `confirm:true`) and ask me to confirm; ask me directly
>      when it can't be inferred.
>    - `zIndex`, `paletteWidth`, `overlayBlur`, `endpoint` and `brain`
>      (`retrieve`, `limits`, `cache`, `llm.temperature`, `llm.maxTokens`):
>      pick sensible defaults yourself, no need to ask.
>    - `brain.rateLimit` (protects my LLM bill from one visitor spamming
>      `/api/ask`): ALWAYS ask me how many asks per minute each visitor may
>      make, or whether to turn it off - propose 60 per minute as the default.
>      Write `{ "windowMs": 60000, "max": N }` or `false` to disable.
>    `node_modules/pointery/schema.json` is truth for every key and allowed
>    value; run `npx pointery config --validate` after any config edit. On
>    re-runs (UI changed later) ask again only if you're about to change a
>    config value.
> 6. Run `npx pointery --check` and fix whatever it reports (two-way:
>    code anchors with no map entry AND map entries with no rendered anchor,
>    plus guide steps pointing at missing targets, live `$` data, bloated maps
>    (max ~40 entries, ~10 flows), instruction-style `for` text,
>    or config errors - unknown keys, bad enums).
> 7. Brain (my key, my bill, optional but recommended - one step): walk me through it - add `POINTERY_LLM_URL` (my model endpoint: OpenAI-compatible chat-completions URL, or native Anthropic `…/v1/messages` / Gemini `…:generateContent` - auto-detected), `POINTERY_LLM_KEY`, AND `POINTERY_LLM_MODEL` (exact model id as the provider spells it: `gpt-4o-mini`, `claude-3-5-haiku-latest`, `gemini-2-flash`, …) to `.env.local` together, restart dev, and
>    verify with a real question built from THIS map (a flow title or entry label you just indexed - never the "export" placeholder if the app has no export). Without all three, `/api/ask` stays keyword-only (local matches still work, misses return no match). OpenAI defaults the model to `gpt-4o-mini` when unset; every other provider needs it. Never print or commit the key.
>
> Then show me the wiring diff: `pointery.config.json` is truth - mount `<Pointery/>` once in `layout.tsx`
> via a client wrapper (e.g. `components/pointery-wrapper.tsx`) that passes the config file as props and listens for
> `pointery:config`, gated off marketing pages (wrapper returns null on
> `/`, or mount only in the `(app)` group layout). Keep every key the starter sets
> (`trigger, theme, position, animation, suggestions, allowActions, hiddenRoutes, closed, endpoint, timing, brain`) flowing through - don't drop keys to match a shorter snippet. Theme values in `pointery.config.json` are the ones I approved in step 5 (props only override it where you explicitly pass them). Ensure
> `/api/ask` calls `createAskHandler(context, { llm: { url, key, model }, retrieve, limits, cache, rateLimit })`
> with `retrieve/limits/cache/rateLimit` (plus `llm.temperature/maxTokens`) read from `pointery.config.json` `brain`
> (keep the `llm` block and env wiring; without the key the handler stays keyword-only - never strip tuning to match a shorter snippet), and confirm `npx pointery --check` is clean, done.

**Rules for the agent:** no fake selectors, `confirm:true` on destructive,
ask before writing `pointery.config.json`, re-run on UI change.
