"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const ROAD = "/brand/winding-country-road-signpost.webp";
const HAY = "/brand/golden-hay-bales.webp";
const GATE = "/brand/golden-fields-beyond-gate.webp";
const BARN = "/brand/golden-hour-barn-country.webp";

const GUIDE_STEPS = [
  "Open your notebook.",
  "Select the trip plan note.",
  "Click Tag and type \u2018travel\u2019.",
];

const card =
  "rounded-3xl border border-black/8 bg-white p-7 shadow-[0_1px_2px_rgb(0_0_0/0.05)]";
const SHOT = "relative mt-5 h-72 w-full overflow-hidden rounded-2xl";
const SHOT_SM = "relative mt-5 h-48 w-full overflow-hidden rounded-2xl";
const SHOT_TOP = "relative mb-5 h-72 w-full overflow-hidden rounded-2xl";

function ProcessOverlay() {
  const [step, setStep] = useState(0);
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/10 p-4">
      <div
        className="pointery-guide origin-center scale-[0.82]"
        role="dialog"
        aria-label="Walk me through tagging a note"
        style={{ position: "static", width: "240px" }}
      >
        <div className="pointery-guide-title">
          Walk me through tagging a note{" "}
          <span>
            · {step + 1}/{GUIDE_STEPS.length}
          </span>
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
  );
}

function RetrieveOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/15 p-4">
      <div className="flex items-center gap-2 rounded-full bg-white/95 py-1 pl-1.5 pr-2 text-[12px] text-black/70 shadow-lg backdrop-blur">
        <span
          className="pointery-pulse rounded-md bg-black/5 px-2 py-0.5 font-bold"
          style={{ animationIterationCount: "infinite" }}
        >
          B
        </span>
        <span aria-hidden className="h-4 w-px bg-black/10" />
        <span className="rounded-md px-1 py-0.5 italic opacity-60">I</span>
        <span className="rounded-md px-1 py-0.5 underline opacity-60">U</span>
      </div>
    </div>
  );
}

function ActOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/10 p-4">
      <div
        className="pointery-confirm origin-center scale-[0.82]"
        role="alertdialog"
        aria-label="Run this action?"
        style={{ position: "static", width: "240px" }}
      >
        <p>
          <strong>Run this action?</strong>
          <br />
          &ldquo;Mark deal Acme as Won on Pipeline table&rdquo; needs your confirmation.
        </p>
        <div className="pointery-guide-row">
          <button type="button">Cancel</button>
          <button type="button" className="primary">
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

function ClarifyOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/15 p-4">
      <div className="pointery-toast" role="status" style={{ position: "static", transform: "none" }}>
        Pipeline is $20k across 4 open deals.
      </div>
    </div>
  );
}

type Item = { title: string; desc: string; src: string; overlay: React.ReactNode };

const ITEMS: Item[] = [
  {
    title: "Process",
    desc: "Walk them through each step, inside the app without forcing them to read the docs",
    src: ROAD,
    overlay: <ProcessOverlay />,
  },
  {
    title: "Retrieve",
    desc: "Take users straight to the right screen & the right element and pulse it",
    src: HAY,
    overlay: <RetrieveOverlay />,
  },
  {
    title: "Act",
    desc: "Let users finish the work without finding the button, major actions are done only after user confirmation.",
    src: GATE,
    overlay: <ActOverlay />,
  },
  {
    title: "Clarify",
    desc: "Give short answers to the users, right where the question was asked.",
    src: BARN,
    overlay: <ClarifyOverlay />,
  },
];

function Card({
  item,
  shot = SHOT,
  shotFirst = false,
  wide = false,
}: {
  item: Item;
  shot?: string;
  shotFirst?: boolean;
  wide?: boolean;
}) {
  const text = (
    <div className={wide ? "max-w-sm shrink-0 md:w-72" : undefined}>
      <p className="text-2xl font-semibold tracking-tight">{item.title}</p>
      <p className="mt-1 text-[15px] leading-snug text-black/55">{item.desc}</p>
    </div>
  );
  const shotEl = (
    <div className={wide ? `${shot} mt-0 flex-1` : shot}>
      <Image src={item.src} alt="" aria-hidden fill className="object-cover" />
      {item.overlay}
    </div>
  );
  if (wide) return <div className={`${card} flex flex-col gap-6 md:flex-row md:items-center`}>{text}{shotEl}</div>;
  if (shotFirst)
    return (
      <div className={`${card} flex flex-col`}>
        {shotEl}
        {text}
      </div>
    );
  return (
    <div className={`${card} flex flex-col`}>
      {text}
      {shotEl}
    </div>
  );
}

/* V1 - current 2x2 */
function V1() {
  return (
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      {ITEMS.map((item) => (
        <Card key={item.title} item={item} />
      ))}
    </div>
  );
}

/* V2 - four across */
function V2() {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      {ITEMS.map((item) => (
        <Card key={item.title} item={item} shot={SHOT_SM} />
      ))}
    </div>
  );
}

/* V3 - single stack */
function V3() {
  return (
    <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-3.5">
      {ITEMS.map((item) => (
        <Card key={item.title} item={item} />
      ))}
    </div>
  );
}

/* V4 - feature Process on top, trio below */
function V4() {
  return (
    <div className="grid grid-cols-1 gap-3.5">
      <Card item={ITEMS[0]} wide />
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {ITEMS.slice(1).map((item) => (
          <Card key={item.title} item={item} shot={SHOT_SM} />
        ))}
      </div>
    </div>
  );
}

/* V5 - alternating image top / bottom */
function V5() {
  return (
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      {ITEMS.map((item, i) => (
        <Card key={item.title} item={item} shot={i % 2 ? SHOT_TOP : SHOT} shotFirst={i % 2 === 1} />
      ))}
    </div>
  );
}

const VARIANTS = [V1, V2, V3, V4, V5];

export default function CardsVariants() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key >= "1" && e.key <= "5") setActive(Number(e.key) - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const Active = VARIANTS[active];
  return (
    <>
      <Active />
      <div className="fixed bottom-4 right-4 z-50 flex gap-1 rounded-full border border-border bg-white p-1 shadow-md">
        {VARIANTS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            title={`Variant ${i + 1} (key ${i + 1})`}
            className={
              i === active
                ? "rounded-full bg-[#235789] px-3 py-1 text-xs font-semibold text-white"
                : "rounded-full px-3 py-1 text-xs font-semibold text-black/50 hover:bg-black/5"
            }
          >
            {i + 1}
          </button>
        ))}
      </div>
    </>
  );
}
