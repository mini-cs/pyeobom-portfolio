import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("next config is static export", () => {
  const text = read("next.config.ts");
  assert.match(text, /output:\s*["']export["']/);
  assert.match(text, /unoptimized:\s*true/);
  for (const word of ["redirects", "headers", "rewrites", "trailingSlash"]) {
    assert.ok(!text.includes(word), `${word} must not be used`);
  }
});

test("wrangler serves out folder", () => {
  const config = JSON.parse(read("wrangler.jsonc"));
  assert.equal(config.name, "pyeobom-portfolio");
  assert.equal(config.assets.directory, "./out");
  assert.equal(config.assets.not_found_handling, "404-page");
  assert.ok(!("html_handling" in config.assets), "html_handling must stay default");
  assert.ok(!("main" in config), "no worker script");
  assert.equal(config.workers_dev, true);
  assert.equal(config.preview_urls, true);
  assert.deepEqual(config.previews, {});
});

test("node version pinned", () => {
  assert.equal(read(".node-version").trim(), "24");
});
