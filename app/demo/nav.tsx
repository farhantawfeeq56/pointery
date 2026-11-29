"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/demo", label: "Dashboard", key: "nav-dashboard" },
  { href: "/demo/pipeline", label: "Pipeline", key: "nav-pipeline" },
  { href: "/demo/contacts", label: "Contacts", key: "nav-contacts" },
  { href: "/demo/settings", label: "Settings", key: "nav-settings" },
];

export default function DemoNav() {
  const path = usePathname();
  return (
    <nav className="flex flex-wrap gap-1 md:flex-col">
      {NAV.map((n) => {
        const active = path === n.href;
        return (
          <Link
            key={n.href}
            href={n.href as never}
            data-pointery={n.key}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-medium ${active ? "bg-primary text-white" : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"}`}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
