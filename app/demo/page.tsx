import Link from "next/link";
import { ACTIVITY, DEALS, PIPELINE_TOTAL, money } from "@/lib/crm-data";
import PageHeader from "./page-header";
import Tasks from "./tasks";

export default function DemoHome() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Good morning, Farhan" sub="Here’s what needs you today. Demo data - Pointery is the product." />
      <div className="grid gap-4 sm:grid-cols-3">
        <div data-pointery="pipeline-value" className="demo-card p-5">
          <p className="demo-eyebrow">Open pipeline</p>
          <p className="mt-2 text-3xl font-bold text-primary">{money(PIPELINE_TOTAL)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{DEALS.length} open deals</p>
        </div>
        <div className="demo-card p-5">
          <p className="demo-eyebrow">Closing this week</p>
          <p className="mt-2 text-3xl font-bold">2</p>
          <p className="mt-1 text-xs text-muted-foreground">Acme + Globex</p>
        </div>
        <div className="demo-card p-5">
          <p className="demo-eyebrow">Replies waiting</p>
          <p className="mt-2 text-3xl font-bold">1</p>
          <p className="mt-1 text-xs text-muted-foreground">Ada, about the quote</p>
        </div>
      </div>
      <Tasks />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="demo-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Top deals</h2>
            <Link href="/demo/pipeline" data-pointery="nav-pipeline" className="text-sm font-medium text-primary hover:underline">Open pipeline →</Link>
          </div>
          <ul className="divide-y divide-border text-sm">
            {DEALS.slice(0, 3).map((d) => (
              <li key={d.id} className="flex items-center justify-between py-2.5">
                <span className="font-medium">{d.name} <span className="ml-2 text-xs font-normal text-muted-foreground">{d.stage}</span></span>
                <span className="font-mono">{money(d.value)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="demo-card p-5">
          <h2 className="mb-3 font-semibold">Recent activity</h2>
          <ul data-pointery="activity-feed" className="divide-y divide-border text-sm">
            {ACTIVITY.map((a) => (
              <li key={a.who} className="flex items-baseline justify-between gap-3 py-2.5">
                <span><span className="font-medium">{a.who}</span> <span className="text-muted-foreground">{a.what}</span></span>
                <span className="shrink-0 text-xs text-muted-foreground">{a.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
