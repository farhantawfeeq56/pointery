import { buildGuide, resolveCombo, resolveQuery, retrieveCandidates, splitClauses } from "./resolver.js";
import type { AskHandlerOptions, PointeryContext, PointeryPlan, PointeryResult } from "./types.js";

/** Drop plan steps that point outside the map; rebuild wording from labels. Needs >=2 valid steps. */
function sanitizePlan(raw: unknown, context: PointeryContext, planMax = 4): PointeryPlan | null {
  if (!raw || typeof raw !== "object") return null;
  const steps = (raw as { steps?: unknown }).steps;
  if (!Array.isArray(steps)) return null;
  const byId = new Map((context.entries ?? []).map((e) => [e.id, e]));
  const title = typeof (raw as { title?: unknown }).title === "string"
    ? ((raw as { title: string }).title.trim().slice(0, 80) || "Your steps")
    : "Your steps";
  // shortcut: plan steps are navigation-only; step actions collapse to "take me there".
  const out = steps.slice(0, planMax).flatMap((s) => {
    if (!s || typeof s !== "object") return [];
    const spot = (s as { spot?: unknown }).spot;
    if (typeof spot !== "string" || !byId.has(spot)) return [];
    const e = byId.get(spot)!;
    // A step's page comes from the map, like top-level go - the model picks the spot, never the page.
    const go = e.page;
    const f = typeof (s as { filter?: unknown }).filter === "string" ? (s as { filter: string }).filter.trim().slice(0, 80) : "";
    return [{
      text: e.type === "button" ? `Click ${e.label}` : `Go to ${e.label}`,
      go,
      spot,
      ...(f && e.rows ? { filter: f } : {}),
    }];
  });
  if (out.length < 2) return null;
  return { title, steps: out };
}

/** Drop LLM fields that point outside the shipped map (LLM text is untrusted). Guide steps are rebuilt from the flow - the model picks anchors, never wording. */
function sanitizeResult(r: PointeryResult, context: PointeryContext, allowed?: string[], planMax = 4): PointeryResult {
  const out: PointeryResult = {};
  const ids = new Set((context.entries ?? []).map((e) => e.id));
  const byId = new Map((context.entries ?? []).map((e) => [e.id, e]));
  const pages = new Set((context.entries ?? []).map((e) => e.page));
  const actionNames = new Set((context.actions ?? []).map((a) => a.name));
  const flows = new Map((context.flows ?? []).map((f) => [f.id, f]));
  const confirmOf = (name: string) => (context.actions ?? []).find((a) => a.name === name)?.confirm;
  // Blocked actions are dropped but spot/go/guide survive - the UI routes there instead.
  // The human label rides along either way so toasts and the confirm dialog name the action, not its id.
  const knownAction = (context.actions ?? []).find((a) => a.name === r.action);
  if (r.action && actionNames.has(r.action)) {
    out.actionLabel = knownAction?.label ?? r.action;
    // Target: explicit spot wins, else the action's `at` anchor. The row filter stays in `filter` (rows:true only) - the UI names it inside the action sentence.
    const anchor =
      (r.spot && ids.has(r.spot) ? byId.get(r.spot) : undefined) ??
      (knownAction?.at ? byId.get(knownAction.at) : undefined);
    if (anchor) out.actionTarget = anchor.label;
    if (!allowed || allowed.includes(r.action)) {
      out.action = r.action;
      out.confirm = confirmOf(r.action);
    }
  }
  if (r.guide && flows.has(r.guide.id)) out.guide = buildGuide(flows.get(r.guide.id)!, context.entries ?? []);
  const plan = sanitizePlan((r as { plan?: unknown }).plan, context, planMax);
  if (plan) {
    out.plan = plan;
    const first = plan.steps[0];
    if (first) {
      if (!out.spot) { out.spot = first.spot; if (first.filter) out.filter = first.filter; }
      if (!out.go) out.go = first.go;
    }
  }
  if (r.spot && ids.has(r.spot)) {
    out.spot = r.spot;
    // Row search text survives only on rows:true containers - never per-record ids.
    const f = typeof r.filter === "string" ? r.filter.trim().slice(0, 80) : "";
    if (f && byId.get(r.spot)?.rows) out.filter = f;
  }
  if (r.go && pages.has(r.go)) out.go = r.go;
  if ((out.spot || out.go || out.action || out.guide || out.plan) && r.hint) out.hint = r.hint;
  if (out.plan && !out.hint && typeof r.hint !== "string") out.hint = out.plan.title;
  if (r.answer && (out.spot || out.go)) { out.answer = r.answer; if (r.hint) out.hint = r.hint; }
  return out;
}

