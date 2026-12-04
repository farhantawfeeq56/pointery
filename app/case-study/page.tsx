"use client";

import { Figtree } from "next/font/google";
import Link from "next/link";
import { CopyButton } from "@/components/interior/copy-button";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"] });

const card =
  "rounded-3xl border border-black/8 bg-white p-7 shadow-[0_1px_2px_rgb(0_0_0/0.05)] sm:p-8";
const eyebrow =
  "text-[12px] font-semibold uppercase tracking-[0.08em] text-black/45";
const h2 = `${figtree.className} text-3xl font-medium tracking-tight`;
const body = "mt-3 text-[15px] leading-relaxed text-black/60";
const mono =
  "overflow-x-auto rounded-xl bg-black/[0.04] p-4 font-mono text-[12.5px] leading-relaxed whitespace-pre text-black/75";
const node =
  "rounded-2xl border border-black/10 bg-white px-4 py-3 text-left shadow-sm";
const nodeTitle = "text-[13px] font-semibold text-black";
const nodeSub = "mt-0.5 text-[12.5px] leading-snug text-black/55";
const badge =
  "inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold";
const arrow = "select-none text-black/30";

const SECTIONS = [
  ["Overview", "overview"],
  ["Solution", "solution"],
  ["Core flows", "flows"],
  ["Research", "research"],
  ["Directions", "directions"],
  ["Prototyping", "testing"],
  ["Decisions", "decisions"],
  ["Constraints", "constraints"],
  ["Reflection", "reflection"],
] as const;

function Trio({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-3">
      {items.map(([t, d]) => (
        <div key={t} className="rounded-2xl border border-black/8 bg-black/[0.02] p-4">
          <p className="text-[14px] font-semibold text-black">{t}</p>
          <p className="mt-1 text-[13.5px] leading-snug text-black/60">{d}</p>
        </div>
      ))}
    </div>
  );
}

function DiagramShell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="mt-6 overflow-hidden rounded-2xl border border-black/8 bg-[#FAFCFB]">
      <figcaption className="border-b border-black/8 bg-black/[0.02] px-4 py-2.5 font-mono text-[12px] text-black/50">
        {label}
      </figcaption>
      <div className="p-4 sm:p-6">{children}</div>
    </figure>
  );
}

/** Diagram 1 — end-to-end loop: ask → brain → exactly one outcome → page feedback. */
function LoopDiagram() {
  const outcomes = [
    ["spot", "Pulse element", "it is here"],
    ["go", "Navigate + pulse", "it lives elsewhere"],
    ["guide", "Step card", "multi-step"],
    ["action", "Confirm → run", "allowlisted only"],
    ["answer", "Toast", "with a hint"],
  ];
  return (
    <DiagramShell label="diagram 1 — one input, one take-me-there">
      <div className="flex flex-col items-stretch gap-2">
        <div className={node + " border-[#235789]/30 bg-[#235789]/[0.04]"}>
          <p className={nodeTitle}>“where is export?” <span className="font-normal text-black/45">+ current page /demo/pipeline</span></p>
          <p className={nodeSub}>Palette closes instantly — feedback lives in the page, not the palette.</p>
        </div>
        <div className={`self-center ${arrow}`}>↓ POST query + page → /api/ask</div>
        <div className={node}>
          <p className={nodeTitle}>Brain resolves to exactly one outcome</p>
          <p className={nodeSub}>spot / go / guide / action / answer — never two at once.</p>
        </div>
        <div className={`self-center ${arrow}`}>↓</div>
        <div className="grid gap-2 sm:grid-cols-5">
          {outcomes.map(([k, t, d]) => (
            <div key={k} className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-center shadow-sm">
              <p className="font-mono text-[12px] font-semibold text-[#235789]">{k}</p>
              <p className="mt-0.5 text-[12.5px] font-medium text-black">{t}</p>
              <p className="text-[11.5px] text-black/50">{d}</p>
            </div>
          ))}
        </div>
        <div className={`self-center ${arrow}`}>↓ all converge</div>
        <div className={node + " bg-black/[0.02]"}>
          <p className={nodeTitle}>Page feedback + one toast</p>
          <p className={nodeSub}>Pulse here · navigate-then-pulse (~450ms, ~50ms in place) · guide card stays silent on Next/Back · confirm dialog for actions.</p>
        </div>
      </div>
    </DiagramShell>
  );
}

