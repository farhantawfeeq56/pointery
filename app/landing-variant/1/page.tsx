"use client";

import Link from "next/link";
import { useState } from "react";

const CREAM = "#F7F4EF";
const PAPER = "#EAE5DF";
const INK = "#282624";
const PANEL = "#111010";
const BLUE = "#235789";
const RED = "#ED1C24";
const YELLOW = "#F1D302";

function Star() {
  return (
    <svg width="13" height="13" viewBox="0 0 12.73 12.73" aria-hidden="true" className="mt-1 shrink-0">
      <path
        d="M6.36304 0L7.46788 3.42516L10.5159 1.51152L9.1606 4.84552L12.7256 5.33881L9.54431 7.02164L11.9582 9.69104L8.43946 8.93528L8.57272 12.5318L6.36304 9.69104L4.15335 12.5318L4.28661 8.93528L0.767912 9.69104L3.18177 7.02164L0.000496387 5.33881L3.56547 4.84552L2.21018 1.51152L5.25819 3.42516L6.36304 0Z"
        fill={INK}
      />
    </svg>
  );
}

function CopyBtn({ text, light }: { text: string; light?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className="flex items-center gap-2 font-mono text-[15px] font-light"
      style={{ color: light ? CREAM : INK }}
    >
      <span className="underline decoration-dotted underline-offset-4">{done ? "copied ✓" : text}</span>
    </button>
  );
}

function DarkPanel({
  tabs,
  active,
  onTab,
  meta,
  children,
  foot,
}: {
  tabs: string[];
  active: string;
  onTab: (t: string) => void;
  meta?: string;
  children: React.ReactNode;
  foot?: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden border" style={{ background: PANEL, borderColor: `${CREAM}52` }}>
      <div className="flex min-h-10 items-stretch border-b" style={{ background: "#262524", borderColor: `${CREAM}24` }}>
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTab(t)}
            className="px-4 font-mono text-[11.5px] uppercase tracking-[1.15px]"
            style={{
              color: t === active ? CREAM : "#A39C92",
              background: t === active ? PANEL : "transparent",
              boxShadow: t === active ? `inset 0 -1px 0 ${YELLOW}` : "none",
              borderRight: `1px solid ${CREAM}24`,
            }}
          >
            {t}
          </button>
        ))}
        {meta && (
          <div className="ml-auto flex items-center gap-2 border-l px-4" style={{ borderColor: `${CREAM}24` }}>
            <span className="size-1.5 rounded-full" style={{ background: "#BFDFC7" }} />
            <span className="font-mono text-[11.5px] font-light" style={{ color: "#A39C92" }}>{meta}</span>
          </div>
        )}
      </div>
      <div className="px-5 py-5">{children}</div>
      {foot && (
        <div className="flex items-center justify-between gap-3 border-t px-5 py-3.5" style={{ borderColor: `${CREAM}24`, background: "#0C0B0B" }}>
          {foot}
        </div>
      )}
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <div className="mt-auto pt-10">
      {items.map((b, i) => (
        <div key={b} className="grid grid-cols-[24px_minmax(0px,1fr)] py-3" style={i ? { borderTop: `1px solid ${INK}57` } : undefined}>
          <Star />
          <div className="font-serif text-[17px] leading-[140%]" style={{ color: INK }}>{b}</div>
        </div>
      ))}
    </div>
  );
}

function CreamBlock({ title, sub, bullets }: { title: string; sub: string; bullets: string[] }) {
  return (
    <div className="relative px-6 pb-14 pl-14 pr-6 pt-7 md:px-10 md:pl-16" style={{ background: PAPER }}>
      <div className="absolute bottom-8 left-10 top-9 w-0 border-l" style={{ borderColor: INK }} />
      <div className="font-serif text-[40px] leading-[100%] tracking-tight md:text-[45px]" style={{ color: INK }}>{title}</div>
      <div className="mt-4 max-w-[340px] font-mono text-[15.5px] font-light leading-[145%]" style={{ color: INK }}>{sub}</div>
      <Bullets items={bullets} />
    </div>
  );
}

const SERIF = { fontFamily: "Georgia, 'Times New Roman', serif" } as const;

