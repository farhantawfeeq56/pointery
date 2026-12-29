import type { PointeryProps, PointeryResult } from "./types.js";
import {
  actionSubject,
  applyPointeryTheme,
  fmt,
  isHiddenRoute,
  prettyTrigger,
  pulse,
  resolvePointeryConfig,
  triggerMatches,
} from "./ui-core.js";

// Same non-UI helpers as `pointery/react`, without React or Next.
export { pulse } from "./ui-core.js";
export { resolveQuery, resolveCombo, retrieveCandidates, buildGuide, buildPlan, splitClauses, getSuggestions, matchPin } from "./resolver.js";
export type { RetrieveOptions } from "./resolver.js";
export { validateContext, validateConfig } from "./validate.js";
export type {
  PointeryProps, PointeryTiming, PointeryRouteOverride,
  PointeryResult,
  PointeryContext,
  PointeryCandidates,
  PointeryEntry,
  PointeryPin,
  PointeryFlow,
  PointerySpot,
  PointeryGuide,
  PointeryGuideStep,
  PointeryPlan,
  PointeryPlanStep,
  PointeryAction,
  PointeryTheme,
  PointeryPosition,
  PointeryAnimation,
  PointeryLabels,
} from "./types.js";

type Toast = { id: number; text: string } | null;
type WalkthroughStep = { text: string; go: string; spot: string; filter?: string };
type GuideState = { title: string; steps: WalkthroughStep[]; i: number } | null;
type PendingAction = { name: string; label: string; target?: string } | null;

export type PointeryInstance = {
  /** Open the palette programmatically. */
  open(): void;
  /** Close the palette, guide and confirmation dialog. */
  close(): void;
  /** Replace the options (for example after a client-side route change). */
  update(next: PointeryProps): void;
  /** Remove the widget, listeners and timers. */
  destroy(): void;
};

type ListItem = { li: HTMLLIElement; button: HTMLButtonElement };

const hardNavigate = (href: string) => { window.location.assign(href); };

/**
 * Framework-free Pointery. Mounts the same palette, toast, guide and confirm UI
 * as the React component and works in plain JS, Vue, Svelte, Angular, etc.
 * Call from a browser lifecycle hook and call destroy() when unmounting.
 */
