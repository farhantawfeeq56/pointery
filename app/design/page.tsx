const GROUPS: { title: string; note?: string; colors: { name: string; hex: string; token: string }[] }[] = [
  {
    title: "Brand",
    colors: [
      { name: "Primary", hex: "#235789", token: "--color-primary" },
      { name: "Primary hover", hex: "#1E4A74", token: "--color-primary-hover" },
      { name: "Secondary", hex: "#ED1C24", token: "--color-secondary" },
      { name: "Accent", hex: "#F1D302", token: "--color-accent" },
    ],
  },
  {
    title: "Backgrounds",
    colors: [
      { name: "Background", hex: "#FDFFFC", token: "--color-background" },
      { name: "Surface", hex: "#FDFFFC", token: "--color-surface" },
      { name: "Surface muted", hex: "#F2F2EF", token: "--color-surface-muted" },
      { name: "Surface secondary", hex: "#ECF2F3", token: "--color-surface-secondary" },
    ],
  },
  {
    title: "Text",
    colors: [
      { name: "Foreground", hex: "#020100", token: "--color-foreground" },
      { name: "Muted foreground", hex: "#666663", token: "--color-muted-foreground" },
    ],
  },
  {
    title: "Borders",
    colors: [{ name: "Border", hex: "#E5E5E2", token: "--color-border" }],
  },
  {
    title: "States",
    note: "Destructive mirrors secondary, success mirrors primary.",
    colors: [
      { name: "Destructive", hex: "#ED1C24", token: "--color-destructive" },
      { name: "Success", hex: "#235789", token: "--color-success" },
    ],
  },
];

// Color system: every swatch mirrors a token in app/globals.css (:root).
export default function DesignColors() {
  return (
    <main className="min-h-screen flex flex-col items-center px-4 pt-24 pb-16">
      <style>{`.pointery-fab,.pointery-closed-pill,.pointery-closed-tab,.pointery-closed-helper,.pointery-closed-ghost{display:none!important}`}</style>
      <div className="w-full max-w-4xl flex flex-col gap-8">
        <div>
          <p className="demo-eyebrow">Design · Color system</p>
          <h1 className="mt-2 text-3xl font-bold">Colors</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Source of truth: <span className="font-mono">app/globals.css</span> (:root tokens).
          </p>
        </div>
        {GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="font-semibold">{g.title}</h2>
            {g.note && <p className="mt-0.5 text-xs text-muted-foreground">{g.note}</p>}
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {g.colors.map((c) => (
                <li key={c.token} className="demo-card overflow-hidden">
                  <div className="h-20 w-full border-b border-border" style={{ backgroundColor: c.hex }} />
                  <div className="p-3">
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">{c.hex}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{c.token}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
