"use client";

import { useState } from "react";
import config from "@/pointery.config.json";

const SUGGESTIONS: string[] = config.suggestions ?? [];
const PLACEHOLDER: string =
  config.labels?.placeholder ?? 'Ask "where is export?" or "how do I invite?"';

// Standalone palette: the same markup/classes as <Pointery/> when open,
// rendered directly as a component - no shortcut, no overlay, no launcher.
export default function BrandOne() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);

  const needle = q.trim().toLowerCase();
  const rows = SUGGESTIONS.filter(
    (s) => s.trim() && (!needle || s.toLowerCase().includes(needle)),
  );
  const active = rows.length ? Math.min(sel, rows.length - 1) : 0;

  return (
    <main className="min-h-screen flex items-start justify-center px-4 pt-24">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>
      <div className="pointery-palette" role="dialog" aria-label="Ask Pointery">
        <form onSubmit={(e) => e.preventDefault()}>
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(s + 1, Math.max(rows.length - 1, 0)));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(s - 1, 0));
              }
            }}
            placeholder={PLACEHOLDER}
            aria-label="Ask Pointery"
            role="combobox"
            aria-controls="pointery-list"
            aria-expanded={rows.length > 0}
            aria-activedescendant={
              rows.length ? `pointery-opt-${active}` : undefined
            }
          />
        </form>
        <div className="pointery-view">
          {rows.length > 0 && (
            <ul
              id="pointery-list"
              className="pointery-list"
              role="listbox"
              aria-label="Suggestions"
            >
              {rows.map((s, i) => (
                <li
                  key={s}
                  id={`pointery-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                >
                  <button
                    type="button"
                    className="pointery-row"
                    data-active={i === active}
                    onMouseEnter={() => setSel(i)}
                    onClick={() => {
                      setQ(s);
                      setSel(0);
                    }}
                  >
                    <span className="pointery-row-dot" aria-hidden />
                    <span className="pointery-row-text">{s}</span>
                    <kbd>↵</kbd>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
