import type { PointeryContext, PointeryEntry, PointeryFlow, PointeryGuide, PointeryPin, PointeryPlan, PointeryResult } from "./types.js";

type Action = PointeryContext["actions"][number];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();

/** Minimum entry score to count as a match - filters single-word overlap noise. */
const MIN_ENTRY_SCORE = 3;

/** Filler words: they appear in purpose clauses and say nothing about intent. */
const STOPWORDS = new Set(
  "the and for are was can you your how what where who why when which this that with from into out our its get got want need please show find take let now one all any some looking today right there here have has about just".split(" "),
);

const score = (q: string, keywords: string[]) => {
  const query = norm(q);
  let best = 0;
  for (const k of keywords) {
    const key = norm(k);
    if (!key) continue;
    if (query === key) return 100 + key.length;
    if (query.includes(key) || key.includes(query)) best = Math.max(best, 10 + key.length);
  }
  // word overlap fallback
  const words = query.split(/\s+/).filter((w) => w.length > 2 && !STOPWORDS.has(w));
  for (const k of keywords) {
    const key = norm(k);
    const hit = words.filter((w) => key.includes(w)).length;
    if (hit > 0) best = Math.max(best, hit);
  }
  return best;
};

// Matching derives from the entry's own words (id + label + for); aliases cover the rest.
const entryTerms = (e: PointeryEntry) => [e.id.replace(/-/g, " "), e.label, e.for ?? "", ...(e.aliases ?? [])];
const entryScore = (q: string, e: PointeryEntry, page?: string) => {
  const s = score(q, entryTerms(e));
  // Same-page boost: when the user is already there, prefer nearby anchors.
  // Only real matches get it, so one shared word can't be boosted over the threshold.
  return s >= MIN_ENTRY_SCORE && page && e.page === page ? s + 2 : s;
};
const flowScore = (q: string, f: PointeryFlow) =>
  score(q, [f.title, f.id.replace(/-/g, " "), ...(f.aliases ?? [])]);
const actionScore = (q: string, a: Action, entries: PointeryEntry[]) => {
  const anchor = entries.find((e) => e.id === a.at);
  return score(q, [a.name.replace(/-/g, " "), a.label ?? "", ...(a.aliases ?? []), ...(anchor ? entryTerms(anchor) : [])]);
};

export type RetrieveOptions = {
  entries?: number;
  flows?: number;
  actions?: number;
  /** Current route - same-page entries rank slightly higher. */
  page?: string;
};

/** Split a combo query into clauses so each intent contributes candidates. Max 4. */
export function splitClauses(query: string, max = 4): string[] {
  const parts = norm(query)
    .split(/\b(?:and then|followed by|then|and|&|,|\+|;)+\b/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);
  if (parts.length <= 1) return [norm(query)].filter(Boolean);
  return parts.slice(0, max);
}

/**
 * Rank the map for a query and return only the top candidates, never more
 * than the budget. Clause-aware: each "and/then" clause takes turns, so a
 * combo query doesn't drown its second intent.
 */
