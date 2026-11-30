import { connectClickHouse, type ClickHouseClient } from "./client.ts";

// Cached on globalThis so dev-server hot reloads reuse one client
// instead of opening a new one on every reload.
const globalForClickHouse = globalThis as typeof globalThis & {
  __ingestlyClickHouse?: ClickHouseClient;
};

/**
 * Shared ClickHouse client. Connects lazily on first use using the CLICKHOUSE_*
 * env vars, so importing this module never throws or opens a connection by itself.
 */
export function getClickHouse(): ClickHouseClient {
  return (globalForClickHouse.__ingestlyClickHouse ??= connectClickHouse());
}

/** Close the shared client (graceful shutdown, tests). */
export async function closeClickHouse(): Promise<void> {
  const client = globalForClickHouse.__ingestlyClickHouse;
  if (!client) return;
  globalForClickHouse.__ingestlyClickHouse = undefined;
  await client.close();
}
