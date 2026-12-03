// In-process Postgres (PGlite) with the real schema, for tests.
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "./index";

export async function testDb(): Promise<{ sql: Sql; db: PGlite }> {
  const db = new PGlite();
  await db.exec(readFileSync(new URL("../../db/schema.sql", import.meta.url), "utf8"));
  const sql: Sql = async (strings, ...values) => (await db.sql(strings, ...values)).rows as never;
  return { sql, db };
}
