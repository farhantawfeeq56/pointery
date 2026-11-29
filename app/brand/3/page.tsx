"use client";

// Standalone pulse: a mock app screen with the kit's ring highlight frozen
// fully visible on the anchor - same `.pointery-pulse` class, animation
// held off so the still shows the complete ring.
export default function BrandThree() {
  return (
    <main className="min-h-screen flex flex-col items-center gap-6 px-4 pt-24">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}.pointery-pulse{animation:none!important;box-shadow:0 0 0 6px color-mix(in srgb, var(--pointery-primary) 35%, transparent)!important}`}</style>
      <div className="w-full max-w-3xl overflow-hidden rounded-xl border shadow-lg">
        <div className="flex items-center gap-2 border-b px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
          <span className="ml-2 flex-1 rounded-full bg-black/5 px-3 py-1 font-mono text-xs">
            /demo/pipeline
          </span>
        </div>
        <div className="flex items-center justify-between px-5 py-3">
          <div className="font-semibold">Pipeline</div>
          <div className="flex gap-2">
            <span className="rounded-full border px-3 py-1 text-xs">
              Stage: All
            </span>
            <span
              data-pointery="export-button"
              className="pointery-pulse rounded-full border px-3 py-1 text-xs font-semibold"
            >
              Export
            </span>
          </div>
        </div>
        <div className="space-y-2 px-5 pb-5 text-xs">
          {["Acme · $12k · Negotiation", "Globex · $8k · Proposal", "Initech · $5k · Discovery"].map(
            (r) => (
              <div key={r} className="rounded-lg border px-3 py-2">
                {r}
              </div>
            ),
          )}
        </div>
      </div>
    </main>
  );
}
