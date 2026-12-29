// POINTERY_PROMPT.md is embedded in the CLI as STARTER_PROMPT (that copy is
// what `npx pointery` ships). This fails when the two drift apart.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8").replace(/\r\n/g, "\n");

test("root POINTERY_PROMPT.md matches the CLI's STARTER_PROMPT", () => {
  const cli = read("../packages/pointery/bin/pointery.js");
  const m = cli.match(/const STARTER_PROMPT = `([\s\S]*?)`;\n/);
  assert.ok(m, "STARTER_PROMPT template literal not found in bin/pointery.js");
  assert.ok(!/\$\{/.test(m[1].replace(/\\\$\{/g, "")), "STARTER_PROMPT must not interpolate");
  const embedded = new Function("return `" + m[1] + "`")();
  assert.equal(
    embedded,
    read("../POINTERY_PROMPT.md"),
    "POINTERY_PROMPT.md and STARTER_PROMPT in packages/pointery/bin/pointery.js differ - change both",
  );
});
