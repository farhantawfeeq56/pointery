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

const TITLE: string = config.labels?.confirmTitle ?? "Run this action?";

const STAGES = ["All", "Qualification", "Discovery", "Proposal", "Negotiation"];


// Mini mirror of /brand/3: same collage arrangement (pipeline base,
// palette overlapping center, confirm top-left, toasts top-right/mid-left,
// guide bottom-center), scaled to ~550px with small type.
export function BrandFullMini() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [guideI, setGuideI] = useState(2);
  const [guideOpen, setGuideOpen] = useState(true);
  const [confirmed, setConfirmed] = useState(false);

  const needle = q.trim().toLowerCase();
  const rows = SUGGESTIONS.filter(
    (s) => s.trim() && (!needle || s.toLowerCase().includes(needle)),
  ).slice(0, 3);
  const active = rows.length ? Math.min(sel, rows.length - 1) : 0;

  return (
    <div className="relative h-[370px] w-[550px] max-w-full text-left">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}.pointery-pulse{animation:none!important;box-shadow:0 0 0 3px color-mix(in srgb, var(--pointery-primary) 35%, transparent)!important}`}</style>

      {/* Base window: /brand/3 pipeline screen, right-aligned like the full mock */}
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
          <kbd className="rounded border border-border px-1 py-px font-mono text-[9px] text-muted-foreground">
            Ctrl K
          </kbd>
        </div>
        <div aria-hidden className="mt-1.5 border-b border-border" />
        <div className="flex flex-col gap-1.5 px-2.5 pb-2.5 pt-1.5">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[13px] font-semibold">
              Pipeline{" "}
              <span className="font-normal text-muted-foreground">
                {DEALS.length} of {DEALS.length}
              </span>
            </p>
            <span className="flex gap-1">
              <button
                type="button"
                className="demo-btn !px-2 !py-0.5 !text-[10px]"
                tabIndex={-1}
              >
                + Add deal
              </button>
              <button
                type="button"
                data-pointery="export-button"
                className="demo-btn demo-btn-primary pointery-pulse !px-2 !py-0.5 !text-[10px]"
                tabIndex={-1}
              >
                Export
              </button>
            </span>
          </div>
          <div role="group" aria-label="Filter by stage" className="flex flex-wrap gap-1">
            {STAGES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === "All"}
                tabIndex={-1}
                className={`demo-btn !px-1.5 !py-px !text-[9px] ${s === "All" ? "demo-btn-primary" : ""}`}
              >
                {s}
              </button>
            ))}
          </div>
          <table className="w-full text-[10px]">
            <thead className="text-left text-muted-foreground">
              <tr>
                <th className="px-1 py-1 font-medium">Deal</th>
                <th className="px-1 py-1 font-medium">Stage</th>
                <th className="px-1 py-1 text-right font-medium">Value</th>
                <th className="px-1 py-1 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {DEALS.map((d) => (
                <tr key={d.id}>
                  <td className="px-1 py-1 font-medium">{d.name}</td>
                  <td className="px-1 py-1 text-muted-foreground">{d.stage}</td>
                  <td className="px-1 py-1 text-right font-mono tabular-nums">
                    {money(d.value)}
                  </td>
                  <td className="px-1 py-1 text-right text-muted-foreground">Open</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Center: live palette overlapping the pipeline */}
      <div
        className="pointery-palette absolute left-[115px] top-[70px] z-20 !p-3 !text-[15px] shadow-[0_16px_40px_-16px_rgb(11_5_0/0.4)]"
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

      {/* Top-left: confirm (mirrors /brand/6) */}
      <div className="absolute left-[-85px] top-0 z-30 w-[200px]">
        {confirmed ? (
          <button
            type="button"
            className="pointery-toast block w-full !text-[11px]"
            style={{ position: "static", transform: "none" }}
            role="status"
            onClick={() => setConfirmed(false)}
            title="Reset the confirm demo"
          >
            Completed “Mark deal Acme as Won on Pipeline table”.
          </button>
        ) : (
          <div
            className="pointery-confirm !text-[11px]"
            style={{ position: "static", width: "100%" }}
            role="alertdialog"
            aria-label={TITLE}
          >
            <p>
              <strong>{TITLE}</strong>
              <br />
              “Mark deal Acme as Won”.
            </p>
            <div className="pointery-guide-row">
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
      <div className="absolute right-[-30px] top-[6px] z-30">
        <div
          className="pointery-toast !text-[11px]"
          style={{ position: "static", transform: "none" }}
          role="status"
        >
          Pipeline is $20k across 4 open deals.
        </div>
      </div>

      {/* Mid-left: outcome toast */}
      <div className="absolute left-[-14px] top-[148px] z-30">
        <div
          className="pointery-toast !text-[11px]"
          style={{ position: "static", transform: "none" }}
          role="status"
        >
          Completed “Mark as Won”.
        </div>
      </div>


      {/* Bottom-center: live guide (mirrors /brand/5) */}
      {guideOpen ? (
        <div
          className="pointery-guide absolute bottom-[-6px] left-[140px] z-30 !text-[11px]"
          style={{ position: "absolute", width: "210px" }}
          role="dialog"
          aria-label="Walk me through closing a deal"
        >
          <button
            type="button"
            className="pointery-guide-close"
            onClick={() => setGuideOpen(false)}
            aria-label="Close guide"
          >
            ✕
          </button>
          <div className="pointery-guide-title !text-[12px]">
            Walk me through closing a deal{" "}
            <span>
              · {guideI + 1}/{GUIDE_STEPS.length}
            </span>
          </div>
          <p className="pointery-guide-step">{GUIDE_STEPS[guideI]}</p>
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
                onClick={() => setGuideOpen(false)}
              >
                Done
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="absolute bottom-[-6px] left-[140px] z-30">
          <button
            type="button"
            className="pointery-toast !text-[11px]"
            style={{ position: "static", transform: "none" }}
            role="status"
            onClick={() => {
              setGuideI(0);
              setGuideOpen(true);
            }}
            title="Replay the guide"
          >
            Guide completed.
          </button>
        </div>
      )}
    </div>
  );
}