/** Diagram 2 — local-first hybrid brain with token costs. */
function BrainDiagram() {
  const steps = [
    ["Pins", "exact phrase · Tier 0", "0 tokens", "bg-emerald-100 text-emerald-900"],
    ["Local score", "id + label + for + aliases · same-page boost", "0 tokens", "bg-emerald-100 text-emerald-900"],
    ["LLM slice", "top 8 entries / 3 flows / 3 actions only", "~250–650 tokens", "bg-amber-100 text-amber-900"],
    ["Sanitize", "drop unknown ids · rebuild wording · filter only if rows:true", "0 tokens", "bg-black/[0.06] text-black/70"],
    ["Guard + cache", "allowActions allowlist · 5-min cache", "repeats 0", "bg-black/[0.06] text-black/70"],
  ];
  return (
    <DiagramShell label="diagram 2 — free first, smart only on miss">
      <ol className="flex flex-col gap-2">
        {steps.map(([t, d, cost, tone], i) => (
          <li key={t}>
            <div className="flex items-stretch gap-2">
              <div className="flex w-7 shrink-0 flex-col items-center">
                <span className="flex size-7 items-center justify-center rounded-full bg-[#235789] text-[12px] font-semibold text-white">{i + 1}</span>
                {i < steps.length - 1 && <span className="w-px flex-1 bg-black/15" aria-hidden />}
              </div>
              <div className={node + " flex-1"}>
                <p className={nodeTitle}>{t} <span className={`${badge} ${tone} ml-1`}>{cost}</span></p>
                <p className={nodeSub}>{d}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[12.5px] leading-relaxed text-black/50">Miss at one tier falls through to the next. Blocked actions strip the action but keep navigation — “needs approval, taking you there instead.”</p>
    </DiagramShell>
  );
}

/** Diagram 3 — schema contract: DOM, map, and config must agree on one id. */
function SchemaDiagram() {
  return (
    <DiagramShell label="diagram 3 — three things, one shared id">
      <div className="grid gap-2 sm:grid-cols-3">
        {[
          ["DOM (territory)", "data-pointery=\"export-button\"", "<button>Export</button> · /demo/pipeline"],
          ["Map (context.json)", "entry export-button", "Export · “Downloads the pipeline as CSV” · flow + action + pin point here"],
          ["Settings (config.json)", "gates + styles", "allowActions kill-switch · trigger / theme / position / suggestions"],
        ].map(([t, id, d]) => (
          <div key={t} className={node}>
            <p className={nodeTitle}>{t}</p>
            <p className="mt-1 font-mono text-[12px] font-semibold text-[#235789]">{id}</p>
            <p className={nodeSub}>{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-2 text-center text-[12.5px] font-medium text-black/45">↑ id must exist in all three — or Pointery does nothing ↑</div>
      <pre className={mono + " mt-3"}>
{`flow:   export-pipeline = [nav-pipeline, export-button]
action:  export-pipeline at: export-button, confirm: false
pin:     "where is export" → spot: export-button`}
      </pre>
    </DiagramShell>
  );
}

/** Diagram 4 — maker loop: agent maps, checker guards, 10-line wiring. */
function MakerDiagram() {
  const steps = [
    ["Init", "npm i + npx pointery init"],
    ["Agent maps", "adds ids, writes entries"],
    ["Check", "map ↔ DOM, both ways"],
    ["Wire", "~10 lines + env keys"],
    ["Live", "disk is truth"],
  ];
  return (
    <DiagramShell label="diagram 4 — ships without me">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {steps.map(([t, d], i) => (
          <div key={t} className="flex flex-1 items-center gap-2">
            <div className={`${node} flex-1 ${i === 2 ? "border-amber-500/40 bg-amber-50" : ""}`}>
              <p className={nodeTitle}>{t}</p>
              <p className={nodeSub}>{d}</p>
            </div>
            {i < steps.length - 1 && <span className={`${arrow} hidden sm:inline`} aria-hidden>→</span>}
          </div>
        ))}
      </div>
      <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[12.5px] leading-relaxed text-amber-900">Check fails on invented selectors, stale guide steps, live $-data, or dangling anchors → fix → re-run check. The loop-back is the feature.</p>
    </DiagramShell>
  );
}



export default function CaseStudy() {
  return (
    <div className={`${figtree.className} min-h-screen bg-[#FDFFFC] text-[#020100]`}>
      <style>{`::selection{background:#235789;color:#fff}`}</style>

      <nav aria-label="Primary" className="flex justify-center px-4 pt-4">
        <div className="flex w-full max-w-[440px] items-center justify-between rounded-xl border border-black/8 bg-white/80 px-5 py-2.5 shadow-sm backdrop-blur">
          <Link href="/" className="flex items-center gap-2 text-base font-semibold">
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" /></svg>
            Pointery
          </Link>
          <div className="flex items-center gap-5 text-sm">
            <Link href="/docs" className="text-black/70 hover:text-black">Docs</Link>
            <Link href="/case-study" className="rounded-lg bg-[#235789] px-4 py-1.5 text-white">Case study</Link>
          </div>
        </div>
      </nav>

      <div className="mx-auto flex w-full max-w-5xl justify-center gap-8 px-6 pb-24">
        <aside className="sticky top-6 hidden h-fit w-40 shrink-0 pt-14 lg:block" aria-label="Case study contents">
          <p className="text-[12px] font-medium text-black/40"><Link href="/" className="hover:text-black">Work</Link> / Pointery</p>
          <div className="mt-4 flex flex-col items-start gap-2.5">
            {SECTIONS.map(([t, id]) => (
              <a key={id} href={`#${id}`} className="text-[14px] text-black/50 transition-colors hover:text-black">
                {t}
              </a>
            ))}
          </div>
        </aside>

        <main className="w-full max-w-3xl">
          {/* Hero */}
          <header data-pointery="case-study-hero" className="pt-14 text-center">
            <p className="text-[14px] text-black/45"><Link href="/" className="hover:text-black">Work</Link> / Pointery</p>
            <p className={`${eyebrow} mt-4`}>Case study · Product designer / Design engineer</p>
            <h1 className="mx-auto mt-3 max-w-2xl text-5xl font-medium leading-[1.02] tracking-tight">
              Ask anything in-app, get taken there
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg leading-snug text-black/55">
              One palette for the whole app — answers, walkthroughs, and actions,
              right where the user asks. No telemetry, no hosted backend, bring your own key.
            </p>

            <div className="mx-auto mt-6 overflow-hidden rounded-2xl border border-black/10 bg-white text-left shadow-sm">
              <div className="flex items-center gap-1.5 border-b border-black/8 px-4 py-2.5">
                <span className="size-2.5 rounded-full bg-black/10" /><span className="size-2.5 rounded-full bg-black/10" /><span className="size-2.5 rounded-full bg-black/10" />
                <span className="ml-2 font-mono text-[12px] text-black/40">palette — Shift+A</span>
              </div>
              <div className="p-4">
                <div className="rounded-xl border border-[#235789]/30 bg-[#235789]/[0.05] px-4 py-3 text-[15px] text-black">
                  where is export? <span className="ml-1 inline-block h-4 w-[2px] animate-pulse bg-[#235789] align-middle" />
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["Where is export?", "How do I invite a teammate?", "Walk me through closing a deal"].map((s) => (
                    <span key={s} className="rounded-full border border-black/10 bg-black/[0.03] px-3 py-1 text-[12.5px] text-black/65">{s}</span>
                  ))}
                </div>
              </div>
            </div>

            <dl className="mx-auto mt-6 grid max-w-xl grid-cols-3 gap-3 text-left">
              {[
                ["Role", "Design + build: schema, interaction, config, validation"],
                ["Timeline", "Shipped to npm · iterated in harness"],
                ["Scope", "Palette UI · map format · hybrid brain"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-black/8 bg-white p-3.5">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-black/40">{k}</dt>
                  <dd className="mt-1 text-[13px] leading-snug text-black/70">{v}</dd>
                </div>
              ))}
            </dl>
          </header>

          <section data-pointery="case-study-overview" className={card + " mt-4 scroll-mt-6"}>
      <p className={eyebrow}>Overview</p>
            <h2 className={h2} id="overview">Users don&apos;t browse, they ask</h2>
            <p className={body}>
              SaaS users type “where is export?” or “how do I invite?” — search finds docs,
              onboarding tours rot after one redesign. I framed it as an indexing problem:
              index stable UI elements at ship time, resolve live instances at ask time.
            </p>
            <Trio
              items={[
                ["Map-first", "Stable anchors beat page scans — ~40 entries cover the whole app."],
                ["Local-first brain", "Deterministic answers before any model is called."],
                ["Ships without me", "The agent maps, the checker guards, wiring is ~10 lines."],
              ]}
            />
          </section>

          <section data-pointery="case-study-solution" className={card + " mt-4 scroll-mt-6"}>
      <p className={eyebrow}>Solution</p>
            <h2 className={h2} id="solution">Introducing Pointery: the palette that takes you there</h2>
            <p className={body}>
              A pin-and-palette wearable for your SaaS — one shortcut, one input, one
              take-me-there. It pulses the button when it&apos;s here, navigates then pulses
              when it isn&apos;t, walks multi-step flows, and runs allowlisted actions after
              confirmation.
            </p>
            <LoopDiagram />
          </section>

          <section data-pointery="case-study-flows" className={card + " mt-4 scroll-mt-6"}>
      <p className={eyebrow}>Core flows</p>
            <h2 className={h2} id="flows">Four verbs, one toast</h2>
            <p className={body}>
              Every ask resolves to exactly one verb. The palette closes instantly; the page
              is the feedback. Guide open, Next, and Back stay silent — the step card is the
              feedback — so there is exactly one toast per ask.
            </p>
            <Trio
              items={[
                ["Spot", "Pulse the element in place (~50ms delay). “It is here.”"],
                ["Go", "Navigate, wait ~450ms, then pulse. “Taking you there.”"],
                ["Guide + action", "Step card with Next/Back · confirm dialog when confirm:true."],
              ]}
            />
          </section>

          <section data-pointery="case-study-research" className={card + " mt-4 scroll-mt-6"}>
      <p className={eyebrow}>Research</p>
            <h2 className={h2} id="research">Docs don&apos;t click buttons</h2>
            <p className={body}>
              I inventoried where in-app help actually fails: search answers but never moves
              you, tours narrate but break on redesign, chatbots explain but can&apos;t act.
              The gap was always the last mile — from words to the element. So the map holds
              identity + purpose + place only, and live data stays out of it.
            </p>
            <Trio
              items={[
                ["Lexical, not vectors", "At ~40 entries determinism beats embeddings — scoring over id + label + for + aliases wins."],
                ["No live data", "$20,400 and per-row ids were deleted; tables use rows:true and runtime filter."],
                ["BYOK + zero telemetry", "The LLM call stays server-side on the customer's key. No calls to us, no data to us."],
              ]}
            />
          </section>

          <section data-pointery="case-study-directions" className={card + " mt-4 scroll-mt-6"}>
      <p className={eyebrow}>Exploring directions</p>
            <h2 className={h2} id="directions">Full-LLM, full-local, or hybrid?</h2>
            <p className={body}>
              Three directions went on the table. Full-LLM answered paraphrase beautifully and
              cost tokens on every “where is export?”. Full-local was free and deterministic
              but died on paraphrase and row-search. The hybrid won: pins and local scoring
              answer the head queries for 0 tokens, the model only sees the top slice on a miss.
            </p>
            <BrainDiagram />
          </section>

          <section data-pointery="case-study-testing" className={card + " mt-4 scroll-mt-6"}>
      <p className={eyebrow}>Prototyping and testing</p>
            <h2 className={h2} id="testing">A golden set, kept honest</h2>
            <p className={body}>
              20 queries run against the resolver: 59/60 hits — explicitly a rigged head-query
              set, never quoted without that caveat. Local covers where/how/do navigation; the
              model covers paraphrase, <code>filter</code> row-search (“where is the Acme deal?”
              pulses the matching row), answers, and multi-intent plans.
            </p>
            <SchemaDiagram />
          </section>

          <section data-pointery="case-study-decisions" className={card + " mt-4 scroll-mt-6"}>
      <p className={eyebrow}>Design decisions</p>
            <h2 className={h2} id="decisions">Take me there beats tell me</h2>
            <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-black/60">
              <li><strong className="text-black">Insight 1 — recall, not reliving.</strong> Users want the element, not an explanation. So <code>spot/go</code> outrank <code>answer</code> whenever an anchor exists.</li>
              <li><strong className="text-black">Insight 2 — free first.</strong> Pins (Tier 0) → local scoring → LLM slice (8/3/3, never the whole file) → sanitize + guard + 5-min cache.</li>
              <li><strong className="text-black">Insight 3 — fail safe.</strong> Model output is untrusted text; the map is an allowlist. <code>confirm</code> is re-echoed from the map, blocked actions fall through to navigation, no key fails closed with 503 instead of guessing.</li>
            </ul>
          </section>

          <section data-pointery="case-study-constraints" className={card + " mt-4 scroll-mt-6"}>
      <p className={eyebrow}>Constraints</p>
            <h2 className={h2} id="constraints">Lightweight isn&apos;t possible — yet it shipped anyway</h2>
            <p className={body}>
              Token budget, bundle budget, and timing budget all bit at once. The answers: cap
              the LLM&apos;s view (counts, not tokens, at this size), cap the bundle (zero new
              dependencies — the palette, resolver, and checker ship in the package), and cap
              the motion (single trigger, Esc always exits in 160ms, instant under
              reduced-motion, per-page routes so docs and demo feel different).
            </p>
            <MakerDiagram />
            <ul className="mt-5 space-y-2.5 text-[15px] leading-relaxed text-black/60">
              <li>15 empty states inventoried — blank submit, hanging ask (30s abort → <code>ASK_TIMEOUT</code>), non-JSON (<code>ASK_BAD_RESPONSE</code>), dead anchor (<code>pointery:missing</code> toast, dev-only console line).</li>
              <li>Error contract: <code>{"{error: CODE, answer: sentence}"}</code> with a support lookup table (NOT_CONFIGURED / UNAUTHORIZED / RATE_LIMITED / UPSTREAM / UNREACHABLE).</li>
            </ul>
          </section>

          <section data-pointery="case-study-reflection" className={card + " mt-4 scroll-mt-6"}>
      <p className={eyebrow}>Reflection</p>
            <h2 className={h2} id="reflection">The map is the product</h2>
            <p className={body}>
              Published to npm (tsc build, subpath imports, zero new deps). What I learned:
              social signals matter — a pulse in front of a teammate is a statement, so
              confirmation and toast copy were designed to be read over a shoulder. And think
              in systems — the palette is nothing without the map, the checker, and the
              config that lets each page feel native.
            </p>
            <p className={body}>
              Next: <code>ask-cases.json</code> in CI, production <code>{"{}"}</code> miss-logs
              feeding back into entries, role-ranked retrieval, token caps instead of count caps.
            </p>
            <p className="mt-5 flex flex-wrap gap-3">
              <CopyButton value="Run npx pointery in this app and initialize with the prompt in POINTERY_PROMPT.md." label="Copy prompt to get started" className="h-auto! rounded-lg! border-0! bg-[#235789]! px-4! py-2! text-sm! font-medium! text-white! shadow-none! hover:bg-[#1b456e]!" />
              <Link href="/docs" className="inline-flex items-center rounded-lg border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:bg-black/[0.03]">Read the docs →</Link>
            </p>
          </section>
        </main>
      </div>

      <footer className="border-t border-black/8 px-6 py-6">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between text-sm text-black/50">
          <span>© Pointery · MIT</span>
          <span className="flex items-center gap-4">
            <Link href="/docs" className="hover:text-black">Docs</Link>
            <Link href="/" className="hover:text-black">Home</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
