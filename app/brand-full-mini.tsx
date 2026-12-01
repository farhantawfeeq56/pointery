"use client";

import { useState } from "react";
import { DEALS, money } from "@/lib/crm-data";
import config from "@/pointery.config.json";

const SUGGESTIONS: string[] = config.suggestions ?? [];
const PLACEHOLDER: string =
  config.labels?.placeholder ?? 'Ask "where is export?"';

const GUIDE_STEPS = [
  "Open the pipeline page.",
  "Find the Acme deal row.",
  "Click Mark as Won.",
];


// Mini mirror of /brand/full: same collage arrangement (pipeline base,
// palette overlapping center, confirm top-left, toasts top-right/mid-left,
// queries bottom-left, guide bottom-center), scaled to ~400px with small type.
export function BrandFullMini() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [guideI, setGuideI] = useState(2);
  const [confirmed, setConfirmed] = useState(false);

  const needle = q.trim().toLowerCase();
  const rows = SUGGESTIONS.filter(
    (s) => s.trim() && (!needle || s.toLowerCase().includes(needle)),
  ).slice(0, 3);
  const active = rows.length ? Math.min(sel, rows.length - 1) : 0;

  return (
    <div className="relative h-[370px] w-[400px] max-w-full text-left">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}.pointery-pulse{animation:none!important;box-shadow:0 0 0 3px color-mix(in srgb, var(--pointery-primary) 35%, transparent)!important}`}</style>

      {/* Base window: pipeline card, right-aligned like the full mock */}
      <div className="demo-crm absolute right-0 top-[100px] w-[350px] overflow-hidden rounded-lg border border-border bg-surface shadow-[0_16px_40px_-16px_rgb(11_5_0/0.4)]">
        <div className="flex items-center gap-1.5 px-2.5 pt-2">
          <span className="flex gap-1" aria-hidden>
            <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
            <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
            <span className="h-2 w-2 rounded-full bg-[#28C840]" />
          </span>
          <span className="flex-1 text-center font-mono text-[10px] text-muted-foreground">
            /demo/pipeline
          </span>
        </div>
        <div aria-hidden className="mt-1.5 border-b border-border" />
        <div className="flex items-center justify-between px-2.5 py-1.5">
          <p className="text-[14px] font-semibold">Pipeline</p>
          <button
            type="button"
            data-pointery="export-button"
            className="demo-btn demo-btn-primary pointery-pulse !px-2.5 !py-1 !text-[11px]"
            tabIndex={-1}
          >
            Export
          </button>
        </div>
        <table className="w-full text-[12px]">
          <tbody className="divide-y divide-border">
            {DEALS.slice(0, 3).map((d) => (
              <tr key={d.id}>
                <td className="px-2.5 py-1 font-medium">{d.name}</td>
                <td className="px-1.5 py-1 text-muted-foreground">{d.stage}</td>
                <td className="px-2.5 py-1 text-right font-mono tabular-nums">
                  {money(d.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Center: live palette overlapping the pipeline */}
      <div
        className="pointery-palette absolute left-[40px] top-[32px] z-20 !p-3 !text-[15px] shadow-[0_16px_40px_-16px_rgb(11_5_0/0.4)]"
        style={{ width: "320px" }}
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
            className="!px-2.5 !py-2 !text-[15px]"
          />
        </form>
        <div className="pointery-view">
          {rows.length > 0 ? (
            <ul
              className="pointery-list !mb-0 !mt-1"
              role="listbox"
              aria-label="Suggestions"
            >
              {rows.map((s, i) => (
                <li key={s} role="option" aria-selected={i === active}>
                  <button
                    type="button"
                    className="pointery-row !gap-2 !p-2.5 !text-[13px]"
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
          ) : (
            <p className="px-1.5 pb-0.5 pt-1.5 text-[13px] text-muted-foreground">
              No match — try “export”.
            </p>
          )}
        </div>
      </div>

      {/* Top-left: confirm */}
      <div className="absolute left-0 top-0 z-30 w-[150px]">
        {confirmed ? (
          <button
            type="button"
            className="pointery-toast block w-full !text-[11px]"
            style={{ position: "static", transform: "none" }}
            role="status"
            onClick={() => setConfirmed(false)}
            title="Reset the confirm demo"
          >
            Completed “Mark as Won”.
          </button>
        ) : (
          <div
            className="pointery-confirm !p-2.5 !text-[11px]"
            style={{ position: "static", width: "100%" }}
            role="alertdialog"
            aria-label="Run this action?"
          >
            <p>
              <strong>Run this action?</strong>
              <br />
              “Mark deal Acme as Won”.
            </p>
            <div className="pointery-guide-row !mt-1.5">
              <button
                type="button"
                className="!text-[11px]"
                onClick={() => setConfirmed(true)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="primary !text-[11px]"
                onClick={() => setConfirmed(true)}
              >
                Confirm
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top-right: answer toast */}
      <div className="absolute right-0 top-[6px] z-30">
        <div
          className="pointery-toast !text-[11px]"
          style={{ position: "static", transform: "none" }}
          role="status"
        >
          Pipeline is $20k across 4 open deals.
        </div>
      </div>

      {/* Mid-left: outcome toast */}
      <div className="absolute left-0 top-[148px] z-30">
        <div
          className="pointery-toast !text-[11px]"
          style={{ position: "static", transform: "none" }}
          role="status"
        >
          Completed “Mark as Won”.
        </div>
      </div>


      {/* Bottom-center: live guide */}
      <div
        className="pointery-guide absolute bottom-[10px] left-[125px] z-30 !p-2.5 !text-[11px]"
        style={{ position: "absolute", width: "170px" }}
        role="dialog"
        aria-label="Walk me through closing a deal"
      >
        <div className="pointery-guide-title !text-[12px]">
          Closing <span>· {guideI + 1}/3</span>
        </div>
        <p className="pointery-guide-step !text-[11px] !leading-5">
          {GUIDE_STEPS[guideI]}
        </p>
        <div className="pointery-guide-row">
          <button
            type="button"
            className="!text-[11px]"
            disabled={guideI === 0}
            onClick={() => setGuideI((n) => n - 1)}
          >
            Back
          </button>
          {guideI < GUIDE_STEPS.length - 1 ? (
            <button
              type="button"
              className="primary !text-[11px]"
              onClick={() => setGuideI((n) => n + 1)}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              className="primary !text-[11px]"
              onClick={() => setGuideI(0)}
            >
              Replay
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