export function createPointery(initialProps: PointeryProps = {}): PointeryInstance {
  if (typeof document === "undefined" || typeof window === "undefined") {
    throw new Error("[pointery] createPointery() needs a browser DOM - call it from onMounted/onMount/useEffect, not during SSR.");
  }

  let props = initialProps;
  let destroyed = false;
  let toastTimer: number | null = null;
  let closeTimer: number | null = null;
  let focusTimer: number | null = null;

  let launcherEl: HTMLElement | null = null;
  let toastEl: HTMLElement | null = null;
  let toastShownId: number | null = null;
  let guideEl: HTMLElement | null = null;
  let confirmEl: HTMLElement | null = null;
  let overlayEl: HTMLElement | null = null;
  let paletteEl: HTMLElement | null = null;
  let inputEl: HTMLInputElement | null = null;
  let viewEl: HTMLElement | null = null;
  let listEl: HTMLUListElement | null = null;
  const listItems = new Map<string, ListItem>();

  const state = {
    open: false,
    leaving: false,
    q: "",
    toast: null as Toast,
    guide: null as GuideState,
    pendingAction: null as PendingAction,
    sel: 0,
  };

  const root = document.createElement("div");
  root.setAttribute("data-pointery-ui", "");
  document.body.appendChild(root);

  const cfgNow = () => resolvePointeryConfig(props);
  const here = () => props.route ?? window.location.pathname;
  const animClass = (cfg: ReturnType<typeof cfgNow>) =>
    !cfg.animation || cfg.animation === "none" ? "" : `pointery-anim-${cfg.animation}`;

  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  };
  const makeButton = (className?: string, label?: string) => {
    const b = make("button", className);
    b.type = "button";
    if (label) b.setAttribute("aria-label", label);
    return b;
  };

  function filteredRows(cfg: ReturnType<typeof cfgNow>) {
    const needle = state.q.trim().toLowerCase();
    return (cfg.suggestions ?? []).filter((s) => s.trim() && (!needle || s.toLowerCase().includes(needle)));
  }

  function say(text: string) {
    if (destroyed) return;
    if (toastTimer) window.clearTimeout(toastTimer);
    state.toast = { id: Date.now(), text };
    toastTimer = window.setTimeout(() => {
      toastTimer = null;
      state.toast = null;
      render();
    }, cfgNow().timing.toastMs);
    render();
  }

  function openPalette() {
    if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
    const wasOpen = state.open;
    state.leaving = false;
    state.open = true;
    state.sel = 0;
    render();
    if (!wasOpen) {
      if (focusTimer) window.clearTimeout(focusTimer);
      focusTimer = window.setTimeout(() => {
        focusTimer = null;
        if (!destroyed && state.open && !state.leaving) inputEl?.focus();
      }, cfgNow().timing.focusMs);
    }
  }

  function close() {
    if (!state.open) return;
    const cfg = cfgNow();
    if (!cfg.animation || cfg.animation === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
      state.open = false;
      state.leaving = false;
      render();
      return;
    }
    state.leaving = true;
    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      closeTimer = null;
      state.open = false;
      state.leaving = false;
      render();
    }, cfg.timing.closeMs);
    render();
  }

  async function runAction(name: string, label: string) {
    if (props.onAction) return props.onAction(name);
    try { localStorage.setItem(`pointery:action:${name}`, String(Date.now())); } catch {}
    window.dispatchEvent(new CustomEvent("pointery:action", { detail: { action: name, label } }));
    say(fmt(cfgNow().labels.done, { action: label ?? name }));
  }

  function goSpot(go: string, spot: string, hint?: string, filter?: string) {
    const cfg = cfgNow();
    if (go) (props.navigate ?? hardNavigate)(go);
    if (spot) window.setTimeout(() => pulse(spot, filter, cfg.timing.pulseMs), go ? cfg.timing.navigateMs : cfg.timing.navigateIdleMs);
    if (hint) say(hint);
  }

  async function ask(query: string) {
    const queryText = query.trim();
    const cfg = cfgNow();
    if (!queryText) { say(cfg.labels.emptyQuery); return; }
    close();
    say(cfg.labels.asking);
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), cfg.timing.askMs);
    try {
      const r = await fetch(cfg.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: queryText, page: window.location.pathname }),
        signal: ctrl.signal,
      });
      const data = (await r.json().catch(() => null)) as PointeryResult | null;
      if (!data) { say(cfg.labels.badResponse); return; }
      let announced = false;
      if (data.answer) { say(data.answer); announced = true; }
      const rawWalkthrough = data.plan ?? data.guide;
      const walkthrough = rawWalkthrough && Array.isArray(rawWalkthrough.steps) && rawWalkthrough.steps.length > 0 ? rawWalkthrough : undefined;
      if (walkthrough) {
        state.guide = { title: walkthrough.title, steps: walkthrough.steps as WalkthroughStep[], i: 0 };
        if (toastTimer) { window.clearTimeout(toastTimer); toastTimer = null; }
        state.toast = null;
        const first = state.guide.steps[0];
        render();
        if (first) goSpot(first.go, first.spot, undefined, first.filter);
        announced = true;
      }
      if (data.action && !cfg.allowActions.includes(data.action)) {
        say(fmt(cfg.labels.blocked, { action: actionSubject(data) }));
        if (data.go || data.spot) goSpot(data.go ?? "", data.spot ?? "", undefined, data.filter);
        return;
      }
      if (data.action) {
        const subject = actionSubject(data);
        if (data.confirm === false) {
          await runAction(data.action, subject);
        } else {
          if (toastTimer) { window.clearTimeout(toastTimer); toastTimer = null; }
          state.toast = null;
          state.pendingAction = { name: data.action, label: subject };
          render();
        }
      }
      else if (!walkthrough && (data.go || data.spot)) goSpot(data.go ?? "", data.spot ?? "", announced ? undefined : data.hint, data.filter);
      else if (!announced) say(cfg.labels.empty);
    } catch {
      say(ctrl.signal.aborted ? cfg.labels.timeout : fmt(cfg.labels.unreachable, { endpoint: cfg.endpoint }));
    } finally {
      window.clearTimeout(timer);
    }
  }

  function removeEl(node: HTMLElement | null) {
    if (node) node.remove();
    return null;
  }

  function clearDom() {
    launcherEl = removeEl(launcherEl);
    toastEl = removeEl(toastEl);
    toastShownId = null;
    guideEl = removeEl(guideEl);
    confirmEl = removeEl(confirmEl);
    overlayEl = removeEl(overlayEl);
    paletteEl = null;
    inputEl = null;
    viewEl = null;
    listEl = null;
    listItems.clear();
  }

  function iconNode(icon: string) {
    if (/^(https?:\/\/|data:|blob:|\/)/.test(icon)) {
      const img = make("img", "pointery-closed-img");
      img.src = icon;
      img.alt = "";
      img.setAttribute("aria-hidden", "true");
      return img;
    }
    const span = make("span");
    span.setAttribute("aria-hidden", "true");
    span.textContent = icon;
    return span;
  }

  function renderLauncher(cfg: ReturnType<typeof cfgNow>, shut: boolean) {
    launcherEl = removeEl(launcherEl);
    if (shut) return;
    const closed = cfg.closed ?? {};
    const icon = closed.icon ?? (typeof cfg.fab === "string" ? cfg.fab : undefined) ?? "?";
    const label = closed.label ?? "Ask";
    const pretty = prettyTrigger(cfg.trigger);
    const hint = closed.hint ?? pretty;
    const showHint = closed.showHint ?? true;
    const hintChip = () => {
      if (!showHint || !hint) return null;
      const kbd = make("kbd", "pointery-closed-kbd");
      kbd.textContent = hint;
      return kbd;
    };
    const common = (el: HTMLElement) => {
      el.setAttribute("aria-label", cfg.labels.fabLabel);
      el.title = `${cfg.labels.fabLabel} (${cfg.trigger})`;
      el.addEventListener("click", openPalette);
      return el;
    };
    let el: HTMLElement;
    switch (closed.variant ?? "fab") {
      case "pill":
      case "tab": {
        const variant = closed.variant;
        el = common(makeButton(variant === "pill" ? "pointery-closed-pill" : "pointery-closed-tab"));
        el.append(iconNode(icon));
        const text = make("span");
        text.textContent = label;
        el.append(text);
        const chip = hintChip();
        if (chip) el.append(chip);
        break;
      }
      case "helper": {
        el = common(makeButton("pointery-closed-helper"));
        const avatar = make("span", "pointery-closed-avatar");
        avatar.append(iconNode(icon), make("span", "pointery-closed-dot"));
        const text = make("span");
        text.textContent = label;
        const online = make("span", "pointery-closed-online");
        online.textContent = "● online";
        el.append(avatar, text, online);
        break;
      }
      case "ghost": {
        el = common(makeButton("pointery-closed-ghost"));
        el.append("Press ");
        const chip = hintChip();
        if (chip) el.append(chip);
        else el.append("the shortcut");
        el.append(" to ask");
        break;
      }
      default:
        el = common(makeButton("pointery-fab"));
        el.append(iconNode(icon));
    }
    launcherEl = el;
    root.append(el);
  }

  function renderToast(cfg: ReturnType<typeof cfgNow>) {
    if (!state.toast) {
      toastEl = removeEl(toastEl);
      toastShownId = null;
      return;
    }
    if (toastEl && toastShownId === state.toast.id) {
      toastEl.textContent = state.toast.text;
      return;
    }
    toastEl = removeEl(toastEl);
    toastShownId = state.toast.id;
    const anim = animClass(cfg);
    toastEl = make("div", ["pointery-toast", anim].filter(Boolean).join(" "));
    toastEl.setAttribute("role", "status");
    toastEl.textContent = state.toast.text;
    root.append(toastEl);
  }

  function renderGuide(cfg: ReturnType<typeof cfgNow>) {
    guideEl = removeEl(guideEl);
    const guide = state.guide;
    if (!guide) return;
    const el = make("div", "pointery-guide");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", guide.title);

    const closeBtn = makeButton("pointery-guide-close", "Close guide");
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", () => { state.guide = null; render(); });

    const title = make("div", "pointery-guide-title");
    title.append(guide.title, " ");
    const count = make("span");
    count.textContent = `· ${guide.i + 1}/${guide.steps.length}`;
    title.append(count);

    const step = make("p", "pointery-guide-step");
    step.textContent = guide.steps[guide.i]?.text ?? "";

    const row = make("div", "pointery-guide-row");
    const back = makeButton();
    back.textContent = cfg.labels.back;
    back.disabled = guide.i === 0;
    back.addEventListener("click", () => {
      const n = guide.i - 1;
      state.guide = { ...guide, i: n };
      render();
      const s = guide.steps[n];
      if (s) goSpot(s.go, s.spot, undefined, s.filter);
    });
    row.append(back);
    if (guide.i < guide.steps.length - 1) {
      const next = makeButton("primary");
      next.textContent = cfg.labels.next;
      next.addEventListener("click", () => {
        const n = guide.i + 1;
        state.guide = { ...guide, i: n };
        render();
        const s = guide.steps[n];
        if (s) goSpot(s.go, s.spot, undefined, s.filter);
      });
      row.append(next);
    } else {
      const done = makeButton("primary");
      done.textContent = cfg.labels.doneBtn;
      done.addEventListener("click", () => { state.guide = null; say(cfg.labels.guideComplete); });
      row.append(done);
    }

    el.append(closeBtn, title, step, row);
    guideEl = el;
    root.append(el);
  }

  function renderConfirm(cfg: ReturnType<typeof cfgNow>) {
    confirmEl = removeEl(confirmEl);
    const pending = state.pendingAction;
    if (!pending) return;
    const el = make("div", "pointery-confirm");
    el.setAttribute("role", "alertdialog");
    el.setAttribute("aria-label", cfg.labels.confirmTitle);
    const p = make("p");
    const strong = make("strong");
    strong.textContent = cfg.labels.confirmTitle;
    p.append(strong, make("br"), fmt(cfg.labels.confirmBody, { action: pending.label }));
    const row = make("div", "pointery-guide-row");
    const cancel = makeButton();
    cancel.textContent = cfg.labels.cancel;
    cancel.addEventListener("click", () => { state.pendingAction = null; render(); });
    const confirm = makeButton("primary");
    confirm.textContent = cfg.labels.confirmBtn;
    confirm.addEventListener("click", async () => {
      const a = state.pendingAction;
      if (!a) return;
      state.pendingAction = null;
      close();
      render();
      await runAction(a.name, a.label);
    });
    row.append(cancel, confirm);
    el.append(p, row);
    confirmEl = el;
    root.append(el);
  }

  function updateList(rows: string[], active: number) {
    if (!viewEl) return;
    if (!rows.length) {
      viewEl.replaceChildren();
      listEl = null;
      listItems.clear();
      return;
    }
    if (!listEl || !viewEl.contains(listEl)) {
      const list = make("ul", "pointery-list");
      list.id = "pointery-list";
      list.setAttribute("role", "listbox");
      list.setAttribute("aria-label", "Suggestions");
      listEl = list;
      listItems.clear();
      viewEl.replaceChildren(list);
    }
    const list = listEl;
    const keep = new Set(rows);
    for (const [s, item] of Array.from(listItems)) {
      if (!keep.has(s)) { item.li.remove(); listItems.delete(s); }
    }
    rows.forEach((s, i) => {
      let item = listItems.get(s);
      if (!item) {
        const li = make("li");
        li.setAttribute("role", "option");
        const button = makeButton("pointery-row");
        const dot = make("span", "pointery-row-dot");
        dot.setAttribute("aria-hidden", "true");
        const text = make("span", "pointery-row-text");
        text.textContent = s;
        const kbd = make("kbd");
        kbd.textContent = "↵";
        button.append(dot, text, kbd);
        button.addEventListener("mouseenter", () => {
          const now = filteredRows(cfgNow());
          const idx = now.indexOf(s);
          if (idx >= 0 && state.sel !== idx) { state.sel = idx; render(); }
        });
        button.addEventListener("click", () => {
          state.q = s;
          state.sel = 0;
          render();
          void ask(s);
        });
        li.append(button);
        item = { li, button };
        listItems.set(s, item);
      }
      item.li.id = `pointery-opt-${i}`;
      item.li.setAttribute("aria-selected", String(i === active));
      item.button.dataset.active = String(i === active);
      if (list.children[i] !== item.li) list.insertBefore(item.li, list.children[i] ?? null);
    });
  }

  function renderOverlay(cfg: ReturnType<typeof cfgNow>) {
    const want = state.open || state.leaving;
    if (!want) {
      overlayEl = removeEl(overlayEl);
      paletteEl = null;
      inputEl = null;
      viewEl = null;
      listEl = null;
      listItems.clear();
      return;
    }
    const pos = cfg.position === "center" ? "pointery-pos-center" : cfg.position === "bottom" ? "pointery-pos-bottom" : "pointery-pos-top";
    const anim = animClass(cfg);
    if (!overlayEl) {
      const overlay = make("div", "pointery-overlay");
      overlay.addEventListener("click", close);
      const palette = make("div", "pointery-palette");
      palette.setAttribute("role", "dialog");
      palette.setAttribute("aria-label", "Ask Pointery");
      palette.addEventListener("click", (e) => e.stopPropagation());

      const form = make("form");
      const input = make("input");
      input.placeholder = cfg.labels.placeholder;
      input.setAttribute("aria-label", "Ask Pointery");
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-controls", "pointery-list");
      input.autocomplete = "off";
      input.addEventListener("input", () => {
        state.q = input.value;
        state.pendingAction = null;
        state.sel = 0;
        render();
      });
      input.addEventListener("keydown", (e) => {
        const rows = filteredRows(cfgNow());
        if (e.key === "ArrowDown") {
          e.preventDefault();
          state.sel = Math.min(state.sel + 1, Math.max(rows.length - 1, 0));
          render();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          state.sel = Math.max(state.sel - 1, 0);
          render();
        }
      });
      input.value = state.q;
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const rows = filteredRows(cfgNow());
        const active = rows.length ? Math.min(state.sel, rows.length - 1) : 0;
        const hit = rows[active];
        if (hit) {
          state.q = hit;
          state.sel = 0;
          render();
          void ask(hit);
        } else void ask(state.q);
      });
      form.append(input);
      const view = make("div", "pointery-view");
      palette.append(form, view);
      overlay.append(palette);
      overlayEl = overlay;
      paletteEl = palette;
      inputEl = input;
      viewEl = view;
      listEl = null;
      listItems.clear();
      root.append(overlay);
    }

    overlayEl.className = `pointery-overlay ${pos}${state.leaving ? " pointery-leaving" : ""}`;
    paletteEl!.className = ["pointery-palette", anim, state.leaving && "pointery-leaving"].filter(Boolean).join(" ");

    const rows = filteredRows(cfg);
    const active = rows.length ? Math.min(state.sel, rows.length - 1) : 0;
    state.sel = active;
    if (inputEl) {
      if (inputEl.value !== state.q) inputEl.value = state.q;
      inputEl.placeholder = cfg.labels.placeholder;
      inputEl.setAttribute("aria-expanded", String(rows.length > 0));
      if (rows.length) inputEl.setAttribute("aria-activedescendant", `pointery-opt-${active}`);
      else inputEl.removeAttribute("aria-activedescendant");
    }
    updateList(rows, active);
  }

  function render() {
    if (destroyed) return;
    const cfg = cfgNow();
    if (isHiddenRoute(cfg.hiddenRoutes, here())) {
      clearDom();
      return;
    }
    applyPointeryTheme(cfg);

    const shut = cfg.closed === undefined && cfg.fab === false;
    const idle = !state.open && !state.leaving && !state.guide && !state.toast && !state.pendingAction;
    if (idle) renderLauncher(cfg, shut);
    else launcherEl = removeEl(launcherEl);

    renderToast(cfg);
    renderGuide(cfg);
    renderConfirm(cfg);
    renderOverlay(cfg);
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (destroyed) return;
    const cfg = cfgNow();
    if (isHiddenRoute(cfg.hiddenRoutes, here())) return;
    if (e.key === "Escape") {
      if (!state.open && !state.guide && !state.pendingAction) return;
      state.guide = null;
      state.pendingAction = null;
      close();
      render();
      return;
    }
    if (triggerMatches(e, cfg.trigger)) {
      e.preventDefault();
      if (state.open) close();
      else openPalette();
    }
  };
  const onAmbiguous = (e: Event) => {
    const title = (e as CustomEvent<string>).detail;
    if (title) say(fmt(cfgNow().labels.ambiguous, { title }));
  };
  const onMissing = () => say(cfgNow().labels.missing);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("pointery:ambiguous", onAmbiguous);
  window.addEventListener("pointery:missing", onMissing);

  const instance: PointeryInstance = {
    open: openPalette,
    close() {
      state.guide = null;
      state.pendingAction = null;
      close();
      render();
    },
    update(next) {
      props = next;
      render();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (toastTimer) window.clearTimeout(toastTimer);
      if (closeTimer) window.clearTimeout(closeTimer);
      if (focusTimer) window.clearTimeout(focusTimer);
      toastTimer = closeTimer = focusTimer = null;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointery:ambiguous", onAmbiguous);
      window.removeEventListener("pointery:missing", onMissing);
      clearDom();
      root.remove();
    },
  };

  // Dev-only hint for single-key triggers that will not fire while typing.
  if (typeof process !== "undefined" && process.env?.NODE_ENV !== "production") {
    const trigger = props.trigger ?? "cmd+k";
    if (trigger.trim().length === 1) {
      console.warn(`[pointery] single-key trigger "${trigger}" is ignored while typing in inputs; use a modifier combo such as "cmd+k"`);
    }
  }
  render();
  return instance;
}
