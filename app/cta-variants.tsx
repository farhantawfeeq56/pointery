"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Figtree } from "next/font/google";
import { CopyButton } from "@/components/interior/copy-button";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const PROMPT = "Run npx pointery in ths app and initialize with the prompt in POINTERY_PROMPT.md.";
const HEADLINE = "Stop answering the same questions twice";
const SUB = "Drop in the palette, map your app, bring your key. Your users get answers where they ask.";

function CtaButton({ light = false }: { light?: boolean }) {
  return (
    <CopyButton
      value={PROMPT}
      label="Copy prompt to get started"
      className={
        light
          ? "h-auto! rounded-lg! border-0! bg-white! px-4! py-2! text-sm! font-medium! text-[#235789]! shadow-none! hover:bg-neutral-100!"
          : "h-auto! rounded-lg! border-0! bg-[#235789]! px-4! py-2! text-sm! font-medium! text-white! shadow-none! hover:bg-[#1b456e]!"
      }
    />
  );
}

function V1Centered() {
  return (
    <div className="px-6 pt-16 pb-40 text-center">
      <h2 className={`${figtree.className} mx-auto max-w-3xl text-4xl font-medium leading-tight tracking-tight text-foreground`}>
        {HEADLINE}
      </h2>
      <p className="mx-auto mt-5 max-w-xl text-lg leading-snug text-muted-foreground">{SUB}</p>
      <p className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-3">
        <CtaButton />
      </p>
    </div>
  );
}

function V2Split() {
  return (
    <div className="px-6 pt-16 pb-40">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-medium tracking-wide text-[#235789]">Get started</p>
          <h2 className={`${figtree.className} mt-3 text-4xl font-medium leading-tight tracking-tight text-foreground`}>
            {HEADLINE}
          </h2>
          <p className="mt-5 text-lg leading-snug text-muted-foreground">{SUB}</p>
        </div>
        <p className="flex shrink-0 items-center gap-3">
          <CtaButton />
        </p>
      </div>
    </div>
  );
}

function V3BrandPanel() {
  return (
    <div className="px-6 pt-16 pb-40">
      <div className="mx-auto w-full max-w-5xl rounded-3xl bg-[#235789] px-8 py-14 text-center shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)] md:py-16">
        <h2 className={`${figtree.className} mx-auto max-w-2xl text-4xl font-medium leading-tight tracking-tight text-white`}>
          {HEADLINE}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-snug text-white/70">{SUB}</p>
        <p className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-3">
          <CtaButton light />
        </p>
      </div>
    </div>
  );
}

function V4Inline() {
  return (
    <div className="px-6 pt-16 pb-40">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-5 border-y border-black/8 py-10">
        <h2 className={`${figtree.className} max-w-xl text-3xl font-medium leading-tight tracking-tight text-foreground`}>
          {HEADLINE}
        </h2>
        <p className="flex shrink-0 items-center gap-3">
          <CtaButton />
        </p>
      </div>
    </div>
  );
}

function V5Photo() {
  return (
    <div className="px-6 pt-16 pb-40">
      <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]">
        <Image
          src="/brand/golden-fields-beyond-gate.webp"
          alt=""
          aria-hidden
          fill
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative px-8 py-14 text-center md:py-20">
          <h2 className={`${figtree.className} mx-auto max-w-2xl text-4xl font-medium leading-tight tracking-tight text-white`}>
            {HEADLINE}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-snug text-white/75">{SUB}</p>
          <p className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-3">
            <CtaButton light />
          </p>
        </div>
      </div>
    </div>
  );
}

const VARIANTS = [V1Centered, V2Split, V3BrandPanel, V4Inline, V5Photo];

export function CtaVariants() {
  const [variant, setVariant] = useState(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) setVariant(n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const Active = VARIANTS[variant - 1];

  return (
    <>
      <Active />
      <div
        role="toolbar"
        aria-label="CTA variants"
        className="fixed bottom-4 right-4 z-50 flex items-center gap-1 rounded-full border border-black/10 bg-white/90 px-2 py-1.5 shadow-lg backdrop-blur"
      >
        <span className="px-1.5 text-[11px] font-medium text-black/40">CTA</span>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setVariant(n)}
            aria-pressed={variant === n}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-medium transition-colors ${
              variant === n ? "bg-[#235789] text-white" : "text-black/60 hover:bg-black/5"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </>
  );
}
