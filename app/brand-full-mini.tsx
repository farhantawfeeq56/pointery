"use client";

import { useState } from "react";
import { DEALS, money } from "@/lib/crm-data";
import config from "@/pointery.config.json";

const SUGGESTIONS: string[] = config.suggestions ?? [];
const PLACEHOLDER: string =
  config.labels?.placeholder ?? 'Ask "where is export?"';

// Compact cut of /brand/full for the hero corner: same real pieces
// (pipeline rows, live-filter palette, toast + guide), ~340px wide.
export function BrandFullMini() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);

  const needle = q.trim().toLowerCase();
  const rows = SUGGESTIONS.filter(
    (s) => s.trim() && (!needle || s.toLowerCase().includes(needle)),
  ).slice(0, 3);
  const active = rows.length ? Math.min(sel, rows.length - 1) : 0;

  return (
    <div className="w-[320px] max-w-full text-left sm:w-[340px]">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}.pointery-pulse{animation:none!important;box-shadow:0 0 0 4px color-mix(in srgb, var(--pointery-primary) 35%, transparent)!important}`}</style>

      {/* Pipeline card */}
      <div className="demo-crm overflow-hidden rounded-xl border border-border bg-surface shadow-[0_16px_40px_-16px_rgb(11_5_0/0.4)]">
        <div className="flex items-center gap-2 px-3 pt-2.5">
          <span className="flex gap-1" aria-hidden>
            <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
            <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
            <span className="h-2 w-2 rounded-full bg-[#28C840]" />
          </span>
          <span className="flex-1 text-center font-mono text-[10px] text-muted-foreground">
            /demo/pipeline
          </span>
        </div>
        <div aria-hidden className="mt-2 border-b border-border" />
        <div className="flex items-center justify-between px-3 py-2">
          <p className="text-[13px] font-semibold">Pipeline</p>
          <button
            type="button"
            data-pointery="export-button"
            className="demo-btn demo-btn-primary pointery-pulse !px-2.5 !py-1 !text-[11px]"
            tabIndex={-1}
          >
            Export
          </button>
        </div>
        <table className="w-full text-[11px]">
          <tbody className="divide-y divide-border">
            {DEALS.slice(0, 3).map((d) => (
              <tr key={d.id}>
                <td className="px-3 py-1.5 font-medium">{d.name}</td>
                <td className="px-2 py-1.5 text-muted-foreground">{d.stage}</td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                  {money(d.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Palette */}
      <div
        className="pointery-palette relative z-10 mx-3 -mt-3 !text-[13px] shadow-[0_16px_40px_-16px_rgb(11_5_0/0.4)]"
        role="dialog"
        aria-label="Ask Pointery"
      >
        <form onSubmit={(e) => e.preventDefault()}>
          <input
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
          />
        </form>
        <div className="pointery-view">
          {rows.length > 0 ? (
            <ul className="pointery-list" role="listbox" aria-label="Suggestions">
              {rows.map((s, i) => (
                <li key={s} role="option" aria-selected={i === active}>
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
                    <span className="pointery-row-text truncate">{s}</span>
                    <kbd>↵</kbd>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-2 pb-1 pt-2 text-xs text-muted-foreground">
              No match — try “export”.
            </p>
          )}
        </div>
      </div>

      {/* Toast + guide row */}
      <div className="mx-3 mt-2 flex items-start gap-2">
        <div
          className="pointery-toast flex-1 !text-[11px]"
          style={{ position: "static", transform: "none" }}
          role="status"
        >
          Pipeline is $20k across 4 open deals.
        </div>
        <div
          className="pointery-guide w-[148px] shrink-0 !p-2 !text-[11px]"
          style={{ position: "static", width: "148px" }}
          role="dialog"
          aria-label="Walk me through closing a deal"
        >
          <div className="pointery-guide-title !text-[11px]">
            Closing <span>· 3/3</span>
          </div>
          <p className="pointery-guide-step !text-[11px] !leading-4">
            Click Mark as Won.
          </p>
        </div>
      </div>
    </div>
  );
}
