import type {
  PointeryClosed,
  PointeryProps,
  PointeryResult,
  PointeryRouteOverride,
} from "./types.js";
import { getSuggestions } from "./resolver.js";

export const DEFAULT_THEME = { primary: "#00A878", radius: 14 };

export const DEFAULT_LABELS = {
  placeholder: 'Ask "where is export?" or "how do I invite?"',
  empty: "No match - try “export”, “invite”, or “pipeline”.",
  confirmTitle: "Run this action?",
  asking: "Asking…",
  blocked: "“{action}” needs approval - taking you there instead.",
  done: "Completed “{action}”.",
  unreachable: "Can't reach the helper - check your connection and try again. Error code: ASK_UNREACHABLE.",
  missing: "Sorry - we can't locate that on this page.",
  timeout: "That's taking too long - try again. Error code: ASK_TIMEOUT.",
  badResponse: "Something's wrong on our end - unexpected reply. Error code: ASK_BAD_RESPONSE.",
  emptyQuery: "Type anything to ask - I'll take it from there.",
  guideComplete: "Guide completed.",
  ambiguous: "Several rows match - showing “{title}”.",
  confirmBody: "“{action}” needs your confirmation.",
  back: "Back",
  next: "Next",
  doneBtn: "Done",
  cancel: "Cancel",
  confirmBtn: "Confirm",
  fabLabel: "Ask Pointery",
};

export const DEFAULT_TIMING = {
  toastMs: 4200,
  pulseMs: 2600,
  closeMs: 160,
  focusMs: 30,
  navigateMs: 450,
  navigateIdleMs: 50,
  askMs: 30000,
};

export const DEFAULTS = {
  trigger: "cmd+k",
  theme: DEFAULT_THEME,
  position: "top" as const,
  animation: "slide" as const,
  suggestions: getSuggestions(),
  allowActions: [] as string[],
  labels: DEFAULT_LABELS,
  endpoint: "/api/ask",
  timing: DEFAULT_TIMING,
  fab: true as boolean | string,
  hiddenRoutes: ["/"],
};

export type ResolvedPointeryConfig = {
  trigger: string;
  theme: NonNullable<PointeryProps["theme"]> & typeof DEFAULT_THEME;
  cssVars?: Record<string, string>;
  zIndex?: number;
  paletteWidth?: number;
  overlayBlur?: number;
  closed?: PointeryClosed;
  fab: boolean | string;
  hiddenRoutes: string[];
  timing: NonNullable<PointeryProps["timing"]> & typeof DEFAULT_TIMING;
  position: NonNullable<PointeryProps["position"]>;
  animation: NonNullable<PointeryProps["animation"]>;
  suggestions: string[];
  allowActions: string[];
  labels: NonNullable<PointeryProps["labels"]> & typeof DEFAULT_LABELS;
  endpoint: string;
  routes?: PointeryProps["routes"];
  route?: string;
  navigate?: PointeryProps["navigate"];
  onAction?: PointeryProps["onAction"];
};

// shortcut: {token} templates in labels - unknown tokens left as-is.
export const fmt = (t: string, vars: Record<string, string>) =>
  t.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);

export function routeOverride(routes: PointeryProps["routes"], here?: string): PointeryRouteOverride {
  if (!here || !routes) return {};
  if (routes[here]) return routes[here];
  for (const k of Object.keys(routes).sort((a, b) => b.length - a.length))
    if (k.endsWith("/*") && here.startsWith(k.slice(0, -1))) return routes[k];
  return {};
}

export function resolvePointeryConfig(props: PointeryProps = {}): ResolvedPointeryConfig {
  const here = props.route ?? (typeof window !== "undefined" ? window.location.pathname : undefined);
  const over = routeOverride(props.routes, here);
  const base = { ...props, ...over };
  return {
    ...DEFAULTS, ...base,
    theme: { ...DEFAULTS.theme, ...props.theme, ...over.theme },
    labels: { ...DEFAULTS.labels, ...props.labels, ...over.labels },
    timing: { ...DEFAULTS.timing, ...props.timing, ...over.timing },
    closed: { ...props.closed, ...over.closed },
  } as ResolvedPointeryConfig;
}

export function isHiddenRoute(hiddenRoutes: string[] | undefined, here: string) {
  return (hiddenRoutes ?? []).some((r) => r === here || (r.endsWith("/*") && here.startsWith(r.slice(0, -1))));
}

export function applyPointeryTheme(cfg: Pick<ResolvedPointeryConfig, "theme" | "cssVars" | "zIndex" | "paletteWidth" | "overlayBlur">) {
  const root = document.documentElement;
  if (cfg.theme.primary) root.style.setProperty("--pointery-primary", cfg.theme.primary);
  if (cfg.theme.accent) root.style.setProperty("--pointery-accent", cfg.theme.accent);
  if (cfg.theme.background) root.style.setProperty("--color-surface", cfg.theme.background);
  if (cfg.theme.text) root.style.setProperty("--color-text-primary", cfg.theme.text);
  if (cfg.theme.border) root.style.setProperty("--color-border", cfg.theme.border);
  if (cfg.theme.radius != null) root.style.setProperty("--pointery-radius", `${cfg.theme.radius}px`);
  if (cfg.theme.fontFamily) root.style.setProperty("--pointery-font", cfg.theme.fontFamily);
  if (cfg.zIndex != null) root.style.setProperty("--pointery-z", String(cfg.zIndex));
  if (cfg.paletteWidth != null) root.style.setProperty("--pointery-width", `${cfg.paletteWidth}px`);
  if (cfg.overlayBlur != null) root.style.setProperty("--pointery-overlay-blur", `${cfg.overlayBlur}px`);
  if (cfg.cssVars) for (const [k, v] of Object.entries(cfg.cssVars)) root.style.setProperty(k.startsWith("--") ? k : `--pointery-${k}`, v);
}

