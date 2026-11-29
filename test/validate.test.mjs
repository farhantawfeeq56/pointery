import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validateContext, validateConfig } from "../packages/pointery/dist/validate.js";

const base = () => ({
  entries: [
    { id: "export-button", page: "/dashboard", label: "Export", for: "Downloads the report as CSV", type: "button" },
    { id: "invite-button", page: "/settings", label: "Invite", for: "Invites a teammate by email", type: "button" },
  ],
  flows: [{ id: "invite-teammate", title: "Invite a teammate", steps: ["invite-button"] }],
  actions: [{ name: "export-csv", confirm: false, at: "export-button" }],
});

test("a clean context has no errors", () => {
  assert.deepEqual(validateContext(base()), []);
});

test("the harness's own pointery.context.json is valid", () => {
  const ctx = JSON.parse(fs.readFileSync(new URL("../pointery.context.json", import.meta.url), "utf8"));
  assert.deepEqual(validateContext(ctx), []);
});

test("rejects a non-object context", () => {
  assert.deepEqual(validateContext(null), ["context must be an object"]);
});

test("flags missing fields and duplicate ids", () => {
  const ctx = base();
  ctx.entries.push({ id: "export-button", page: "", label: "" });
  const errors = validateContext(ctx);
  assert.ok(errors.some((e) => e.includes('duplicate id "export-button"')));
  assert.ok(errors.some((e) => e.includes("missing page")));
  assert.ok(errors.some((e) => e.includes("missing label")));
});

test("flags flow steps and action anchors that match no entry", () => {
  const ctx = base();
  ctx.flows[0].steps.push("ghost-step");
  ctx.actions[0].at = "ghost-anchor";
  const errors = validateContext(ctx);
  assert.ok(errors.some((e) => e.includes('"ghost-step" matches no entry')));
  assert.ok(errors.some((e) => e.includes('at "ghost-anchor" matches no entry')));
});

test("flags live data and question-style purposes", () => {
  const ctx = base();
  ctx.entries[0].label = "Pipeline $20,000";
  ctx.entries[1].for = "Where is the invite button?";
  const errors = validateContext(ctx);
  assert.ok(errors.some((e) => e.includes("label looks like live data")));
  assert.ok(errors.some((e) => e.includes("instruction/question")));
});

test("flags pins that point at nothing", () => {
  const ctx = { ...base(), pins: [{ match: "export now", spot: "nope" }, { match: "empty pin" }] };
  const errors = validateContext(ctx);
  assert.ok(errors.some((e) => e.includes('spot "nope" matches no entry')));
  assert.ok(errors.some((e) => e.includes("needs one of spot/go/action/guide")));
});

test("enforces the size caps", () => {
  const ctx = base();
  ctx.entries = Array.from({ length: 41 }, (_, i) => ({ id: `e${i}`, page: "/", label: `Entry ${i}` }));
  assert.ok(validateContext(ctx).some((e) => e.includes("too many entries (41)")));
});

test("validateConfig accepts the harness's pointery.config.json", () => {
  const cfg = JSON.parse(fs.readFileSync(new URL("../pointery.config.json", import.meta.url), "utf8"));
  assert.deepEqual(validateConfig(cfg), []);
});

test("validateConfig flags unknown keys, bad enums and wrong types", () => {
  const errors = validateConfig({ colour: "red", animation: "slid", zIndex: "10", closed: { variant: "blob" } });
  assert.ok(errors.some((e) => e.includes('unknown key "colour"')));
  assert.ok(errors.some((e) => e.includes("animation must be one of")));
  assert.ok(errors.some((e) => e.includes("zIndex must be a number")));
  assert.ok(errors.some((e) => e.includes("closed.variant must be one of")));
  assert.deepEqual(validateConfig([]), ["config must be a JSON object"]);
});
