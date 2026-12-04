"use client";

import { useState } from "react";

// Copies `text` on click, shows "Copied" briefly. No deps.
export function CopyCmd({ text, label }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      title={`Copy ${text}`}
      onClick={() => {
        void navigator.clipboard?.writeText(text).catch(() => {});
        setDone(true);
        window.setTimeout(() => setDone(false), 1400);
      }}
      className="lv1-copy"
    >
      <span className="lv1-copy-text">{label ?? text}</span>
      <span aria-hidden className="lv1-copy-icon">
        {done ? "✓" : "⧉"}
      </span>
      <span aria-live="polite" className="lv1-copy-state">
        {done ? "Copied" : ""}
      </span>
    </button>
  );
}
