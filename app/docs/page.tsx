import Link from "next/link";
import { Figtree } from "next/font/google";
import { CopyButton } from "@/components/interior/copy-button";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"] });

const NAV = [
  { id: "install", label: "1 · Install" },
  { id: "wire", label: "2 · Mount + /api/ask" },
  { id: "map", label: "3 · Map your UI" },
  { id: "actions", label: "4 · Actions" },
  { id: "configure", label: "5 · Configure" },
  { id: "verify", label: "6 · Verify + fix" },
];

const card = "rounded-3xl border border-black/8 bg-white p-7 shadow-[0_1px_2px_rgb(0_0_0/0.05)]";
const copyCls =
  "h-auto! rounded-lg! border-0! bg-[#235789]! px-4! py-1.5! text-sm! font-medium! text-white! shadow-none! hover:bg-[#1b456e]!";

function Snippet({ value, label = "Copy" }: { value: string; label?: string }) {
  return (
    <div className="mt-3">
      <pre className="overflow-x-auto rounded-2xl bg-[#020100] p-4 font-mono text-[13px] leading-6 text-white/90">
        {value}
      </pre>
      <div className="mt-2">
        <CopyButton value={value} label={label} className={copyCls} />
      </div>
    </div>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold text-[#235789]">Step {n}</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-3 text-[15px] leading-relaxed text-black/60">{children}</div>
    </div>
  );
}

const INSTALL = `npx pointery`;

const LAYOUT = `// app/layout.tsx — mount once, next to {children}
import { Pointery } from "pointery";
import "pointery/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Pointery />
      </body>
    </html>
  );
}`;

const ASK = `// app/api/ask/route.ts — your endpoint, your key
import { createAskHandler } from "pointery/server";
import type { PointeryContext } from "pointery";
import context from "@/pointery.context.json";

export const POST = createAskHandler(context as PointeryContext, {
  llm: {
    url: process.env.POINTERY_LLM_URL ?? "",
    key: process.env.POINTERY_LLM_KEY ?? "",
    model: process.env.POINTERY_LLM_MODEL ?? "",
  },
});`;

const ENV = `POINTERY_LLM_URL=https://api.openai.com/v1/chat/completions
POINTERY_LLM_KEY=sk-...
POINTERY_LLM_MODEL=gpt-4o-mini`;

const ANCHOR = `<!-- anywhere a user might ask for -->
<button data-pointery="export-button">Export</button>`;

const ENTRY = `// pointery.context.json
{
  "entries": [
    { "id": "export-button", "page": "/dashboard", "label": "Export",
      "for": "Downloads the report as CSV", "type": "button", "aliases": ["csv"] }
  ],
  "flows": [
    { "id": "export-report", "title": "Export your report",
      "steps": ["export-button"] }
  ],
  "actions": [
    { "name": "export-report", "label": "Export report CSV",
      "confirm": false, "at": "export-button" }
  ]
}`;

const ON_ACTION = `// run real side-effects for allowlisted actions
<Pointery
  allowActions={["export-report"]}
  onAction={async (name) => {
    if (name === "export-report") await downloadCsv();
  }}
/>;`;

const THEME = `<Pointery
  trigger="cmd+k"
  theme={{ primary: "#235789", radius: 14 }}
  position="bottom"
  suggestions={["Where is export?", "How do I invite a teammate?"]}
/>;`;

const CHECKS = `npx pointery --check
npx pointery config --validate`;

const ERRORS: [string, string][] = [
  ["LLM_UNAUTHORIZED", "Key invalid or no model access — check the provider dashboard, rotate the key."],
  ["LLM_RATE_LIMITED", "Quota hit — wait, retry, check your plan."],
  ["RATE_LIMITED", "Too many questions — wait for Retry-After, or raise brain.rateLimit."],
  ["LLM_UPSTREAM_ERROR", "Provider 5xx — check provider status, retry."],
  ["LLM_REQUEST_FAILED", "Server can't reach the endpoint — check URL, egress, DNS."],
  ["ASK_UNREACHABLE", "/api/ask down or offline — check the route is mounted."],
  ["ASK_BAD_RESPONSE", "Endpoint returned non-JSON — custom handler must return JSON."],
  ["ASK_TIMEOUT", "Over timing.askMs (30s) — retry, or raise the timeout."],
];

const PROPS: [string, string, string][] = [
  ["trigger", '"cmd+k"', "Palette shortcut. Cmd/Ctrl treated the same. Single-key/Shift+letter triggers can affect typing in app fields."],
  ["theme", "{ primary, radius }", "Brand color + corner radius. CSS vars --pointery-* go further."],
  ["position / animation", "top · slide", "top | center | bottom · fade | slide | scale | none."],
  ["suggestions", "built-in 5", "Buttons shown before typing. Make them real questions from your map."],
  ["allowActions", "[] (blocked)", "Actions the UI may run — everything else routes to spot/go/guide."],
  ["labels", "english", "placeholder, empty, confirmTitle, done, …"],
  ["endpoint", '"/api/ask"', "Where queries are POSTed."],
  ["closed", "fab “?”", "Idle launcher: fab · pill · tab · helper · ghost."],
  ["hiddenRoutes", '["/"]', "Routes where the palette never mounts."],
  ["routes", "{}", "Per-page overrides, e.g. \"/billing\": { suggestions: [...] }."],
];

export default function DocsPage() {
  return (
    <div className={`${figtree.className} min-h-screen bg-[#FDFFFC] text-[#020100]`}>
      <style>{`::selection{background:#235789;color:#fff}`}</style>

      {/* top bar */}
      <nav className="sticky top-0 z-50 border-b border-black/8 bg-[#FDFFFC]/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-3">
          <Link href="/" className="flex items-center gap-2 text-base font-semibold">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" /></svg>
            Pointery
            <span className="rounded-full border border-black/10 bg-white px-2 py-0.5 text-xs font-medium text-black/50">Docs</span>
          </Link>
          <div className="flex items-center gap-5 text-sm">
            <Link href="/demo" className="hidden sm:inline hover:text-black text-black/70">Demo</Link>
            <Link href="/" className="rounded-lg bg-[#235789] px-4 py-1.5 font-medium text-white">Install</Link>
          </div>
        </div>
      </nav>

      <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 pb-24 pt-12 md:grid-cols-[220px_minmax(0,1fr)]">
        {/* sidebar */}
        <aside className="hidden md:block">
          <div className="sticky top-20 flex flex-col gap-1 text-sm">
            <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-black/40">On this page</p>
            {NAV.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="rounded-lg px-3 py-1.5 text-black/60 hover:bg-black/5 hover:text-black">
                {s.label}
              </a>
            ))}
            <div className={`${card} mt-4 p-5!`}>
              <p className="text-sm font-semibold">Agent shortcut</p>
              <p className="mt-1 text-[13px] leading-snug text-black/55">
                Copy this prompt into your coding agent — it maps your UI for you (step 3).
              </p>
              <div className="mt-3">
                <CopyButton
                  value="Run npx pointery in this app and initialize with the prompt in POINTERY_PROMPT.md."
                  label="Copy agent prompt"
                  className="h-auto! rounded-lg! border-0! bg-[#235789]! px-3! py-1.5! text-[13px]! font-medium! text-white! shadow-none! hover:bg-[#1b456e]!"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* content */}
        <div className="flex min-w-0 flex-col gap-6">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-black/40">Documentation</p>
            <h1 className="mt-2 max-w-2xl text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl">
              Integrate Pointery in an afternoon
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-snug text-black/55">
              Install the package, mount the palette, point it at your map and your model key.
              Follow the steps in order — each one builds on the last.
            </p>
            <p className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-black/10 bg-white px-3 py-1 text-[13px] text-black/60">⏱ ~30 min</span>
              <span className="rounded-full border border-black/10 bg-white px-3 py-1 text-[13px] text-black/60">Next.js App Router</span>
              <span className="rounded-full border border-black/10 bg-white px-3 py-1 text-[13px] text-black/60">Your key, your cost</span>
            </p>
          </div>

          <section id="install" data-pointery="docs-install" className={`${card} scroll-mt-24`}>
            <Step n="1" title="Install">
              <p>Add the package, then scaffold the four starter files into your project root.</p>
            </Step>
            <Snippet value={INSTALL} label="Copy install commands" />
            <div className="mt-4 overflow-x-auto rounded-2xl border border-black/8">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-black/8">
                  {[
                    ["pointery.context.json", "The map: entries, flows, actions. Your LLM reads it on every ask."],
                    ["pointery.config.json", "The look + behavior: trigger, theme, position, suggestions."],
                    ["POINTERY_PROMPT.md", "The map-maker prompt — paste it into your coding agent (step 3)."],
                    ["AGENTS.md block", "Keeps the map in sync on every future UI change."],
                  ].map(([f, d]) => (
                    <tr key={f}>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[13px]">{f}</td>
                      <td className="px-4 py-2.5 text-black/55">{d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[13px] text-black/50">Your map and config are never overwritten without <span className="font-mono">--force</span>. The prompt and AGENTS block refresh from the installed package via <span className="font-mono">pointery sync</span> (run automatically by <span className="font-mono">predev</span>/<span className="font-mono">prebuild</span>).</p>
          </section>

          <section id="wire" data-pointery="docs-wire" className={`${card} scroll-mt-24`}>
            <Step n="2" title="Mount the palette + add /api/ask">
              <p>Mount once in your root layout, next to <span className="font-mono">{"{children}"}</span>. Then add the ask route with your model key — key and cost are yours, nothing ever calls Pointery.</p>
            </Step>
            <Snippet value={LAYOUT} label="Copy layout snippet" />
            <Snippet value={ASK} label="Copy ask route" />
            <p className="mt-4 text-sm font-semibold">Add your key (.env.local, never client code):</p>
            <Snippet value={ENV} label="Copy env template" />
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[15px] text-black/60">
              <li>OpenAI-compatible is the default wire (OpenAI, OpenRouter, Ollama…).</li>
              <li>Native Anthropic <span className="font-mono">…/v1/messages</span> and Gemini <span className="font-mono">…:generateContent</span> URLs are auto-detected — same three fields.</li>
              <li>Copy the model id verbatim from your provider dashboard. OpenAI defaults to <span className="font-mono">gpt-4o-mini</span> when unset; every other provider needs it.</li>
              <li>Restart dev after editing <span className="font-mono">.env.local</span>. Without all three, <span className="font-mono">/api/ask</span> stays keyword-only: local matches still work, misses return no match.</li>
            </ul>
          </section>

          <section id="map" data-pointery="docs-map" className={`${card} scroll-mt-24`}>
            <Step n="3" title="Map your UI">
              <p>Tag every control a user might ask for with a stable id, and describe it once in the map. The fastest path: paste <span className="font-mono">POINTERY_PROMPT.md</span> into your coding agent — it scans <span className="font-mono">app/**</span>, adds the ids, and writes the file.</p>
            </Step>
            <Snippet value={ANCHOR} label="Copy anchor example" />
            <Snippet value={ENTRY} label="Copy map entry" />
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[15px] text-black/60">
              <li><strong className="text-black">Only real selectors.</strong> Every id must exist in the rendered DOM — never invent one.</li>
              <li><strong className="text-black">Stable anchors only.</strong> No per-record ids (<span className="font-mono">deal-acme</span>), no live values (<span className="font-mono">$8,000</span>).</li>
              <li><strong className="text-black">Lists:</strong> index the container with <span className="font-mono">rows: true</span> — the client finds the row text at runtime.</li>
              <li><strong className="text-black">Keep it small:</strong> max ~40 entries, ~10 flows, allowlisted actions only.</li>
              <li><strong className="text-black">Label vs for:</strong> label is the element&apos;s own words (“Export”); for is one purpose clause (“Downloads the report as CSV”).</li>
            </ul>
          </section>

          <section id="actions" data-pointery="docs-actions" className={`${card} scroll-mt-24`}>
            <Step n="4" title="Actions (allowlisted)">
              <p>Resolver output is untrusted LLM text: the UI only runs actions declared in your map <em>and</em> in <span className="font-mono">allowActions</span>. Anything else routes to spot/go/guide instead. Destructive actions must set <span className="font-mono">confirm: true</span> — the user confirms before anything runs.</p>
            </Step>
            <Snippet value={ON_ACTION} label="Copy onAction snippet" />
            <p className="mt-3 text-[15px] text-black/60">
              Without <span className="font-mono">onAction</span>, actions log, fire a <span className="font-mono">pointery:action</span> window event, and toast — wire your side-effects there.
            </p>
          </section>

          <section id="configure" data-pointery="docs-config" className={`${card} scroll-mt-24`}>
            <Step n="5" title="Configure">
              <p>Everything visual lives in <span className="font-mono">pointery.config.json</span> (or as props — props win). Never hardcode it. Per-page overrides go in <span className="font-mono">routes</span>, e.g. <span className="font-mono">&quot;/billing&quot;: {"{ suggestions: [...] }"}</span>.</p>
            </Step>
            <Snippet value={THEME} label="Copy themed snippet" />
            <div className="mt-4 overflow-x-auto rounded-2xl border border-black/8">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-black/40">
                    <th className="px-4 py-2.5 font-semibold">Prop</th>
                    <th className="px-4 py-2.5 font-semibold">Default</th>
                    <th className="px-4 py-2.5 font-semibold">What</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/8">
                  {PROPS.map(([p, d, w]) => (
                    <tr key={p}>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[13px]">{p}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[13px] text-black/50">{d}</td>
                      <td className="px-4 py-2.5 text-black/55">{w}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="verify" data-pointery="docs-verify" className={`${card} scroll-mt-24`}>
            <Step n="6" title="Verify + fix">
              <p>Run both checks, then ask a real question built from your map (an entry label or flow title). You should see the palette pulse the element or navigate to its page.</p>
            </Step>
            <Snippet value={CHECKS} label="Copy check commands" />
            <p className="mt-4 text-sm font-semibold">Error codes — every failure shows a plain sentence plus a stable code:</p>
            <div className="mt-2 overflow-x-auto rounded-2xl border border-black/8">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-black/8">
                  {ERRORS.map(([c, f]) => (
                    <tr key={c}>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[13px]">{c}</td>
                      <td className="px-4 py-2.5 text-black/55">{f}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[13px] text-black/50">
              Rule for every future UI change: update the <span className="font-mono">data-pointery</span> id and its map entry together, then re-run <span className="font-mono">--check</span>. It fails both ways — code anchors with no map entry, and map entries with no rendered anchor.
            </p>
          </section>

          {/* CTA */}
          <div className="relative overflow-hidden rounded-3xl bg-[#020100] px-8 py-14 text-center shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]">
            <h2 className="mx-auto max-w-xl text-3xl font-medium leading-tight tracking-tight text-white">
              Stop answering the same questions twice
            </h2>
            <p className="mx-auto mt-3 max-w-lg leading-snug text-white/75">
              Drop in the palette, map your app, bring your key. Your users get answers where they ask.
            </p>
            <div className="mt-6 flex justify-center">
              <CopyButton
                value="npx pointery"
                label="Copy install commands"
                className="h-auto! rounded-lg! border-0! bg-white! px-4! py-2! text-sm! font-medium! text-[#235789]! shadow-none! hover:bg-neutral-100!"
              />
            </div>
          </div>
        </div>
      </div>

      <footer className="border-t border-black/8 px-6 py-6">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between text-sm text-black/50">
          <span>© Pointery · MIT</span>
          <span className="flex items-center gap-4">
            <Link href="/" className="hover:text-black">Home</Link>
            <Link href="/demo" className="hover:text-black">Demo</Link>
            <a href="https://www.npmjs.com/package/pointery" className="hover:text-black">npm</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
