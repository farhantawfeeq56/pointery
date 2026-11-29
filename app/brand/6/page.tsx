"use client";

import { useState } from "react";
import config from "@/pointery.config.json";

const TITLE: string = config.labels?.confirmTitle ?? "Run this action?";

// Standalone confirm dialog: the same markup/classes as <Pointery/>
// pending-action confirmation, rendered directly.
export default function BrandSix() {
  const [done, setDone] = useState(false);

  return (
    <main className="min-h-screen flex items-start justify-center px-4 pt-24">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>
      {done ? (
        <div className="pointery-toast" role="status">
          Completed “Mark deal Acme as Won on Pipeline table”.
        </div>
      ) : (
        <div className="pointery-confirm" role="alertdialog" aria-label={TITLE}>
          <p>
            <strong>{TITLE}</strong>
            <br />“Mark deal Acme as Won on Pipeline table” needs your
            confirmation.
          </p>
          <div className="pointery-guide-row">
            <button type="button">Cancel</button>
            <button
              type="button"
              className="primary"
              onClick={() => setDone(true)}
            >
              Confirm
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