/** Max entries named in a prompt - the same cap the map itself has. */
const INDEX_MAX = 40;

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
// Prompt lines are "|" and newline separated - keep map text from breaking the layout.
const cell = (s: string) => s.replace(/[|\n\r]+/g, " ").trim();

/** "export-button", plus "(Label)" only when the label says something the id doesn't. */
function brief(id: string, label?: string): string {
  const known = new Set(words(id));
  const adds = words(label ?? "").some((w) => w.length > 2 && w !== "the" && w !== "your" && !known.has(w));
  return adds ? `${id} (${cell(label!)})` : id;
}

/**
 * System prompt for a model call. Matched entries are described; every other
 * entry is only named, so a paraphrase that shares no words with the map still
 * has something to pick. Actions are never padded: only matched ones are offered.
 */
function systemPromptFor(
  context: PointeryContext,
  matched: ReturnType<typeof retrieveCandidates>,
  maxFlows: number,
  page?: string,
): string {
  const rowsTag = (e: { rows?: boolean }) => (e.rows ? " [rows]" : "");
  const seen = new Set(matched.entries.map((e) => e.id));
  const others = (context.entries ?? [])
    .filter((e) => !seen.has(e.id))
    .sort((a, b) => Number(b.page === page) - Number(a.page === page))
    .slice(0, Math.max(0, INDEX_MAX - matched.entries.length));
  const flows = [...new Set([...matched.flows, ...(context.flows ?? [])])].slice(0, maxFlows);
  const section = (title: string, items: string[], sep = ", ") => (items.length ? `\n${title}: ${items.join(sep)}` : "");
  return (
    `Route a user's in-app question. Reply with JSON only, using only the keys you need: {"spot","action","filter","answer","hint","guide":{"id"},"plan":{"title","steps":[{"spot"}]}}. ` +
    `spot: an entry id. action: an action name, only if they ask to do it. guide.id: a flow id. plan: only for two or more separate tasks. filter: the row text to find, only with a [rows] spot. answer: at most two short sentences. Nothing fits: {}.` +
    section("Best matches (id|page|label|purpose)", matched.entries.map((e) => `\n${[e.id, e.page, e.label, e.for ?? ""].map(cell).join("|")}${rowsTag(e)}`), "") +
    section("Other entries", others.map((e) => brief(e.id, e.label) + rowsTag(e))) +
    section("Flows", flows.map((f) => brief(f.id, f.title))) +
    section("Actions", matched.actions.map((a) => brief(a.name, a.label)))
  );
}

/**
 * Build a `POST(req)` handler for the consumer's `/api/ask` route.
 * Keyword scoring always runs first (curated `pins[]` before generic
 * scoring, combo clauses before single) and confident hits return at once.
 * Without `opts.llm` (`url` + `key` + `model`) the handler is keyword-only:
 * local hits still answer and misses return `{}`. When configured, misses
 * go to the model: the top-ranked candidates (described) plus the names of
 * the other entries go as system context in one LLM call to the customer's
 * own endpoint (their key, their cost - nothing comes to us).
 * OpenAI-compatible is the default wire; native Anthropic/Gemini endpoints
 * are auto-detected from the URL host.
 *
 * Local wins `where/how/do` navigation, guides and allowlisted actions
 * (fast, free). The LLM handles only what keywords can't: answers,
 * `filter` row search on `rows:true` spots, paraphrase and fuzzy queries,
 * and `plan` walkthroughs for "A and B" combo queries.
 * Token savers: queries capped at 200 chars, single-intent shortlist is
 * 5/2/2 (combos 8/3/3; `retrieve` overrides both and is never exceeded),
 * one compact line per item, LLM hits cached 5 min (repeats cost 0).
 *
 * ```ts
 * // app/api/ask/route.ts
 * import { createAskHandler, type PointeryContext } from "pointery";
 * import context from "@/pointery.context.json";
 * export const POST = createAskHandler(context as PointeryContext, {
 *   llm: { url: process.env.POINTERY_LLM_URL ?? "", key: process.env.POINTERY_LLM_KEY ?? "", model: process.env.POINTERY_LLM_MODEL ?? "" },
 * });
 * ```
 */