export function retrieveCandidates(
  query: string,
  context: PointeryContext,
  opts: RetrieveOptions = {},
) {
  const q = norm(query);
  const { entries: nE = 8, flows: nF = 3, actions: nA = 3, page } = opts;
  if (!q) return { entries: [], flows: [], actions: [] } as Pick<PointeryContext, "entries" | "flows" | "actions">;
  const clauses = splitClauses(query);
  // Candidates favor recall (>0) - the LLM reranks. Direct resolve below uses MIN_ENTRY_SCORE.
  const rankBy = <T>(items: T[], sc: (clause: string, item: T) => number, n: number, near?: (item: T) => boolean) => {
    const queues = clauses.map((c) =>
      items
        .map((item) => ({ item, s: sc(c, item) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || Number(near?.(b.item) ?? 0) - Number(near?.(a.item) ?? 0))
        .map((x) => x.item),
    );
    const picked = new Set<T>();
    for (let i = 0; picked.size < n && queues.some((list) => i < list.length); i++) {
      for (const list of queues) if (i < list.length && picked.size < n) picked.add(list[i]);
    }
    return [...picked];
  };
  const rankEntries = rankBy(context.entries ?? [], (c, e) => entryScore(c, e as PointeryEntry, page), nE, (e) => e.page === page);
  const rankFlows = rankBy(context.flows ?? [], (c, f) => flowScore(c, f as PointeryFlow), nF);
  const rankActions = rankBy(context.actions ?? [], (c, a) => actionScore(c, a as Action, context.entries ?? []), nA);
  return { entries: rankEntries, flows: rankFlows, actions: rankActions };
}

const byId = (entries: PointeryEntry[], id: string) => entries.find((e) => e.id === id);

/** Strict pin match: exact or substring only (term >= 4 chars). No word-overlap fallback. */
export function matchPin(query: string, context: PointeryContext): PointeryResult | null {
  const pins = context.pins ?? [];
  if (!pins.length) return null;
  const q = norm(query);
  if (!q) return null;
  const entries = context.entries ?? [];
  const flows = new Map((context.flows ?? []).map((f) => [f.id, f]));
  const actions = new Map((context.actions ?? []).map((a) => [a.name, a]));
  let best: PointeryPin | null = null;
  let bestScore = 0;
  for (const p of pins) {
    const terms = [p.match, ...(p.aliases ?? [])];
    for (const t of terms) {
      const key = norm(t ?? "");
      if (!key || key.length < 4) continue;
      if (q === key) {
        const s = 100 + key.length;
        if (s > bestScore) { bestScore = s; best = p; }
      } else if (q.includes(key) || key.includes(q)) {
        const s = 10 + key.length;
        if (s > bestScore) { bestScore = s; best = p; }
      }
    }
  }
  if (!best) return null;
  // Guide pins reference a flow id - rebuild steps from the flow.
  if (best.guide && flows.has(best.guide)) {
    const guide = buildGuide(flows.get(best.guide)!, entries);
    const first = guide.steps[0];
    return { guide, spot: best.spot ?? first?.spot, go: best.go ?? first?.go, hint: best.hint ?? guide.title };
  }
  if (best.action && actions.has(best.action)) {
    const a = actions.get(best.action)!;
    const anchor = (a.at ? byId(entries, a.at) : undefined)?.id ?? best.spot;
    return { action: a.name, confirm: a.confirm, spot: best.spot ?? anchor, go: best.go, hint: best.hint ?? a.label ?? a.name };
  }
  if (best.spot) {
    const entry = byId(entries, best.spot);
    return { spot: best.spot, go: best.go ?? entry?.page, hint: best.hint ?? entry?.label };
  }
  if (best.go) return { go: best.go, hint: best.hint };
  return null;
}

/** Build ad-hoc plan steps from anchor ids. Wording is templated like guides - the map holds no sentences. */
export function buildPlan(ids: string[], entries: PointeryEntry[], title = "Your steps", filters?: Record<string, string>, max = 4): PointeryPlan {
  const steps = ids
    .map((id) => byId(entries, id))
    .filter((e): e is PointeryEntry => Boolean(e))
    .slice(0, max)
    .map((e) => ({
      text: e.type === "button" ? `Click ${e.label}` : `Go to ${e.label}`,
      go: e.page,
      spot: e.id,
      ...(filters?.[e.id] && e.rows ? { filter: filters[e.id].slice(0, 80) } : {}),
    }));
  return { title: title.slice(0, 80) || "Your steps", steps };
}

/** Resolve each "and/then" clause locally; return a plan when >=2 clauses hit. Free combo path, no LLM. */
export function resolveCombo(query: string, context: PointeryContext, page?: string, max = 4): PointeryResult | null {
  const clauses = splitClauses(query, max);
  if (clauses.length < 2) return null;
  const seen = new Set<string>();
  const ids: string[] = [];
  const filters: Record<string, string> = {};
  for (const c of clauses) {
    const r = resolveQuery(c, context, page);
    const id = r.spot ?? (r.guide?.steps[0]?.spot as string | undefined);
    if (id && !seen.has(id)) { seen.add(id); ids.push(id); if (r.filter) filters[id] = r.filter; }
    else if (r.guide) {
      for (const s of r.guide.steps) {
        if (!seen.has(s.spot)) { seen.add(s.spot); ids.push(s.spot); if (ids.length >= max) break; }
      }
    }
    if (ids.length >= max) break;
  }
  if (ids.length < 2) return null;
  const plan = buildPlan(ids, context.entries ?? [], "Your steps", filters, max);
  const first = plan.steps[0];
  return { plan, spot: first?.spot, go: first?.go, filter: first?.filter, hint: plan.title };
}

/** Build guide steps from a flow's anchor ids. Wording is templated - the map holds no sentences. */
export function buildGuide(flow: PointeryFlow, entries: PointeryEntry[]): PointeryGuide {
  const steps = flow.steps
    .map((id) => byId(entries, id))
    .filter((e): e is PointeryEntry => Boolean(e))
    .map((e) => ({
      text: e.type === "button" ? `Click ${e.label}` : `Go to ${e.label}`,
      go: e.page,
      spot: e.id,
    }));
  return { id: flow.id, title: flow.title, steps };
}

export function resolveQuery(query: string, context: PointeryContext, page?: string): PointeryResult {
  // Tier 0: curated pins win before generic scoring (and skip the LLM in server.ts).
  const pinned = matchPin(query, context);
  if (pinned) return pinned;
  const entries = context.entries ?? [];
  const flows = context.flows ?? [];
  const actions = context.actions ?? [];
  const q = norm(query);
  if (!q) return {};

  let bestFlow: PointeryFlow | null = null;
  let bestFlowScore = 0;
  for (const f of flows) {
    const s = flowScore(q, f);
    if (s > bestFlowScore) { bestFlowScore = s; bestFlow = f; }
  }

  let bestEntry: PointeryEntry | null = null;
  let bestEntryScore = 0;
  for (const e of entries) {
    const s = entryScore(q, e, page);
    if (s > bestEntryScore) { bestEntryScore = s; bestEntry = e; }
  }

  let bestAction: Action | null = null;
  let bestActionScore = 0;
  for (const a of actions) {
    const s = actionScore(q, a, entries);
    if (s > bestActionScore) { bestActionScore = s; bestAction = a; }
  }

  // "where …" wants a place; "how …" is the same: pulse the control.
  // A flow only becomes a guide for explicit walkthrough wording or 2+ action steps.
  const wantsEntry = /^(where|show me|take me|go to|find|open)/.test(q);
  const wantsSteps = /^(walk|guide|steps|tutorial)/.test(q);
  const actionSteps = bestFlow
    ? bestFlow.steps.map((id) => byId(entries, id)).filter((e): e is PointeryEntry => Boolean(e)).filter((e) => e.type !== "nav")
    : [];
  const wantsGuide = wantsSteps || (bestFlowScore >= 12 && actionSteps.length >= 2);
  if (wantsEntry && bestEntry && bestEntryScore >= MIN_ENTRY_SCORE) {
    return { spot: bestEntry.id, go: bestEntry.page, hint: bestEntry.label };
  }
  // An exact action match beats a guide; guides win only when they outscore.
  if (bestAction && bestActionScore >= 12 && bestActionScore >= bestEntryScore && bestActionScore >= bestFlowScore) {
    const anchor = (bestAction.at ? byId(entries, bestAction.at) : undefined) ?? bestEntry;
    return { action: bestAction.name, confirm: bestAction.confirm, spot: anchor?.id, hint: bestAction.label ?? bestAction.name };
  }
  if (bestFlow && wantsGuide && bestFlowScore >= Math.max(6, bestEntryScore - 4)) {
    const guide = buildGuide(bestFlow, entries);
    const first = guide.steps[0];
    return { guide, spot: first?.spot, go: first?.go, hint: guide.title };
  }
  // Flow with a single action step (rest is nav): pulse the control itself.
  if (bestFlow && !wantsSteps && actionSteps.length === 1 && bestFlowScore >= Math.max(6, bestEntryScore - 4)) {
    const target = actionSteps[0];
    return { spot: target.id, go: target.page, hint: bestFlow.title };
  }
  if (bestAction && bestActionScore >= 12 && bestActionScore >= bestEntryScore) {
    const anchor = (bestAction.at ? byId(entries, bestAction.at) : undefined) ?? bestEntry;
    return { action: bestAction.name, confirm: bestAction.confirm, spot: anchor?.id, hint: bestAction.label ?? bestAction.name };
  }
  if (bestEntry && bestEntryScore >= MIN_ENTRY_SCORE) {
    return { spot: bestEntry.id, go: bestEntry.page, hint: bestEntry.label };
  }
  return {};
}

export function getSuggestions(): string[] {
  return [
    "Where is export?",
    "How do I invite a teammate?",
    "Show me the pipeline table",
    "Walk me through closing a deal",
    "Where is the Acme deal?",
  ];
}
