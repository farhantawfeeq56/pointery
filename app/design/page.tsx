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

const SELECTION: { name: string; dot: string; bg: string; text: string; token: string; use: string }[] = [
  { name: "Blue", dot: "#235789", bg: "#E1EBF3", text: "#1E4A74", token: "--color-sel-blue", use: "default / primary" },
  { name: "Teal", dot: "#0E5A64", bg: "#D9EFF2", text: "#0C4A53", token: "--color-sel-teal", use: "info / neutral alt" },
  { name: "Green", dot: "#175E3A", bg: "#DDF0E2", text: "#124E30", token: "--color-sel-green", use: "won / healthy" },
  { name: "Yellow", dot: "#7A6200", bg: "#FEF3B8", text: "#5C4A00", token: "--color-sel-yellow", use: "in-progress / warning" },
  { name: "Orange", dot: "#9A4E08", bg: "#FDEAD3", text: "#7A3D06", token: "--color-sel-orange", use: "follow-up" },
  { name: "Red", dot: "#A91D22", bg: "#FDE3E4", text: "#861519", token: "--color-sel-red", use: "risk / overdue" },
  { name: "Purple", dot: "#4F37A8", bg: "#E8E4FA", text: "#3E2A85", token: "--color-sel-purple", use: "VIP / custom" },
  { name: "Slate", dot: "#3F3F3D", bg: "#E9E9E6", text: "#2F2F2D", token: "--color-sel-slate", use: "unassigned / archived" },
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
        <section>
          <h2 className="font-semibold">Selection</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Clay-style tags: pastel fill + saturated dot. Tokens: <span className="font-mono">--color-sel-*-bg/-text</span>.
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SELECTION.map((c) => (
              <li key={c.token} className="demo-card overflow-hidden">
                <div className="flex h-20 w-full items-center justify-center border-b border-border" style={{ backgroundColor: c.bg }}>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                    style={{ backgroundColor: c.bg, color: c.text, border: `1px solid ${c.dot}4D` }}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.dot }} />
                    {c.name}
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium">{c.name} <span className="font-normal text-muted-foreground">· {c.use}</span></p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">{c.dot} / {c.bg}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">{c.token}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
