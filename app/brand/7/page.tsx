"use client";

// Standalone action outcomes: every end-state toast <Pointery/> can leave
// behind after an action - done, blocked, missing anchor, ambiguous rows.
// Static stacking is demo-only; the kit shows one fixed toast at a time.
export default function BrandSeven() {
  return (
    <main className="min-h-screen flex flex-col items-center gap-4 px-4 pt-24">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}.pointery-toast{position:static!important;transform:none!important}`}</style>
      <div className="pointery-toast" role="status">
        Completed “Mark deal Acme as Won”.
      </div>
      <div className="pointery-toast" role="status">
        “Export pipeline” needs approval - taking you there instead.
      </div>
      <div className="pointery-toast" role="status">
        Sorry - we can&apos;t locate that on this page.
      </div>
      <div className="pointery-toast" role="status">
        Several rows match - showing “Acme · $12k · Negotiation”.
      </div>
    </main>
  );
}
