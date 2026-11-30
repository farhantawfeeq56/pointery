"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Figtree } from "next/font/google";
import { DEALS, PIPELINE_TOTAL, money } from "@/lib/crm-data";

const figtree = Figtree({ subsets: ["latin"] });

// Bento of everything in /brand/1-7. One hero window with the only motion
// (Export ↔ table pulse loop); every neighbor a different kind, copy as
// run-in lead + continuation. Tiles link out to their stills.
export default function BrandStageShow() {
  const [spot, setSpot] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setSpot((s) => (s + 1) % 2), 2600);
    return () => window.clearInterval(t);
  }, []);

  return (
    <main className={`min-h-screen flex flex-col items-center px-4 pt-16 pb-16 ${figtree.className}`}>
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>

      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Brand · Stage-show
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Everything in one grid</h1>
      <p className="mt-2 max-w-xl text-center text-sm leading-6 text-muted-foreground">
        All seven brand stills as one bento — the hero plays, the rest hold still.
      </p>

      <div className="mt-8 grid w-full max-w-5xl gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Hero UI — the only window chrome and the only motion in the grid */}
        <section aria-label="Navigate and pulse" className="demo-card overflow-hidden p-0 sm:col-span-2">
          <div className="demo-crm flex flex-col gap-4 p-5">
            <div className="flex items-center gap-3">
              <span className="flex gap-1.5" aria-hidden>
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
              </span>
              <span className="flex-1 text-center font-mono text-xs text-muted-foreground">/demo/pipeline</span>
            </div>
            <div aria-hidden className="-mx-5 border-b border-border" />
            <p className="text-[17px] leading-6 text-muted-foreground">
              <b className="font-semibold text-foreground">Ask, then taken there.</b>{" "}
              “Where is export?” lands on the pipeline with Export lit.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                data-pointery="export-button"
                className={`demo-btn demo-btn-primary ${spot === 0 ? "pointery-pulse" : ""}`}
                tabIndex={-1}
              >
                Export
              </button>
            </div>
            <div data-pointery="pipeline-table" className={`demo-card overflow-hidden ${spot === 1 ? "pointery-pulse" : ""}`}>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-border">
                  {DEALS.slice(0, 3).map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-3 font-medium">{d.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d.stage}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{money(d.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs">
              <Link href="/brand/4" className="font-medium text-primary hover:underline">Open navigate →</Link>
              {" · "}
              <Link href="/brand/3" className="font-medium text-primary hover:underline">pulse →</Link>
            </p>
          </div>
        </section>

        {/* Stat */}
        <section aria-label="Pipeline stat" className="demo-card flex flex-col justify-between gap-6 p-5">
          <p className="text-[17px] leading-6 text-muted-foreground">
            <b className="font-semibold text-foreground">Open pipeline.</b> What the dashboard leads with.
          </p>
          <div>
            <p className="whitespace-nowrap text-5xl font-bold tracking-tight text-primary">{money(PIPELINE_TOTAL)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{DEALS.length} open deals</p>
          </div>
        </section>

        {/* Component: palette */}
        <section aria-label="Ask palette" className="demo-card p-5">
          <p className="text-[17px] leading-6 text-muted-foreground">
            <b className="font-semibold text-foreground">Ask in place.</b> The palette, mid-question.
          </p>
          <div className="pointery-palette pointer-events-none mt-4" role="dialog" aria-label="Ask Pointery">
            <input aria-label="Ask Pointery" value="Where is export?" readOnly tabIndex={-1} />
          </div>
          <p className="mt-4 text-xs">
            <Link href="/brand/1" className="font-medium text-primary hover:underline">Open palette →</Link>
          </p>
        </section>

        {/* Component: guide (dark punctuation tile) */}
        <section aria-label="Guide step" className="demo-card bg-foreground p-5 text-background">
          <p className="text-[17px] leading-6 opacity-70">
            <b className="font-semibold text-background">Walked, not pointed.</b> Step two of three.
          </p>
          <div className="pointery-guide pointer-events-none mt-4" role="dialog" aria-label="Walk me through closing a deal">
            <div className="pointery-guide-title">Closing a deal <span>· 2/3</span></div>
            <p className="pointery-guide-step">Find the Acme deal row.</p>
          </div>
          <p className="mt-4 text-xs">
            <Link href="/brand/5" className="font-medium underline hover:no-underline">Open guide →</Link>
          </p>
        </section>

        {/* Component: confirm */}
        <section aria-label="Confirm action" className="demo-card p-5">
          <p className="text-[17px] leading-6 text-muted-foreground">
            <b className="font-semibold text-foreground">Destructive? Confirm.</b> Nothing runs silent.
          </p>
          <div className="pointery-confirm pointer-events-none mt-4" role="alertdialog" aria-label="Run this action?">
            <p><strong>Run this action?</strong><br />“Mark deal Acme as Won”.</p>
          </div>
          <p className="mt-4 text-xs">
            <Link href="/brand/6" className="font-medium text-primary hover:underline">Open confirm →</Link>
          </p>
        </section>

        {/* Collection: outcomes (covers toast + outcomes stills) */}
        <section aria-label="Outcome toasts" className="demo-card p-5 sm:col-span-2">
          <p className="text-[17px] leading-6 text-muted-foreground">
            <b className="font-semibold text-foreground">Always an answer.</b> Done, rerouted, or not found — never silence.
          </p>
          <div className="mt-4 flex flex-col gap-2.5">
            <div className="pointery-toast pointer-events-none" role="status">Completed “Mark deal Acme as Won”.</div>
            <div className="pointery-toast pointer-events-none" role="status">“Export pipeline” needs approval — taking you there instead.</div>
          </div>
          <p className="mt-4 text-xs">
            <Link href="/brand/2" className="font-medium text-primary hover:underline">Open toast →</Link>
            {" · "}
            <Link href="/brand/7" className="font-medium text-primary hover:underline">all outcomes →</Link>
          </p>
        </section>

        {/* Statement */}
        <section aria-label="Pointery statement" className="demo-card flex flex-col justify-between gap-6 p-5 sm:col-span-2 lg:col-span-1">
          <p className="text-2xl font-bold leading-8 tracking-tight">
            Ask anything. Get taken there.
          </p>
          <p className="text-xs text-muted-foreground">
            You are on <span className="font-mono">/brand/stage-show</span> ·{" "}
            <Link href="/demo/pipeline" className="font-medium text-primary hover:underline">try it live →</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
