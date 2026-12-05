# Pointery - ask anything in-app, get taken there.

Drop-in kit for any SaaS. User presses their shortcut (default Shift+A), types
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
`AGENTS.md` (keeps the map fresh on later UI changes). It never overwrites
without `--force`, except `AGENTS.md`, where it only appends or refreshes its
own delimited block. `npx pointery --check` reports where the map and the
code have drifted apart.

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

The LLM is required. Without a URL, key and model every question returns a 503
with `LLM_NOT_CONFIGURED`. The model defaults to `gpt-4o-mini` on
api.openai.com and must be set for other providers.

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

If the API lives on another origin, set the `endpoint` prop (or proxy
`/api/ask` in your Vite dev server). `npx pointery --check` scans `app/`,
`pages/` and `src/` for `data-pointery` anchors. `POINTERY_PROMPT.md` is
written for Next.js: in another app, tell your coding agent to scan `src/**`
and to read routes from your router config.

Pointery's UI is React-only. Vue, Svelte and Angular are not supported.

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
| `trigger` | `"shift+a"` | Shortcut that opens the palette, e.g. `"cmd+k"` |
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