// Smart default so OpenAI works with zero model config; every other provider
// passes its model id through verbatim (copy it from the provider dashboard).
function defaultModelFor(url: string): string {
  try {
    if (new URL(url).host.includes("openai.com")) return "gpt-4o-mini";
  } catch {
    /* relative or empty url - no default */
  }
  return "";
}

type LLMProvider = "openai" | "anthropic" | "gemini";

/** Native translators live here: Anthropic Messages + Gemini generateContent are
 *  detected from the URL host - same `{ url, key, model }` shape, no extra config.
 *  Everything else speaks the OpenAI-compatible wire (OpenAI, OpenRouter, Ollama…). */
function providerFor(url: string): LLMProvider {
  try {
    const host = new URL(url).host;
    if (host.includes("anthropic.com")) return "anthropic";
    if (host.includes("googleapis.com")) return "gemini";
  } catch {
    /* relative or empty url - default wire */
  }
  return "openai";
}

// shortcut: models sometimes wrap JSON in ``` fences despite the format flag.
function parseJsonText(text: unknown): unknown {
  if (typeof text !== "string" || !text.trim()) return {};
  const clean = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(clean);
  } catch {
    return {};
  }
}
// Tiny LLM-response cache: normalized query + page + allowActions + model, 5 min TTL, max 200. Repeats cost 0 tokens.
const llmCache = new Map<string, { at: number; result: PointeryResult }>();
const DEFAULT_CACHE_TTL = 5 * 60 * 1000;
const DEFAULT_CACHE_MAX = 200;
const cacheKey = (q: string, page: string | undefined, allowed?: string[], model?: string, temperature?: number) =>
  `${q.trim().toLowerCase().slice(0, 200)}|${page ?? ""}|${(allowed ?? []).join(",")}|${model ?? ""}|${temperature ?? 0}`;

// Stable support codes: the user-facing sentence rides in `answer`, the code
// lets support look the cause + fix up in the README table.
const LLM_ERROR_COPY: Record<string, string> = {
  LLM_UNAUTHORIZED: "Something's wrong on our end - the helper was refused. Report error code LLM_UNAUTHORIZED to the site owner.",
  LLM_RATE_LIMITED: "The helper is busy - try again in a bit. Error code: LLM_RATE_LIMITED.",
  LLM_UPSTREAM_ERROR: "Something's wrong on our end - the helper failed. Report error code LLM_UPSTREAM_ERROR to the site owner.",
  LLM_REQUEST_FAILED: "Something's wrong on our end - couldn't get an answer. Report error code LLM_REQUEST_FAILED to the site owner.",
};

/** Client bucket key: proxy headers first (first X-Forwarded-For hop), else a shared fallback. */
function clientKey(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || req.headers.get("cf-connecting-ip")?.trim() || "local";
}

