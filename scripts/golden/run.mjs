// Golden set for the demo map: what each ask costs and whether it lands.
//
//   npm run golden            no model: prompt size + is the right anchor sent?
//   npm run golden -- --live  real model from .env.local: is the answer right?
//
// Options: --runs N (live repeats), --dump FILE (write each request and result).
// Build the kit first (`npm run kit:build`).
import { readFileSync, writeFileSync } from "node:fs";
import { createAskHandler } from "pointery/server";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const context = read("../../pointery.context.json");
const brain = read("../../pointery.config.json").brain ?? {};
const golden = read("./queries.json");

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const live = args.includes("--live");
const runs = live ? Number(opt("--runs") ?? 1) : 1;
const dumpFile = opt("--dump");

// Same file `next dev` reads, so the key lives in one place.
if (live) {
  try { process.loadEnvFile(new URL("../../.env.local", import.meta.url)); } catch { /* use the shell's variables */ }
}

const llm = live
  ? { url: process.env.POINTERY_LLM_URL, key: process.env.POINTERY_LLM_KEY, model: process.env.POINTERY_LLM_MODEL }
  : { url: "https://golden.invalid/v1/chat/completions", key: "unused", model: "unused" };
if (!llm.url || !llm.key || !llm.model) {
  console.error("--live needs POINTERY_LLM_URL, POINTERY_LLM_KEY and POINTERY_LLM_MODEL (see .env.local)");
  process.exit(2);
}

// Watch the model call without changing it. Offline, answer with an empty route.
const realFetch = globalThis.fetch;
let call = null;
globalThis.fetch = async (url, init) => {
  const body = JSON.parse(init.body);
  call = { system: body.messages[0].content, user: body.messages[1].content };
  if (!live) return Response.json({ choices: [{ message: { content: "{}" } }] });
  const started = Date.now();
  const res = await realFetch(url, init);
  call.ms = Date.now() - started;
  call.status = res.status;
  const data = await res.clone().json().catch(() => null);
  call.usage = data?.usage;
  call.reply = data?.choices?.[0]?.message?.content;
  call.finish = data?.choices?.[0]?.finish_reason;
  return res;
};

const handler = createAskHandler(context, {
  llm: { ...llm, temperature: brain.llm?.temperature, maxTokens: brain.llm?.maxTokens },
  retrieve: brain.retrieve,
  limits: brain.limits,
  cache: { ttlMs: 0 },
});

const planIds = (r) => (r.plan?.steps ?? r.guide?.steps ?? []).map((s) => s.spot);

/** Did the final result take the user to the right place? */
function correct(expect, r) {
  if (r.error) return false;
  if (expect.plan) return expect.plan.every((id) => planIds(r).includes(id));
  if (!expect.spot && !expect.flow && !expect.action) return !(r.spot || r.go || r.action || r.guide || r.plan);
  const hit =
    (expect.spot && r.spot === expect.spot) ||
    (expect.flow && r.guide?.id === expect.flow) ||
    (expect.action && (r.action === expect.action || r.actionLabel === context.actions.find((a) => a.name === expect.action)?.label));
  if (!hit) return false;
  return expect.filter ? (r.filter ?? "").toLowerCase().includes(expect.filter) : true;
}

/** Offline: was the anchor the model needs in the prompt at all? */
function sent(expect, system) {
  if (expect.plan) return expect.plan.every((id) => system.includes(id));
  const ids = [expect.spot, expect.flow, expect.action].filter(Boolean);
  return ids.length ? ids.some((id) => system.includes(id)) : null; // misses need a model
}

const rows = [];
for (let run = 0; run < runs; run++) {
  for (const g of golden) {
    call = null;
    const res = await handler(new Request("http://golden/api/ask", { method: "POST", body: JSON.stringify({ query: g.query, page: g.page }) }));
    const result = await res.json();
    const path = call ? "llm" : "local";
    const ok = !call || live ? correct(g.expect, result) : sent(g.expect, call.system);
    rows.push({ run, ...g, path, ok, result, call });
  }
}

const mark = (ok) => (ok === null ? "  -" : ok ? " ok" : "MISS");
for (const r of rows.filter((r) => r.run === 0)) {
  const repeats = rows.filter((x) => x.query === r.query);
  const score = runs > 1 ? `${repeats.filter((x) => x.ok).length}/${runs}` : mark(r.ok);
  console.log(`${score.padEnd(5)} ${r.path.padEnd(6)} ${r.kind.padEnd(11)} ${r.query}`);
}

const llmRows = rows.filter((r) => r.call);
const scored = rows.filter((r) => r.ok !== null);
const avg = (xs) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
console.log(`\n${live ? "answered correctly" : "right anchor available"}: ${scored.filter((r) => r.ok).length}/${scored.length}`);
console.log(`model calls: ${llmRows.length}/${rows.length} asks, avg prompt ${avg(llmRows.map((r) => r.call.system.length + r.call.user.length))} chars`);
if (live) {
  console.log(`provider tokens per call: prompt ${avg(llmRows.map((r) => r.call.usage?.prompt_tokens ?? 0))}, completion ${avg(llmRows.map((r) => r.call.usage?.completion_tokens ?? 0))}; avg ${avg(llmRows.map((r) => r.call.ms ?? 0))} ms`);
  const errors = rows.filter((r) => r.result.error);
  if (errors.length) console.log(`errors: ${errors.length} (${[...new Set(errors.map((r) => `${r.result.error} ${r.call?.status ?? ""}`.trim()))].join(", ")})`);
}
if (dumpFile) writeFileSync(dumpFile, JSON.stringify({ model: live ? llm.model : null, rows }, null, 2));
