// One tagged-template query function, so the code runs on Neon in production and PGlite in tests.
import { neon } from "@neondatabase/serverless";

export type Sql = <T = Record<string, unknown>>(strings: TemplateStringsArray, ...values: unknown[]) => Promise<T[]>;

let cached: Sql | null = null;

export function getSql(): Sql {
  if (!cached) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    cached = neon(url) as unknown as Sql;
  }
  return cached;
}
