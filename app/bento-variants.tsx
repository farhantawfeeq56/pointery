"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const ROAD = "/brand/winding-country-road-signpost.webp";
const HAY = "/brand/golden-hay-bales.webp";

function PulseDot({ dark = false }: { dark?: boolean }) {
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#235789] opacity-60" />
      <span
        className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dark ? "bg-sky-300" : "bg-[#235789]"}`}
      />
    </span>
  );
}

function AskBar({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] ${
        dark ? "bg-white/10 text-white/80" : "bg-white text-black/60 shadow-sm ring-1 ring-black/5"
      }`}
    >
      <span className={dark ? "text-white/50" : "text-black/35"}>⌕</span>
      <span className="truncate">Where do I close a deal…</span>
      <span
        className={`ml-auto rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
          dark ? "bg-white/10 text-white/60" : "bg-black/5 text-black/45"
        }`}
      >
        ⌘K
      </span>
    </div>
  );
}

function StepsRow({ dark = false }: { dark?: boolean }) {
  const steps = ["Find the deal", "Open it", "Mark won"];
  return (
    <div className="flex items-center gap-1.5">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-1.5">
          <div
            className={`flex items-center gap-1.5 rounded-full py-1.5 pl-2 pr-3 text-[12px] font-medium ${
              dark ? "bg-white/10 text-white/85" : "bg-white text-black/70 shadow-sm ring-1 ring-black/5"
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                dark ? "bg-sky-300 text-black" : "bg-[#235789] text-white"
              }`}
            >
              {i + 1}
            </span>
            {s}
          </div>
          {i < steps.length - 1 && (
            <span className={dark ? "text-white/30" : "text-black/25"}>→</span>
          )}
        </div>
      ))}
    </div>
  );
}

