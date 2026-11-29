import Link from "next/link";
import PageHeader from "../page-header";

export default function SettingsPage() {
  return (
    <div className="flex max-w-lg flex-col gap-5">
      <PageHeader title="Settings" sub="Workspace preferences (demo stubs)." />
      <label data-pointery="workspace-name" className="demo-card p-5 text-sm">
        <span className="font-semibold">Workspace name</span>
        <input defaultValue="Acme Inc" className="mt-2 w-full rounded-full border border-border bg-surface px-4 py-2 outline-none focus:border-primary" />
      </label>
      <label className="demo-card flex items-center justify-between p-5 text-sm">
        <span className="font-semibold">Pointery suggestions</span>
        <input type="checkbox" defaultChecked className="h-4 w-4 accent-primary" />
      </label>
      <p className="text-xs text-muted-foreground">Pointery itself is configured via props + <code className="font-mono">pointery.config.json</code> - see <Link className="underline" href="/pointery">/pointery</Link>.</p>
    </div>
  );
}
