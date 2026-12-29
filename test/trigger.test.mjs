import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { PointeryUI, triggerMatches } from "../packages/pointery/dist/PointeryUI.js";

const field = (tagName) => ({ tagName, isContentEditable: false });
const ev = (key, opts = {}) => ({
  key,
  shiftKey: false,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  target: null,
  ...opts,
});

test("default shortcut is cmd+k and still works inside fields", () => {
  const html = renderToString(createElement(PointeryUI, {}));
  assert.match(html, /Ask Pointery \(cmd\+k\)/);
  assert.equal(triggerMatches(ev("k", { metaKey: true }), "cmd+k"), true);
  assert.equal(triggerMatches(ev("k", { ctrlKey: true, target: field("INPUT") }), "cmd+k"), true);
  assert.equal(triggerMatches(ev("k"), "cmd+k"), false);
});

test("shift+a requires shift", () => {
  assert.equal(triggerMatches(ev("A", { shiftKey: true }), "shift+a"), true);
  assert.equal(triggerMatches(ev("a"), "shift+a"), false);
  assert.equal(triggerMatches(ev("a", { shiftKey: false }), "shift+a"), false);
});

test("single-key shortcuts are ignored while typing in fields", () => {
  for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) {
    assert.equal(triggerMatches(ev("A", { shiftKey: true, target: field(tagName) }), "shift+a"), false);
    assert.equal(triggerMatches(ev("a", { target: field(tagName) }), "a"), false);
  }
  const editable = { ...field("DIV"), isContentEditable: true };
  assert.equal(triggerMatches(ev("A", { shiftKey: true, target: editable }), "shift+a"), false);
  assert.equal(triggerMatches(ev("A", { shiftKey: true, target: field("DIV") }), "shift+a"), true);
});

test("punctuation triggers like ? work with shift either way", () => {
  assert.equal(triggerMatches(ev("?", { shiftKey: true }), "?"), true);
  assert.equal(triggerMatches(ev("?", { shiftKey: false }), "?"), true);
});
