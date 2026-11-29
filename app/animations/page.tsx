import Link from "next/link";

export default function AnimationsIndex() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">animations</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Motion tests</h1>
      <div className="mt-6 grid gap-3">
        <Link
          href="/animations/1"
          className="rounded-2xl border border-border bg-surface p-5 hover:bg-surface-muted"
        >
          <p className="font-semibold">1 — Square → vertex → wordmark</p>
          <p className="mt-1 text-sm text-muted-foreground">5 square entrances · shared escape · keys 1–5</p>
        </Link>
      </div>
    </div>
  );
}
