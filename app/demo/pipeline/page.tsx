"use client";

import { useEffect, useState } from "react";
import { DEALS, money } from "@/lib/crm-data";
import PageHeader from "../page-header";

const STAGES = ["All", "Qualification", "Discovery", "Proposal", "Negotiation", "Closed Won"];

export default function PipelinePage() {
  const [won, setWon] = useState<string[]>([]);
  const [stage, setStage] = useState("All");
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        const log = JSON.parse(localStorage.getItem("pointery-actions") ?? "[]") as { name: string }[];
        if (log.some((e) => e.name === "mark-won")) setWon([DEALS[0].id]);
      } catch { /* empty */ }
    };
    read();
    const on = (e: Event) => { if ((e as CustomEvent).detail === "mark-won") setWon([DEALS[0].id]); };
    window.addEventListener("pointery:action", on);
    return () => window.removeEventListener("pointery:action", on);
  }, []);

  const exportCsv = () => {
    window.dispatchEvent(new CustomEvent("pointery:action", { detail: "export-pipeline" }));
    const csv = "deal,value,stage\n" + DEALS.map((d) => `${d.name},${d.value},${d.stage}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "pipeline.csv";
    a.click();
  };

  const stageOf = (d: (typeof DEALS)[number]) => (won.includes(d.id) ? "Closed Won" : d.stage);
  const rows = DEALS.filter((d) => stage === "All" || stageOf(d) === stage);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Pipeline" sub={`${rows.length} of ${DEALS.length} deals`}>
        <button
          data-pointery="add-deal-button"
          className="demo-btn"
          onClick={() => { setNotice(true); setTimeout(() => setNotice(false), 3000); }}
        >
          + Add deal
        </button>
        <button data-pointery="export-button" onClick={exportCsv} className="demo-btn demo-btn-primary">Export</button>
      </PageHeader>
      {notice && <p role="status" className="rounded-[14px] bg-surface-muted px-4 py-2.5 text-sm">Adding deals is a stub in this demo - wire it to your CRM.</p>}
      <div data-pointery="stage-filter" role="group" aria-label="Filter by stage" className="flex flex-wrap gap-2">
        {STAGES.map((s) => (
          <button key={s} aria-pressed={stage === s} onClick={() => setStage(s)} className={`demo-btn ${stage === s ? "demo-btn-primary" : ""}`}>{s}</button>
        ))}
      </div>
      <div data-pointery="pipeline-table" className="demo-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted text-left">
            <tr><th className="demo-eyebrow px-4 py-3">Deal</th><th className="demo-eyebrow px-4 py-3">Stage</th><th className="demo-eyebrow px-4 py-3 text-right">Value</th><th className="demo-eyebrow px-4 py-3 text-right">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">No deals in {stage} yet.</td></tr>
            )}
            {rows.map((d) => {
              const isWon = won.includes(d.id);
              return (
                <tr key={d.id} className={isWon ? "bg-success/5" : undefined}>
                  <td className="px-4 py-3.5 font-medium">{d.name}</td>
                  <td className="px-4 py-3.5 text-muted-foreground">{stageOf(d)}</td>
                  <td className="px-4 py-3.5 text-right font-mono">{money(d.value)}</td>
                  <td className="px-4 py-3.5 text-right">
                    {isWon
                      ? <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">Won ✓</span>
                      : <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-muted-foreground">Open</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Try asking: “mark deal as won” · “where is export?” · “where is the Acme deal?”</p>
    </div>
  );
}
