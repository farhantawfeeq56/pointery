import Image from "next/image";
import Link from "next/link";
import { isDemoEnabled } from "@/lib/demo";
import { CopyCmd } from "./copy-cmd";
import { FlowTabs, type FlowTab } from "./flow-tabs";

// Sourced from the codebase, not from app/page.tsx:
// names + counts from pointery.context.json, behavior from
// packages/pointery/src/{types,resolver,server}.ts, wiring from
// app/api/ask/route.ts, setup from POINTERY_PROMPT.md + bin/pointery.js.
// Layout mirrors clay.com: utility nav (See status / Open demo / Get started),
// H1 + sub + "or install directly with" terminal row + coding-agent line,
// bordered product frame, "what do you want to build" prompt box, tabbed
// flows ("engineers build on …"), eyebrow-led pillars with fact cards,
// metric band, dark wire-up block, column footer.
// No data-pointery ids on purpose: marketing pages carry no anchors,
// so `init --check` stays clean.
const FLOWS: FlowTab[] = [
  {
    id: "invite-teammate",
    title: "Invite a teammate",
    aliases: ["invite", "inviting", "how do I invite"],
    steps: [
      { label: "Contacts", page: "/demo/contacts", button: false },
      { label: "Invite teammate", page: "/demo/contacts", button: true },
    ],
  },
  {
    id: "export-pipeline",
    title: "Export your pipeline",
    aliases: ["export", "csv", "where is export"],
    steps: [
      { label: "Pipeline", page: "/demo/pipeline", button: false },
      { label: "Export", page: "/demo/pipeline", button: true },
    ],
  },
  {
    id: "close-deal",
    title: "Close a deal",
    aliases: ["close", "closing", "won"],
    steps: [
      { label: "Pipeline", page: "/demo/pipeline", button: false },
      { label: "Pipeline table", page: "/demo/pipeline", button: false },
    ],
  },
  {
    id: "tidy-tasks",
    title: "Tidy up your tasks",
    aliases: ["clean up tasks"],
    steps: [
      { label: "Dashboard", page: "/demo", button: false },
      { label: "Clear completed", page: "/demo", button: true },
    ],
  },
  {
    id: "rename-workspace",
    title: "Rename the workspace",
    aliases: ["rename"],
    steps: [
      { label: "Settings", page: "/demo/settings", button: false },
      { label: "Workspace name", page: "/demo/settings", button: false },
    ],
  },
];

const PROMPT_EXAMPLES = [
  "Where is export?",
  "How do I invite a teammate?",
  "Show me the pipeline table",
  "Where is the Acme deal?",
  "Walk me through closing a deal",
];

const MAP_CARDS = [
  { id: "export-button", label: "Export", for: "Downloads the pipeline as CSV", page: "/demo/pipeline" },
  { id: "invite-button", label: "Invite teammate", for: "Sends an email invite", page: "/demo/contacts" },
  { id: "pipeline-table", label: "Pipeline table", for: "Deal rows in the pipeline · rows:true", page: "/demo/pipeline" },
  { id: "tasks-list", label: "Tasks", for: "To-do items and due dates · rows:true", page: "/demo" },
  { id: "stage-filter", label: "Filter by stage", for: "Narrows deals to one stage", page: "/demo/pipeline" },
  { id: "search-contacts", label: "Search contacts", for: "Filters people by name", page: "/demo/contacts" },
];

const BRAIN_CARDS = [
  {
    t: "Pins first — 0 tokens",
    d: "“where is export” and “how do I invite” are curated fast-paths: strict-phrase matches served locally with no model call, before generic scoring runs.",
  },
  {
    t: "Generic scoring — still 0 tokens",
    d: "Everything else scores against id words + label + for + aliases with a same-page boost. A confident hit returns at once. Fast, free, no key spend.",
  },
  {
    t: "Your model — only on a miss",
    d: "A local miss forwards { query, candidates, page } — the top-ranked slice, never the whole file — to your endpoint. OpenAI-compatible by default; Anthropic and Gemini wires auto-detected from the host.",
  },
];

