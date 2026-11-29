import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveQuery, resolveCombo, splitClauses } from "../packages/pointery/dist/resolver.js";

const context = {
  entries: [
    { id: "export-button", page: "/dashboard", label: "Export", for: "Downloads the report as CSV", type: "button", aliases: ["csv"] },
    { id: "invite-button", page: "/settings/team", label: "Invite teammate", for: "Sends an email invite", type: "button" },
    { id: "billing-page", page: "/settings/billing", label: "Billing", for: "Plan and invoices" },
  ],
  flows: [{ id: "invite-teammate", title: "Invite a teammate", aliases: ["add a teammate"], steps: ["billing-page", "invite-button"] }],
  actions: [{ name: "delete-workspace", label: "Delete workspace", confirm: true, at: "billing-page" }],
  pins: [{ match: "download everything", spot: "export-button" }],
};

test("'where is' points at the matching entry and its page", () => {
  const r = resolveQuery("where is export?", context);
  assert.equal(r.spot, "export-button");
  assert.equal(r.go, "/dashboard");
});

test("aliases match", () => {
  assert.equal(resolveQuery("where is csv", context).spot, "export-button");
});

test("'how do I' returns a guide built from the flow's steps", () => {
  const r = resolveQuery("how do I invite a teammate?", context);
  assert.equal(r.guide?.id, "invite-teammate");
  assert.deepEqual(r.guide.steps.map((s) => s.spot), ["billing-page", "invite-button"]);
  assert.equal(r.guide.steps[1].text, "Click Invite teammate");
  assert.equal(r.spot, "billing-page");
});

test("actions come back with their confirm flag", () => {
  const r = resolveQuery("delete workspace", context);
  assert.equal(r.action, "delete-workspace");
  assert.equal(r.confirm, true);
  assert.equal(r.spot, "billing-page");
});

test("pins win before scoring", () => {
  assert.equal(resolveQuery("download everything", context).spot, "export-button");
});

test("an unrelated or empty query resolves to nothing", () => {
  assert.deepEqual(resolveQuery("zzzz qqqq", context), {});
  assert.deepEqual(resolveQuery("   ", context), {});
});

test("never returns a spot that is not in the map", () => {
  const ids = new Set(context.entries.map((e) => e.id));
  for (const q of ["where is export", "billing", "how do I invite a teammate", "delete workspace", "random words here"]) {
    const r = resolveQuery(q, context);
    if (r.spot) assert.ok(ids.has(r.spot), `${q} -> ${r.spot}`);
  }
});

test("combo queries split into clauses and become a plan", () => {
  assert.deepEqual(splitClauses("export the csv and then open billing"), ["export the csv", "open billing"]);
  const r = resolveCombo("where is export and open billing", context);
  assert.deepEqual(r?.plan?.steps.map((s) => s.spot), ["export-button", "billing-page"]);
});
