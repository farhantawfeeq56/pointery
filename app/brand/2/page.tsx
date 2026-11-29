"use client";

import { useState } from "react";

const VARIANTS = {
  answer: "Pipeline is $20k across 4 open deals.",
  asking: "Asking…",
  empty: "No match - try “export”, “invite”, or “pipeline”.",
  unreachable:
    "Can't reach the helper - check your connection and try again. Error code: ASK_UNREACHABLE.",
} as const;

type Key = keyof typeof VARIANTS;

// Standalone toast: the same markup/class as <Pointery/> feedback,
// rendered directly - no palette, no shortcut, no launcher.
export default function BrandTwo() {
  const [v, setV] = useState<Key>("answer");

  return (
    <main className="min-h-screen flex flex-col items-center gap-6 px-4 pt-24">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>
      <div className="flex gap-2">
        {(Object.keys(VARIANTS) as Key[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setV(k)}
            className="rounded-full border px-3 py-1 text-sm"
            aria-pressed={v === k}
          >
            {k}
          </button>
        ))}
      </div>
      <div key={v} className="pointery-toast" role="status">
        {VARIANTS[v]}
      </div>
    </main>
  );
}
