"use client";

import { useEffect, useState } from "react";

const VARIANTS = [1, 2, 3, 4, 5] as const;
type Variant = (typeof VARIANTS)[number];

const NAMES: Record<Variant, string> = {
  1: "Draw-on",
  2: "Wipe",
  3: "Rise",
  4: "Radar",
  5: "Stamp",
};

// Full rounded square (60..140) with the top-right corner left out;
// <Corner/> sits exactly in the gap so the square reads whole until it escapes.
const SQUARE_D =
  "M 78 60 H 116 M 140 84 V 122 A 18 18 0 0 1 122 140 H 78 A 18 18 0 0 1 60 122 V 78 A 18 18 0 0 1 78 60";
const CORNER_D = "M 110 60 H 122 A 18 18 0 0 1 140 78 V 84";

function Scene({ variant }: { variant: Variant }) {
  return (
    <div className={`anim-scene v${variant}`}>
      <svg
        viewBox="0 0 200 280"
        className="h-[min(54vh,400px)] w-auto"
        fill="none"
        stroke="#235789"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-label="Pointery logo intro"
      >
        <path className="sq" d={SQUARE_D} pathLength={variant === 1 ? 1 : undefined} />
        <g className="piece">
          <path d={CORNER_D} pathLength={variant === 1 ? 1 : undefined} />
        </g>
        <circle className="dot" cx="125" cy="31" r="7" fill="#235789" stroke="none" />
        <text className="word" x="100" y="232" textAnchor="middle" stroke="none">
          Pointery
        </text>
      </svg>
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
      {/* eslint-disable-next-line @next/next/no-page-custom-font -- Figtree wordmark */}
      <link
        href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        .anim-wrap { font-family: "Figtree", ui-sans-serif, system-ui, sans-serif; background: #FDFFFC; color: #020100; }
        .anim-scene svg { overflow: visible; }

        /* shared phase 2: vertex escapes up with a jerk, hovers, drops, becomes the wordmark */
        .piece { transform-box: fill-box; transform-origin: center; animation: anim-escape 5.6s ease-out both; }
        @keyframes anim-escape {
          0%, 20% { transform: translate(0, 0); opacity: 1; }
          22% { transform: translate(0, 4px); opacity: 1; }
          27% { transform: translate(6px, -50px) rotate(8deg); opacity: 1; }
          31%, 40% { transform: translate(0, -42px); opacity: 1; }
          47%, 100% { transform: translate(0, -42px) scale(0.15); opacity: 0; }
        }
        .dot { transform-box: fill-box; transform-origin: center; opacity: 0; animation: anim-dot 5.6s ease-out both; }
        @keyframes anim-dot {
          0%, 43% { transform: translate(0, 0) scale(0); opacity: 0; }
          48%, 54% { transform: translate(0, 0) scale(1); opacity: 1; }
          60% { transform: translate(-14px, 70px) scale(1); opacity: 1; }
          65% { transform: translate(-25px, 188px) scale(1); opacity: 1; }
          67% { transform: translate(-25px, 188px) scale(1.35, 0.65); opacity: 1; }
          74%, 100% { transform: translate(-25px, 188px) scale(3.4, 0.4); opacity: 0; }
        }
        .word {
          font-family: "Figtree", ui-sans-serif, system-ui, sans-serif;
          font-size: 36px; font-weight: 700; letter-spacing: -0.01em; fill: #020100;
          opacity: 0; animation: anim-become 5.6s ease-out both;
        }
        @keyframes anim-become {
          0%, 66% { opacity: 0; transform: translateY(16px); }
          76%, 100% { opacity: 1; transform: none; }
        }

        /* phase 1 variants: how the full square comes in (first ~1.2s) */
        .v1 .sq, .v1 .piece path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: anim-draw 1.15s ease-in-out both; }
        @keyframes anim-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }

        .v2.anim-scene { animation: anim-wipe 1.05s ease-out both; }
        @keyframes anim-wipe { from { clip-path: inset(0 100% 0 0); opacity: 0; } 15% { opacity: 1; } to { clip-path: inset(0 0 0 0); opacity: 1; } }

        .v3.anim-scene { animation: anim-up 0.95s ease-out both; }
        @keyframes anim-up { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }

        @property --sweep { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
        .v4.anim-scene {
          animation: anim-sweep 1.2s ease-out both;
          -webkit-mask: conic-gradient(from 0deg at 50% 50%, #000 var(--sweep), transparent var(--sweep));
          mask: conic-gradient(from 0deg at 50% 50%, #000 var(--sweep), transparent var(--sweep));
        }
        @keyframes anim-sweep { from { --sweep: 0deg; opacity: 0; } 10% { opacity: 1; } to { --sweep: 360deg; opacity: 1; } }

        .v5.anim-scene { animation: anim-stamp 0.9s ease-out both; }
        @keyframes anim-stamp { from { opacity: 0; transform: scale(2.4); } 60% { opacity: 1; } to { opacity: 1; transform: scale(1); } }

        @media (prefers-reduced-motion: reduce) {
          .anim-scene *, .anim-scene { animation: none !important; }
          .v1 .sq, .v1 .piece path { stroke-dashoffset: 0; }
          .word { opacity: 1 !important; transform: none !important; }
          .v4.anim-scene { -webkit-mask: none; mask: none; }
        }
      `}</style>
      <div className="anim-wrap flex min-h-screen flex-1 flex-col">
        <header className="mx-auto flex w-full max-w-3xl items-baseline justify-between px-6 pt-10">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            animations / 1 — square → vertex → wordmark
          </p>
          <p className="text-xs text-muted-foreground">
            {variant} · {NAMES[variant]} — press 1–5 · click to replay
          </p>
        </header>
        <main
          className="grid flex-1 cursor-pointer place-items-center px-6 py-10"
          key={`${variant}:${nonce}`}
          onClick={replay}
          title="Click to replay"
        >
          <Scene variant={variant} />
        </main>
        <div
          role="tablist"
          aria-label="Square entrance variants"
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
