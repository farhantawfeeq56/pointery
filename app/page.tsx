"use client";

import { useEffect, useState } from "react";
import { Figtree } from "next/font/google";
import Image from "next/image";
import Link from "next/link";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const HEADLINE = "Let your users search & take actions inside your app";

// vartest3: hero image position — 1 right (current), 2 left (mirror), 3 center (conventional).
export default function Home() {
  const [v, setV] = useState(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "1") setV(1);
      if (e.key === "2") setV(2);
      if (e.key === "3") setV(3);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={`${figtree.className} min-h-screen`}>
      <nav className="absolute left-[51px] right-[51px] top-0 flex h-[56px] items-center justify-between">
        <span className="flex items-center gap-2 text-base font-semibold text-foreground">
          <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" /></svg>
          Pointery
        </span>
        <div className="flex items-center gap-6 text-sm font-normal text-foreground">
          <Link href="#">Docs</Link>
          <Link href="#">Install</Link>
        </div>
      </nav>

      {v === 3 ? (
        /* Conventional: centered text, image centered below */
        <div className="px-6 pb-16 pt-[120px] text-center">
          <h1 className="mx-auto max-w-3xl text-5xl font-medium leading-tight text-foreground">
            {HEADLINE}
          </h1>
          <div className="relative mx-auto mt-10 h-[52vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-border shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]">
            <Image
              src="/brand/vintage-biplane.png"
              alt="Vintage biplane over pastoral fields"
              width={1600}
              height={900}
              priority
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      ) : (
        <>
          <h1
            className={
              v === 1
                ? "absolute left-[51px] top-[56px] max-w-xl text-5xl font-medium leading-tight text-foreground"
                : "absolute right-[51px] top-[56px] max-w-xl text-5xl font-medium leading-tight text-foreground"
            }
          >
            {HEADLINE}
          </h1>
          {/* Hero visual: biplane fields, full height to the fold */}
          <div
            className={
              v === 1
                ? "absolute bottom-0 right-0 top-[56px] hidden w-[560px] lg:block"
                : "absolute bottom-0 left-0 top-[56px] hidden w-[560px] lg:block"
            }
          >
            <div
              className={
                v === 1
                  ? "relative h-full overflow-hidden rounded-tl-2xl border border-b-0 border-r-0 border-border shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]"
                  : "relative h-full overflow-hidden rounded-tr-2xl border border-b-0 border-l-0 border-border shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]"
              }
            >
              <Image
                src="/brand/vintage-biplane.png"
                alt="Vintage biplane over pastoral fields"
                width={1200}
                height={1600}
                priority
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>
        </>
      )}

      {/* vartest toolbar */}
      <div className="fixed bottom-4 right-4 z-50 flex gap-1 rounded-full border border-border bg-surface p-1 shadow-md">
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setV(n)}
            aria-pressed={v === n}
            title={`Variant ${n} (key ${n})`}
            className={
              v === n
                ? "rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background"
                : "rounded-full px-3 py-1 text-xs font-semibold text-muted-foreground hover:bg-surface-muted"
            }
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
