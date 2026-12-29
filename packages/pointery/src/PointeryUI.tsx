"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointeryProps, PointeryResult } from "./types.js";
import {
  actionSubject as subjectOfResult,
  applyPointeryTheme,
  fmt,
  parseTrigger,
  prettyTrigger,
  pulse,
  resolvePointeryConfig,
  triggerMatches,
} from "./ui-core.js";

export { pulse, triggerMatches } from "./ui-core.js";

type Toast = { id: number; text: string } | null;
type GuideState = { title: string; steps: { text: string; go: string; spot: string; filter?: string }[]; i: number } | null;

// Full page load: works everywhere, but drops in-page state (an open guide).
// Pass `navigate` from your router for client-side navigation.
const hardNavigate = (href: string) => { window.location.assign(href); };

/** Router-free `<Pointery/>`. `pointery` (Next App Router) wraps this with
 *  `next/navigation`; `pointery/react` exports it as-is for any React app. */
export function PointeryUI(props: PointeryProps) {
  const cfg = resolvePointeryConfig(props);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [toast, setToast] = useState<Toast>(null);
  const [guide, setGuide] = useState<GuideState>(null);
  const [pendingAction, setPendingAction] = useState<{ name: string; label: string; target?: string } | null>(null);
  const [guideIdx, setGuideIdx] = useState(0);
  const [sel, setSel] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const navigate = props.navigate ?? hardNavigate;
  const inputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

  const say = useCallback((text: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToast(null), cfg.timing.toastMs);
  }, [cfg.timing.toastMs]);

  // Animated close: plays the exit animation, then unmounts the palette.
  const close = useCallback(() => {
    if (!open) return;
    if (!cfg.animation || cfg.animation === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(false); return; }
    setLeaving(true);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => { setOpen(false); setLeaving(false); }, cfg.timing.closeMs);
  }, [open, cfg.animation, cfg.timing.closeMs]);

  // Drop a pending exit timer on unmount.
  useEffect(() => () => { if (closeTimer.current) window.clearTimeout(closeTimer.current); }, []);

  // Single string dep: adding future theme keys changes the key, never the deps size (HMR-safe).
  const themeKey = JSON.stringify([cfg.theme.primary, cfg.theme.accent, cfg.theme.background, cfg.theme.text, cfg.theme.border, cfg.theme.radius, cfg.theme.fontFamily, cfg.zIndex, cfg.paletteWidth, cfg.overlayBlur, cfg.cssVars]);
  // apply theme vars (+ white-label passthrough)
  useEffect(() => {
    applyPointeryTheme(cfg);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- themeKey covers every value read above
  }, [themeKey]);

  // Several rows matched the filter - toast which one is shown.
  useEffect(() => {
    const onAmbiguous = (e: Event) => {
      const title = (e as CustomEvent<string>).detail;
      if (title) say(fmt(cfg.labels.ambiguous!, { title }));
    };
    window.addEventListener("pointery:ambiguous", onAmbiguous);
    return () => window.removeEventListener("pointery:ambiguous", onAmbiguous);
  }, [say, cfg.labels.ambiguous]);

  // Anchor isn't in the DOM - say so instead of failing silently.
  useEffect(() => {
    const onMissing = () => { say(cfg.labels.missing!); };
    window.addEventListener("pointery:missing", onMissing);
    return () => window.removeEventListener("pointery:missing", onMissing);
  }, [say, cfg.labels.missing]);

  // Single-key triggers can clash with typing in app fields - warn once in dev.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const t = parseTrigger(cfg.trigger);
    if (t.key.length === 1 && !t.mod && !t.alt) {
      console.warn(`[pointery] trigger "${cfg.trigger}" is a single-key shortcut - it can affect typing if your app has text fields. Prefer a modifier combo like "cmd+k".`);
    }
  }, [cfg.trigger]);

  // Esc always closes; cfg.trigger toggles - even while typing in the palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { close(); setGuide(null); setPendingAction(null); return; }
      if (triggerMatches(e, cfg.trigger)) {
        e.preventDefault();
        if (open) close();
        else {
          if (closeTimer.current) { window.clearTimeout(closeTimer.current); closeTimer.current = null; }
          setLeaving(false);
          setSel(0);
          setOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, cfg.trigger, close]);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), cfg.timing.focusMs); }, [open, cfg.timing.focusMs]);

  // Default action behavior: log + event + toast. Consumers override
  // via onAction for real side-effects (their data stays theirs).
  const runAction = useCallback(async (name: string, label?: string) => {
    if (props.onAction) return props.onAction(name);
    try {
      const log = JSON.parse(localStorage.getItem("pointery-actions") ?? "[]");
      log.push({ name, at: Date.now() });
      localStorage.setItem("pointery-actions", JSON.stringify(log));
    } catch { /* storage unavailable - event still fires */ }
    window.dispatchEvent(new CustomEvent("pointery:action", { detail: name }));
    say(fmt(cfg.labels.done!, { action: label ?? name }));
  }, [props, say, cfg.labels.done]);

  const goSpot = useCallback((go?: string, spot?: string, hint?: string, filter?: string) => {
    if (go) navigate(go);
    if (spot) setTimeout(() => pulse(spot, filter, cfg.timing.pulseMs), go ? cfg.timing.navigateMs : cfg.timing.navigateIdleMs);
    if (hint) say(hint);
  }, [navigate, say, cfg.timing.pulseMs, cfg.timing.navigateMs, cfg.timing.navigateIdleMs]);

  // Submit closes the palette at once; the answer surfaces as toast, guide
  // card, confirm dialog, navigation and pulse - nothing waits on a row click.
  const ask = useCallback(async (query: string) => {
    const queryText = query.trim();
    if (!queryText) { say(cfg.labels.emptyQuery!); return; }
    close();
    // Palette is gone, so pending state lives in the toast slot - every
    // outcome below replaces it (answer, hint, done, empty, unreachable).
    say(cfg.labels.asking!);
    // A hanging ask strands the user - time out instead of spinning forever.
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), cfg.timing.askMs);
    try {
      const r = await fetch(cfg.endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: queryText, page: window.location.pathname }), signal: ctrl.signal });
      const data = (await r.json().catch(() => null)) as PointeryResult | null;
      if (!data) { say(cfg.labels.badResponse!); return; }
      // One toast per ask: the first message wins, the rest stay silent.
      let announced = false;
      if (data.answer) { say(data.answer); announced = true; }
      // Degenerate walkthroughs (no steps) would render a broken card - drop them so the miss path handles it.
      const rawWalkthrough = data.plan ?? data.guide;
      const walkthrough = rawWalkthrough && Array.isArray(rawWalkthrough.steps) && rawWalkthrough.steps.length > 0 ? rawWalkthrough : undefined;
      if (walkthrough) {
        setGuide({ title: walkthrough.title, steps: walkthrough.steps, i: 0 });
        setGuideIdx(0);
        // Card is the feedback - dismiss the Asking toast instead of leaving it stale.
        if (toastTimer.current) window.clearTimeout(toastTimer.current);
        setToast(null);
        const first = walkthrough.steps[0];
        // Card shows the step - announce silently (navigate + pulse only).
        if (first) goSpot(first.go, first.spot, undefined, "filter" in first ? first.filter : undefined);
        announced = true;
      }
      // Allowlist is enforced up front - blocked actions never execute.
      // Full action sentence: the row record reads inside the label ("Mark deal Acme as Won"), then the anchor ("on Pipeline table").
      const subjectOf = () => subjectOfResult(data);
      // Not allowlisted: tell the user, navigate if there's a destination - otherwise stop right here.
      if (data.action && !cfg.allowActions.includes(data.action)) {
        say(fmt(cfg.labels.blocked!, { action: subjectOf() }));
        if (data.go || data.spot) goSpot(data.go, data.spot, undefined, data.filter);
        return;
      }
      if (data.action) {
        const subject = subjectOf();
        if (data.confirm === false) await runAction(data.action, subject);
        else {
          // Confirm dialog speaks for itself - drop the pending toast.
          if (toastTimer.current) window.clearTimeout(toastTimer.current);
          setToast(null);
          setPendingAction({ name: data.action, label: subject });
        }
      }
      else if (!walkthrough && (data.go || data.spot)) goSpot(data.go, data.spot, announced ? undefined : data.hint, data.filter);
      else if (!announced) say(cfg.labels.empty!);
    } catch {
      say(ctrl.signal.aborted ? cfg.labels.timeout! : fmt(cfg.labels.unreachable!, { endpoint: cfg.endpoint }));
    } finally {
      window.clearTimeout(timer);
    }
  }, [cfg.allowActions, cfg.labels, cfg.endpoint, cfg.timing.askMs, goSpot, runAction, say, close]);

  // Closed state: `closed` wins, legacy `fab` fills in (false hides, string = glyph).
  const closed = cfg.closed ?? {};
  const legacyGlyph = typeof cfg.fab === "string" ? cfg.fab : undefined;
  const shut = cfg.closed === undefined && cfg.fab === false;
  const icon = closed.icon ?? legacyGlyph ?? "?";
  const label = closed.label ?? "Ask";
  const pretty = prettyTrigger(cfg.trigger);
  const hint = closed.hint ?? pretty;
  const showHint = closed.showHint ?? true;
  // Image icons (buyer logo): absolute/remote/data URLs render as <img>, else text glyph.
  const isImg = /^(https?:\/\/|data:|blob:|\/)/.test(icon);
  const iconNode = isImg
    // eslint-disable-next-line @next/next/no-img-element -- kit stays Next-independent; buyer logos are tiny local files, not LCP candidates
    ? <img src={icon} alt="" aria-hidden className="pointery-closed-img" />
    : <span aria-hidden>{icon}</span>;
  const openPalette = () => { setSel(0); setOpen(true); };
  const hintChip = showHint && hint
    ? <kbd className="pointery-closed-kbd">{hint}</kbd>
    : null;

  if (!open && !guide && !toast && !pendingAction) {
    if (shut) return null;
    const common = {
      onClick: openPalette,
      "aria-label": cfg.labels.fabLabel,
      title: `${cfg.labels.fabLabel} (${cfg.trigger})`,
    };
    switch (closed.variant ?? "fab") {
      case "pill":
        return <button {...common} className="pointery-closed-pill">{iconNode}<span>{label}</span>{hintChip}</button>;
      case "tab":
        return <button {...common} className="pointery-closed-tab">{iconNode}<span>{label}</span>{hintChip}</button>;
      case "helper":
        return (
          <button {...common} className="pointery-closed-helper">
            <span className="pointery-closed-avatar">{iconNode}<span className="pointery-closed-dot" /></span>
            <span>{label}</span><span className="pointery-closed-online">● online</span>
          </button>
        );
      case "ghost":
        return <button {...common} className="pointery-closed-ghost">Press {hint ? <kbd className="pointery-closed-kbd">{hint}</kbd> : "the shortcut"} to ask</button>;
      default:
        return <button {...common} className="pointery-fab">{iconNode}</button>;
    }
  }

  const pos = cfg.position === "center" ? "pointery-pos-center" : cfg.position === "bottom" ? "pointery-pos-bottom" : "pointery-pos-top";
  const anim = !cfg.animation || cfg.animation === "none" ? "" : `pointery-anim-${cfg.animation}`;
  // Classic list of the config suggestions, filtered as you type.
  // Submit (or a row click) closes the palette and asks - no result rows;
  // the answer acts directly (toast, guide card, confirm, navigate, pulse).
  const needle = q.trim().toLowerCase();
  const rows = (cfg.suggestions ?? []).filter((s) => s.trim() && (!needle || s.toLowerCase().includes(needle)));
  const active = rows.length ? Math.min(sel, rows.length - 1) : 0;

  return (
    <>
      {toast && (
        <div key={toast.id} className={["pointery-toast", anim].filter(Boolean).join(" ")} role="status">{toast.text}</div>
      )}

      {guide && (
        <div className="pointery-guide" role="dialog" aria-label={guide.title}>
          <button className="pointery-guide-close" onClick={() => setGuide(null)} aria-label="Close guide">✕</button>
          <div className="pointery-guide-title">{guide.title} <span>· {guideIdx + 1}/{guide.steps.length}</span></div>
          <p className="pointery-guide-step">{guide.steps[guideIdx]?.text}</p>
          <div className="pointery-guide-row">
            <button disabled={guideIdx === 0} onClick={() => { const n = guideIdx - 1; setGuideIdx(n); const s = guide.steps[n]; goSpot(s.go, s.spot, undefined, s.filter); }}>{cfg.labels.back}</button>
            {guideIdx < guide.steps.length - 1
              ? <button className="primary" onClick={() => { const n = guideIdx + 1; setGuideIdx(n); const s = guide.steps[n]; goSpot(s.go, s.spot, undefined, s.filter); }}>{cfg.labels.next}</button>
              : <button className="primary" onClick={() => { setGuide(null); say(cfg.labels.guideComplete!); }}>{cfg.labels.doneBtn}</button>}
          </div>
        </div>
      )}

      {pendingAction && (
        <div className="pointery-confirm" role="alertdialog" aria-label={cfg.labels.confirmTitle}>
          <p><strong>{cfg.labels.confirmTitle}</strong><br />{fmt(cfg.labels.confirmBody!, { action: pendingAction.label })}</p>
          <div className="pointery-guide-row">
            <button onClick={() => setPendingAction(null)}>{cfg.labels.cancel}</button>
            <button className="primary" onClick={async () => { const a = pendingAction; setPendingAction(null); close(); await runAction(a.name, a.label); }}>{cfg.labels.confirmBtn}</button>
          </div>
        </div>
      )}

      {(open || leaving) && (
        <div className={`pointery-overlay ${pos}${leaving ? " pointery-leaving" : ""}`} onClick={close}>
          <div className={["pointery-palette", anim, leaving && "pointery-leaving"].filter(Boolean).join(" ")} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Ask Pointery">
            <form onSubmit={(e) => { e.preventDefault(); const hit = rows[active]; if (hit) { setQ(hit); setSel(0); void ask(hit); } else void ask(q); }}>
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => { setQ(e.target.value); setPendingAction(null); setSel(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, Math.max(rows.length - 1, 0))); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                }}
                placeholder={cfg.labels.placeholder}
                aria-label="Ask Pointery"
                role="combobox"
                aria-controls="pointery-list"
                aria-expanded={rows.length > 0}
                aria-activedescendant={rows.length ? `pointery-opt-${active}` : undefined}
              />
            </form>
            <div className="pointery-view">
            {rows.length > 0 && (
              <ul id="pointery-list" className="pointery-list" role="listbox" aria-label="Suggestions">
                {rows.map((s, i) => (
                  <li key={s} id={`pointery-opt-${i}`} role="option" aria-selected={i === active}>
                    <button className="pointery-row" data-active={i === active} onMouseEnter={() => setSel(i)} onClick={() => { setQ(s); setSel(0); void ask(s); }}>
                      <span className="pointery-row-dot" aria-hidden />
                      <span className="pointery-row-text">{s}</span>
                      <kbd>↵</kbd>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
