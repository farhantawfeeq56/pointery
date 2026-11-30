import { Figtree } from "next/font/google";
import Link from "next/link";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export default function Home() {
  return (
    <div className={`${figtree.className} min-h-screen`}>
      <nav className="absolute left-[51px] right-[51px] top-0 flex h-[56px] items-center justify-between">
        <span className="flex items-center gap-2 text-base font-semibold text-foreground">
          <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M 12 8 H 19 M 24 13 V 20 A 4 4 0 0 1 20 24 H 12 A 4 4 0 0 1 8 20 V 12 A 4 4 0 0 1 12 8" /></svg>
          Pointery
        </span>
        <div className="flex items-center gap-6 text-sm font-normal text-foreground">
          <Link href="#">Docs</Link>
          <Link href="#">Install</Link>
        </div>
      </nav>
      <h1 className="absolute left-[51px] top-[56px] text-5xl font-medium leading-tight text-foreground">
        Let your users search &amp; take actions inside your app
      </h1>
    </div>
  );
}
