# Pointery - ask anything in-app, get taken there.

Drop-in kit for any SaaS. User presses their shortcut (default Cmd/Ctrl+K), types
"where is export?" or "how do I invite a teammate?", and Pointery
highlights the button, navigates to the right page, and walks them
step-by-step.

## Install

```bash
npx pointery
```

One step: bare `npx pointery` installs the package when it is missing
(skipped with `--no-install`), then writes four things:
`pointery.context.json` (starter map of your UI), `pointery.config.json` (shortcut, theme, labels), `POINTERY_PROMPT.md` (the
map-maker prompt to paste into your coding agent), and a sync block in
`AGENTS.md` (keeps the map fresh on later UI changes). Your map and config are
never overwritten without `--force`; the prompt and the `AGENTS.md` block are
managed files that `init` and `sync` refresh. `npx pointery --check` reports
where the map and the code have drifted apart.

### Updating

```bash
npx pointery@latest init   # once, on a project set up by an older version
```

`init` adds auto-updates to the project:

- `predev` and `prebuild` run `pointery sync --quiet`, so after a package
  version change the next `dev` or `build` refreshes `POINTERY_PROMPT.md` and
  the `AGENTS.md` block from the installed package. Your
  `pointery.context.json` and `pointery.config.json` are never touched.
  Existing `predev`/`prebuild` scripts are left alone and `init` prints what
  to add (chain `pointery sync --quiet` into them).
- `.github/dependabot.yml` is created when the project has none, keeping
  `pointery` bumped on npm (grouped, weekly). Enable auto-merge to make the
  loop hands-off. If you already have a Dependabot config, add this under
  `updates:`:

  ```yaml
    - package-ecosystem: "npm"
      directory: "/"
      schedule:
        interval: "weekly"
      groups:
        pointery:
          patterns:
            - "pointery"
  ```

- `.pointery/state.json` records the package version and managed-file hashes;
  commit it. `npx pointery sync` updates it by hand, and `config --validate`
  nudges you when the package has moved ahead without sync hooks.

The package itself is a normal dependency: its UI, resolver and handler update
with your lockfile. Nothing calls Pointery's servers - updates come from npm.

## Wire up

```tsx
// app/layout.tsx - mount once, next to {children}
import { Pointery } from "pointery";
import "pointery/styles.css";

<Pointery />;
```

```ts
// app/api/ask/route.ts - your endpoint, your key, your data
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

```bash
# .env.local
POINTERY_LLM_URL=https://api.openai.com/v1/chat/completions
POINTERY_LLM_KEY=sk-...
POINTERY_LLM_MODEL=gpt-4o-mini
```

The LLM is optional. Without a URL, key and model, keyword search still
answers local matches and unmatched questions return no match. The model
defaults to `gpt-4o-mini` on api.openai.com and must be set for other
providers.

### Use your config file, or run your own actions

`<Pointery/>` doesn't read `pointery.config.json` by itself, and functions such
as `onAction` can't be passed from a server component. Put both in a client
wrapper and mount that in your layout instead:

```tsx
// components/pointery-wrapper.tsx
"use client";

import { Pointery, type PointeryProps } from "pointery";
import config from "@/pointery.config.json";

export default function PointeryWrapper() {
  return (
    <Pointery
      {...(config as PointeryProps)}
      onAction={async (name) => {
        // your logic
      }}
    />
  );
}
```

`hiddenRoutes` in the config is for the wrapper to apply: return `null` on
those paths. Without `onAction`, an action fires a `pointery:action` window
event, is logged to localStorage, and shows a toast.

### Without the Next.js App Router (Vite, React Router, Pages Router)

`import { Pointery } from "pointery"` navigates with `next/navigation`, so it
needs the App Router. Every other React app imports from `pointery/react`,
which has no Next dependency, and passes its router's navigate function. Without
`navigate`, a `go` target does a full page load, which ends an open guide.
Pass `route` too, so per-page `routes` overrides follow client-side
navigation.

```tsx
// Vite + React Router: render inside your <BrowserRouter> / router provider
import { Pointery } from "pointery/react";
import "pointery/styles.css";
import { useLocation, useNavigate } from "react-router";

