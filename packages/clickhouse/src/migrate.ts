import { readdir, readFile } from "node:fs/promises";

import { getClickHouse } from "./instance.ts";

const MIGRATIONS_DIR = new URL("../migrations/", import.meta.url);
const TRACKING_TABLE = "schema_migrations";

/**
 * Applies every `migrations/*.sql` file that hasn't run yet, in filename order, and records
 * each one in `schema_migrations`. Returns the names applied by this call.
 *
 * Each file must contain exactly one statement, because ClickHouse's HTTP interface runs
 * one statement per request. The database itself (CLICKHOUSE_DB) must already exist; the
 * docker-compose service creates it.
 */
export async function runMigrations(): Promise<string[]> {
  const client = getClickHouse();

  await client.command({
    query: `
      CREATE TABLE IF NOT EXISTS ${TRACKING_TABLE}
      (
        name       String,
        applied_at DateTime DEFAULT now()
      )
      ENGINE = MergeTree
      ORDER BY name
    `,
  });

  const appliedRows = await (
    await client.query({ query: `SELECT name FROM ${TRACKING_TABLE}`, format: "JSONEachRow" })
  ).json<{ name: string }>();
  const applied = new Set(appliedRows.map((row) => row.name));

  const files = (await readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith(".sql")).sort();

  const ran: string[] = [];
  for (const file of files) {
    if (applied.has(file)) continue;

    const query = await readFile(new URL(file, MIGRATIONS_DIR), "utf8");
    await client.command({ query });
    await client.insert({
      table: TRACKING_TABLE,
      values: [{ name: file }],
      format: "JSONEachRow",
    });
    ran.push(file);
  }

  return ran;
}
