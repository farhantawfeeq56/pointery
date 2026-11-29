"use client";

import { useEffect, useState } from "react";

const VARIANTS = [1, 2, 3, 4, 5] as const;
type Variant = (typeof VARIANTS)[number];

const NAMES: Record<Variant, string> = {
  1: "Draw-on",
  2: "Pulse halo",
  3: "Orbit dot",
  4: "Shimmer sweep",
  5: "Drop bounce",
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
      {variant === 2 && (
        <>
          <span className="anim-halo" />
          <span className="anim-halo d2" />
        </>
      )}
      {variant === 3 && (
        <span className="anim-orbit">
          <span className="anim-sat" />
        </span>
      )}
      <div className="anim-logo">
        <Mark draw={variant === 1} />
      </div>
      <p className="anim-wordmark">Pointery</p>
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

        /* v2 pulse halo */
        .v2 .anim-logo { animation: anim-arrive 0.9s ease-out both; }
        .v2 .anim-wordmark { opacity: 0; animation: anim-rise 0.7s ease-out 0.35s both; }
        .anim-halo { position: absolute; top: 6px; width: 108px; height: 108px; border-radius: 999px; border: 2px solid #235789; opacity: 0; animation: anim-halo 1.6s ease-out 0.3s both; }
        .anim-halo.d2 { animation-delay: 0.9s; }
        @keyframes anim-halo { 0% { transform: scale(0.55); opacity: 0.55; } 100% { transform: scale(1.35); opacity: 0; } }
        @keyframes anim-arrive { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }

        /* v3 orbit dot */
        .v3 .anim-orbit { position: absolute; top: -4px; width: 128px; height: 128px; animation: anim-spin-once 1.4s ease-out both, anim-orbit-out 0.4s ease-in 1.4s both; }
        .anim-sat { position: absolute; top: 0; left: 50%; width: 12px; height: 12px; margin-left: -6px; border-radius: 999px; background: #ED1C24; }
        .v3 .anim-logo { animation: anim-arrive 0.8s ease-out 0.2s both; }
        .v3 .anim-wordmark { opacity: 0; animation: anim-rise 0.7s ease-out 0.6s both; }
        @keyframes anim-spin-once { 0% { transform: rotate(-90deg); opacity: 0; } 15% { opacity: 1; } 100% { transform: rotate(270deg); opacity: 1; } }
        @keyframes anim-orbit-out { to { opacity: 0; } }

        /* v4 shimmer sweep (wordmark gradient text, mark glints alongside) */
        .v4 .anim-wordmark {
          background: linear-gradient(100deg, #020100 35%, #235789 48%, #F1D302 52%, #020100 65%);
          background-size: 220% 100%;
          -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: anim-word-in 0.6s ease-out both, anim-sheen 1.4s ease-in-out 0.6s both;
        }
        .v4 .anim-logo { animation: anim-arrive 0.7s ease-out both; }
        @keyframes anim-sheen { 0% { background-position: 120% 0; } 100% { background-position: -120% 0; } }
        @keyframes anim-word-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

        /* v5 drop bounce */
        .v5 .anim-logo { animation: anim-drop 1.1s cubic-bezier(0.22, 1.2, 0.36, 1) both; }
        .v5 .anim-wordmark { opacity: 0; animation: anim-slide 0.7s ease-out 0.7s both; }
        @keyframes anim-drop { 0% { transform: translateY(-46px) scale(1); opacity: 0; } 25% { opacity: 1; } 55% { transform: translateY(0) scale(1.06, 0.94); } 70% { transform: translateY(-8px) scale(1); } 85% { transform: translateY(0); } 100% { transform: translateY(0); opacity: 1; } }
        @keyframes anim-slide { 0% { opacity: 0; transform: translateY(12px); } 45% { opacity: 0; transform: translateY(12px); } 75%, 100% { opacity: 1; transform: none; } }

        @media (prefers-reduced-motion: reduce) {
          .anim-stage *, .anim-stage { animation: none !important; }
          .v1 .anim-draw path { stroke-dashoffset: 0; }
          .anim-wordmark { opacity: 1 !important; transform: none !important; }
          .anim-halo, .v3 .anim-orbit { display: none; }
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
