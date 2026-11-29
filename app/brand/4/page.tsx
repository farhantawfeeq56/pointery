"use client";

import { useState } from "react";
import { pulse } from "pointery";

// Standalone navigate: the same go-then-pulse sequence <Pointery/>
// runs after `router.push(go)` - a mock URL bar plus the target anchor.
export default function BrandFour() {
  const [path, setPath] = useState("/demo");

  const takeMeThere = () => {
    setPath("/demo/pipeline");
    window.setTimeout(() => pulse("pipeline-table"), 450);
  };

  return (
    <main className="min-h-screen flex flex-col items-center gap-6 px-4 pt-24">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>
      <div className="w-full max-w-md rounded-xl border px-4 py-3 font-mono text-sm">
        {path}
      </div>
      <div
        data-pointery="pipeline-table"
        className="w-full max-w-md rounded-xl border px-6 py-8 text-center text-sm"
      >
        Pipeline table (anchor: <code>pipeline-table</code>, page:{" "}
        <code>/demo/pipeline</code>)
      </div>
      <button
        type="button"
        onClick={takeMeThere}
        className="rounded-full border px-4 py-2 text-sm"
      >
        Ask “where is the pipeline?” → go
      </button>
    </main>
  );
}
