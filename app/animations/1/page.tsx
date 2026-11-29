"use client";

import { useEffect, useState } from "react";

const VARIANTS = [1, 2, 3, 4, 5] as const;
type Variant = (typeof VARIANTS)[number];

const NAMES: Record<Variant, string> = {
  1: "Draw-on",
  2: "Focus pull",
  3: "Letter stagger",
  4: "Iris reveal",
  5: "Spring pop",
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
        <Mark draw={variant === 1 || variant === 3} />
      </div>
      {variant === 3 ? (
        <p className="anim-wordmark" aria-label="Pointery">
          {"Pointery".split("").map((ch, i) => (
            <span key={i} className="anim-ch" style={{ animationDelay: `${0.35 + i * 0.055}s` }}>
              {ch}
            </span>
          ))}
        </p>
      ) : (
        <p className="anim-wordmark">Pointery</p>
      )}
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
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font -- Figtree wordmark under test */}
      <link
        href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        .anim-wrap { font-family: "Figtree", ui-sans-serif, system-ui, sans-serif; background: #FDFFFC; color: #020100; }
        .anim-stage { position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px; }
        .anim-wordmark { font-family: "Figtree", ui-sans-serif, system-ui, sans-serif; font-weight: 700; font-size: 40px; letter-spacing: -0.02em; line-height: 1; }
        .anim-logo { display: grid; place-items: center; }

        /* v1 draw-on */
        .v1 .anim-draw path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: anim-draw 2s ease-in-out both; }
        .v1 .anim-wordmark { opacity: 0; animation: anim-rise 0.8s ease-out 0.5s both; }
        @keyframes anim-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes anim-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

        /* v2 focus pull */
        .v2 .anim-logo { animation: anim-focus 1.1s ease-out both; }
        .v2 .anim-wordmark { opacity: 0; animation: anim-focus 1.1s ease-out 0.3s both; }
        @keyframes anim-focus { from { opacity: 0; transform: scale(0.92); filter: blur(14px); } 60% { filter: blur(2px); } to { opacity: 1; transform: scale(1); filter: blur(0); } }

        /* v3 letter stagger */
        .v3 .anim-draw path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: anim-draw 1.2s ease-in-out both; }
        .v3 .anim-ch { display: inline-block; opacity: 0; animation: anim-rise 0.5s ease-out both; }
        .v3 .anim-wordmark { opacity: 1; }

        /* v4 iris reveal */
        .v4.anim-stage { animation: anim-iris 1.4s ease-out both; }
        @keyframes anim-iris { from { clip-path: circle(0% at 50% 42%); opacity: 0; } 15% { opacity: 1; } to { clip-path: circle(75% at 50% 42%); opacity: 1; } }

        /* v5 spring pop */
        .v5 .anim-logo { animation: anim-pop 0.9s cubic-bezier(0.2, 1.4, 0.36, 1) both; }
        .v5 .anim-wordmark { opacity: 0; animation: anim-rise 0.6s ease-out 0.45s both; }
        @keyframes anim-pop { from { opacity: 0; transform: scale(0); } 60% { opacity: 1; transform: scale(1.08); } to { opacity: 1; transform: scale(1); } }

        @media (prefers-reduced-motion: reduce) {
          .anim-stage *, .anim-stage { animation: none !important; }
          .v1 .anim-draw path, .v3 .anim-draw path { stroke-dashoffset: 0; }
          .anim-wordmark, .anim-ch { opacity: 1 !important; transform: none !important; filter: none !important; }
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
