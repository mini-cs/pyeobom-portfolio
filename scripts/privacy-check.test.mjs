import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { scanText, scanTree } from "./privacy-check.mjs";

// Fake values are joined at run time so this file itself never holds one.
const fakeKey = "s" + "k-" + "TESTONLY123";
const opts = { allowedEmails: [], blockedWords: [] };

const tempDir = (t) => {
  const dir = mkdtempSync(join(tmpdir(), "privacy-check-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};

test("counts key-shaped value", () => {
  assert.equal(scanText(`token ${fakeKey} here`, opts).keys, 1);
});

test("counts Cloudflare and GitHub token shapes", () => {
  const prefixes = ["cf" + "k_", "cf" + "ut_", "cf" + "at_", "gh" + "o_", "gh" + "u_", "gh" + "s_", "gh" + "r_"];
  for (const prefix of prefixes) {
    assert.equal(scanText(`token ${prefix}TESTONLY123 here`, opts).keys, 1, prefix);
  }
});

test("ignores bare prefix in a sentence", () => {
  assert.equal(scanText("s" + "k- 로 시작하는 키", opts).keys, 0);
});

test("ignores prefix inside word", () => {
  assert.equal(scanText("mas" + "k-image: none;", opts).keys, 0);
});

test("counts uuid", () => {
  const uuid = ["123e4567", "e89b", "12d3", "a456", "426614174000"].join("-");
  assert.equal(scanText(`id ${uuid}`, opts).uuids, 1);
});

test("allows profile email and example.com", () => {
  const mine = "me" + "@" + "mine.test";
  const text = `${mine} and someone${"@"}example.com`;
  assert.equal(scanText(text, { ...opts, allowedEmails: [mine] }).mails, 0);
});

test("counts other email", () => {
  assert.equal(scanText("mail " + "someone" + "@" + "fake.test", opts).mails, 1);
});

test("counts notion and forms urls", () => {
  const text = "a " + "notion" + ".so/page b " + "forms" + ".gle/abc";
  assert.equal(scanText(text, opts).urls, 2);
});

test("counts blocked words", () => {
  assert.equal(scanText("가짜회사 지원", { ...opts, blockedWords: ["가짜회사"] }).blocked, 1);
});

test("scanTree counts env file but not env example", (t) => {
  const dir = tempDir(t);
  writeFileSync(join(dir, ".env"), "A=1\n");
  writeFileSync(join(dir, ".env.example"), "A=\n");
  assert.equal(scanTree(dir, opts).envFiles, 1);
});

test("scanTree skips excluded folders", (t) => {
  const dir = tempDir(t);
  for (const folder of ["node_modules", "_canvas"]) {
    mkdirSync(join(dir, folder));
    writeFileSync(join(dir, folder, "a.txt"), fakeKey);
  }
  assert.equal(scanTree(dir, opts).keys, 0);
});

test("scanTree skips local tool folders", (t) => {
  const dir = tempDir(t);
  for (const folder of [".claude", ".superpowers"]) {
    mkdirSync(join(dir, folder));
    writeFileSync(join(dir, folder, "a.txt"), fakeKey);
  }
  assert.equal(scanTree(dir, opts).keys, 0);
});

test("scanTree skips binary files", (t) => {
  const dir = tempDir(t);
  writeFileSync(join(dir, "a.png"), fakeKey);
  assert.equal(scanTree(dir, opts).keys, 0);
});

test("cli prints counts only", (t) => {
  const dir = tempDir(t);
  writeFileSync(join(dir, "a.txt"), fakeKey);
  const script = fileURLToPath(new URL("./privacy-check.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.ok(!(result.stdout + result.stderr).includes("TESTONLY123"));
});

test("cli runs when started through a linked path", (t) => {
  const dir = tempDir(t);
  writeFileSync(join(dir, "a.txt"), fakeKey);
  const link = join(tempDir(t), "linked-scripts");
  symlinkSync(fileURLToPath(new URL(".", import.meta.url)), link, "junction");
  const result = spawnSync(process.execPath, [join(link, "privacy-check.mjs"), dir], { encoding: "utf8" });
  assert.equal(result.status, 1);
});
