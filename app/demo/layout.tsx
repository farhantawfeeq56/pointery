import { Figtree } from "next/font/google";
import { notFound } from "next/navigation";
import { isDemoEnabled } from "@/lib/demo";
import config from "@/pointery.config.json";
import DemoNav from "./nav";

// Same face as the landing page.
const figtree = Figtree({ subsets: ["latin"] });

// The hint follows the configured shortcut, so the copy can't drift from it.
const KEY_NAMES: Record<string, string> = { ctrl: "Ctrl/⌘", cmd: "Ctrl/⌘", shift: "Shift", alt: "Alt" };
const shortcut = config.trigger.split("+").map((k) => KEY_NAMES[k] ?? k.toUpperCase()).join(" + ");

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  if (!isDemoEnabled()) notFound();
  return (
    <div className={`demo-crm ${figtree.className} w-full flex-1 bg-surface text-foreground`}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8 md:flex-row">
        <aside className="shrink-0 md:w-52">
          <div className="mb-5 flex items-center gap-3">
            <span aria-hidden className="grid h-9 w-9 place-items-center rounded-[10px] bg-primary text-sm font-bold text-white">A</span>
            <span className="leading-tight">
              <span className="block text-sm font-bold">Acme Inc</span>
              <span className="block text-xs text-muted-foreground">Demo CRM</span>
            </span>
          </div>
          <DemoNav />
          <p className="demo-card mt-6 p-4 text-xs leading-5 text-muted-foreground">
            Press <kbd className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-foreground">{shortcut}</kbd> and ask “where is export?”
          </p>
        </aside>
        <section className="min-w-0 flex-1">{children}</section>
      </div>
    </div>
  );
}