export function PointeryMount() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return <Pointery navigate={(href) => navigate(href)} route={pathname} />;
}
```

```tsx
// Next.js Pages Router: pages/_app.tsx
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { Pointery } from "pointery/react";
import "pointery/styles.css";

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  return (
    <>
      <Component {...pageProps} />
      <Pointery navigate={(href) => router.push(href)} route={router.asPath.split(/[?#]/)[0]} />
    </>
  );
}
```

### Vue, Svelte, Angular and plain JavaScript

Every non-React app uses `pointery/vanilla`. It mounts the same palette,
toast, guide, confirm dialog and launcher with no React or Next dependency.
Create it in your framework's mount lifecycle, pass `route` when the path
changes, and call `destroy()` on unmount. `update(options)` replaces the
options when your router changes. Unlike the React component, `createPointery`
applies `hiddenRoutes` itself (default `["/"]`; pass `hiddenRoutes: []` for a
single-page app served at `/`).

```js
import { createPointery } from "pointery/vanilla";
import "pointery/styles.css";

const pointery = createPointery({
  endpoint: "/api/ask",
  // Use your router so `go` stays client-side. Without it, `go` does a full load.
  navigate: (href) => history.pushState({}, "", href),
  route: location.pathname,
  hiddenRoutes: [], // single-page app on "/": don't hide the root
});
// after an SPA route change: pointery.update({ ...options, route: location.pathname })
// on teardown: pointery.destroy()
```

Plain HTML can load the built ESM file and stylesheet directly from a CDN
(swap `@latest` for a pinned version in production):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pointery@latest/styles.css">
<script type="module">
  import { createPointery } from "https://cdn.jsdelivr.net/npm/pointery@latest/dist/vanilla.js";
  createPointery({ endpoint: "https://your-api.example/api/ask", hiddenRoutes: [] });
</script>
```

Vue and Svelte follow the same mount/unmount pattern:

```ts
// Vue <script setup>
import { onMounted, onUnmounted } from "vue";
import { createPointery, type PointeryInstance } from "pointery/vanilla";
import "pointery/styles.css";

let pointery: PointeryInstance | undefined;
onMounted(() => { pointery = createPointery({ navigate: (href) => router.push(href), route: route.path, hiddenRoutes: [] }); });
onUnmounted(() => pointery?.destroy());
```

```ts
// Svelte
import { onMount } from "svelte";
import { createPointery } from "pointery/vanilla";
import "pointery/styles.css";

onMount(() => {
  const pointery = createPointery({ navigate: (href) => goto(href), hiddenRoutes: [] });
  return () => pointery.destroy();
});
```

Angular does the same in `ngAfterViewInit` (create) and `ngOnDestroy`
(destroy); call `update()` from your router subscription.

The brain is framework-free: `createAskHandler` (also exported from
`pointery/server`) returns a standard `(Request) => Promise<Response>`
handler that only reads the JSON body. Mount it on any server that speaks
Fetch (Hono, React Router actions, Cloudflare Workers, a Next App Router
route next to your Pages Router), or wrap it for Express:

```ts
import express from "express";
import { createAskHandler, type PointeryContext } from "pointery/server";
import context from "./pointery.context.json" with { type: "json" };

const ask = createAskHandler(context as PointeryContext, { llm: { url: process.env.POINTERY_LLM_URL ?? "", key: process.env.POINTERY_LLM_KEY ?? "", model: process.env.POINTERY_LLM_MODEL ?? "" } });

const app = express();
app.post("/api/ask", express.json(), async (req, res) => {
  const r = await ask(new Request("http://localhost/api/ask", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(req.body),
  }));
  res.status(r.status).json(await r.json());
});
```

`createAskHandler` rate-limits POSTs per client IP by default (60 per
60 seconds, in memory per handler, keyed on `X-Forwarded-For` / `X-Real-IP` /
`CF-Connecting-IP`). Over-limit calls get `429` with a `Retry-After` header
and a `RATE_LIMITED` answer. Tune with `rateLimit: { windowMs, max }` or
disable with `rateLimit: false`.

If the API lives on another origin, set the `endpoint` prop (or proxy
`/api/ask` in your Vite dev server). `npx pointery --check` scans your app
for `data-pointery` anchors in JS/TS, JSX/TSX, Vue, Svelte and HTML files.
`POINTERY_PROMPT.md` is written for Next.js: in another app, tell your coding
agent to scan your source tree and to read routes from your router config.

## The 3 parts

1. **UI (this package):** `<Pointery/>` palette, toast, pulse on
   `data-pointery="..."` elements, guide walk, allowlisted actions.
2. **Map (`pointery.context.json`, yours):** `{ entries, flows, actions,
   pins? }`, an index of stable UI anchors (never per-record ids, never live
   values). Built by your coding agent running our prompt
   (`POINTERY_PROMPT.md`), not by us. Optional `pins[]` are curated phrases
   checked before keyword scoring.
3. **Brain (your key):** `createAskHandler` matches keywords first, so clear
   `where/how/do` questions cost nothing. The rest go to your LLM: the
   best-matching entries with their purpose, other entries by name only.
   OpenAI-compatible is the default (OpenAI, OpenRouter, Ollama, ...);
   Anthropic and Gemini URLs are detected from the host. No calls to us, no
   data to us.

## Props

| Prop | Default | What |
| ---- | ------- | ---- |
| `trigger` | `"cmd+k"` | Shortcut that opens the palette. Avoid single-key or Shift+letter triggers (`"shift+a"`): they can affect typing if your app has text fields. |
| `theme` | `{ primary: "#00A878", radius: 14 }` | Applied as `--pointery-*` CSS vars (`fontFamily` sets `--pointery-font`, defaults to bundled Figtree) |
| `position` | `"top"` | `"top"` / `"center"` / `"bottom"` |
| `suggestions` | built-in 5 | Buttons shown before typing |
| `allowActions` | `[]` (blocked) | Actions the UI will run - anything else routes to spot/go/guide |
| `labels` | english | `placeholder`, `empty`, `confirmTitle` |
| `endpoint` | `"/api/ask"` | Where queries are POSTed |
| `onAction` | log + toast | `(name) => void \| Promise<void>` |
| `navigate` | `router.push` (`pointery`) / full page load (`pointery/react`) | `(href) => void` for `go` targets |
| `route` | `window.location.pathname` | Current path, for per-page `routes` |

`node_modules/pointery/schema.json` lists every config key. White-label further with
`--pointery-*` CSS vars.

## Validate your map

```ts
import { validateContext } from "pointery";
const errors = validateContext(context); // [] = valid
```

## License

MIT.
