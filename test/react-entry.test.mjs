// `pointery/react` must work in any React app: nothing it loads may import Next.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const pkgDir = fileURLToPath(new URL("../packages/pointery/", import.meta.url));
const dist = path.join(pkgDir, "dist");
const binPath = path.join(pkgDir, "bin", "pointery.js");

// Bare specifiers reachable from an entry, following relative imports.
function bareImports(entry) {
  const seen = new Set();
  const bare = new Set();
  const visit = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const src = fs.readFileSync(file, "utf8");
    for (const m of src.matchAll(/(?:import|export)\s[^;]*?from\s*["']([^"']+)["']|import\s*["']([^"']+)["']/g)) {
      const spec = m[1] ?? m[2];
      if (spec.startsWith(".")) visit(path.resolve(path.dirname(file), spec));
      else bare.add(spec);
    }
  };
  visit(path.join(dist, entry));
  return bare;
}

test("pointery/react loads no next/* module", () => {
  const bare = [...bareImports("react.js")];
  assert.deepEqual(bare.filter((s) => s === "next" || s.startsWith("next/")), []);
  assert.ok(bare.includes("react"), "expected react to be imported");
});

test("root pointery still navigates with next/navigation", () => {
  assert.ok(bareImports("index.js").has("next/navigation"));
});

test("package exports pointery/react and pointery/vanilla; next and react are optional peers", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
  assert.equal(pkg.exports["./react"].default, "./dist/react.js");
  assert.equal(pkg.exports["./vanilla"].default, "./dist/vanilla.js");
  assert.equal(pkg.peerDependenciesMeta?.next?.optional, true);
  assert.equal(pkg.peerDependenciesMeta?.react?.optional, true);
  assert.equal(pkg.peerDependenciesMeta?.["react-dom"]?.optional, true);
});

test("pointery/vanilla imports without React and rejects SSR clearly", async () => {
  const mod = await import("../packages/pointery/dist/vanilla.js");
  assert.equal(typeof mod.createPointery, "function");
  assert.throws(() => mod.createPointery(), /needs a browser DOM/);
  const src = fs.readFileSync(path.join(pkgDir, "dist", "vanilla.js"), "utf8");
  assert.doesNotMatch(src, /from ["']react/);
});

test("--check finds anchors under src/ (Vite layout)", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pointery-src-"));
  execFileSync(process.execPath, [binPath, "--no-install"], { cwd: dir, stdio: "pipe" });
  fs.mkdirSync(path.join(dir, "src"));
  fs.writeFileSync(path.join(dir, "src", "App.tsx"), 'export const A = () => <button data-pointery="vite-only-button" />;\n');
  let out = "";
  try {
    execFileSync(process.execPath, [binPath, "--no-install", "--check"], { cwd: dir, stdio: "pipe", encoding: "utf8" });
  } catch (e) {
    out = String(e.stdout);
  }
  assert.match(out, /data-pointery="vite-only-button" has no entry/);
});

test("pointery/react renders with no Next app router mounted", async () => {
  const { createElement } = await import("react");
  const { renderToString } = await import("react-dom/server");
  const { Pointery } = await import("../packages/pointery/dist/react.js");
  assert.doesNotThrow(() => renderToString(createElement(Pointery, { navigate: () => {} })));
});
