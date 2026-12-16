// Privacy check: counts key-shaped values, uuids, mail addresses, private doc URLs,
// blocked words and .env files. Prints counts only — never the values, lines or paths.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SKIP_DIRS = new Set([
  "node_modules", ".next", ".git", ".wrangler", "_canvas", ".private", "test-results", "playwright-report",
]);
const BINARY_EXT = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".mp4", ".webm", ".woff", ".woff2", ".pdf",
]);

const KEY = /(?<![A-Za-z0-9])(?:sk-|sb_secret_|sb_publishable_|eyJ|re_|ghp_|github_pat_)[A-Za-z0-9]/g;
const UUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const MAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const EXAMPLE_DOMAIN = /(^|\.)example\.(com|org|net)$/i;
const URLS = [
  /notion\.(?:so|site)/gi,
  /docs\.google\.com\/(?:forms|spreadsheets|document)/gi,
  /forms\.gle/gi,
  /drive\.google\.com/gi,
];

const count = (text, re) => (text.match(re) ?? []).length;

export function scanText(text, { allowedEmails = [], blockedWords = [] } = {}) {
  const allowed = new Set(allowedEmails.map((m) => m.toLowerCase()));
  const mails = (text.match(MAIL) ?? []).filter((m) => {
    const lower = m.toLowerCase();
    return !allowed.has(lower) && !EXAMPLE_DOMAIN.test(lower.split("@")[1]);
  }).length;
  return {
    keys: count(text, KEY),
    uuids: count(text, UUID),
    mails,
    urls: URLS.reduce((sum, re) => sum + count(text, re), 0),
    blocked: blockedWords.reduce((sum, word) => sum + (word ? text.split(word).length - 1 : 0), 0),
  };
}

export function scanTree(rootDir, opts) {
  const total = { envFiles: 0, keys: 0, uuids: 0, mails: 0, urls: 0, blocked: 0 };
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(path);
        continue;
      }
      if (!entry.isFile()) continue;
      if (entry.name.startsWith(".env") && entry.name !== ".env.example") total.envFiles++;
      if (BINARY_EXT.has(extname(entry.name).toLowerCase())) continue;
      const found = scanText(readFileSync(path, "utf8"), opts);
      for (const kind of Object.keys(found)) total[kind] += found[kind];
    }
  };
  walk(rootDir);
  return total;
}

function loadOptions() {
  let allowedEmails = [];
  if (existsSync("content/profile.json")) {
    const email = JSON.parse(readFileSync("content/profile.json", "utf8")).email;
    if (email) allowedEmails = [email];
  }
  let blockedWords = [];
  if (existsSync(".private/blocked-words.txt")) {
    blockedWords = readFileSync(".private/blocked-words.txt", "utf8").split(/\r?\n/).map((w) => w.trim()).filter(Boolean);
  } else {
    console.log("차단 단어 파일 없음 — 건너뜀");
  }
  return { allowedEmails, blockedWords };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const opts = loadOptions();
    const dirs = process.argv.slice(2);
    const total = { envFiles: 0, keys: 0, uuids: 0, mails: 0, urls: 0, blocked: 0 };
    for (const dir of dirs.length ? dirs : ["."]) {
      const found = scanTree(dir, opts);
      for (const kind of Object.keys(total)) total[kind] += found[kind];
    }
    for (const [kind, n] of Object.entries(total)) console.log(`${kind}: ${n}`);
    const hits = Object.values(total).reduce((a, b) => a + b, 0);
    console.log(hits === 0 ? "개인정보 점검 통과" : "개인정보 점검 걸림");
    process.exitCode = hits === 0 ? 0 : 1;
  } catch (error) {
    console.error(`개인정보 점검 오류: ${error.code ?? error.name}`);
    process.exitCode = 2;
  }
}
