"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const VARIANTS = [
  {
    src: "/hero-mock-v2.png",
    width: 5760,
    height: 3600,
    alt: "Pointery palette answering questions, walking through closing a deal, and confirming an action inside the demo CRM",
  },
  {
    src: "/hero-mock-v3.png",
    width: 5432,
    height: 2792,
    alt: "Pointery palette with query list, confirm step, and guide over the demo pipeline",
  },
];

// Dev-only variant switcher for hero mock testing: keys 1-2 + floating toolbar.
export function HeroVariants() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "1") setActive(0);
      if (e.key === "2") setActive(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      {VARIANTS.map((v, i) => (
        <Image
          key={v.src}
          src={v.src}
          alt={v.alt}
          width={v.width}
          height={v.height}
          priority={i === 0}
          className={i === active ? "mt-8 w-full max-w-5xl" : "hidden"}
        />
      ))}
      <div className="fixed bottom-4 right-4 z-50 flex gap-1 rounded-full border border-border bg-surface p-1 shadow-md">
        {VARIANTS.map((v, i) => (
          <button
            key={v.src}
            type="button"
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            title={`Variant ${i + 1} (key ${i + 1})`}
            className={
              i === active
                ? "py-save rounded-full px-3 py-1 text-xs font-semibold text-white"
                : "rounded-full px-3 py-1 text-xs font-semibold text-muted-foreground hover:bg-surface-muted"
            }
          >
            {i + 1}
          </button>
        ))}
      </div>
    </>
  );
}
