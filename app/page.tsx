"use client";

import { useEffect, useState } from "react";
import { Figtree } from "next/font/google";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const gambetta = localFont({
  src: [
    { path: "../public/fonts/gambetta/Gambetta-Regular.woff2", weight: "400" },
    { path: "../public/fonts/gambetta/Gambetta-Medium.woff2", weight: "500" },
  ],
});

function Mark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}><path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" /></svg>
  );
}

function Links({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-6 text-sm font-normal ${className}`}>
      <Link href="#">Docs</Link>
      <Link href="#">Install</Link>
    </div>
  );
}

function Nav({ v }: { v: number }) {
  if (v === 2)
    return (
      <nav className="absolute left-1/2 top-4 z-20 -translate-x-1/2">
        <div className="flex items-center gap-8 rounded-full border border-border bg-white/80 py-2.5 pl-5 pr-6 shadow-md backdrop-blur">
          <span className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Mark /> Pointery
          </span>
          <Links />
        </div>
      </nav>
    );
  if (v === 3)
    return (
      <nav className="absolute left-[51px] right-[51px] top-0 flex h-[64px] items-center justify-between">
        <span className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Mark /> Pointery
        </span>
        <div className="flex items-center gap-6 text-sm font-normal text-foreground">
          <Link href="#">Docs</Link>
          <Link href="#">Install</Link>
          <Link href="#" className="rounded-full bg-[#020100] px-4 py-1.5 font-medium text-white">
            Get started
          </Link>
        </div>
      </nav>
    );
  if (v === 4)
    return (
      <nav className="absolute left-[51px] right-[51px] top-0 grid h-[64px] grid-cols-[1fr_auto_1fr] items-center">
        <Links />
        <span className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Mark /> Pointery
        </span>
        <div className="flex justify-end">
          <Link href="#" className="rounded-full border border-border px-4 py-1.5 text-sm font-medium text-foreground">
            Get started
          </Link>
        </div>
      </nav>
    );
  if (v === 5)
    return (
      <nav className="absolute left-[51px] right-[51px] top-0 flex h-[56px] items-center justify-between border-b border-border">
        <span className="text-base font-semibold tracking-tight text-foreground">Pointery</span>
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          <Link href="#" className="px-2 py-1 hover:text-foreground">Docs</Link>
          <span aria-hidden className="h-3 w-px bg-border" />
          <Link href="#" className="px-2 py-1 hover:text-foreground">Install</Link>
        </div>
      </nav>
    );
  if (v === 6)
    return (
      <nav className="absolute inset-x-0 top-0 flex h-[56px] items-center justify-between bg-[#020100] px-[51px]">
        <span className="flex items-center gap-2 text-base font-semibold text-white">
          <Mark /> Pointery
        </span>
        <div className="flex items-center gap-6 text-sm font-normal text-white/80">
          <Link href="#" className="hover:text-white">Docs</Link>
          <Link href="#" className="hover:text-white">Install</Link>
        </div>
      </nav>
    );
  if (v === 7)
    return (
      <nav className="absolute inset-x-0 top-0 flex h-[56px] items-center justify-between bg-[#235789] px-[51px]">
        <span className="flex items-center gap-2 text-base font-semibold text-white">
          <Mark /> Pointery
        </span>
        <div className="flex items-center gap-6 text-sm font-normal text-white/80">
          <Link href="#" className="hover:text-white">Docs</Link>
          <Link href="#" className="hover:text-white">Install</Link>
        </div>
      </nav>
    );
  if (v === 8)
    return (
      <nav className="absolute left-[51px] right-[51px] top-0 flex h-[72px] items-center justify-between border-b border-border">
        <span className="flex items-center gap-2.5 text-lg font-semibold text-foreground">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#F1D302] text-[#020100]">
            <Mark className="h-5 w-5" />
          </span>
          Pointery
        </span>
        <Links />
      </nav>
    );
  if (v === 9)
    return (
      <nav className="absolute left-[51px] right-[51px] top-0 flex h-[56px] items-center justify-between">
        <span className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Mark /> Pointery
        </span>
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Link href="#" className="rounded-full px-4 py-1.5 hover:bg-black/5">Docs</Link>
          <Link href="#" className="rounded-full px-4 py-1.5 hover:bg-black/5">Install</Link>
        </div>
      </nav>
    );
  if (v === 10)
    return (
      <nav className="absolute left-[51px] right-[51px] top-0 flex h-[56px] items-center justify-between">
        <span className="text-base font-semibold text-foreground">Pointery</span>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Link href="#" className="hover:text-foreground">Docs</Link>
          <span aria-hidden>·</span>
          <Link href="#" className="hover:text-foreground">Install</Link>
        </div>
      </nav>
    );
  return (
    <nav className="absolute left-[51px] right-[51px] top-0 flex h-[56px] items-center justify-between">
      <span className="flex items-center gap-2 text-base font-semibold text-foreground">
        <Mark /> Pointery
      </span>
      <Links className="text-foreground" />
    </nav>
  );
}

// vartest10: navbar versions — keys 1-9/0, toolbar bottom-right.
export default function Home() {
  const [v, setV] = useState(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key >= "1" && e.key <= "9") setV(Number(e.key));
      if (e.key === "0") setV(10);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={`${figtree.className} min-h-screen bg-[#FDFFFC] text-[#020100]`}>
      <Nav v={v} />
      {/* Conventional centered hero: text on top, biplane image centered below */}
      <div className="px-6 pb-16 pt-[120px] text-center">
        <h1 className={`${gambetta.className} mx-auto max-w-3xl text-5xl font-medium leading-[1.1] tracking-tight text-foreground`}>
          Let your users search &amp;
          <br />take actions inside your app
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

      {/* vartest toolbar */}
      <div className="fixed bottom-4 right-4 z-50 flex gap-1 rounded-full border border-border bg-surface p-1 shadow-md">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setV(n)}
            aria-pressed={v === n}
            title={`Variant ${n} (key ${n === 10 ? 0 : n})`}
            className={
              v === n
                ? "rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background"
                : "rounded-full px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:bg-surface-muted"
            }
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
