"use client";

import { useEffect, useState } from "react";
import { Figtree } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { BrandFullMini } from "./brand-full-mini";
import { CopyButton } from "@/components/interior/copy-button";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const BENTO_TILES = [
  { cls: "col-span-8", style: { height: "11.375rem", borderRadius: "0.875rem" } as const },
  { cls: "col-span-4 row-span-2", style: { minHeight: "23.625rem", borderRadius: "0.875rem" } as const },
  { cls: "col-span-4 row-span-2", style: { minHeight: "23.625rem", borderRadius: "0.875rem" } as const },
  { cls: "col-span-4", style: { height: "11.375rem", borderRadius: "0.875rem" } as const },
  { cls: "col-span-8", style: { height: "13.125rem", borderRadius: "0.875rem" } as const },
];

// vartest: bento tile colors from the design system (globals.css tokens).
const BENTO_COLORS = [
  ["#DDDDDD", "#DDDDDD", "#DDDDDD", "#DDDDDD", "#DDDDDD"],
  ["#F2F2EF", "#ECF2F3", "#F2F2EF", "#ECF2F3", "#F2F2EF"],
  ["#E1EBF3", "#E1EBF3", "#E1EBF3", "#E1EBF3", "#E1EBF3"],
  ["#E1EBF3", "#D9EFF2", "#DDF0E2", "#FEF3B8", "#FDEAD3"],
  ["#235789", "#235789", "#235789", "#235789", "#235789"],
];
const BENTO_BORDERS = ["transparent", "#E5E5E2", "transparent", "transparent", "transparent"];

export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [bentoVariant, setBentoVariant] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // Hysteresis: engage past 40px, release below 16px - no flicker at the edge.
        setScrolled((prev) => (prev ? window.scrollY > 16 : window.scrollY > 40));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) setBentoVariant(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={`${figtree.className} min-h-screen bg-[#FDFFFC] text-[#020100]`}>
      <style>{`::selection{background:#235789;color:#fff}`}</style>
      <nav className={`fixed inset-x-0 top-0 z-20 flex justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${scrolled ? "px-0" : "px-4"}`}>
        <div className={`flex w-full items-center justify-between py-2.5 backdrop-blur transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${scrolled ? "mt-0 max-w-full rounded-none border-b border-x-0 border-t-0 border-border bg-white/90 px-6 shadow-none sm:px-10" : "mt-4 max-w-[440px] rounded-xl border border-border bg-white/80 px-5 shadow-sm"}`}>
          <span className="flex items-center gap-2 text-base font-semibold text-foreground">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" /></svg>
            Pointery
          </span>
          <div className="flex items-center gap-6 text-sm font-normal text-foreground">
            <Link href="#">Docs</Link>
            <Link href="#" className="rounded-lg bg-[#235789] px-4 py-1.5 font-medium text-white">
              Install
            </Link>
          </div>
        </div>
      </nav>
      {/* Hero: headline on top, live brand 1-7 collage as the visual in the backdrop panel */}
      <div className="px-6 pb-16 pt-[120px] text-center">
        <h1
          className={`${figtree.className} mx-auto max-w-3xl text-5xl font-medium leading-[1.02] tracking-tight text-foreground`}
        >
          Let your users search &amp;
          <br />take actions inside your app
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-snug text-muted-foreground">
          One palette for your whole app with answers, walkthroughs, and
          actions, right where your users are.
        </p>
        <p className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-3">
          <CopyButton
            value="Run npx pointery in ths app and initialize with the prompt in POINTERY_PROMPT.md."
            label="Copy prompt to get started"
            className="h-auto! rounded-lg! border-0! bg-[#235789]! px-4! py-2! text-sm! font-medium! text-white! shadow-none! hover:bg-[#1b456e]!"
          />
        </p>
        <div className="relative mx-auto mt-10 w-full max-w-5xl overflow-hidden rounded-2xl border border-border shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]">
          <Image
            src="/brand/vintage-biplane-fields.webp"
            alt=""
            aria-hidden
            fill
            priority
            className="absolute inset-0 h-full w-full object-cover object-[50%_25%]"
          />
          <div className="relative flex h-[400px] items-center justify-center overflow-hidden px-4 md:h-[440px]">
            <div className="relative origin-center scale-90 sm:scale-95 md:scale-100">
              <BrandFullMini />
            </div>
          </div>
        </div>
      </div>
      {/* Questions bento */}
      <div className="px-6 pb-24">
        <h2 className={`${figtree.className} mx-auto max-w-3xl text-center text-4xl font-medium leading-tight tracking-tight text-foreground`}>
          For all types of questions they ask
        </h2>
        <div className="mx-auto mt-10 grid w-full grid-cols-12" style={{ gap: "0.875rem" }}>
          {BENTO_TILES.map((t, i) => (
            <div
              key={i}
              className={t.cls}
              style={{ ...t.style, background: BENTO_COLORS[bentoVariant][i], border: `1px solid ${BENTO_BORDERS[bentoVariant]}` }}
            />
          ))}
        </div>
      </div>
      <div className="fixed bottom-4 right-4 z-50 flex gap-1 rounded-full border border-border bg-white p-1 shadow-md">
        {BENTO_COLORS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setBentoVariant(i)}
            aria-pressed={i === bentoVariant}
            title={`Color variant ${i + 1} (key ${i + 1})`}
            className={
              i === bentoVariant
                ? "rounded-full bg-[#235789] px-3 py-1 text-xs font-semibold text-white"
                : "rounded-full px-3 py-1 text-xs font-semibold text-muted-foreground hover:bg-surface-muted"
            }
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