export default function LandingVariant1() {
  const [askTab, setAskTab] = useState("Find");
  const [prodTab, setProdTab] = useState("Secrets");

  return (
    <div className="min-h-screen w-full" style={{ background: CREAM, ...SERIF }}>
      <div className="mx-auto w-full max-w-[980px] px-4 pb-10">
        {/* top bar */}
        <header className="flex items-center justify-between py-5 font-mono">
          <span className="flex items-center gap-2 text-base font-semibold" style={{ color: INK, ...SERIF }}>
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" stroke={BLUE} strokeWidth="5" strokeLinecap="round" aria-hidden="true"><path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" /></svg>
            Pointery
          </span>
          <nav className="flex items-center gap-2 font-sans text-sm font-medium">
            <Link href="/demo" className="rounded-full px-4 py-2" style={{ color: INK }}>Live demo</Link>
            <Link href="/pointery" className="rounded-full px-4 py-2 text-white" style={{ background: INK }}>Settings →</Link>
          </nav>
        </header>

        {/* HERO — blue card, 62/38 split */}
        <section className="relative grid overflow-hidden md:grid-cols-[62%_minmax(0px,1fr)]" style={{ background: BLUE }}>
          <div className="absolute bottom-8 left-10 top-9 hidden w-0 border-l md:block" style={{ borderColor: CREAM }} />
          <div className="absolute bottom-8 top-9 hidden w-0 border-l md:left-[62%] md:block" style={{ borderColor: CREAM }} />
          <div className="relative py-8 pl-8 pr-10 md:pl-16">
            <h1 className="text-balance text-[52px] leading-[98%] tracking-tight md:text-[64px]" style={{ color: CREAM }}>
              Ask Anything In-App. Get Taken There.
            </h1>
          </div>
          <div className="relative flex flex-col px-8 py-8">
            <p className="max-w-[260px] font-mono text-[14.5px] font-light leading-[145%]" style={{ color: CREAM }}>
              The drop-in kit that finds the button, walks the steps, and runs the action.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Link href="/demo" className="inline-flex h-10 items-center px-4 font-mono text-[14.5px] font-light text-white" style={{ background: INK }}>
                Try the live demo
              </Link>
              <CopyBtn text="npx pointery init" light />
            </div>
          </div>
          <span className="absolute right-2 top-9 h-0 w-4 border-t" style={{ borderColor: CREAM }} />
          <span className="absolute bottom-8 right-2 h-0 w-4 border-t" style={{ borderColor: CREAM }} />
        </section>

        {/* PANEL 1 — the loop, overlapping */}
        <div className="-mt-1 ml-4 mr-0 md:ml-6">
          <DarkPanel
            tabs={["Ask", "Guides", "Actions"]}
            active={askTab}
            onTab={setAskTab}
            meta="resolver · keyword first"
            foot={
              <>
                <span className="font-mono text-[13px] font-light" style={{ color: CREAM }}>+ New pin</span>
                <span className="font-mono text-[10.5px] uppercase tracking-[1.05px]" style={{ color: "#A39C92" }}>19 anchors · 5 guides · $0 LLM on hit</span>
              </>
            }
          >
            {askTab === "Ask" && (
              <div className="font-mono text-[13px] font-light leading-[170%]" style={{ color: CREAM }}>
                <div className="border px-3.5 py-3" style={{ background: "#0C0B0B", borderColor: `${CREAM}24` }}>
                  <span style={{ color: "#A39C92" }}>&gt; </span>where is export?
                </div>
                <div className="mt-3 space-y-0 border-t" style={{ borderColor: `${CREAM}24` }}>
                  {[
                    ["spot", "pipeline-export · pulses the button"],
                    ["go", "/demo/pipeline · navigates there"],
                    ["action", "export-pipeline · allowlisted, no confirm"],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[70px_minmax(0px,1fr)] items-center gap-3 border-b py-2.5" style={{ borderColor: `${CREAM}24` }}>
                      <span className="text-[11px] uppercase tracking-[1px]" style={{ color: YELLOW }}>{k}</span>
                      <span style={{ color: CREAM }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {askTab === "Guides" && (
              <div className="font-mono text-[13px] font-light leading-[170%]" style={{ color: CREAM }}>
                <div className="border px-3.5 py-3" style={{ background: "#0C0B0B", borderColor: `${CREAM}24` }}>
                  <span style={{ color: "#A39C92" }}>&gt; </span>walk me through closing a deal
                </div>
                <div className="mt-3 flex items-center justify-between border px-3.5 py-3" style={{ borderColor: `${CREAM}52` }}>
                  <span>Step 2 of 4 — open the Acme row</span>
                  <span className="flex gap-2">
                    <span className="border px-2.5 py-1" style={{ borderColor: `${CREAM}52`, color: "#A39C92" }}>Back</span>
                    <span className="px-2.5 py-1" style={{ background: CREAM, color: PANEL }}>Next</span>
                  </span>
                </div>
              </div>
            )}
            {askTab === "Actions" && (
              <div className="font-mono text-[13px] font-light leading-[170%]" style={{ color: CREAM }}>
                <div className="border px-3.5 py-3" style={{ background: "#0C0B0B", borderColor: `${CREAM}24` }}>
                  <span style={{ color: "#A39C92" }}>$ </span>mark Acme as Won
                  <span style={{ color: RED }}> · confirm first — destructive</span>
                </div>
                <div className="mt-3 border px-3.5 py-3" style={{ borderColor: `${CREAM}52` }}>
                  Blocked unless allowlisted. <span style={{ color: "#A39C92" }}>Default allowActions: []</span>
                </div>
              </div>
            )}
            <div className="mt-4 border px-3.5 py-3 font-mono text-[12px] font-light leading-[170%]" style={{ background: "#0C0B0B", borderColor: `${CREAM}24`, color: CREAM }}>
              <span style={{ color: "#A39C92" }}>$</span> npx pointery init --check<br />
              <span style={{ color: "#BFDFC7" }}>✓ 19 anchors, 5 guides, 4 actions — all real selectors</span>
            </div>
          </DarkPanel>
        </div>

        {/* BLOCK 1 */}
        <section className="mt-6">
          <CreamBlock
            title="It's Just a Palette."
            sub="Actually, it's the whole loop — type, resolve, take them there."
            bullets={[
              "Palette, toast, and pulse on stable data-pointery ids.",
              "Type → resolver → { spot, go, action }. Nothing else to wire.",
              "Actions are allowlisted — blocked by default, confirm where it matters.",
            ]}
          />
        </section>

        {/* BLOCK 2 */}
        <section className="mt-6">
          <CreamBlock
            title="It's Prod for Your SaaS."
            sub="Your key, your data. Nothing calls home — the LLM stays server-side."
            bullets={[
              "BYOK in /api/ask — OpenAI-compatible, key never leaves your route.",
              "Keyword fast-path answers first. LLM only on a miss, fails closed without a key.",
              "Scores generic queries, pins answer golden phrases instantly.",
            ]}
          />
          <div className="-mt-9 ml-4 mr-0 md:ml-6">
            <DarkPanel
              tabs={["Find", "Walk", "Answer"]}
              active={prodTab === "Secrets" ? "Walk" : prodTab}
              onTab={(t) => setProdTab(t === "Walk" ? "Secrets" : t)}
              meta="your endpoint · /api/ask"
            >
              <div className="grid items-center gap-2 font-mono md:grid-cols-[1fr_64px_1.15fr_64px_1fr]" style={{ color: CREAM }}>
                <div className="border px-2 py-3 text-center" style={{ borderColor: `${CREAM}52` }}>
                  <div className="text-[16px] font-bold" style={SERIF}>You</div>
                  <div className="text-[11px] font-light" style={{ color: "#A39C92" }}>type a question</div>
                </div>
                <div className="text-center text-[10px]" style={{ color: "#A39C92" }}>POST</div>
                <div className="border bg-white/[0.06] px-2 py-3 text-center" style={{ borderColor: `${CREAM}52` }}>
                  <div className="text-[16px] font-bold" style={SERIF}>/api/ask</div>
                  <div className="text-[11px] font-light" style={{ color: "#A39C92" }}>your route, your key</div>
                </div>
                <div className="text-center text-[10px]" style={{ color: "#A39C92" }}>spot+go</div>
                <div className="border px-2 py-3 text-center" style={{ borderColor: `${CREAM}52` }}>
                  <div className="text-[16px] font-bold" style={SERIF}>The button</div>
                  <div className="text-[11px] font-light" style={{ color: "#A39C92" }}>pulses, navigates</div>
                </div>
              </div>
              <div className="mt-4 border px-3.5 py-3 font-mono text-[12px] font-light leading-[170%]" style={{ background: "#0C0B0B", borderColor: `${CREAM}24`, color: CREAM }}>
                <span style={{ color: "#A39C92" }}>POST</span> /api/ask <span style={{ color: "#A39C92" }}>{"{ query, context }"}</span><br />
                <span style={{ color: "#A39C92" }}>→</span> {"{ spot: \"pipeline-export\", go: \"/demo/pipeline\" }"}
              </div>
            </DarkPanel>
          </div>
        </section>

        {/* BLOCK 3 */}
        <section className="mt-6">
          <CreamBlock
            title="Don't Settle for Dead Docs."
            sub="Real UI, not screenshots — guides walk real steps, rows really pulse."
            bullets={[
              "Guides walk Next/Back through real steps, combo queries become plans.",
              "\"Where is the Acme deal?\" pulses the matching row — runtime, no per-record ids.",
              "Mount once in layout.tsx. Ten lines, then your agent keeps the map fresh.",
            ]}
          />
        </section>

        {/* FOOTER — red card */}
        <section className="relative mt-6 overflow-hidden px-8 py-12 md:px-16" style={{ background: RED }}>
          <div className="absolute bottom-8 left-10 top-9 hidden w-0 border-l md:block" style={{ borderColor: CREAM }} />
          <h2 className="max-w-[560px] text-balance text-[44px] leading-[98%] tracking-tight md:text-[56px]" style={{ color: CREAM }}>
            Friends Don&apos;t Make Users Hunt.
          </h2>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/demo" className="inline-flex h-10 items-center px-4 font-mono text-[14.5px] font-light text-white" style={{ background: INK }}>
              Try the live demo
            </Link>
            <CopyBtn text="npx pointery init" light />
          </div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[11px] uppercase tracking-[0.88px]" style={{ color: CREAM }}>
            <span>© 2026 Pointery</span>
            <Link href="/pointery" className="underline decoration-dotted underline-offset-4">Settings</Link>
            <Link href="/demo" className="underline decoration-dotted underline-offset-4">Live demo</Link>
            <span className="opacity-70">Self-hosted · BYOK · no data to us</span>
          </div>
          <span className="absolute right-2 top-9 h-0 w-4 border-t" style={{ borderColor: CREAM }} />
          <span className="absolute bottom-8 right-2 h-0 w-4 border-t" style={{ borderColor: CREAM }} />
        </section>
      </div>
    </div>
  );
}
