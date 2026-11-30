"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Figtree } from "next/font/google";
import { DEALS, money } from "@/lib/crm-data";

const figtree = Figtree({ subsets: ["latin"] });

const BEATS = [
  { n: "Ask", d: "palette asks “Where is export?”" },
  { n: "Spot", d: "Export pulses" },
  { n: "Go", d: "table pulses" },
  { n: "Walk", d: "guide step 2/3" },
  { n: "Act", d: "confirm → done" },
] as const;

// Stage-show of everything in /brand/1-7: one pipeline window, five beats,
// one floating UI at a time. No cursor (cf. payout-flow) - the highlight
// is the motion. Auto-loops back to the palette it started on.
export default function BrandStageShow() {
  const [beat, setBeat] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => setBeat((b) => (b + 1) % BEATS.length), beat === 4 ? 3400 : 2400);
    return () => window.clearTimeout(t);
  }, [beat, paused]);

  return (
    <main className="min-h-screen flex flex-col items-center px-4 pt-16 pb-16">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>

      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Brand · Stage-show
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Everything in one ask
      </h1>
      <p className="mt-2 max-w-xl text-center text-sm leading-6 text-muted-foreground">
        All seven brand stills as one loop — ask, spot, go, walk, confirm.
      </p>

      <div className="mt-4 flex items-center gap-2" role="tablist" aria-label="Story beats">
        {BEATS.map((b, i) => (
          <button
            key={b.n}
            role="tab"
            aria-selected={beat === i}
            onClick={() => setBeat(i)}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${beat === i ? "demo-btn-primary border-transparent" : ""}`}
          >
            {i + 1} · {b.n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="rounded-full border px-3 py-1 text-xs"
          aria-pressed={paused}
        >
          {paused ? "▶" : "⏸"}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 font-mono text-[11px] text-muted-foreground">
        {beat + 1}/5 · {BEATS[beat].d}
      </p>

      <div className={`mt-6 w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)] ${figtree.className}`}>
        <div className="demo-crm flex flex-col gap-5">
          <div className="flex items-center gap-3 px-4 pt-3.5">
            <span className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
            </span>
            <span className="flex-1 text-center font-mono text-xs text-muted-foreground">
              /demo/pipeline
            </span>
            <span className="rounded-md border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground">
              Ctrl K
            </span>
          </div>
          <div aria-hidden className="border-b border-border" />
          <div className="relative flex flex-col gap-5 px-6 pb-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Pipeline</h2>
                <p className="text-xs text-muted-foreground">{DEALS.length} of {DEALS.length} deals</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="demo-btn">+ Add deal</button>
                <button
                  type="button"
                  data-pointery="export-button"
                  className={`demo-btn demo-btn-primary ${beat === 1 ? "pointery-pulse" : ""}`}
                >
                  Export
                </button>
              </div>
            </div>

            <div data-pointery="pipeline-table" className={`demo-card overflow-x-auto ${beat === 2 ? "pointery-pulse" : ""}`}>
              <table className="w-full text-sm">
                <thead className="bg-surface-muted text-left">
                  <tr>
                    <th className="demo-eyebrow px-4 py-3">Deal</th>
                    <th className="demo-eyebrow px-4 py-3">Stage</th>
                    <th className="demo-eyebrow px-4 py-3 text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {DEALS.map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-3.5 font-medium">{d.name}</td>
                      <td className="px-4 py-3.5 text-muted-foreground">{d.stage}</td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums">{money(d.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* One floating UI at a time — the beat's payoff */}
            {beat === 0 && (
              <div className="pointery-palette pointer-events-none absolute left-1/2 top-24 w-[min(420px,90%)] -translate-x-1/2" role="dialog" aria-label="Ask Pointery">
                <input aria-label="Ask Pointery" value="Where is export?" readOnly />
                <div className="pointery-view">
                  <ul className="pointery-list" role="listbox" aria-label="Suggestions">
                    <li role="option" aria-selected>
                      <span className="pointery-row" data-active>
                        <span className="pointery-row-dot" aria-hidden />
                        <span className="pointery-row-text">Where is export?</span>
                        <kbd>↵</kbd>
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            )}
            {beat === 3 && (
              <div className="pointery-guide pointer-events-none absolute left-1/2 top-24 w-[min(360px,90%)] -translate-x-1/2" role="dialog" aria-label="Walk me through closing a deal">
                <div className="pointery-guide-title">Walk me through closing a deal <span>· 2/3</span></div>
                <p className="pointery-guide-step">Find the Acme deal row.</p>
                <div className="pointery-guide-row">
                  <button type="button" tabIndex={-1}>Back</button>
                  <button type="button" className="primary" tabIndex={-1}>Next</button>
                </div>
              </div>
            )}
            {beat === 4 && (
              <div className="absolute left-1/2 top-24 flex w-[min(360px,90%)] -translate-x-1/2 flex-col gap-3">
                <div className="pointery-confirm" role="alertdialog" aria-label="Run this action?">
                  <p><strong>Run this action?</strong><br />“Mark deal Acme as Won” needs your confirmation.</p>
                  <div className="pointery-guide-row">
                    <button type="button" tabIndex={-1}>Cancel</button>
                    <button type="button" className="primary" tabIndex={-1}>Confirm</button>
                  </div>
                </div>
                <div className="pointery-toast" role="status">Completed “Mark deal Acme as Won”.</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <nav aria-label="All brand stills" className="mt-8 grid w-full max-w-4xl gap-3 text-left sm:grid-cols-4">
        {[
          ["1", "Palette"],
          ["2", "Toast"],
          ["3", "Pulse"],
          ["4", "Navigate"],
          ["5", "Guide"],
          ["6", "Confirm"],
          ["7", "Outcomes"],
        ].map(([n, t]) => (
          <Link key={n} href={`/brand/${n}`} className="demo-card p-4 hover:bg-surface-muted">
            <p className="font-mono text-[11px] text-muted-foreground">/brand/{n}</p>
            <p className="mt-1 text-sm font-semibold">{t}</p>
          </Link>
        ))}
        <Link href="/brand/stage-show" className="demo-card demo-btn-primary p-4" aria-current="page">
          <p className="font-mono text-[11px] opacity-70">/brand/stage-show</p>
          <p className="mt-1 text-sm font-semibold">Stage-show · you are here</p>
        </Link>
      </nav>
    </main>
  );
}
