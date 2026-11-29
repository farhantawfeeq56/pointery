"use client";

import { useEffect, useState } from "react";

const VARIANTS = [1, 2, 3, 4, 5] as const;
type Variant = (typeof VARIANTS)[number];

const NAMES: Record<Variant, string> = {
  1: "Draw-on",
  2: "Wipe",
  3: "Rise",
  4: "Radar sweep",
  5: "Stamp",
};

function Mark({ draw = false }: { draw?: boolean }) {
  return (
    <svg
      width="88"
      height="88"
      viewBox="0 0 32 32"
      fill="none"
      stroke="#235789"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={draw ? "anim-draw" : undefined}
    >
      <path
        d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8"
        pathLength={draw ? 1 : undefined}
      />
    </svg>
  );
}

function Lockup({ variant }: { variant: Variant }) {
  return (
    <div className={`anim-stage v${variant}`}>
      <div className="anim-logo">
        <Mark draw={variant === 1} />
      </div>
    </div>
  );
}

export default function LogoAnimationPage() {
  const [variant, setVariant] = useState<Variant>(1);
  const [nonce, setNonce] = useState(0);
  const replay = () => setNonce((n) => n + 1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 5) {
        if (n === variant) setNonce((x) => x + 1);
        else setVariant(n as Variant);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [variant]);

  return (
    <>
      <style>{`
        .anim-wrap { font-family: "Figtree", ui-sans-serif, system-ui, sans-serif; background: #FDFFFC; color: #020100; }
        .anim-stage { position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px; }
        .anim-logo { display: grid; place-items: center; }

        /* v1 draw-on */
        .v1 .anim-draw path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: anim-draw 2s ease-in-out both; }
        @keyframes anim-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }

        /* v2 wipe */
        .v2 .anim-logo { animation: anim-wipe 1s ease-out both; }
        @keyframes anim-wipe { from { clip-path: inset(0 100% 0 0); opacity: 0; } 15% { opacity: 1; } to { clip-path: inset(0 0 0 0); opacity: 1; } }

        /* v3 rise */
        .v3 .anim-logo { animation: anim-up 0.9s ease-out both; }
        @keyframes anim-up { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }

        /* v4 radar sweep */
        @property --sweep { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
        .v4 .anim-logo { animation: anim-sweep 1.2s ease-out both; -webkit-mask: conic-gradient(from 0deg at 50% 50%, #000 var(--sweep), transparent var(--sweep)); mask: conic-gradient(from 0deg at 50% 50%, #000 var(--sweep), transparent var(--sweep)); }
        @keyframes anim-sweep { from { --sweep: 0deg; opacity: 0; } 10% { opacity: 1; } to { --sweep: 360deg; opacity: 1; } }

        /* v5 stamp */
        .v5 .anim-logo { animation: anim-stamp 0.9s ease-out both; }
        @keyframes anim-stamp { from { opacity: 0; transform: scale(2.4); } 60% { opacity: 1; } to { opacity: 1; transform: scale(1); } }

        @media (prefers-reduced-motion: reduce) {
          .anim-stage *, .anim-stage { animation: none !important; }
          .v1 .anim-draw path { stroke-dashoffset: 0; }
          .v4 .anim-logo { -webkit-mask: none; mask: none; }
        }
      `}</style>
      <div className="anim-wrap flex min-h-screen flex-1 flex-col">
        <header className="mx-auto flex w-full max-w-3xl items-baseline justify-between px-6 pt-10">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            animations / 1 — logo
          </p>
          <p className="text-xs text-muted-foreground">
            {variant} · {NAMES[variant]} — press 1–5 · click to replay
          </p>
        </header>
        <main className="grid flex-1 cursor-pointer place-items-center px-6 py-16" key={`${variant}:${nonce}`} onClick={replay} title="Click to replay">
          <Lockup variant={variant} />
        </main>
        <div
          role="tablist"
          aria-label="Logo animation variants"
          className="fixed bottom-5 right-5 flex items-center gap-1 rounded-full border border-border bg-white/90 p-1 shadow-lg backdrop-blur"
        >
          {VARIANTS.map((n) => (
            <button
              key={n}
              role="tab"
              aria-selected={variant === n}
              onClick={() => setVariant(n)}
              className={`h-9 w-9 rounded-full text-sm font-semibold transition-colors ${
                variant === n ? "bg-[#235789] text-white" : "text-muted-foreground hover:bg-surface-muted"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