export function createAskHandler(context: PointeryContext, opts: AskHandlerOptions = {}) {
  const rl = opts.rateLimit === false ? null : {
    windowMs: opts.rateLimit?.windowMs ?? 60_000,
    max: opts.rateLimit?.max ?? 60,
  };
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return async function POST(req: Request): Promise<Response> {
    if (rl && rl.max > 0) {
      const now = Date.now();
      if (buckets.size > 1000) {
        for (const [k, b] of buckets) if (now >= b.resetAt) buckets.delete(k);
      }
      const key = clientKey(req);
      let bucket = buckets.get(key);
      if (!bucket || now >= bucket.resetAt) {
        bucket = { count: 0, resetAt: now + rl.windowMs };
        buckets.set(key, bucket);
      }
      bucket.count++;
      if (bucket.count > rl.max) {
        const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
        return Response.json(
          { error: "RATE_LIMITED", answer: "Too many questions - wait a moment and try again. Error code: RATE_LIMITED." },
          { status: 429, headers: { "retry-after": String(retryAfter) } },
        );
      }
    }
    const body = await req.json().catch(() => ({} as Record<string, unknown>));
    const query = typeof body.query === "string" ? body.query : "";
    const page = typeof body.page === "string" ? body.page : undefined;
    const queryMax = opts.limits?.queryMax ?? 200;
    const planMax = opts.limits?.planMax ?? 4;
    const cacheTtl = opts.cache?.ttlMs ?? DEFAULT_CACHE_TTL;
    const cacheMax = opts.cache?.max ?? DEFAULT_CACHE_MAX;
    const temperature = opts.llm?.temperature ?? 0;
    const maxTokens = opts.llm?.maxTokens ?? 300;
    // Cap what we forward - long pastes cost tokens without helping retrieval.
    const q = query.trim().slice(0, queryMax);

    // URL + key + model are asked for together in `.env.local`. Missing any
    // one means keyword-only mode - local hits still work, misses just return {}.
    const llm = opts.llm;
    const llmModel = llm?.model?.trim() || defaultModelFor(llm?.url ?? "");
    const llmReady = Boolean(llm?.url && llm?.key && llmModel);

    // Free combo path: each "and/then" clause resolved locally into a plan.
    const combo = sanitizeResult(resolveCombo(q, context, page, planMax) ?? {}, context, opts.allowActions, planMax);
    if (combo.plan) {
      const override: PointeryResult | null = opts.guard?.(query, combo) ?? null;
      return Response.json(override ?? combo);
    }
    const local = sanitizeResult(resolveQuery(q, context, page), context, opts.allowActions, planMax);
    // Confident local hit: skip the LLM entirely (fast, free) - unless the
    // query looks like a combo whose other half the single hit would hide.
    const looksCombo = splitClauses(q).length > 1;
    if ((local.spot || local.go || local.action || local.guide) && !looksCombo) {
      const override: PointeryResult | null = opts.guard?.(query, local) ?? null;
      return Response.json(override ?? local);
    }

    let llmError: string | null = null;
    if (llmReady && llm && q) {
      const key = cacheKey(q, page, opts.allowActions, llmModel, temperature);
      const hit = llmCache.get(key);
      if (cacheTtl > 0 && hit && Date.now() - hit.at < cacheTtl) {
        const override: PointeryResult | null = opts.guard?.(query, hit.result) ?? null;
        return Response.json(override ?? hit.result);
      }
      try {
        const single = !looksCombo;
        const maxFlows = opts.retrieve?.flows ?? (single ? 2 : 3);
        const candidates = retrieveCandidates(q, context, {
          entries: single ? (opts.retrieve?.entries ?? 5) : (opts.retrieve?.entries ?? 8),
          flows: maxFlows,
          actions: single ? (opts.retrieve?.actions ?? 2) : (opts.retrieve?.actions ?? 3),
          page,
        });
        // Same prompt on every wire: map slice as system context, JSON-only reply.
        // OpenAI-compatible is the default; native Anthropic/Gemini bodies are
        // built from the URL host, so hundreds of models work with no extra config.
        const provider = providerFor(llm.url);
        const systemPrompt = systemPromptFor(context, candidates, maxFlows, page);
        const userPrompt = `${q}${page ? ` (current page: ${page})` : ""}`;
        const llmKey = llm.key ?? "";
        const headers: Record<string, string> = { "content-type": "application/json" };
        if (provider === "anthropic") {
          headers["x-api-key"] = llmKey;
          headers["anthropic-version"] = "2023-06-01";
        } else if (provider === "gemini") {
          headers["x-goog-api-key"] = llmKey;
        } else if (llmKey) {
          headers.authorization = `Bearer ${llmKey}`;
        }
        // shortcut: Anthropic needs max_tokens; Bearer auth would 401 there, key header above.
        const llmBody: unknown =
          provider === "anthropic"
            ? { model: llmModel, max_tokens: maxTokens, temperature, system: systemPrompt, messages: [{ role: "user", content: userPrompt }] }
            : provider === "gemini"
              ? { system_instruction: { parts: [{ text: systemPrompt }] }, contents: [{ role: "user", parts: [{ text: userPrompt }] }], generationConfig: { temperature, maxOutputTokens: maxTokens } }
              : {
                model: llmModel,
                temperature,
                max_tokens: maxTokens,
                response_format: { type: "json_object" },
                messages: [
                  { role: "system", content: systemPrompt },
                  { role: "user", content: userPrompt },
                ],
              };
        const r = await fetch(llm.url, {
          method: "POST",
          headers,
          body: JSON.stringify(llmBody),
        });
        if (!r.ok) {
          if (r.status === 401 || r.status === 403) llmError = "LLM_UNAUTHORIZED";
          else if (r.status === 429) llmError = "LLM_RATE_LIMITED";
          else llmError = "LLM_UPSTREAM_ERROR";
        }
        if (r.ok) {
          const data = await r.json();
          // Native shapes: Anthropic `content[].text`, Gemini `candidates[0].content.parts[].text`.
          // Default wire: OpenAI `choices[0].message.content` (JSON string).
          // Old wire (custom `{ query, candidates }` endpoints): raw result JSON.
          let payload: unknown = data;
          if (provider === "anthropic") {
            const blocks = (data as { content?: { text?: unknown }[] })?.content;
            payload = parseJsonText(Array.isArray(blocks) ? blocks.find((b) => typeof b?.text === "string")?.text : undefined);
          } else if (provider === "gemini") {
            const parts = (data as { candidates?: { content?: { parts?: { text?: unknown }[] } }[] })?.candidates?.[0]?.content?.parts;
            payload = parseJsonText(Array.isArray(parts) ? parts.find((p) => typeof p?.text === "string")?.text : undefined);
          } else {
            const content = (data as { choices?: { message?: { content?: unknown } }[] })?.choices?.[0]?.message?.content;
            if (typeof content === "string" && content.trim()) payload = parseJsonText(content);
          }
          const llm = sanitizeResult(payload as PointeryResult, context, opts.allowActions, planMax);
          // A spot's page comes from the map, not the model.
          const home = llm.spot ? context.entries?.find((e) => e.id === llm.spot)?.page : undefined;
          if (home) llm.go = home;
          const override: PointeryResult | null = opts.guard?.(query, llm) ?? null;
          const final = override ?? llm;
          // LLM miss too: return the (empty) local result, guarded.
          if (final.spot || final.go || final.action || final.guide || final.plan || final.answer) {
            if (cacheTtl > 0) {
              llmCache.set(key, { at: Date.now(), result: final });
              if (llmCache.size > cacheMax) llmCache.delete(llmCache.keys().next().value!);
            }
            return Response.json(final);
          }
        }
      } catch {
        if (!llmError) llmError = "LLM_REQUEST_FAILED";
        // fall through to the error payload below
      }
    }

    const override: PointeryResult | null = opts.guard?.(query, local) ?? null;
    if (override) return Response.json(override);
    // Local miss + configured brain failure: say what's wrong (with a support code), not "no match".
    const emptyLocal = !local.spot && !local.go && !local.action && !local.guide && !local.plan && !local.answer;
    if (emptyLocal && llmError) {
      return Response.json({ error: llmError, answer: LLM_ERROR_COPY[llmError] ?? LLM_ERROR_COPY.LLM_REQUEST_FAILED });
    }
    return Response.json(local);
  };
}
