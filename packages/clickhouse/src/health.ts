import { getClickHouse } from "./instance.ts";

/** Resolves if ClickHouse is reachable and the credentials are valid; rejects otherwise. */
export async function pingClickHouse(): Promise<void> {
  const result = await getClickHouse().ping();
  if (!result.success) {
    throw result.error;
  }
}
