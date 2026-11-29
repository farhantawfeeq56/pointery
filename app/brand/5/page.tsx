"use client";

import { useState } from "react";

const STEPS = [
  "Open the pipeline page.",
  "Find the Acme deal row.",
  "Click Mark as Won.",
];

// Standalone guide card: the same markup/classes as <Pointery/> walkthroughs,
// rendered directly - no palette, no shortcut, no launcher.
export default function BrandFive() {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(true);

  if (!open)
    return (
      <main className="min-h-screen flex items-start justify-center px-4 pt-24">
        <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>
        <div className="pointery-toast" role="status">
          Guide completed.
        </div>
      </main>
    );

  return (
    <main className="min-h-screen flex items-start justify-center px-4 pt-24">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>
      <div
        className="pointery-guide"
        role="dialog"
        aria-label="Walk me through closing a deal"
      >
        <button
          type="button"
          className="pointery-guide-close"
          onClick={() => setOpen(false)}
          aria-label="Close guide"
        >
          ✕
        </button>
        <div className="pointery-guide-title">
          Walk me through closing a deal{" "}
          <span>
            · {i + 1}/{STEPS.length}
          </span>
        </div>
        <p className="pointery-guide-step">{STEPS[i]}</p>
        <div className="pointery-guide-row">
          <button
            type="button"
            disabled={i === 0}
            onClick={() => setI((n) => n - 1)}
          >
            Back
          </button>
          {i < STEPS.length - 1 ? (
            <button
              type="button"
              className="primary"
              onClick={() => setI((n) => n + 1)}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              className="primary"
              onClick={() => setOpen(false)}
            >
              Done
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
