import { test } from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { brief } from "../src/project/brief.js";

const tag = brief.campaign + "/v1.0.0";
const run = (cwd, ...args) =>
  spawnSync(process.execPath, [resolve("scripts/tag.js"), ...args], { cwd, encoding: "utf8" });

test("CI rejects missing tags, other campaigns and malformed versions", () => {
  for (const name of ["", "other-" + tag, "v1.0.0", tag + ".0", tag + "-beta", tag.replace("v1", "v01")]) {
    assert.equal(run(process.cwd(), "--check", name).status, 1);
  }
  assert.equal(run(process.cwd(), "--check", tag).status, 0);
});

test("only clean worktrees can get a new, annotated tag", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "motion-tag-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  git("init", "-q", "-b", "main");
  git("config", "user.email", "test@example.invalid");
  git("config", "user.name", "Test");
  git("commit", "--allow-empty", "-qm", "Demo");
  writeFileSync(join(cwd, "untracked"), "unfinished");
  assert.match(run(cwd, tag).stderr, /Commit or stash/);
  assert.equal(git("tag"), "");
  rmSync(join(cwd, "untracked"));
  assert.equal(run(cwd, tag).status, 0);
  assert.equal(git("cat-file", "-t", tag), "tag");
  assert.equal(git("rev-parse", tag + "^{}"), git("rev-parse", "HEAD"));
  assert.notEqual(run(cwd, tag).status, 0);
});