const GUARD_CARDS = [
  {
    t: "Sanitized like untrusted input",
    d: "Unknown spots, actions, guides and pages are dropped. Guide wording is rebuilt from flow labels — the model picks anchors, never prose.",
  },
  {
    t: "Blocked lands, not dies",
    d: "The UI default allowActions is []. A blocked action keeps its spot/go/guide and toasts “needs approval — taking you there instead”.",
  },
  {
    t: "Rows can’t leak records",
    d: "Filter text survives only beside a rows:true spot, trimmed to 80 chars. Per-record ids can never come back from the server.",
  },
];

const STATS: Array<[string, string]> = [
  ["19", "anchors indexed"],
  ["5", "flows that generate guides"],
  ["4", "actions allowlisted"],
  ["0", "bytes sent to Pointery"],
];

const ROUTE_SNIPPET = `import { createAskHandler } from "pointery/server";

export const POST = createAskHandler(context, {
  llm: { url, key, model },       // yours — required, 503 without it
  allowActions: ["export-pipeline"],
  retrieve: brain.retrieve,       // top-K slice caps (5/2/2, combos 8/3/3)
  limits: brain.limits,           // queryMax 200 chars, planMax 4 steps
  cache: brain.cache,             // LLM responses, 5 min / 200 entries
  guard: (query, local) => null,  // short-circuit hook (prod demo block lives here)
});`;

function LogoMark({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 32 32"
      fill="none"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" />
    </svg>
  );
}

