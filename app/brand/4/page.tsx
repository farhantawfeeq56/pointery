"use client";

import { useState } from "react";
import { Figtree } from "next/font/google";
import { DEALS, PIPELINE_TOTAL, money } from "@/lib/crm-data";
import PageHeader from "@/app/demo/page-header";
import { pulse } from "pointery";

const figtree = Figtree({ subsets: ["latin"] });

// Standalone navigate: same shell as /brand/3 (demo pipeline card), but the
// story is go-then-pulse - starts at /demo, navigates to /demo/pipeline,
// then pulses the whole table (not the Export button).
export default function BrandFour() {
  const [path, setPath] = useState("/demo");
  const [pulsed, setPulsed] = useState(false);

  const takeMeThere = () => {
    setPulsed(false);
    setPath("/demo/pipeline");
    window.setTimeout(() => {
      pulse("pipeline-table");
      setPulsed(true);
    }, 450);
  };

  const goBack = () => {
    setPulsed(false);
    setPath("/demo");
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-4 pt-24 pb-16">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>
      <div className={`w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)] ${figtree.className}`}>
        <div className="demo-crm flex flex-col gap-5">
          <div className="flex items-center gap-3 px-4 pt-3.5">
            <span className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
            </span>
            <span
              aria-live="polite"
              className="flex-1 text-center font-mono text-xs text-muted-foreground"
            >
              {path}
            </span>
            <button
              type="button"
              onClick={takeMeThere}
              className="rounded-md border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
            >
              Ask ↵
            </button>
          </div>
          <div aria-hidden className="border-b border-border" />
          <div className="flex flex-col gap-5 px-6 pb-6">
            {path === "/demo" ? (
              <>
                <PageHeader
                  title="Good morning, Farhan"
                  sub="Here’s what needs you today."
                >
                  <button
                    type="button"
                    onClick={takeMeThere}
                    className="demo-btn demo-btn-primary"
                  >
                    Ask “where is the pipeline?” → go
                  </button>
                </PageHeader>
                <div
                  data-pointery="pipeline-value"
                  className="demo-card p-5"
                >
                  <p className="demo-eyebrow">Open pipeline</p>
                  <p className="mt-2 text-3xl font-bold text-primary">
                    {money(PIPELINE_TOTAL)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {DEALS.length} open deals
                  </p>
                </div>
                <div className="demo-card p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-semibold">Top deals</h2>
                    <button
                      type="button"
                      onClick={takeMeThere}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      Open pipeline →
                    </button>
                  </div>
                  <ul className="divide-y divide-border text-sm">
                    {DEALS.slice(0, 3).map((d) => (
                      <li
                        key={d.id}
                        className="flex items-center justify-between py-2.5"
                      >
                        <span className="font-medium">
                          {d.name}{" "}
                          <span className="ml-2 text-xs font-normal text-muted-foreground">
                            {d.stage}
                          </span>
                        </span>
                        <span className="font-mono">{money(d.value)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <>
                <PageHeader
                  title="Pipeline"
                  sub={`Navigated from /demo · ${DEALS.length} of ${DEALS.length} deals`}
                >
                  <button type="button" onClick={goBack} className="demo-btn">
                    ← Back to /demo
                  </button>
                  <button type="button" className="demo-btn">
                    + Add deal
                  </button>
                </PageHeader>
                <div
                  data-pointery="pipeline-table"
                  className={`demo-card overflow-x-auto ${pulsed ? "pointery-pulse" : ""}`}
                >
                  <table className="w-full text-sm">
                    <thead className="bg-surface-muted text-left">
                      <tr>
                        <th className="demo-eyebrow px-4 py-3">Deal</th>
                        <th className="demo-eyebrow px-4 py-3">Stage</th>
                        <th className="demo-eyebrow px-4 py-3 text-right">
                          Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {DEALS.map((d) => (
                        <tr key={d.id}>
                          <td className="px-4 py-3.5 font-medium">{d.name}</td>
                          <td className="px-4 py-3.5 text-muted-foreground">
                            {d.stage}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                            {money(d.value)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-muted-foreground">
                  go(“/demo/pipeline”) → pulse(“pipeline-table”)
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
