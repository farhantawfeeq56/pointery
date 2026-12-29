// Auto-update wiring: init adds sync hooks + Dependabot + state, sync refreshes
// managed files without touching the user's context/config, and stale installs
// get a nudge.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const binPath = fileURLToPath(new URL("../packages/pointery/bin/pointery.js", import.meta.url));
const pkgVersion = JSON.parse(
  fs.readFileSync(fileURLToPath(new URL("../packages/pointery/package.json", import.meta.url)), "utf8"),
).version;

const freshDir = (prefix) => fs.mkdtempSync(path.join(os.tmpdir(), prefix));
const run = (dir, args) => spawnSync(process.execPath, [binPath, ...args], { cwd: dir, encoding: "utf8" });
const writePkg = (dir, scripts = {}) =>
  fs.writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({ name: "app", version: "1.0.0", scripts }, null, 2) + "\n",
  );
const readPkg = (dir) => JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
const read = (dir, f) => fs.readFileSync(path.join(dir, f), "utf8");

test("init wires auto-updates: state, sync hooks and Dependabot", () => {
  const dir = freshDir("pointery-sync-init-");
  writePkg(dir, { dev: "next dev", build: "next build" });
  const r = run(dir, ["--no-install"]);
  assert.equal(r.status, 0, r.stderr || r.stdout);

  const state = JSON.parse(read(dir, ".pointery/state.json"));
  assert.equal(state.version, pkgVersion);
  assert.equal(typeof state.files["POINTERY_PROMPT.md"], "string");

  const scripts = readPkg(dir).scripts;
  assert.equal(scripts.predev, "pointery sync --quiet");
  assert.equal(scripts.prebuild, "pointery sync --quiet");
  assert.equal(scripts.dev, "next dev");
  assert.equal(scripts.build, "next build");
  assert.match(read(dir, ".github/dependabot.yml"), /groups:[\s\S]*pointery/);
});

test("init keeps existing predev/prebuild scripts and prints a note", () => {
  const dir = freshDir("pointery-sync-hooks-");
  writePkg(dir, { prebuild: "npm run something-else", dev: "next dev" });
  const r = run(dir, ["--no-install"]);
  assert.equal(r.status, 0, r.stderr || r.stdout);
  const scripts = readPkg(dir).scripts;
  assert.equal(scripts.prebuild, "npm run something-else");
  assert.equal(scripts.predev, "pointery sync --quiet");
  assert.match(r.stdout, /skip\s+package\.json prebuild/);
});

test("init leaves an existing Dependabot config alone and points at the snippet", () => {
  const dir = freshDir("pointery-sync-depbot-");
  writePkg(dir);
  fs.mkdirSync(path.join(dir, ".github"));
  const existing = 'version: 2\nupdates:\n  - package-ecosystem: "npm"\n    directory: "/"\n    schedule:\n      interval: "daily"\n';
  fs.writeFileSync(path.join(dir, ".github/dependabot.yml"), existing);
  const r = run(dir, ["--no-install"]);
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.equal(read(dir, ".github/dependabot.yml"), existing);
  assert.match(r.stdout, /dependabot\.yml exists/);
  assert.match(r.stdout, /- package-ecosystem: "npm"/);
});

test("sync refreshes managed files and never touches context/config", () => {
  const dir = freshDir("pointery-sync-run-");
  writePkg(dir);
  execFileSync(process.execPath, [binPath, "--no-install"], { cwd: dir, stdio: "pipe" });
  fs.writeFileSync(path.join(dir, "POINTERY_PROMPT.md"), "stale prompt");
  fs.writeFileSync(
    path.join(dir, "AGENTS.md"),
    "before\n<!-- pointery:start -->\nstale block\n<!-- pointery:end -->\nafter\n",
  );
  const ctx = read(dir, "pointery.context.json");
  const cfg = read(dir, "pointery.config.json");

  const r = run(dir, ["sync", "--quiet"]);
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.equal(r.stdout, "");

  const prompt = read(dir, "POINTERY_PROMPT.md");
  assert.match(prompt, /^# POINTERY_PROMPT\.md/);
  assert.doesNotMatch(prompt, /stale prompt/);

  const agents = read(dir, "AGENTS.md");
  assert.match(agents, /pointery sync/);
  assert.doesNotMatch(agents, /stale block/);
  assert.match(agents, /^before\n<!-- pointery:start -->/);
  assert.match(agents, /<!-- pointery:end -->\nafter\n$/);

  assert.equal(read(dir, "pointery.context.json"), ctx);
  assert.equal(read(dir, "pointery.config.json"), cfg);
});

test("init on an old install migrates without overwriting context/config", () => {
  const dir = freshDir("pointery-sync-migrate-");
  writePkg(dir, { dev: "next dev" });
  const ctx = JSON.stringify({ version: 2, entries: [{ id: "custom", page: "/x", label: "X" }], flows: [], actions: [] }, null, 2) + "\n";
  const cfg = JSON.stringify({ trigger: "cmd+k" }, null, 2) + "\n";
  fs.writeFileSync(path.join(dir, "pointery.context.json"), ctx);
  fs.writeFileSync(path.join(dir, "pointery.config.json"), cfg);
  fs.writeFileSync(path.join(dir, "POINTERY_PROMPT.md"), "old prompt");
  fs.writeFileSync(path.join(dir, "AGENTS.md"), "mine\n<!-- pointery:start -->\nold\n<!-- pointery:end -->\n");

  const r = run(dir, ["--no-install"]);
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.equal(read(dir, "pointery.context.json"), ctx);
  assert.equal(read(dir, "pointery.config.json"), cfg);
  assert.doesNotMatch(read(dir, "POINTERY_PROMPT.md"), /old prompt/);
  assert.doesNotMatch(read(dir, "AGENTS.md"), /\nold\n/);
  assert.match(read(dir, "AGENTS.md"), /^mine\n/);
  assert.equal(readPkg(dir).scripts.predev, "pointery sync --quiet");
  assert.equal(JSON.parse(read(dir, ".pointery/state.json")).version, pkgVersion);
});

test("config --validate nudges old installs without sync hooks", () => {
  const dir = freshDir("pointery-sync-nudge-");
  writePkg(dir);
  execFileSync(process.execPath, [binPath, "--no-install"], { cwd: dir, stdio: "pipe" });

  // Old install: no state file, no sync hooks in package.json.
  fs.rmSync(path.join(dir, ".pointery"), { recursive: true, force: true });
  writePkg(dir, { dev: "next dev" });
  const before = run(dir, ["config", "--validate"]);
  assert.equal(before.status, 0, before.stderr || before.stdout);
  assert.match(before.stdout, /auto-updates are off/);

  // One-time init wires hooks + state; the nudge goes away.
  const init = run(dir, ["--no-install"]);
  assert.equal(init.status, 0, init.stderr || init.stdout);
  const after = run(dir, ["config", "--validate"]);
  assert.doesNotMatch(after.stdout, /auto-updates are off/);

  // Drift with hooks removed (e.g. a hand-restored package.json) nudges again.
  writePkg(dir, { dev: "next dev" });
  const statePath = path.join(dir, ".pointery/state.json");
  const state = JSON.parse(fs.readFileSync(statePath, "utf8"));
  state.version = "0.0.1";
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n");
  const drift = run(dir, ["config", "--validate"]);
  assert.match(drift.stdout, /generated files are at pointery 0\.0\.1/);
  assert.match(drift.stdout, /pointery sync/);
});
