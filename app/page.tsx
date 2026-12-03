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

const ROAD = "/brand/winding-country-road-signpost.webp";
const HAY = "/brand/golden-hay-bales.webp";
const GATE = "/brand/golden-fields-beyond-gate.webp";
const BARN = "/brand/golden-hour-barn-country.webp";

const GUIDE_STEPS = [
  "Open your notebook.",
  "Select the trip plan note.",
  "Click Tag and type \u2018travel\u2019.",
];

function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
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
  return scrolled;
}

// V1: current site, byte-identical classes (hardcoded hex, white/black).
function BentoCurrent() {
  const card = "rounded-3xl border border-black/8 bg-white p-7 shadow-[0_1px_2px_rgb(0_0_0/0.05)]";
  const shot = "relative mt-5 h-72 w-full overflow-hidden rounded-2xl";
  const [step, setStep] = useState(0);
  return (
    <>
      <style>{`@keyframes plus-ping { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--pointery-primary) 55%, transparent); } 35% { box-shadow: 0 0 0 10px transparent; } 36%, 100% { box-shadow: 0 0 0 0 transparent; } }`}</style>
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      <div className={`${card} flex flex-col`}>
        <p className="text-2xl font-semibold tracking-tight">Process</p>
        <p className="mt-1 text-[15px] leading-snug text-black/55">
          Walk them through each step, inside the app without forcing them to read the docs
        </p>
        <div className="relative mt-5 h-72 w-full overflow-hidden rounded-2xl">
          <Image src={ROAD} alt="" aria-hidden fill className="object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 p-4">
            <div className="pointery-guide origin-center scale-[0.82]" role="dialog" aria-label="Walk me through tagging a note" style={{ position: "static", width: "240px" }}>
              <div className="pointery-guide-title">
                Walk me through tagging a note <span>· {step + 1}/{GUIDE_STEPS.length}</span>
              </div>
              <p className="pointery-guide-step">{GUIDE_STEPS[step]}</p>
              <div className="pointery-guide-row">
                <button type="button" disabled={step === 0} onClick={() => setStep((n) => n - 1)}>
                  Back
                </button>
                {step < GUIDE_STEPS.length - 1 ? (
                  <button type="button" className="primary" onClick={() => setStep((n) => n + 1)}>
                    Next
                  </button>
                ) : (
                  <button type="button" className="primary" onClick={() => setStep(0)}>
                    Done
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={`${card} flex flex-col`}>
        <div className="max-w-sm">
          <p className="text-2xl font-semibold tracking-tight">Retrieve</p>
          <p className="mt-1 text-[15px] leading-snug text-black/55">
            Take users straight to the right screen &amp; the right element and pulse it
          </p>
        </div>
        <div className={shot}>
          <Image src={HAY} alt="" aria-hidden fill className="object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/15 p-4">
            <div className="flex w-full max-w-[280px] items-center gap-2 rounded-2xl bg-white/95 p-2 shadow-lg backdrop-blur">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/5 text-lg leading-none text-black/70"
                style={{ animation: "plus-ping 1s ease-out infinite" }}
              >
                +
              </span>
              <textarea rows={1} placeholder="Ask anything…" className="min-w-0 flex-1 resize-none bg-transparent text-[13px] text-black/70 outline-none placeholder:text-black/35" />
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#235789] text-sm text-white">
                ↑
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className={`${card} flex flex-col`}>
        <p className="text-2xl font-semibold tracking-tight">Act</p>
        <p className="mt-1 text-[15px] leading-snug text-black/55">
          Let users finish the work without finding the button, major actions are done only after user confirmation.
        </p>
        <div className={shot}>
          <Image src={GATE} alt="" aria-hidden fill className="object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 p-4">
            <div className="pointery-confirm origin-center scale-[0.82]" role="alertdialog" aria-label="Run this action?" style={{ position: "static", width: "240px" }}>
              <p>
                <strong>Run this action?</strong>
                <br />&ldquo;Mark deal Acme as Won on Pipeline table&rdquo; needs your confirmation.
              </p>
              <div className="pointery-guide-row">
                <button type="button">Cancel</button>
                <button type="button" className="primary">Confirm</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={`${card} flex flex-col`}>
        <p className="text-2xl font-semibold tracking-tight">Clarify</p>
        <p className="mt-1 text-[15px] leading-snug text-black/55">
          Give short answers to the users, right where the question was asked.
        </p>
        <div className={shot}>
          <Image src={BARN} alt="" aria-hidden fill className="object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/15 p-4">
            <div className="pointery-toast" role="status" style={{ position: "static", transform: "none" }}>
              Pipeline is $20k across 4 open deals.
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

// V2: same layout, synced to app/design tokens (no hardcoded hex/white/black;
// radius 14px per .demo-card; primary-hover #1E4A74, not #1b456e).
function BentoSynced() {
  const card = "rounded-[14px] border border-border bg-surface p-7 shadow-[0_1px_2px_rgb(0_0_0/0.05)]";
  const shot = "relative mt-5 h-72 w-full overflow-hidden rounded-[10px]";
  const [step, setStep] = useState(0);
  return (
    <>
      <style>{`@keyframes plus-ping { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--pointery-primary) 55%, transparent); } 35% { box-shadow: 0 0 0 10px transparent; } 36%, 100% { box-shadow: 0 0 0 0 transparent; } }`}</style>
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      <div className={`${card} flex flex-col`}>
        <p className="text-2xl font-semibold tracking-tight">Process</p>
        <p className="mt-1 text-[15px] leading-snug text-muted-foreground">
          Walk them through each step, inside the app without forcing them to read the docs
        </p>
        <div className="relative mt-5 h-72 w-full overflow-hidden rounded-[10px]">
          <Image src={ROAD} alt="" aria-hidden fill className="object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 p-4">
            <div className="pointery-guide origin-center scale-[0.82]" role="dialog" aria-label="Walk me through tagging a note" style={{ position: "static", width: "240px" }}>
              <div className="pointery-guide-title">
                Walk me through tagging a note <span>· {step + 1}/{GUIDE_STEPS.length}</span>
              </div>
              <p className="pointery-guide-step">{GUIDE_STEPS[step]}</p>
              <div className="pointery-guide-row">
                <button type="button" disabled={step === 0} onClick={() => setStep((n) => n - 1)}>
                  Back
                </button>
                {step < GUIDE_STEPS.length - 1 ? (
                  <button type="button" className="primary" onClick={() => setStep((n) => n + 1)}>
                    Next
                  </button>
                ) : (
                  <button type="button" className="primary" onClick={() => setStep(0)}>
                    Done
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={`${card} flex flex-col`}>
        <div className="max-w-sm">
          <p className="text-2xl font-semibold tracking-tight">Retrieve</p>
          <p className="mt-1 text-[15px] leading-snug text-muted-foreground">
            Take users straight to the right screen &amp; the right element and pulse it
          </p>
        </div>
        <div className={shot}>
          <Image src={HAY} alt="" aria-hidden fill className="object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/15 p-4">
            <div className="flex w-full max-w-[280px] items-center gap-2 rounded-[10px] bg-surface/95 p-2 shadow-lg backdrop-blur">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-lg leading-none text-muted-foreground"
                style={{ animation: "plus-ping 1s ease-out infinite" }}
              >
                +
              </span>
              <textarea rows={1} placeholder="Ask anything…" className="min-w-0 flex-1 resize-none bg-transparent text-[13px] text-muted-foreground outline-none placeholder:text-muted-foreground" />
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-white">
                ↑
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className={`${card} flex flex-col`}>
        <p className="text-2xl font-semibold tracking-tight">Act</p>
        <p className="mt-1 text-[15px] leading-snug text-muted-foreground">
          Let users finish the work without finding the button, major actions are done only after user confirmation.
        </p>
        <div className={shot}>
          <Image src={GATE} alt="" aria-hidden fill className="object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 p-4">
            <div className="pointery-confirm origin-center scale-[0.82]" role="alertdialog" aria-label="Run this action?" style={{ position: "static", width: "240px" }}>
              <p>
                <strong>Run this action?</strong>
                <br />&ldquo;Mark deal Acme as Won on Pipeline table&rdquo; needs your confirmation.
              </p>
              <div className="pointery-guide-row">
                <button type="button">Cancel</button>
                <button type="button" className="primary">Confirm</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={`${card} flex flex-col`}>
        <p className="text-2xl font-semibold tracking-tight">Clarify</p>
        <p className="mt-1 text-[15px] leading-snug text-muted-foreground">
          Give short answers to the users, right where the question was asked.
        </p>
        <div className={shot}>
          <Image src={BARN} alt="" aria-hidden fill className="object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/15 p-4">
            <div className="pointery-toast" role="status" style={{ position: "static", transform: "none" }}>
              Pipeline is $20k across 4 open deals.
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

function CurrentSite() {
  const scrolled = useScrolled();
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
        <div className="mx-auto mt-10 w-full max-w-5xl">
          <BentoCurrent />
        </div>
      </div>
      {/* Final CTA */}
      <div className="px-6 py-16 pb-24">
        <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl bg-[#020100] shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]">
          <div className="relative px-8 py-14 text-center md:py-20">
            <h2 className={`${figtree.className} mx-auto max-w-2xl text-4xl font-medium leading-tight tracking-tight text-white`}>
              Stop answering the same questions twice
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg leading-snug text-white/75">
              Drop in the palette, map your app, bring your key. Your users get answers where they ask.
            </p>
            <p className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-3">
              <CopyButton
                value="Run npx pointery in ths app and initialize with the prompt in POINTERY_PROMPT.md."
                label="Copy prompt to get started"
                className="h-auto! rounded-lg! border-0! bg-white! px-4! py-2! text-sm! font-medium! text-[#235789]! shadow-none! hover:bg-neutral-100!"
              />
            </p>
          </div>
        </div>
      </div>
      <footer className="border-t border-black/8 px-6 py-6">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between text-sm text-black/50">
          <span>© {new Date().getFullYear()} Pointery · MIT</span>
          <span className="flex items-center gap-4">
            <a href="https://github.com/farhantawfeeq56/pointery#readme" className="hover:text-black">Docs</a>
            <a href="https://github.com/farhantawfeeq56/pointery" className="hover:text-black">GitHub</a>
            <a href="https://www.npmjs.com/package/pointery" className="hover:text-black">npm</a>
          </span>
        </div>
      </footer>
    </div>
  );
}

function SyncedSite() {
  const scrolled = useScrolled();
  return (
    <div className={`${figtree.className} min-h-screen bg-background text-foreground`}>
      <style>{`::selection{background:var(--color-primary);color:#fff}`}</style>
      <nav className={`fixed inset-x-0 top-0 z-20 flex justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${scrolled ? "px-0" : "px-4"}`}>
        <div className={`flex w-full items-center justify-between py-2.5 backdrop-blur transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${scrolled ? "mt-0 max-w-full rounded-none border-b border-x-0 border-t-0 border-border bg-surface/90 px-6 shadow-none sm:px-10" : "mt-4 max-w-[440px] rounded-xl border border-border bg-surface/80 px-5 shadow-sm"}`}>
          <span className="flex items-center gap-2 text-base font-semibold text-foreground">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" /></svg>
            Pointery
          </span>
          <div className="flex items-center gap-6 text-sm font-normal text-foreground">
            <Link href="#">Docs</Link>
            <Link href="#" className="rounded-lg bg-primary px-4 py-1.5 font-medium text-white transition-colors hover:bg-primary-hover">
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
            className="h-auto! rounded-lg! border-0! bg-primary! px-4! py-2! text-sm! font-medium! text-white! shadow-none! hover:bg-primary-hover!"
          />
        </p>
        <div className="relative mx-auto mt-10 w-full max-w-5xl overflow-hidden rounded-[14px] border border-border shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]">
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
        <div className="mx-auto mt-10 w-full max-w-5xl">
          <BentoSynced />
        </div>
      </div>
      {/* Final CTA */}
      <div className="px-6 py-16 pb-24">
        <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-[14px] bg-foreground shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]">
          <div className="relative px-8 py-14 text-center md:py-20">
            <h2 className={`${figtree.className} mx-auto max-w-2xl text-4xl font-medium leading-tight tracking-tight text-background`}>
              Stop answering the same questions twice
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg leading-snug text-background/75">
              Drop in the palette, map your app, bring your key. Your users get answers where they ask.
            </p>
            <p className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-3">
              <CopyButton
                value="Run npx pointery in ths app and initialize with the prompt in POINTERY_PROMPT.md."
                label="Copy prompt to get started"
                className="h-auto! rounded-lg! border-0! bg-surface! px-4! py-2! text-sm! font-medium! text-primary! shadow-none! hover:bg-surface-muted!"
              />
            </p>
          </div>
        </div>
      </div>
      <footer className="border-t border-border px-6 py-6">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} Pointery · MIT</span>
          <span className="flex items-center gap-4">
            <a href="https://github.com/farhantawfeeq56/pointery#readme" className="hover:text-foreground">Docs</a>
            <a href="https://github.com/farhantawfeeq56/pointery" className="hover:text-foreground">GitHub</a>
            <a href="https://www.npmjs.com/package/pointery" className="hover:text-foreground">npm</a>
          </span>
        </div>
      </footer>
    </div>
  );
}

// vartest2: 1 = current, 2 = design-system synced. Temporary test chrome.
export default function Home() {
  const [variant, setVariant] = useState(1);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "1") setVariant(1);
      if (e.key === "2") setVariant(2);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      {variant === 1 ? <CurrentSite /> : <SyncedSite />}
      <div className="fixed bottom-4 right-4 z-50 flex gap-1 rounded-full border border-border bg-surface p-1 shadow-md">
        {[1, 2].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setVariant(n)}
            aria-pressed={variant === n}
            title={n === 1 ? "Variant 1: current (key 1)" : "Variant 2: design-system synced (key 2)"}
            className={
              variant === n
                ? "rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background"
                : "rounded-full px-3 py-1 text-xs font-semibold text-muted-foreground hover:bg-surface-muted"
            }
          >
            {n}
          </button>
        ))}
      </div>
    </>
  );
}
