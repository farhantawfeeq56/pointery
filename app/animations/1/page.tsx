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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 5) setVariant(n as Variant);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
        .v1 .anim-draw path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: anim-draw 2.2s ease-in-out infinite; }
        .v1 .anim-wordmark { animation: anim-rise 2.2s ease-in-out infinite; }
        @keyframes anim-draw { 0% { stroke-dashoffset: 1; } 55% { stroke-dashoffset: 0; } 80% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 1; } }
        @keyframes anim-rise { 0% { opacity: 0; transform: translateY(10px); } 35% { opacity: 0; transform: translateY(10px); } 65%, 85% { opacity: 1; transform: none; } 100% { opacity: 1; } }

        /* v2 pulse halo */
        .v2 .anim-logo { animation: anim-pulse 2s ease-in-out infinite; }
        .v2 .anim-wordmark { animation: anim-fade 2s ease-in-out infinite; }
        .anim-halo { position: absolute; top: 6px; width: 108px; height: 108px; border-radius: 999px; border: 2px solid #235789; opacity: 0; animation: anim-halo 2s ease-out infinite; }
        .anim-halo.d2 { animation-delay: 1s; }
        @keyframes anim-halo { 0% { transform: scale(0.55); opacity: 0.55; } 100% { transform: scale(1.35); opacity: 0; } }
        @keyframes anim-pulse { 0%, 100% { transform: scale(1); } 30% { transform: scale(1.07); } 55% { transform: scale(1); } }
        @keyframes anim-fade { 0%, 100% { opacity: 1; } 30% { opacity: 0.65; } 55% { opacity: 1; } }

        /* v3 orbit dot */
        .v3 .anim-orbit { position: absolute; top: -4px; width: 128px; height: 128px; animation: anim-spin 2.4s linear infinite; }
        .anim-sat { position: absolute; top: 0; left: 50%; width: 12px; height: 12px; margin-left: -6px; border-radius: 999px; background: #ED1C24; }
        .v3 .anim-logo { animation: anim-breathe 2.4s ease-in-out infinite; }
        .v3 .anim-wordmark { animation: anim-fade 2.4s ease-in-out infinite; }
        @keyframes anim-spin { to { transform: rotate(360deg); } }
        @keyframes anim-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }

        /* v4 shimmer sweep (wordmark gradient text, mark glints alongside) */
        .v4 .anim-wordmark {
          background: linear-gradient(100deg, #020100 35%, #235789 48%, #F1D302 52%, #020100 65%);
          background-size: 220% 100%;
          -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: anim-sheen 2.4s ease-in-out infinite;
        }
        .v4 .anim-logo { animation: anim-glint 2.4s ease-in-out infinite; }
        @keyframes anim-glint { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
        @keyframes anim-sheen { 0% { background-position: 120% 0; } 100% { background-position: -120% 0; } }

        /* v5 drop bounce */
        .v5 .anim-logo { animation: anim-drop 1.8s cubic-bezier(0.22, 1.2, 0.36, 1) infinite; }
        .v5 .anim-wordmark { animation: anim-slide 1.8s ease-out infinite; }
        @keyframes anim-drop { 0% { transform: translateY(-46px) scale(1); opacity: 0; } 25% { opacity: 1; } 55% { transform: translateY(0) scale(1.06, 0.94); } 70% { transform: translateY(-8px) scale(1); } 85% { transform: translateY(0); } 100% { transform: translateY(0); opacity: 1; } }
        @keyframes anim-slide { 0% { opacity: 0; transform: translateY(12px); } 45% { opacity: 0; transform: translateY(12px); } 75%, 100% { opacity: 1; transform: none; } }

        @media (prefers-reduced-motion: reduce) {
          .anim-stage *, .anim-stage { animation: none !important; }
          .v1 .anim-draw path { stroke-dashoffset: 0; }
        }
      `}</style>
      <div className="anim-wrap flex min-h-screen flex-1 flex-col">
        <header className="mx-auto flex w-full max-w-3xl items-baseline justify-between px-6 pt-10">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            animations / 1 — logo
          </p>
          <p className="text-xs text-muted-foreground">
            {variant} · {NAMES[variant]} — press 1–5
          </p>
        </header>
        <main className="grid flex-1 place-items-center px-6 py-16" key={variant}>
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
