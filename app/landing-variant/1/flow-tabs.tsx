"use client";

import { useState } from "react";

export type FlowTab = {
  id: string;
  title: string;
  aliases: string[];
  steps: { label: string; page: string; button: boolean }[];
};

// Tab switcher for the five flows in pointery.context.json.
// Buttons switch the panel; keys 1-5 work when not typing.
export function FlowTabs({ flows }: { flows: FlowTab[] }) {
  const [active, setActive] = useState(0);
  const flow = flows[Math.min(active, flows.length - 1)];
  return (
    <div className="ft" onKeyDown={(e) => {
      if (/^INPUT|TEXTAREA/.test((e.target as HTMLElement)?.tagName ?? "")) return;
      const i = ["1", "2", "3", "4", "5"].indexOf(e.key);
      if (i >= 0 && i < flows.length) setActive(i);
    }}>
      <div className="ft-bar" role="tablist" aria-label="Flows">
        {flows.map((f, i) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={i === active}
            className={i === active ? "ft-tab on" : "ft-tab"}
            onClick={() => setActive(i)}
          >
            {f.title}
          </button>
        ))}
      </div>
      <div className="ft-panel" role="tabpanel">
        <p className="ft-aliases">{flow.aliases.map((a) => `“${a}”`).join("  ·  ")}</p>
        <ol className="ft-steps">
          {flow.steps.map((s, i) => (
            <li key={s.label}>
              <span className="ft-n">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <b>{s.button ? `Click ${s.label}` : `Go to ${s.label}`}</b>
                <code>{s.page}</code>
              </span>
            </li>
          ))}
        </ol>
        <p className="ft-hint">Wording is generated from labels — the flow stores ids only.</p>
      </div>
    </div>
  );
}
