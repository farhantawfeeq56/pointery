"use client";

import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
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

// Free-move wrapper for the hero collage: keeps the authored absolute
// position and adds a translate offset via pointer drag. Interactive
// children (input/buttons) stay clickable; drag starts on background.
function Draggable({
  className = "",
  style,
  children,
  ...rest
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>) {
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  return (
    <div
      {...rest}
      className={`${className} touch-none`}
      style={{
        ...style,
        transform: `translate(${off.x}px, ${off.y}px)`,
        cursor: "default",
        ...(active ? { zIndex: 50 } : null),
      }}
      onPointerDown={(e) => {
        const t = e.target as HTMLElement;
        if (t.closest("input,button,textarea,a,select,kbd")) return;
        drag.current = { sx: e.clientX, sy: e.clientY, ox: off.x, oy: off.y };
        setActive(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        e.preventDefault();
        setOff({ x: d.ox + e.clientX - d.sx, y: d.oy + e.clientY - d.sy });
      }}
      onPointerUp={() => {
        drag.current = null;
        setActive(false);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setActive(false);
      }}
    >
      {children}
    </div>
  );
}


// Mini mirror of /brand/3: same collage arrangement (pipeline base,
// palette overlapping center, confirm top-left, toasts top-right/mid-left,
// guide bottom-center), scaled to ~550px with small type.
export function BrandFullMini() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [guideI, setGuideI] = useState(0);
  const [guideOpen, setGuideOpen] = useState(true);
  const [guideDone, setGuideDone] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [added, setAdded] = useState(0);

  // After Done, show "Guide completed." for a beat, then restart from 1/3.
  useEffect(() => {
    if (guideOpen || !guideDone) return;
    const t = setTimeout(() => {
      setGuideI(0);
      setGuideDone(false);
      setGuideOpen(true);
    }, 1000);
    return () => clearTimeout(t);
  }, [guideOpen, guideDone]);

  // Small Export pulse every 2.5s.
  useEffect(() => {
    let t2: ReturnType<typeof setTimeout>;
    const id = setInterval(() => {
      setPulse(true);
      t2 = setTimeout(() => setPulse(false), 700);
    }, 2500);
    return () => {
      clearInterval(id);
      clearTimeout(t2);
    };
  }, []);

  const needle = q.trim().toLowerCase();
  const rows = SUGGESTIONS.filter(
    (s) => s.trim() && (!needle || s.toLowerCase().includes(needle)),
  ).slice(0, 3);
  const active = rows.length ? Math.min(sel, rows.length - 1) : 0;

  return (
    <div className="relative mx-auto h-[260px] w-full max-w-[340px] text-left md:h-[370px] md:w-[550px] md:max-w-full">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}.pointery-pulse{animation:none!important;box-shadow:0 0 0 3px color-mix(in srgb, var(--pointery-primary) 35%, transparent)!important}@keyframes mini-pulse{0%{box-shadow:0 0 0 3px color-mix(in srgb, var(--pointery-primary) 35%, transparent)}50%{box-shadow:0 0 0 9px color-mix(in srgb, var(--pointery-primary) 10%, transparent)}100%{box-shadow:0 0 0 3px color-mix(in srgb, var(--pointery-primary) 35%, transparent)}}.mini-pulse{animation:mini-pulse .7s ease-out!important}@keyframes mini-in{from{opacity:0;scale:.88;translate:0 10px}to{opacity:1;scale:1;translate:0 0}}.mini-enter{opacity:0;animation:mini-in .55s cubic-bezier(0.22,1,0.36,1) forwards;will-change:opacity,scale,translate}@media (prefers-reduced-motion:reduce){.mini-enter{animation:none;opacity:1;scale:1;translate:none}}`}</style>

      {/* Base window: /brand/3 pipeline screen, right-aligned like the full mock */}
      <Draggable className="demo-crm mini-enter absolute right-0 top-[100px] w-[350px] overflow-hidden rounded-lg border border-border bg-surface shadow-[0_16px_40px_-16px_rgb(11_5_0/0.4)] max-md:hidden"
        style={{ animationDelay: "350ms" }}>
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
        <div className="flex flex-col gap-1.5 px-2.5 pb-2.5 pt-1.5">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[13px] font-semibold">
              Pipeline{" "}
              <span className="font-normal text-muted-foreground">
                {DEALS.length} of {DEALS.length + added}
              </span>
            </p>
            <span className="flex gap-1">
              <button
                type="button"
                className="demo-btn !px-2 !py-0.5 !text-[10px]"
                tabIndex={-1}
                onClick={() => setAdded((n) => n + 1)}
              >
                + Add deal
              </button>
              <button
                type="button"
                data-pointery="export-button"
                className={`demo-btn demo-btn-primary !px-2 !py-0.5 !text-[10px] ${pulse ? "mini-pulse" : ""}`}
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
      </Draggable>

      {/* Center: live palette overlapping the pipeline */}
      <Draggable
        className="pointery-palette absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 !p-3 !text-[15px] shadow-[0_16px_40px_-16px_rgb(11_5_0/0.4)] md:left-[115px] md:top-[70px] md:translate-x-0 md:translate-y-0"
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
          ) : null}
        </div>
      </Draggable>

      {/* Top-left: confirm overlapping the palette's top-left corner */}
      <Draggable className="mini-enter absolute left-[-60px] top-0 z-30 w-[200px] max-md:hidden" style={{ animationDelay: "850ms" }}>
        {confirmed ? (
          <button
            type="button"
            className="pointery-toast block w-full !text-[11px]"
            style={{ position: "static", transform: "none" }}
            role="status"
            onClick={() => setConfirmed(false)}
            title="Reset the confirm demo"
          >
            Completed “Mark Deal Acme as won on Pipeline table”.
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
              “Mark Deal Acme as won”.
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
      </Draggable>

      {/* Answer toast: floats above the pipeline, overlapping palette top-right */}
      <Draggable className="mini-enter absolute right-[70px] top-[40px] z-30 max-md:hidden" style={{ animationDelay: "650ms" }}>
        <div
          className="pointery-toast !text-[11px]"
          style={{ position: "static", transform: "none" }}
          role="status"
        >
          Pipeline is $20k across 4 open deals.
        </div>
      </Draggable>

      {/* Outcome toast: overlaps the palette's left edge at the first row */}
      <Draggable className="mini-enter absolute left-[-22px] top-[148px] z-30 max-md:hidden" style={{ animationDelay: "1050ms" }}>
        <div
          className="pointery-toast !text-[11px]"
          style={{ position: "static", transform: "none" }}
          role="status"
        >
          Completed “Mark as Won”.
        </div>
      </Draggable>


      {/* Bottom-center: live guide (mirrors /brand/5) */}
      {guideOpen ? (
        <Draggable
          className="pointery-guide mini-enter absolute bottom-[-14px] left-[170px] z-30 !text-[11px] max-md:hidden"
          style={{ position: "absolute", width: "210px", animationDelay: "1250ms" }}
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
            Closing a deal{" "}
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
                onClick={() => {
                  setGuideDone(true);
                  setGuideOpen(false);
                }}
              >
                Done
              </button>
            )}
          </div>
        </Draggable>
      ) : (
        <Draggable className="absolute bottom-[-14px] left-[170px] z-30 max-md:hidden">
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
        </Draggable>
      )}
    </div>
  );
}
