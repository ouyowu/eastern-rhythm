// Checks a deployment from your own computer, with the production settings pulled into .env.local
// (docs/deploy.md step 8):  pnpm check:deploy
// Reads only; it never sends an email or starts the weekly job.
import Anthropic from "@anthropic-ai/sdk";
import { neon } from "@neondatabase/serverless";
import { Resend } from "resend";

const REQUIRED = [
  "DATABASE_URL", "SITE_URL", "RESEND_API_KEY", "EMAIL_FROM", "POSTAL_ADDRESS", "CRON_SECRET",
  "OPERATOR_NAME", "CONTACT_EMAIL", "GOVERNING_LAW",
];
let failed = 0;
const ok = (msg: string) => console.log(`✅ ${msg}`);
const bad = (msg: string) => (failed++, console.log(`❌ ${msg}`));
async function check(name: string, fn: () => Promise<string | void>) {
  try {
    const note = await fn();
    ok(note ? `${name}: ${note}` : name);
  } catch (e) {
    bad(`${name}: ${e instanceof Error ? e.message : e}`);
  }
}
const env = (k: string) => process.env[k] ?? "";

const missing = REQUIRED.filter((k) => !env(k));
if (missing.length) bad(`missing settings: ${missing.join(", ")} (empty values from "vercel env pull" count as missing; see docs/deploy.md)`);
else ok("all required settings are present");

if (env("DATABASE_URL")) {
  await check("database tables", async () => {
    const sql = neon(env("DATABASE_URL"));
    const rows = (await sql`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`) as { tablename: string }[];
    const have = new Set(rows.map((r) => r.tablename));
    const lack = ["subscribers", "readings", "reading_starts"].filter((t) => !have.has(t));
    if (lack.length) throw new Error(`missing ${lack.join(", ")}: run db/schema.sql in the Neon SQL Editor`);
  });
}

if (env("RESEND_API_KEY") && env("EMAIL_FROM")) {
  await check("email sending domain", async () => {
    const domain = env("EMAIL_FROM").match(/@([^>\s]+)/)?.[1];
    if (!domain) throw new Error(`EMAIL_FROM has no address: ${env("EMAIL_FROM")}`);
    const { data, error } = await new Resend(env("RESEND_API_KEY")).domains.list();
    if (error) throw new Error(`Resend: ${error.message} (a "sending access" key cannot list domains; see docs/deploy.md step 4)`);
    const d = data?.data.find((x) => x.name === domain);
    if (!d) throw new Error(`${domain} is not added in Resend`);
    if (d.status !== "verified") throw new Error(`${domain} is "${d.status}" in Resend, not verified yet`);
    return `${domain} verified`;
  });
}

const site = env("SITE_URL").replace(/\/$/, "");
if (site) {
  await check("site address", async () => {
    if (!site.startsWith("https://")) throw new Error("SITE_URL must start with https://");
  });
  for (const path of ["/en", "/zh-Hant", "/en/privacy", "/zh-Hant/terms"]) {
    await check(`page ${path}`, async () => {
      const r = await fetch(site + path);
      if (r.status !== 200) throw new Error(`HTTP ${r.status}${path.includes("privacy") || path.includes("terms") ? " (500 here usually means OPERATOR_NAME / CONTACT_EMAIL / GOVERNING_LAW are not set in Vercel)" : ""}`);
    });
  }
  await check("weekly job refuses callers without the secret", async () => {
    const r = await fetch(`${site}/api/cron/weekly`, { method: "POST" });
    if (r.status !== 401) throw new Error(`expected 401, got ${r.status}${r.status === 500 ? " (CRON_SECRET not set in Vercel?)" : ""}`);
  });
}

if (env("ANTHROPIC_API_KEY")) {
  // Listing models is free; it only proves the key works.
  await check("Claude API key", async () => {
    await new Anthropic().models.list({ limit: 1 });
  });
} else {
  console.log("➖ ANTHROPIC_API_KEY not set: readings and weekly emails stay off until a model is connected");
}

console.log(failed ? `\n${failed} problem(s) to fix.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
