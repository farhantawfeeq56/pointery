"use client";

import { pulse } from "pointery";

// Standalone pulse: the same ring highlight <Pointery/> applies to a
// `data-pointery` anchor, rendered directly - no palette, no launcher.
export default function BrandThree() {
  return (
    <main className="min-h-screen flex flex-col items-center gap-6 px-4 pt-24">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>
      <div
        data-pointery="export-button"
        className="rounded-xl border px-6 py-4 text-sm"
      >
        Export button (anchor: <code>export-button</code>)
      </div>
      <button
        type="button"
        onClick={() => pulse("export-button")}
        className="rounded-full border px-4 py-2 text-sm"
      >
        Pulse it
      </button>
    </main>
  );
}
