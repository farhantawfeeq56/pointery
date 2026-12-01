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

function Handles() {
  const c =
    "absolute h-2 w-2 rounded-[2px] bg-white shadow-[0_0_8px_rgba(140,170,255,1)]";
  return (
    <>
      <span aria-hidden className={`${c} -left-[5px] -top-[5px]`} />
      <span aria-hidden className={`${c} -right-[5px] -top-[5px]`} />
      <span aria-hidden className={`${c} -bottom-[5px] -left-[5px]`} />
      <span aria-hidden className={`${c} -bottom-[5px] -right-[5px]`} />
    </>
  );
}

function OMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="#F1D302"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="inline h-[0.68em] w-[0.68em] self-center"
    >
      <path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" />
    </svg>
  );
}

function Box({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block rounded-md border-2 border-[#bcd3ff] px-2 shadow-[0_0_18px_rgba(140,170,255,0.9),inset_0_0_12px_rgba(140,170,255,0.35)]">
      <Handles />
      {children}
    </span>
  );
}

function Headline({ v }: { v: number }) {
  const cls = `${gambetta.className} mx-auto max-w-3xl text-5xl font-medium leading-[1.1] tracking-tight text-foreground`;
  if (v === 2)
    return (
      <h1 className={cls}>
        Let your users <Box>search</Box> &amp;
        <br />
        take <Box>actions</Box> inside your app
      </h1>
    );
  if (v === 3)
    return (
      <h1 className={cls}>
        Let your users{" "}
        <span className="border-b-4 border-[#bcd3ff] pb-0.5 shadow-[0_6px_16px_-4px_rgba(140,170,255,0.9)]">
          search
        </span>{" "}
        &amp;
        <br />
        take{" "}
        <span className="border-b-4 border-[#F1D302] pb-0.5 shadow-[0_6px_16px_-4px_rgba(241,210,2,0.7)]">
          actions
        </span>{" "}
        inside your app
      </h1>
    );
  if (v === 4)
    return (
      <h1 className={cls}>
        Let your users{" "}
        <span className="rounded-full bg-[#F1D302] px-4 text-[#020100]">
          search
        </span>{" "}
        &amp;
        <br />
        take{" "}
        <span className="rounded-full border border-[rgba(253,255,252,0.4)] bg-white/10 px-4">
          actions
        </span>{" "}
        inside your app
      </h1>
    );
  if (v === 5)
    return (
      <h1 className={cls}>
        Let your users{" "}
        <span className="rounded-sm bg-[#F1D302]/90 px-1 text-[#020100]">
          search
        </span>{" "}
        &amp;
        <br />
        take{" "}
        <span className="rounded-sm bg-[#bcd3ff]/90 px-1 text-[#020100]">
          actions
        </span>{" "}
        inside your app
      </h1>
    );
  return (
    <h1 className={cls}>
      Let your users <Box>search</Box> &amp;
      <br />
      take acti
      <OMark />
      ns inside your app
    </h1>
  );
}

// vartest5: inline-element treatments — 1 box+glyph, 2 both boxed,
// 3 glow underlines, 4 pills, 5 highlighter.
export default function Home() {
  const [v, setV] = useState(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key >= "1" && e.key <= "5") setV(Number(e.key));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className={`${figtree.className} min-h-screen bg-[#235789]`}
      style={{
        ["--color-foreground" as string]: "#FDFFFC",
        ["--color-muted-foreground" as string]: "rgba(253, 255, 252, 0.72)",
        ["--color-border" as string]: "rgba(253, 255, 252, 0.22)",
      }}
    >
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
      {/* Conventional centered hero: text on top, biplane image centered below */}
      <div className="px-6 pb-16 pt-[120px] text-center">
        <Headline v={v} />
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
        {[1, 2, 3, 4, 5].map((n) => (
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