function ActionRow({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl p-2 pl-3 ${
        dark ? "bg-white/10" : "bg-white shadow-sm ring-1 ring-black/5"
      }`}
    >
      <span className={`text-[13px] font-medium ${dark ? "text-white/85" : "text-black/75"}`}>
        Mark Acme as won
      </span>
      <span className="ml-auto rounded-lg bg-[#235789] px-3 py-1.5 text-[12px] font-semibold text-white">
        Confirm
      </span>
    </div>
  );
}

function AnswerBubble({ dark = false }: { dark?: boolean }) {
  return (
    <div className="space-y-1.5">
      <div
        className={`ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md px-3 py-2 text-[12.5px] ${
          dark ? "bg-sky-300 text-black" : "bg-[#235789] text-white"
        }`}
      >
        When is the renewal due?
      </div>
      <div
        className={`w-fit max-w-[95%] rounded-2xl rounded-bl-md px-3 py-2 text-[12.5px] leading-snug ${
          dark ? "bg-white/10 text-white/85" : "bg-white text-black/70 shadow-sm ring-1 ring-black/5"
        }`}
      >
        Friday — shown right where you asked, no page jump.
      </div>
    </div>
  );
}

/* V1 — soft pastel, close to ref but finished */
function V1() {
  return (
    <div className="grid grid-cols-1 items-stretch gap-3.5 md:grid-cols-12">
      <div
        className="flex items-center justify-between gap-8 p-7 md:col-span-12"
        style={{ borderRadius: "1.25rem", background: "#F6F4EF" }}
      >
        <div className="max-w-sm">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-black/40">Guide</p>
          <p className="mt-1 text-xl font-semibold tracking-tight">Process</p>
          <p className="mt-1 text-[15px] leading-snug text-black/60">
            Walk them through each step, inside the app without forcing them to read the docs
          </p>
          <div className="mt-4 hidden lg:block">
            <StepsRow />
          </div>
        </div>
        <div className="relative hidden h-36 w-72 shrink-0 overflow-hidden sm:block" style={{ borderRadius: "0.9rem" }}>
          <Image src={ROAD} alt="" aria-hidden fill className="object-cover" />
        </div>
      </div>
      <div className="flex flex-col p-5 md:col-span-4" style={{ borderRadius: "1.25rem", background: "#E9E9E9" }}>
        <div className="relative h-40 w-full overflow-hidden" style={{ borderRadius: "0.9rem" }}>
          <Image src={HAY} alt="" aria-hidden fill className="object-cover" />
        </div>
        <div className="flex flex-1 flex-col justify-center px-1.5 pb-1 pt-5">
          <p className="text-xl font-semibold tracking-tight">Retrieve</p>
          <p className="mt-1 text-[15px] leading-snug text-black/60">
            Take users straight to the right screen &amp; the right element and pulse it
          </p>
          <div className="mt-4">
            <AskBar />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3.5 md:col-span-8">
        <div
          className="flex flex-1 flex-col justify-center gap-3 p-7 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderRadius: "1.25rem", background: "#D9EFF2" }}
        >
          <div className="max-w-xs">
            <p className="text-xl font-semibold tracking-tight">Act</p>
            <p className="mt-1 text-[15px] leading-snug text-black/60">
              Let users finish the work without finding the button.
            </p>
          </div>
          <div className="w-full max-w-xs">
            <ActionRow />
          </div>
        </div>
        <div
          className="flex flex-1 flex-col justify-center gap-3 p-7 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderRadius: "1.25rem", background: "#E8E4FA" }}
        >
          <div className="max-w-xs">
            <p className="text-xl font-semibold tracking-tight">Clarify</p>
            <p className="mt-1 text-[15px] leading-snug text-black/60">
              Give short answers to the users, right where the question was asked.
            </p>
          </div>
          <div className="w-full max-w-xs">
            <AnswerBubble />
          </div>
        </div>
      </div>
    </div>
  );
}

/* V2 — white cards, hairline borders, tall finder rail */
function V2() {
  const card = "rounded-3xl border border-black/8 bg-white p-7 shadow-[0_1px_2px_rgb(0_0_0/0.05)]";
  const tag = "w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]";
  return (
    <div className="grid grid-cols-1 items-stretch gap-3.5 md:grid-cols-12">
      <div className={`${card} flex flex-col md:col-span-5 md:row-span-2`}>
        <span className={`${tag} bg-black/5 text-black/55`}>Find</span>
        <p className="mt-2 text-2xl font-semibold tracking-tight">Retrieve</p>
        <p className="mt-1 text-[15px] leading-snug text-black/55">
          Take users straight to the right screen &amp; the right element and pulse it
        </p>
        <div className="relative mt-5 h-48 w-full overflow-hidden rounded-2xl">
          <Image src={HAY} alt="" aria-hidden fill className="object-cover" />
        </div>
        <div className="mt-4 space-y-2.5">
          <AskBar />
          <div className="flex items-center gap-2 rounded-2xl bg-black/[0.03] px-3.5 py-2.5 text-[13px] font-medium text-black/70 ring-1 ring-black/5">
            <PulseDot />
            Billing → Invoices → #1042
          </div>
        </div>
      </div>
      <div className={`${card} flex items-center justify-between gap-6 md:col-span-7`}>
        <div className="max-w-sm">
          <span className={`${tag} bg-[#235789]/10 text-[#235789]`}>Guide</span>
          <p className="mt-2 text-2xl font-semibold tracking-tight">Process</p>
          <p className="mt-1 text-[15px] leading-snug text-black/55">
            Walk them through each step, inside the app without forcing them to read the docs
          </p>
        </div>
        <div className="relative hidden h-28 w-44 shrink-0 overflow-hidden rounded-2xl sm:block">
          <Image src={ROAD} alt="" aria-hidden fill className="object-cover" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:col-span-7">
        <div className={card}>
          <span className={`${tag} bg-emerald-600/10 text-emerald-700`}>Do</span>
          <p className="mt-2 text-2xl font-semibold tracking-tight">Act</p>
          <p className="mt-1 text-[15px] leading-snug text-black/55">
            Let users finish the work without finding the button.
          </p>
          <div className="mt-4">
            <ActionRow />
          </div>
        </div>
        <div className={card}>
          <span className={`${tag} bg-violet-600/10 text-violet-700`}>Answer</span>
          <p className="mt-2 text-2xl font-semibold tracking-tight">Clarify</p>
          <p className="mt-1 text-[15px] leading-snug text-black/55">
            Give short answers to the users, right where the question was asked.
          </p>
          <div className="mt-4">
            <AnswerBubble />
          </div>
        </div>
      </div>
    </div>
  );
}

/* V3 — dark bento */
function V3() {
  const card = "rounded-3xl bg-[#141419] p-7 text-white ring-1 ring-white/10";
  return (
    <div className="grid grid-cols-1 items-stretch gap-3.5 md:grid-cols-12">
      <div className={`${card} flex items-center justify-between gap-8 md:col-span-12`}>
        <div className="max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
            01 — Guide
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight">Process</p>
          <p className="mt-1 text-[15px] leading-snug text-white/60">
            Walk them through each step, inside the app without forcing them to read the docs
          </p>
          <div className="mt-5 hidden lg:block">
            <StepsRow dark />
          </div>
        </div>
        <div className="relative hidden h-40 w-80 shrink-0 overflow-hidden rounded-2xl sm:block">
          <Image src={ROAD} alt="" aria-hidden fill className="object-cover" />
          <div className="absolute inset-0 ring-1 ring-inset ring-white/15 rounded-2xl" />
        </div>
      </div>
      <div className={`${card} md:col-span-4`}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
          02 — Find
        </p>
        <p className="mt-1.5 text-2xl font-semibold tracking-tight">Retrieve</p>
        <p className="mt-1 text-[15px] leading-snug text-white/60">
          Take users straight to the right screen &amp; the right element and pulse it
        </p>
        <div className="relative mt-5 h-36 w-full overflow-hidden rounded-2xl">
          <Image src={HAY} alt="" aria-hidden fill className="object-cover" />
        </div>
        <div className="mt-4 space-y-2.5">
          <AskBar dark />
          <div className="flex items-center gap-2 rounded-full bg-white/5 px-3.5 py-2.5 text-[13px] font-medium text-white/75 ring-1 ring-white/10">
            <PulseDot dark />
            Pulsing the exact element
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3.5 md:col-span-8">
        <div className={`${card} flex flex-1 flex-col justify-center gap-3 sm:flex-row sm:items-center sm:justify-between`}>
          <div className="max-w-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">03 — Do</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight">Act</p>
            <p className="mt-1 text-[15px] leading-snug text-white/60">
              Let users finish the work without finding the button.
            </p>
          </div>
          <div className="w-full max-w-xs">
            <ActionRow dark />
          </div>
        </div>
        <div className={`${card} flex flex-1 flex-col justify-center gap-3 sm:flex-row sm:items-center sm:justify-between`}>
          <div className="max-w-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
              04 — Answer
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight">Clarify</p>
            <p className="mt-1 text-[15px] leading-snug text-white/60">
              Give short answers to the users, right where the question was asked.
            </p>
          </div>
          <div className="w-full max-w-xs">
            <AnswerBubble dark />
          </div>
        </div>
      </div>
    </div>
  );
}

/* V4 — photo-led: image halves with overlaid mini UI */
function V4() {
  return (
    <div className="grid grid-cols-1 items-stretch gap-3.5 md:grid-cols-2">
      <div className="relative overflow-hidden rounded-3xl md:col-span-2">
        <div className="relative h-60 w-full sm:h-64">
          <Image src={ROAD} alt="" aria-hidden fill className="object-cover" priority={false} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center p-8 text-white sm:max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">Process</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">
            Walk them through each step, inside the app
          </p>
          <div className="mt-4 hidden sm:block">
            <StepsRow dark />
          </div>
        </div>
      </div>
      {[
        { title: "Retrieve", body: "Straight to the right screen & element — pulsing.", ui: "find" },
        { title: "Act", body: "Finish the work without finding the button.", ui: "do" },
        { title: "Clarify", body: "Short answers, right where asked.", ui: "answer" },
      ].map((c) => (
        <div
          key={c.title}
          className="rounded-3xl bg-[#F6F4EF] p-6 ring-1 ring-black/5 last:md:col-span-2 last:md:flex last:md:items-center last:md:gap-8 md:first:col-span-1"
        >
          <div className="md:contents">
            <div className="md:min-w-0 md:flex-1">
              <p className="text-lg font-semibold tracking-tight">{c.title}</p>
              <p className="mt-1 text-sm leading-snug text-black/60">{c.body}</p>
            </div>
            <div className="mt-4 md:mt-4 md:w-full md:max-w-sm">
              {c.ui === "find" && (
                <div className="space-y-2">
                  <AskBar />
                  <div className="relative h-28 w-full overflow-hidden rounded-2xl">
                    <Image src={HAY} alt="" aria-hidden fill className="object-cover" />
                  </div>
                </div>
              )}
              {c.ui === "do" && <ActionRow />}
              {c.ui === "answer" && <AnswerBubble />}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* V5 — editorial: monochrome, numbered, one blue accent */
function V5() {
  const rows = [
    {
      n: "01",
      title: "Process",
      body: "Walk them through each step, inside the app without forcing them to read the docs.",
      ui: <StepsRow />,
      img: ROAD,
    },
    {
      n: "02",
      title: "Retrieve",
      body: "Take users straight to the right screen & the right element and pulse it.",
      ui: <AskBar />,
      img: HAY,
    },
    {
      n: "03",
      title: "Act",
      body: "Let users finish the work without finding the button.",
      ui: <ActionRow />,
      img: null,
    },
    {
      n: "04",
      title: "Clarify",
      body: "Give short answers to the users, right where the question was asked.",
      ui: <AnswerBubble />,
      img: null,
    },
  ];
  return (
    <div className="overflow-hidden rounded-3xl border border-black/10 bg-white">
      {rows.map((r, i) => (
        <div
          key={r.n}
          className={`grid grid-cols-1 gap-6 p-8 sm:p-10 lg:grid-cols-12 lg:items-center ${
            i > 0 ? "border-t border-black/10" : ""
          } ${i === 2 ? "bg-[#235789] text-white" : ""}`}
        >
          <p
            className={`font-semibold tracking-tight lg:col-span-1 ${
              i === 2 ? "text-5xl text-white/25" : "text-5xl text-black/12"
            }`}
          >
            {r.n}
          </p>
          <div className="lg:col-span-4">
            <p className="text-2xl font-semibold tracking-tight">{r.title}</p>
            <p className={`mt-1.5 text-[15px] leading-snug ${i === 2 ? "text-white/70" : "text-black/55"}`}>
              {r.body}
            </p>
          </div>
          <div className="lg:col-span-4">{r.ui}</div>
          <div className="lg:col-span-3">
            {r.img ? (
              <div className="relative h-32 w-full overflow-hidden rounded-2xl">
                <Image src={r.img} alt="" aria-hidden fill className="object-cover" />
              </div>
            ) : (
              <div
                className={`flex h-32 w-full items-center justify-center rounded-2xl text-3xl ${
                  i === 2 ? "bg-white/10" : "bg-black/[0.04]"
                }`}
              >
                {i === 2 ? "✓" : "✳"}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// Dev-only variant switcher for bento testing: keys 1-5 + floating toolbar.
export function BentoVariants() {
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
  return (
    <>
      <div className={active === 0 ? "" : "hidden"}>
        <V1 />
      </div>
      <div className={active === 1 ? "" : "hidden"}>
        <V2 />
      </div>
      <div className={active === 2 ? "" : "hidden"}>
        <V3 />
      </div>
      <div className={active === 3 ? "" : "hidden"}>
        <V4 />
      </div>
      <div className={active === 4 ? "" : "hidden"}>
        <V5 />
      </div>
      <div className="fixed bottom-4 right-4 z-50 flex gap-1 rounded-full border border-border bg-surface p-1 shadow-md">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setActive(n - 1)}
            aria-pressed={active === n - 1}
            title={`Variant ${n} (key ${n})`}
            className={
              active === n - 1
                ? "rounded-full bg-[#235789] px-3 py-1 text-xs font-semibold text-white"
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
