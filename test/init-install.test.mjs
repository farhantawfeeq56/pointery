// `npx pointery` is enough: bare run inits, and init installs the dep when missing.
// Runs the CLI in temp dirs with --no-install (no network) plus static checks.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const binPath = fileURLToPath(new URL("../packages/pointery/bin/pointery.js", import.meta.url));

function freshDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test("bare run (no subcommand) writes the starters like init", () => {
  const dir = freshDir("pointery-bare-");
  execFileSync(process.execPath, [binPath, "--no-install"], { cwd: dir, stdio: "pipe" });
  for (const f of ["pointery.context.json", "pointery.config.json", "POINTERY_PROMPT.md", "AGENTS.md"]) {
    assert.ok(fs.existsSync(path.join(dir, f)), f + " was not written");
  }
  const ctx = JSON.parse(fs.readFileSync(path.join(dir, "pointery.context.json"), "utf8"));
  assert.equal(ctx.version, 2);
});

test("flags-only run inits too: fresh init passes --check", () => {
  const dir = freshDir("pointery-check-");
  const out = execFileSync(process.execPath, [binPath, "--no-install", "--check"], {
    cwd: dir, stdio: "pipe", encoding: "utf8",
  });
  assert.match(out, /check ok/);
});

test("--check scans plain HTML and Vue/Svelte files for anchors", () => {
  const dir = freshDir("pointery-check-web-");
  fs.writeFileSync(path.join(dir, "index.html"), '<button data-pointery="export-button">Export</button>');
  fs.mkdirSync(path.join(dir, "src"));
  fs.writeFileSync(path.join(dir, "src", "App.vue"), '<button data-pointery="export-button">Export</button>');
  const ok = spawnSync(process.execPath, [binPath, "--no-install", "--check"], { cwd: dir, encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr || ok.stdout);

  fs.writeFileSync(path.join(dir, "src", "Widget.svelte"), '<button data-pointery="unmapped-button">New</button>');
  const bad = spawnSync(process.execPath, [binPath, "--no-install", "--check"], { cwd: dir, encoding: "utf8" });
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr + bad.stdout, /unmapped-button/);
});

test("init auto-installs via the project's lockfile unless opted out", () => {
  const src = fs.readFileSync(binPath, "utf8");
  assert.ok(src.includes("--no-install"), "missing --no-install opt-out");
  for (const lock of ["pnpm-lock.yaml", "yarn.lock", "bun.lockb"]) {
    assert.ok(src.includes(lock), "missing manager branch for " + lock);
  }
});
