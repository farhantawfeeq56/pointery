"use client";

import { useState } from "react";
import { CONTACTS } from "@/lib/crm-data";
import PageHeader from "../page-header";

export default function ContactsPage() {
  const [q, setQ] = useState("");
  const [sent, setSent] = useState(false);
  const rows = CONTACTS.filter((c) => (c.name + c.email).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Contacts" sub={`${rows.length} of ${CONTACTS.length} people`}>
        <button
          data-pointery="invite-button"
          onClick={() => { setSent(true); setTimeout(() => setSent(false), 3000); }}
          className="demo-btn demo-btn-primary"
        >
          Invite teammate
        </button>
      </PageHeader>
      {sent && <p role="status" className="rounded-[14px] bg-success/10 px-4 py-2.5 text-sm text-success">Invite sent (demo) - they’ll land here.</p>}
      <input
        data-pointery="search-contacts"
        aria-label="Search contacts"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search contacts…"
        className="w-full rounded-full border border-border bg-surface px-5 py-2.5 text-sm outline-none focus:border-primary"
      />
      <ul className="demo-card divide-y divide-border overflow-hidden text-sm">
        {rows.length === 0 && <li className="px-4 py-10 text-center text-muted-foreground">No one matches “{q}”.</li>}
        {rows.map((c) => (
          <li key={c.email} className="flex items-center gap-3 px-4 py-3">
            <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-bold text-primary">
              {c.name.split(" ").map((p) => p[0]).join("")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{c.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{c.email}</span>
            </span>
            <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-xs text-muted-foreground">{c.role}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
