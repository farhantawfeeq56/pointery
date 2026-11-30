import { Figtree } from "next/font/google";
import { DEALS, money } from "@/lib/crm-data";
import PageHeader from "@/app/demo/page-header";

const figtree = Figtree({ subsets: ["latin"] });

const STAGES = ["All", "Qualification", "Discovery", "Proposal", "Negotiation"];

// Standalone pulse: the real pipeline screen as one single element - the
// toolbar row flows straight into the content with only a hairline divider.
// The kit's ring highlight stays frozen fully visible on Export.
export default function BrandThree() {
  return (
    <main className="min-h-screen flex flex-col items-center px-4 pt-24 pb-16">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}.pointery-pulse{animation:none!important;box-shadow:0 0 0 6px color-mix(in srgb, var(--pointery-primary) 35%, transparent)!important}`}</style>
      <div className={`w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)] ${figtree.className}`}>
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
          <kbd className="rounded-md border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground">
            Ctrl K
          </kbd>
        </div>
        <div aria-hidden className="border-b border-border" />
        <div className="flex flex-col gap-5 px-6 pb-6">
        <PageHeader title="Pipeline" sub={`${DEALS.length} of ${DEALS.length} deals`}>
          <button type="button" className="demo-btn">
            + Add deal
          </button>
          <button
            type="button"
            data-pointery="export-button"
            className="demo-btn demo-btn-primary pointery-pulse"
          >
            Export
          </button>
        </PageHeader>
        <div role="group" aria-label="Filter by stage" className="flex flex-wrap gap-2">
          {STAGES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === "All"}
              className={`demo-btn ${s === "All" ? "demo-btn-primary" : ""}`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="demo-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-muted text-left">
              <tr>
                <th className="demo-eyebrow px-4 py-3">Deal</th>
                <th className="demo-eyebrow px-4 py-3">Stage</th>
                <th className="demo-eyebrow px-4 py-3 text-right">Value</th>
                <th className="demo-eyebrow px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {DEALS.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3.5 font-medium">{d.name}</td>
                  <td className="px-4 py-3.5 text-muted-foreground">{d.stage}</td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                    {money(d.value)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-muted-foreground">
                      Open
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      </div>
      </div>
    </main>
  );
}
