# Pointery - ask anything in-app, get taken there.

[![npm](https://img.shields.io/npm/v/pointery)](https://www.npmjs.com/package/pointery)

Pointery is a drop-in, self-hosted kit for any SaaS. The user presses Cmd/Ctrl+K (configurable), types "where is export?" or "how do I invite a teammate?", and Pointery highlights the button, navigates to the right page, and walks them step by step. It can also answer with a short sentence next to what it points at, and run allowlisted actions with confirmation.

It is published on npm as [`pointery`](https://www.npmjs.com/package/pointery), public and MIT-licensed.

CRM in the demo is just the demo. Pointery is the product.

## How it works - 3 parts

1. **UI (`<Pointery/>`):** opens the palette, shows a toast, pulses the `data-pointery="..."` element, navigates, walks guides with Next/Back, and runs allowlisted actions. Mount it once in `layout.tsx`.

2. **Map (`pointery.context.json`, yours):** where things live. Built by your coding agent running our prompt, not by us.

   ```
   {
     entries: [{ id, page, label, for, type?, aliases?, rows? }],
     flows:   [{ id, title, steps: [entryId], aliases? }],
     actions: [{ name, label?, confirm?, at?, aliases? }],
     pins?:   [{ match, aliases?, spot?, go?, action?, guide?, hint? }]
   }
   ```

   It holds stable anchors only: no sentences, no live values, no per-record ids. `pins` are curated phrases that win before keyword scoring. Keep it to about 40 entries and 10 flows.

3. **Brain (your key):** `createAskHandler` in your own `/api/ask` route. Keyword matching runs first, so confident `where/how/do` questions cost nothing. Anything it can't settle goes to your LLM: the best-matching entries with their purpose, the other entries by name only. OpenAI-compatible endpoints are the default, and Anthropic and Gemini URLs are detected from the host. You pay your provider. No calls to us, no data to us.

Loop: type → `/api/ask` → `{ spot, go, action, guide, plan, answer }` → UI pulses, navigates or executes. Model output is untrusted: ids that aren't in the map are dropped.

## Install

```bash
npx pointery
```

One step: `npx pointery` installs the `pointery` package when it is missing
(skipped with `--no-install`) and writes `pointery.context.json`,
`pointery.config.json`, `POINTERY_PROMPT.md` and a sync block in `AGENTS.md`.
`init` is the same command written out.

It also wires automatic updates: a grouped `.github/dependabot.yml` (when the
file is absent) and `predev`/`prebuild` scripts that run `pointery sync`,
which refreshes `POINTERY_PROMPT.md` and the `AGENTS.md` block from the
installed package without touching your map or config. `npx pointery --force`
overwrites the map and config too; `npx pointery sync` refreshes the managed
files by hand.

**Already installed?** Run `npx pointery@latest init` once on the new version
to turn on auto-updates - your `pointery.context.json` and
`pointery.config.json` are kept. After that, let Dependabot bump the package
and the next dev/build refreshes the generated files for you.

```tsx
// app/layout.tsx - mount once, next to {children}
import { Pointery } from "pointery";
import "pointery/styles.css";

<Pointery />;
```

```ts
// app/api/ask/route.ts - your endpoint, your key
import { createAskHandler, type PointeryContext } from "pointery";
import context from "@/pointery.context.json";

export const POST = createAskHandler(context as PointeryContext, {
  llm: {
    url: process.env.POINTERY_LLM_URL ?? "",
    key: process.env.POINTERY_LLM_KEY ?? "",
    model: process.env.POINTERY_LLM_MODEL ?? "",
  },
});
```

The LLM settings are optional: without them keyword search still answers, and unmatched questions return no match. The model defaults to `gpt-4o-mini` on api.openai.com and must be set for other providers.

## POINTERY_PROMPT.md - the map-maker

`npx pointery` writes it into your project. Paste it into your coding agent: it scans `app/**`, adds stable `data-pointery` ids, writes `pointery.context.json` using only real selectors, marks destructive actions `confirm: true`, and keeps the map current when the UI changes. `npx pointery --check` catches drift between the code and the map.

There is one version, written for Next.js. In another React app, tell your agent to scan `src/**` and read routes from your router config.

## Frameworks

`<Pointery/>` targets the Next.js App Router and navigates with `next/navigation`. `pointery/react` has no Next dependency and works in any React app (Vite with React Router, the Next Pages Router, Remix): pass your router's navigate function as `navigate` and the current path as `route`. Non-React apps - Vue, Svelte, Angular and plain JavaScript - import `createPointery` from `pointery/vanilla`; it renders the same UI with no React dependency and takes the same options. The brain, `createAskHandler`, is a standard `(Request) => Promise<Response>` handler that runs on any Fetch-compatible server. `npx pointery --check` scans your app's JS/TS, Vue, Svelte and HTML files for anchors.

## Customization

All through props, with no hosted dashboard:

`<Pointery trigger="cmd+k" theme={{ primary, radius, fontFamily }} position animation closed suggestions allowActions labels routes />`

CSS variables (`--pointery-*`) cover white-labelling. `pointery.config.json` holds the same settings for your app to pass in as props; `node_modules/pointery/schema.json` lists every key, and `npx pointery config --validate` checks the file.

Avoid single-key or Shift+letter triggers like `shift+a` if your app has text fields - they can affect typing. Prefer a modifier combo such as `cmd+k`.

Actions are blocked unless listed in `allowActions`, and ask for confirmation unless the map sets `confirm: false`. Pass `onAction` to run your own logic.

## Error codes - support lookup

Every failure shows the user a plain sentence plus a stable code. User reports the code, support looks it up here:

| Code | User sees | Support fix |
|---|---|---|
| LLM_UNAUTHORIZED | the helper was refused | key invalid or no model access - check provider dashboard, rotate key |
| LLM_RATE_LIMITED | the helper is busy | quota / rate limit - wait, retry, check plan |
| RATE_LIMITED | too many questions | client hit the `/api/ask` rate limit (default 60 per 60s per IP) - wait for `Retry-After`, raise `brain.rateLimit` |
| LLM_UPSTREAM_ERROR | the helper failed | provider error - check provider status, URL and model id, retry |
| LLM_REQUEST_FAILED | couldn't get an answer | server can't reach the LLM endpoint - check URL, egress, DNS |
| ASK_UNREACHABLE | can't reach the helper | `/api/ask` down or offline - check endpoint mounted, connection |
| ASK_BAD_RESPONSE | unexpected reply | endpoint returned non-JSON - custom handler must return JSON |
| ASK_TIMEOUT | taking too long | over `timing.askMs` (30s) - retry, or raise the timeout |

## License

MIT.
