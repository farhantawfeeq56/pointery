"use client";

import { useEffect, useState } from "react";
import { Figtree } from "next/font/google";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const gambetta = localFont({
  src: [
    { path: "../public/fonts/gambetta/Gambetta-Regular.woff2", weight: "400" },
    { path: "../public/fonts/gambetta/Gambetta-Medium.woff2", weight: "500" },
  ],
});

export default function Home() {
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
      {/* Conventional centered hero: text on top, biplane image centered below */}
      <div className="px-6 pb-16 pt-[120px] text-center">
        <h1 className={`${gambetta.className} mx-auto max-w-3xl text-5xl font-medium leading-[1.1] tracking-tight text-foreground`}>
          Let your users search &amp;
          <br />take actions inside your app
        </h1>
        <div className="relative mx-auto mt-10 h-[52vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-border shadow-[0_32px_80px_-32px_rgb(11_5_0/0.35)]">
          <Image
            src="/brand/vintage-biplane.png"
            alt="Vintage biplane over pastoral fields"
            width={1600}
            height={900}
            priority
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
