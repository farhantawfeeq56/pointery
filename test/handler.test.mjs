import { test } from "node:test";
import assert from "node:assert/strict";
import { createAskHandler } from "../packages/pointery/dist/server.js";

const context = {
  entries: [
    { id: "export-button", page: "/dashboard", label: "Export", for: "Downloads the report as CSV", type: "button" },
    { id: "invite-button", page: "/settings", label: "Invite teammate", for: "Sends an email invite", type: "button" },
  ],
  flows: [{ id: "invite-teammate", title: "Invite a teammate", steps: ["invite-button"] }],
  actions: [],
};

const ask = (handler, query) =>
  handler(
    new Request("http://localhost/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query }),
    }),
  );

test("keyword search answers without any LLM config", async () => {
  const r = await ask(createAskHandler(context, {}), "where is export?");
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.equal(body.spot, "export-button");
  assert.equal(body.go, "/dashboard");
});

test("unmatched query with no LLM config returns no match instead of 503", async () => {
  const r = await ask(createAskHandler(context, {}), "zzzz qqqq");
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.equal(body.error, undefined);
  assert.equal(body.spot, undefined);
});

test("rate limit returns 429 with Retry-After once the window fills", async () => {
  const handler = createAskHandler(context, { rateLimit: { max: 2, windowMs: 60_000 } });
  const askFrom = (ip) =>
    handler(new Request("http://localhost/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify({ query: "where is export?" }),
    }));
  assert.equal((await askFrom("1.1.1.1")).status, 200);
  assert.equal((await askFrom("1.1.1.1")).status, 200);
  const blocked = await askFrom("1.1.1.1");
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get("retry-after")) >= 1);
  const body = await blocked.json();
  assert.equal(body.error, "RATE_LIMITED");
  assert.match(body.answer, /RATE_LIMITED/);
  // Separate client IP has its own bucket.
  assert.equal((await askFrom("2.2.2.2")).status, 200);
});

test("rate limit can be disabled", async () => {
  const handler = createAskHandler(context, { rateLimit: false });
  for (let i = 0; i < 70; i++) assert.equal((await ask(handler, "where is export?")).status, 200);
});

test("partial LLM config stays keyword-only", async () => {
  const handler = createAskHandler(context, { llm: { url: "https://api.openai.com/v1/chat/completions" } });
  const hit = await ask(handler, "how do I invite a teammate?");
  assert.equal(hit.status, 200);
  const body = await hit.json();
  assert.equal(body.guide, undefined);
  assert.equal(body.spot, "invite-button");
  assert.equal(body.go, "/settings");
});