export default function LandingVariantOne() {
  const demo = isDemoEnabled();
  return (
    <div className="clay-ground">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font -- Figtree shared with /pointery settings */}
      <link
        href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        .pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}
        agentation-toolbar{display:none!important} /* dev feedback toolbar floats over the nav CTA; prod renders nothing anyway */
        .clay-ground { background: #FDFFFC; color: #020100; font-family: "Figtree", ui-monospace, system-ui, sans-serif; }
        .clay-ground code, .clay-ground kbd { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
        .clay-wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
        .clay-nav { position: sticky; top: 0; z-index: 20; background: rgba(253,255,252,.92); backdrop-filter: blur(12px); border-bottom: 1px solid #E5E5E2; }
        .clay-nav-in { max-width: 1120px; margin: 0 auto; padding: 0 24px; height: 64px; display: flex; align-items: center; gap: 8px; }
        .clay-brand { display: flex; align-items: center; gap: 8px; color: #020100; text-decoration: none; font-weight: 700; font-size: 17px; letter-spacing: -0.01em; }
        .clay-links { display: flex; gap: 2px; margin: 0 auto; }
        .clay-links a { color: #666663; text-decoration: none; font-size: 14px; font-weight: 500; padding: 8px 12px; border-radius: 999px; }
        .clay-links a:hover { color: #020100; background: #F2F2EF; }
        .clay-cta { display: flex; align-items: center; gap: 10px; margin-left: auto; }
        .clay-login { color: #020100; text-decoration: none; font-size: 14px; font-weight: 500; padding: 8px 10px; white-space: nowrap; }
        .clay-login:hover { text-decoration: underline; text-underline-offset: 4px; text-decoration-color: #F1D302; text-decoration-thickness: 2px; }
        .clay-btn { display: inline-block; text-decoration: none; font-size: 14px; font-weight: 600; padding: 10px 20px; border-radius: 999px; border: 1px solid transparent; cursor: pointer; white-space: nowrap; }
        .clay-btn-dark { background: #020100; color: #FDFFFC; }
        .clay-btn-dark:hover { background: #235789; }
        .clay-btn-line { border-color: #E5E5E2; color: #020100; background: #FDFFFC; }
        .clay-btn-line:hover { background: #F2F2EF; }
        .clay-hero { text-align: center; padding: 72px 0 0; }
        .clay-h1 { font-weight: 700; letter-spacing: -0.03em; line-height: 1.0; font-size: clamp(48px, 6.4vw, 84px); margin: 0 auto; max-width: 14ch; }
        .clay-sub { margin: 22px auto 0; max-width: 60ch; font-size: 17px; line-height: 1.65; color: #666663; }
        .clay-sub strong { color: #020100; }
        .clay-install-label { margin: 34px 0 0; font-size: 13.5px; color: #666663; }
        .clay-install { margin: 12px auto 0; display: flex; align-items: center; gap: 10px; justify-content: space-between; max-width: 560px; border: 1px solid #E5E5E2; border-radius: 14px; background: #020100; color: #FDFFFC; padding: 8px 8px 8px 18px; }
        .clay-install code { font-size: 14px; }
        .clay-install code span { color: #F1D302; }
        .clay-agent-line { margin-top: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; color: #666663; }
        .clay-agent-line a { color: #235789; font-weight: 600; }
        .clay-trust { margin-top: 26px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; color: #666663; }
        .clay-frame { margin-top: 40px; border: 1px solid #E5E5E2; border-radius: 14px; overflow: hidden; background: #FDFFFC; box-shadow: 0 24px 64px -24px rgba(2,1,0,.18), 0 2px 8px rgba(2,1,0,.06); }
        .clay-frame-bar { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #E5E5E2; }
        .clay-dots { display: flex; gap: 6px; }
        .clay-dots span { width: 10px; height: 10px; border-radius: 999px; display: block; }
        .clay-path { flex: 1; text-align: center; font-size: 12px; color: #666663; }
        .clay-sec { padding: 88px 0 0; }
        .clay-eyebrow { font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: #235789; font-weight: 600; }
        .clay-h2 { font-weight: 700; letter-spacing: -0.025em; line-height: 1.05; font-size: clamp(30px, 3.6vw, 48px); margin: 12px 0 0; max-width: 22ch; }
        .clay-h2.center, .clay-lede.center, .clay-eyebrow.center { text-align: center; margin-left: auto; margin-right: auto; }
        .clay-lede { margin-top: 14px; font-size: 16px; line-height: 1.65; color: #666663; max-width: 66ch; }
        .clay-lede code { font-size: 13.5px; color: #020100; background: #F2F2EF; border-radius: 4px; padding: 1px 5px; }
        .clay-grid-3 { margin-top: 32px; display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 14px; }
        .clay-grid-2 { margin-top: 32px; display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 14px; }
        .clay-card { background: #FDFFFC; border: 1px solid #E5E5E2; border-radius: 14px; padding: 24px; }
        .clay-card:hover { border-color: #235789; }
        .clay-card .mono-id { font-size: 12.5px; color: #235789; background: #ECF2F3; border-radius: 4px; padding: 2px 7px; display: inline-block; }
        .clay-card h3 { font-size: 17px; font-weight: 700; margin-top: 10px; }
        .clay-card .for { margin-top: 6px; font-size: 13.5px; line-height: 1.6; color: #666663; }
        .clay-card .page { margin-top: 12px; font-size: 12px; color: #666663; }
        .clay-card p.body { margin-top: 8px; font-size: 14px; line-height: 1.65; color: #666663; }
        .clay-card code { font-size: 12.5px; color: #020100; background: #F2F2EF; border-radius: 4px; padding: 1px 5px; }
        .ft-bar { margin-top: 32px; display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
        .ft-tab { border: 1px solid #E5E5E2; background: #FDFFFC; color: #666663; border-radius: 999px; padding: 9px 18px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: inherit; }
        .ft-tab:hover { border-color: #235789; color: #020100; }
        .ft-tab.on { background: #020100; border-color: #020100; color: #FDFFFC; }
        .ft-panel { margin: 16px auto 0; max-width: 640px; border: 1px solid #E5E5E2; border-radius: 14px; background: #F2F2EF; padding: 28px 32px; text-align: left; }
        .ft-aliases { font-size: 12.5px; color: #666663; margin: 0; }
        .ft-steps { list-style: none; margin: 16px 0 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
        .ft-steps li { display: flex; gap: 14px; align-items: baseline; background: #FDFFFC; border: 1px solid #E5E5E2; border-radius: 10px; padding: 12px 16px; }
        .ft-n { font-size: 12px; color: #235789; }
        .ft-steps b { font-size: 15px; }
        .ft-steps code { margin-left: 10px; font-size: 12px; color: #666663; }
        .ft-hint { margin: 14px 0 0; font-size: 12.5px; color: #666663; }
        .clay-askbox { margin-top: 32px; border: 1px solid #E5E5E2; border-radius: 14px; background: #FDFFFC; box-shadow: 0 12px 32px -16px rgba(2,1,0,.15); overflow: hidden; text-align: left; }
        .clay-askbox-fake { padding: 16px 20px; font-size: 15px; color: #666663; border-bottom: 1px solid #E5E5E2; }
        .clay-askbox-fake b { color: #020100; font-weight: 500; }
        .clay-askbox-chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 16px 20px; }
        .clay-askbox-chips a { border: 1px solid #E5E5E2; background: #F2F2EF; border-radius: 999px; padding: 7px 15px; font-size: 13px; font-weight: 500; color: #020100; text-decoration: none; }
        .clay-askbox-chips a:hover { border-color: #235789; background: #ECF2F3; color: #235789; }
        .clay-askbox-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 20px; border-top: 1px solid #E5E5E2; flex-wrap: wrap; }
        .clay-askbox-foot span { font-size: 12.5px; color: #666663; }
        .clay-stats { margin-top: 32px; display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 14px; }
        .clay-stat { border-top: 2px solid #020100; padding-top: 14px; text-align: left; }
        .clay-stat b { display: block; font-size: clamp(34px, 4vw, 52px); font-weight: 700; letter-spacing: -0.03em; }
        .clay-stat span { font-size: 13.5px; color: #666663; }
        .clay-dark { margin-top: 88px; background: #020100; color: #FDFFFC; border-radius: 14px; padding: 56px; }
        .clay-dark .clay-eyebrow { color: #F1D302; }
        .clay-dark .clay-h2 { color: #FDFFFC; }
        .clay-dark .clay-lede { color: rgba(253,255,252,.72); }
        .clay-dark .clay-lede code { background: rgba(253,255,252,.12); color: #F1D302; }
        .clay-code { margin-top: 24px; background: #0A141C; border: 1px solid rgba(253,255,252,.14); border-radius: 14px; padding: 24px; overflow-x: auto; }
        .clay-code p { font-size: 11.5px; letter-spacing: .1em; text-transform: uppercase; color: rgba(253,255,252,.5); margin: 0 0 12px; }
        .clay-code pre { font-size: 13px; line-height: 1.75; color: #FDFFFC; white-space: pre-wrap; margin: 0; }
        .clay-dark-cmds { margin-top: 24px; display: flex; gap: 10px; flex-wrap: wrap; }
        .clay-copy { display: inline-flex; align-items: center; gap: 8px; background: #FDFFFC; border: 1px dashed #E5E5E2; border-radius: 8px; color: #020100; font-size: 12.5px; padding: 6px 10px; cursor: pointer; }
        .clay-copy:hover { border-color: #235789; }
        .clay-copy-state { color: #235789; min-width: 44px; text-align: left; }
        .clay-dark .clay-copy { background: transparent; border-color: rgba(253,255,252,.35); color: #FDFFFC; }
        .clay-dark .clay-copy:hover { border-color: #F1D302; }
        .clay-dark .clay-copy-state { color: #F1D302; }
        .clay-note { margin-top: 88px; border: 1px solid #E5E5E2; border-left: 4px solid #F1D302; border-radius: 14px; background: #F2F2EF; padding: 32px 36px; }
        .clay-note p { font-size: clamp(18px, 2vw, 23px); line-height: 1.5; font-weight: 500; letter-spacing: -0.01em; margin: 0; }
        .clay-note cite { display: block; margin-top: 12px; font-style: normal; font-size: 12.5px; color: #666663; }
        .clay-final { text-align: center; padding: 104px 0 96px; }
        .clay-final .clay-h2 { margin-left: auto; margin-right: auto; }
        .clay-hero-cta { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 32px; align-items: center; }
        .clay-hero-cta .clay-btn { padding: 13px 28px; font-size: 15px; }
        .clay-foot { border-top: 1px solid #E5E5E2; padding: 40px 0; display: grid; grid-template-columns: 1.2fr repeat(3, minmax(0,1fr)); gap: 28px; }
        .clay-foot h4 { margin: 0 0 12px; font-size: 11.5px; letter-spacing: .12em; text-transform: uppercase; color: #666663; font-weight: 600; }
        .clay-foot a { display: block; color: #020100; text-decoration: none; font-size: 14px; font-weight: 500; padding: 4px 0; width: fit-content; }
        .clay-foot a:hover { text-decoration: underline; text-underline-offset: 4px; text-decoration-color: #F1D302; text-decoration-thickness: 2px; }
        .clay-foot-brand p { margin: 12px 0 0; font-size: 13px; line-height: 1.6; color: #666663; max-width: 30ch; }
        .clay-bottom { border-top: 1px solid #E5E5E2; padding: 20px 0 40px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 12.5px; color: #666663; }
        .clay-bottom a { color: #020100; margin-left: 16px; font-weight: 500; }
        @media (max-width: 900px) {
          .clay-links, .clay-login { display: none; }
          .clay-hero { padding-top: 56px; }
          .clay-grid-3, .clay-grid-2, .clay-stats { grid-template-columns: 1fr 1fr; }
          .clay-dark { padding: 36px 24px; }
          .clay-note { padding: 28px 24px; }
          .clay-sec { padding-top: 64px; }
          .clay-foot { grid-template-columns: 1fr 1fr; }
          .clay-install { margin-left: 0; margin-right: 0; }
        }
      `}</style>

      <header className="clay-nav" aria-label="Site">
        <div className="clay-nav-in">
          <Link href="/landing-variant/1" className="clay-brand" aria-label="Pointery home">
            <LogoMark color="#235789" />
            Pointery
          </Link>
          <nav className="clay-links" aria-label="Main">
            <Link href="#map">Map</Link>
            <Link href="#brain">Brain</Link>
            <Link href="#guards">Guardrails</Link>
            <Link href="#wire">Wire up</Link>
          </nav>
          <div className="clay-cta">
            <Link href="/pointery" className="clay-login">
              See status
            </Link>
            {demo && (
              <Link href="/demo" className="clay-btn clay-btn-line">
                Open demo
              </Link>
            )}
            <Link href="#wire" className="clay-btn clay-btn-dark">
              Get started →
            </Link>
          </div>
        </div>
      </header>

      <div className="clay-wrap">
        <section className="clay-hero" aria-label="Intro">
          <h1 className="clay-h1">Build systems that take users there.</h1>
          <p className="clay-sub">
            Infrastructure to <strong>find anything, walk any flow, and run allowlisted actions</strong> —
            inside your own app. The palette posts to <strong>your</strong> endpoint, your model
            answers on a miss, and nothing calls home to us.
          </p>
          <p className="clay-install-label">or install directly with</p>
          <div className="clay-install">
            <code>
              <span>$</span> npx pointery init
            </code>
            <CopyCmd text="npx pointery init" />
          </div>
          <p className="clay-agent-line">
            Paste <a href="#wire">POINTERY_PROMPT.md</a> in your coding agent — it maps your app for you.
          </p>
          <p className="clay-trust">Self-hosted · MIT · bring your own key · no data to us</p>

          <div className="clay-frame" aria-label="Product preview">
            <div className="clay-frame-bar">
              <span className="clay-dots" aria-hidden="true">
                <span style={{ background: "#FF5F57" }} />
                <span style={{ background: "#FEBC2E" }} />
                <span style={{ background: "#28C840" }} />
              </span>
              <span className="clay-path">/demo/pipeline — palette open</span>
              <span className="clay-path" style={{ flex: "none", border: "1px solid #E5E5E2", borderRadius: 6, padding: "3px 8px" }}>
                Ctrl K
              </span>
            </div>
            <Image
              src="/hero-mock-v2.png"
              alt="Pointery palette answering questions, walking through closing a deal, and confirming an action inside the demo CRM"
              width={5760}
              height={3600}
              priority
              style={{ display: "block", width: "100%", height: "auto" }}
            />
          </div>
        </section>

        <section className="clay-sec" aria-label="Ask box">
          <p className="clay-eyebrow center">The palette</p>
          <h2 className="clay-h2 center">What do you want to find?</h2>
          <p className="clay-lede center">
            These are the live defaults from <code>pointery.config.json</code> — the palette shows
            them as its suggestion list, per page overridable.
          </p>
          <div className="clay-askbox">
            <p className="clay-askbox-fake">
              <b>Ask</b> “where is export?” or “how do I invite?”
            </p>
            <div className="clay-askbox-chips">
              {PROMPT_EXAMPLES.map((q) => (
                demo ? (
                  <Link key={q} href="/demo/pipeline">
                    {q}
                  </Link>
                ) : (
                  <span key={q} style={{ border: "1px solid #E5E5E2", background: "#F2F2EF", borderRadius: 999, padding: "7px 15px", fontSize: 13, fontWeight: 500 }}>{q}</span>
                )
              ))}
            </div>
            <div className="clay-askbox-foot">
              <span>press Ctrl + K anywhere in the app</span>
              {demo ? (
                <Link href="/demo/pipeline" className="clay-btn clay-btn-dark" style={{ padding: "9px 18px" }}>
                  Try it live →
                </Link>
              ) : (
                <Link href="/pointery" className="clay-btn clay-btn-dark" style={{ padding: "9px 18px" }}>
                  See status →
                </Link>
              )}
            </div>
          </div>
        </section>

        <section className="clay-sec" aria-label="Flows">
          <p className="clay-eyebrow center">Flows</p>
          <h2 className="clay-h2 center">Guides your app generates, not writes.</h2>
          <p className="clay-lede center">
            A flow stores entry ids in walk order — wording is templated from labels at resolve
            time, so guides never go stale. All five from this repo’s map:
          </p>
          <FlowTabs flows={FLOWS} />
        </section>

        <section id="map" className="clay-sec" aria-label="The map">
          <p className="clay-eyebrow">Map</p>
          <h2 className="clay-h2">One index for every anchor.</h2>
          <p className="clay-lede">
            <code>pointery.context.json</code> holds identity + purpose + place — no sentences, no
            live values, no per-record ids. Six of this repo’s nineteen entries:
          </p>
          <div className="clay-grid-3">
            {MAP_CARDS.map((e) => (
              <div key={e.id} className="clay-card">
                <span className="mono-id">{e.id}</span>
                <h3>{e.label}</h3>
                <p className="for">{e.for}</p>
                <p className="page">{e.page}</p>
              </div>
            ))}
          </div>
          <div className="clay-stats" aria-label="Map stats">
            {STATS.map(([n, t]) => (
              <div key={t} className="clay-stat">
                <b>{n}</b>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="brain" className="clay-sec" aria-label="The brain">
          <p className="clay-eyebrow">Brain</p>
          <h2 className="clay-h2">Local first. Your key only on a miss.</h2>
          <p className="clay-lede">
            <code>createAskHandler</code> resolves locally before spending a token. Combo queries
            (“…and then…”) become plans of up to 4 templated steps.
          </p>
          <div className="clay-grid-3">
            {BRAIN_CARDS.map((s) => (
              <div key={s.t} className="clay-card">
                <h3>{s.t}</h3>
                <p className="body">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="guards" className="clay-sec" aria-label="Guardrails">
          <p className="clay-eyebrow">Guardrails</p>
          <h2 className="clay-h2">Resolver output is untrusted text. Treated that way.</h2>
          <div className="clay-grid-3">
            {GUARD_CARDS.map((s) => (
              <div key={s.t} className="clay-card">
                <h3>{s.t}</h3>
                <p className="body">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="wire" className="clay-dark" aria-label="Wire up">
          <p className="clay-eyebrow">Wire up</p>
          <h2 className="clay-h2">Your endpoint, your key, your data.</h2>
          <p className="clay-lede">
            One command drops the starter — context, config, map-maker prompt, agent-file sync
            block. Mount the palette through a client wrapper gated off marketing pages, ship the
            ask route, tune <code>pointery.config.json</code> against the shipped schema.{" "}
            <code>init --check</code> fails both ways on drift; <code>config --validate</code>{" "}
            checks the config.
          </p>
          <div className="clay-dark-cmds">
            <CopyCmd text="npx pointery init" />
            <CopyCmd text="npx pointery init --check" />
            <CopyCmd text="npx pointery config --validate" />
          </div>
          <div className="clay-code">
            <p>app/api/ask/route.ts — generalized from this repo’s own route</p>
            <pre>{ROUTE_SNIPPET}</pre>
          </div>
        </section>

        <aside className="clay-note" aria-label="About the demo">
          <p>
            The CRM on this site — dashboard, pipeline, contacts, tasks — is just the demo that
            proves the kit. It 404s in production unless POINTERY_DEMO=1. Pointery itself is the
            palette, the guides, and the guardrails above.
          </p>
          <cite>{demo ? "Open /demo and press Ctrl+K to feel it." : "Dev-only demo is off in this environment."}</cite>
        </aside>

        <section className="clay-final" aria-label="Get started">
          <p className="clay-eyebrow center">Get started</p>
          <h2 className="clay-h2 center">Turn your users’ questions into answers today.</h2>
          <div className="clay-hero-cta">
            <span>
              <CopyCmd text="npx pointery init" />
            </span>
            {demo ? (
              <Link href="/demo" className="clay-btn clay-btn-dark">
                Open the live demo →
              </Link>
            ) : (
              <Link href="/pointery" className="clay-btn clay-btn-dark">
                Open settings →
              </Link>
            )}
          </div>
        </section>

        <footer className="clay-foot">
          <div className="clay-foot-brand">
            <Link href="/landing-variant/1" className="clay-brand" aria-label="Pointery home" style={{ padding: 0 }}>
              <LogoMark color="#235789" />
              Pointery
            </Link>
            <p>Ask anything in-app — palette, guides, and allowlisted actions for any SaaS.</p>
          </div>
          <div>
            <h4>Map</h4>
            <a href="#map">Entries</a>
            <a href="#map">Flows</a>
            <a href="#map">Actions</a>
            <a href="#map">Pins</a>
          </div>
          <div>
            <h4>Brain</h4>
            <a href="#brain">Local first</a>
            <a href="#brain">Your model</a>
            <a href="#guards">Guardrails</a>
          </div>
          <div>
            <h4>Setup</h4>
            <a href="#wire">npx pointery init</a>
            <a href="#wire">init --check</a>
            <a href="#wire">config --validate</a>
            <Link href="/pointery">Status</Link>
          </div>
        </footer>
        <div className="clay-bottom">
          <span>Pointery — © 2026 · self-hosted · MIT · no data to us</span>
          <span>
            <Link href="/">Main landing</Link>
            {demo && <Link href="/demo">Demo</Link>}
          </span>
        </div>
      </div>
    </div>
  );
}
