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

const FAQS = [
  {
    q: "What is Pointery?",
    a: "A drop-in palette for your SaaS. Your users press a shortcut, ask anything, and Pointery highlights the right element, navigates to the right page, walks them through steps, answers, or runs an action.",
  },
  {
    q: "How does it know where things are?",
    a: "You keep a small pointery.context.json map of stable data-pointery ids, pages, flows, and allowlisted actions. Your coding agent generates it from POINTERY_PROMPT.md, and /api/ask sends only the top-ranked slice as context to the model.",
  },
  {
    q: "Do I need my own LLM key?",
    a: "Yes, bring your own key. The LLM call stays server-side in your /api/ask route using an OpenAI-compatible endpoint. Without a URL, the bundled keyword resolver answers so the demo still works.",
  },
  {
    q: "Does any data go to Pointery?",
    a: "No. There is no telemetry, no hosted dashboard, no Pointery-run backend. Queries go from your UI to your route to your model provider. Nothing comes to us.",
  },
  {
    q: "Are actions safe?",
    a: "The resolver output is untrusted text, so Pointery only executes actions declared in your context file. Mark anything destructive with confirm: true and the user must confirm before it runs.",
  },
  {
    q: "How much setup is it?",
    a: (
      <>
        Around 10 lines: install pointery, mount {"<Pointery/>"} once in your layout, run npx pointery init for the starter map and route, then add data-pointery ids to the controls you want reachable. Copy this prompt to get started:
        <code className="mt-3 block rounded-xl bg-black/[0.04] px-4 py-3 font-mono text-[13px] leading-relaxed text-black/70">
          Run npx pointery in ths app and initialize with the prompt in POINTERY_PROMPT.md.
        </code>
      </>
    ),
  },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="overflow-hidden rounded-3xl border border-black/8 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
      {FAQS.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} className={i > 0 ? "border-t border-black/8" : undefined}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-black/[0.02] sm:px-8"
            >
              <span className="text-[17px] font-semibold tracking-tight">{item.q}</span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? "rotate-45 border-black/10 bg-[#F7F7F7] text-black" : "border-black/10 bg-black/[0.03] text-black/60"}`}
                aria-hidden
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M7 1v12M1 7h12" /></svg>
              </span>
            </button>
            <div
              className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="overflow-hidden">
                <div className="px-6 pb-6 text-[15px] leading-relaxed text-black/55 sm:px-8">{item.a}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Bento() {
  const card = "isolate rounded-3xl border border-black/8 bg-white p-7 shadow-[0_1px_2px_rgb(0_0_0/0.05)]";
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

export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [highlightInstall, setHighlightInstall] = useState(false);
  const [heroReset, setHeroReset] = useState(0);
  const [year, setYear] = useState<number | null>(null);

  // Mount-once clock read, deferred off the render path so prerender never evaluates `new Date()`.
  useEffect(() => {
    queueMicrotask(() => setYear(new Date().getFullYear()));
  }, []);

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
    const els = [document.getElementById("questions"), document.getElementById("faq")].filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;
    const visible = new Set<string>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        setHighlightInstall(visible.size > 0);
      },
      { threshold: 0.15 }
    );
    for (const el of els) obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div className={`${figtree.className} min-h-screen bg-[#FDFFFC] text-[#020100]`}>
      <style>{`::selection{background:#235789;color:#fff}`}</style>
      <nav aria-label="Primary" className={`fixed inset-x-0 top-0 z-50 flex justify-center pt-[env(safe-area-inset-top)] transition-[padding] duration-300 ease-out ${scrolled ? "px-0" : "px-4"}`}>
        <div className={`flex w-full items-center justify-between py-2.5 backdrop-blur transition-[max-width,margin-top,padding,border-radius,background-color,border-color,box-shadow] duration-300 ease-out ${scrolled ? "mt-0 max-w-full rounded-none border-b border-x-0 border-t-0 border-border bg-white/70 px-6 shadow-none sm:px-10" : "mt-4 max-w-[440px] rounded-xl border border-border bg-white/80 px-5 shadow-sm"}`}>
          <Link href="/" aria-label="Pointery home" className="flex items-center gap-2 rounded-md text-base font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235789]">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" /></svg>
            Pointery
          </Link>
          <div className="flex items-center gap-6 text-sm font-normal text-foreground">
            <Link href="/docs" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235789]">Docs</Link>
            <a
              href="#install"
              onClick={(e) => {
                // Explicit smooth scroll: the global `scroll-behavior` rule is not
                // applied by the running dev CSS pipeline, so anchor jumps land hard.
                const el = document.getElementById("install");
                if (!el) return;
                e.preventDefault();
                el.scrollIntoView({
                  behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
                });
                window.history.replaceState(null, "", "#install");
              }}
              className={`rounded-lg px-4 py-1.5 font-normal transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235789] ${highlightInstall ? "bg-[#235789] text-white" : "bg-transparent text-foreground"}`}
            >
              Install
            </a>
          </div>
        </div>
      </nav>
      {/* Hero: headline on top, live brand 1-7 collage as the visual in the backdrop panel */}
      <div id="get-started" className="scroll-mt-20 px-6 pb-16 pt-[120px] text-center">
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
        <p className="mx-auto mt-3 text-[13px] text-black/45">Free to use · Bring your own key · No data leaves your app</p>
        <div className="relative mx-auto mt-10 w-full max-w-5xl overflow-hidden rounded-2xl border border-border shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]">
          <Image
            src="/brand/vintage-biplane-fields.webp"
            alt=""
            aria-hidden
            fill
            priority
            className="absolute inset-0 h-full w-full object-cover object-[50%_25%]"
          />
          <div className="relative flex h-[300px] items-center justify-center overflow-hidden px-4 md:h-[440px]">
            <div className="relative origin-center sm:scale-95 md:scale-100">
              <BrandFullMini key={heroReset} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setHeroReset((n) => n + 1)}
            title="Reset hero layout"
            aria-label="Reset hero layout"
            className="absolute bottom-3 right-3 z-10 hidden items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur transition hover:bg-black/55 hover:text-white md:flex"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
            Reset
          </button>
        </div>
      </div>
      {/* Questions bento */}
      <div id="questions" className="scroll-mt-20 px-6 pb-24">
        <h2 className={`${figtree.className} mx-auto max-w-3xl text-center text-4xl font-medium leading-tight tracking-tight text-foreground`}>
          For all types of questions they ask
        </h2>
        <div className="mx-auto mt-10 w-full max-w-5xl">
          <Bento />
        </div>
      </div>
      {/* FAQ */}
      <div id="faq" className="scroll-mt-20 px-6 pb-24">
        <h2 className={`${figtree.className} mx-auto max-w-3xl text-center text-4xl font-medium leading-tight tracking-tight text-foreground`}>
          Answers to your questions
        </h2>
        <div className="mx-auto mt-10 w-full max-w-3xl">
          <Faq />
        </div>
      </div>
      {/* Final CTA */}
      <div className="px-6 py-16 pb-24 scroll-mt-20" id="install">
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
            <p className="mx-auto mt-3 text-[13px] text-white/55">Free to use · Bring your own key · No data leaves your app</p>
          </div>
        </div>
      </div>
      <footer className="border-t border-black/8 px-6 py-6">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between text-sm text-black/50">
          <span>© {year ?? ""} Pointery · MIT</span>
          <span className="flex items-center gap-4">
            <Link href="/docs" className="hover:text-black">Docs</Link>
            <a href="https://github.com/farhantawfeeq56/pointery" className="hover:text-black">GitHub</a>
            <a href="https://www.npmjs.com/package/pointery" className="hover:text-black">npm</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