export function prettyTrigger(trigger: string) {
  return trigger
    .split("+").map((p) => p.trim()).filter(Boolean)
    .map((p) =>
      p === "shift" ? "⇧" : p === "ctrl" || p === "control" ? "Ctrl" :
      p === "cmd" || p === "meta" || p === "command" ? "⌘" :
      p === "alt" || p === "opt" || p === "option" ? "Alt" : p.toUpperCase()
    ).join(" ");
}

export function actionSubject(data: Pick<PointeryResult, "action" | "actionLabel" | "actionTarget" | "hint" | "filter">) {
  const label = data.actionLabel ?? data.hint ?? data.action ?? "";
  const record = (data.filter ?? "").trim();
  const named = record
    ? (/\bdeal\b/i.test(label) ? label.replace(/\bdeal\b/i, (m) => `${m} ${record}`) : `${label} (${record})`)
    : label;
  return named + (data.actionTarget ? ` on ${data.actionTarget}` : "");
}

export function pulse(key: string, filter?: string, ms = 2600) {
  // Toast-friendly row title: join cells, not raw textContent (which glues words).
  const rowTitle = (row: Element) => {
    const cells = Array.from(row.querySelectorAll("td, th"))
      .map((c) => (c.textContent ?? "").trim())
      .filter(Boolean);
    const text = cells.length ? cells.join(" · ") : ((row.textContent ?? "").trim().replace(/\s+/g, " "));
    return text.slice(0, 60);
  };
  requestAnimationFrame(() => {
    const el = document.querySelector(`[data-pointery="${key}"]`);
    if (!el) {
      // shortcut: dev-only console line names the dead anchor; users get the toast via pointery:missing.
      const dev = typeof process !== "undefined" && process.env?.NODE_ENV !== "production";
      if (dev) console.warn(`[pointery] missing anchor "${key}" - no data-pointery in rendered DOM`);
      window.dispatchEvent(new CustomEvent("pointery:missing", { detail: key }));
      return;
    }
    // rows:true container + filter: pulse the matching row, else the container.
    let target: Element = el;
    const needle = filter?.trim().toLowerCase();
    if (needle) {
      const rows = el.querySelectorAll("tr, li, [role=row]");
      const pool: Element[] = rows.length ? Array.from(rows) : Array.from(el.children);
      const hits = pool.filter((n) => (n.textContent ?? "").toLowerCase().includes(needle));
      if (hits.length > 1) {
        // Close together (one unbroken run): a single ring around the group -
        // box-shadow/outline don't paint reliably on individual table rows.
        const parent = hits[0].parentElement;
        const order = parent ? Array.from(parent.children) : [];
        const at = hits.map((h) => order.indexOf(h));
        const run = parent !== null && at.every((i) => i >= 0) && Math.max(...at) - Math.min(...at) + 1 === hits.length;
        const title = rowTitle(hits[0]);
        if (title) window.dispatchEvent(new CustomEvent("pointery:ambiguous", { detail: title }));
        if (!run) {
          // Scattered matches: pulse each one where it stands.
          const first = hits[0];
          first.scrollIntoView({ behavior: "smooth", block: "center" });
          for (const h of hits) h.classList.remove("pointery-pulse");
          // restart animation
          void document.body.offsetWidth;
          for (const h of hits) h.classList.add("pointery-pulse");
          window.setTimeout(() => {
            for (const h of hits) h.classList.remove("pointery-pulse");
          }, ms);
          return;
        }
        // run: target stays the container - one ring around the whole group.
      } else if (hits[0]) target = hits[0];
    }
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.remove("pointery-pulse");
    // restart animation
    void (target as HTMLElement).offsetWidth;
    target.classList.add("pointery-pulse");
    window.setTimeout(() => target.classList.remove("pointery-pulse"), ms);
  });
}

// trigger format: "+"-joined combo, e.g. "shift+a", "cmd+k", "ctrl+shift+p".
// ctrl/cmd are treated as the same primary mod so presets work cross-platform.
export function parseTrigger(t: string) {
  const parts = t.toLowerCase().split("+").map((s) => s.trim()).filter(Boolean);
  const key = parts.pop() ?? "";
  return {
    key,
    shift: parts.includes("shift"),
    mod: parts.includes("ctrl") || parts.includes("cmd") || parts.includes("meta") || parts.includes("control") || parts.includes("command"),
    alt: parts.includes("alt") || parts.includes("opt") || parts.includes("option"),
  };
}

export function isTypingField(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
}

export function triggerMatches(e: KeyboardEvent, trigger: string) {
  const t = parseTrigger(trigger);
  if (!t.key || e.key.toLowerCase() !== t.key) return false;
  // Single-key shortcuts would fire while typing in a field (including our own palette input).
  if (t.key.length === 1 && !t.mod && !t.alt && isTypingField(e.target)) return false;
  if (e.shiftKey !== t.shift) {
    // Punctuation triggers like "?" may need Shift to type - accept either shift state.
    const punct = t.key.length === 1 && !t.mod && !t.alt && !/^[a-z0-9]$/i.test(t.key);
    if (!punct) return false;
  }
  if (e.altKey !== t.alt) return false;
  if ((e.ctrlKey || e.metaKey) !== t.mod) return false;
  return true;
}
