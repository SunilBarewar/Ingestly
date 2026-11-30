import { createClient, type ClickHouseClient } from "@clickhouse/client";

export type ConnectClickHouseOptions = {
  /** HTTP endpoint. Defaults to process.env.CLICKHOUSE_URL. */
  url?: string;
  /** Defaults to process.env.CLICKHOUSE_USER, then "default". */
  username?: string;
  /** Defaults to process.env.CLICKHOUSE_PASSWORD, then empty. */
  password?: string;
  /** Defaults to process.env.CLICKHOUSE_DB, then "default". */
  database?: string;
};

export function connectClickHouse(options: ConnectClickHouseOptions = {}): ClickHouseClient {
  const url = options.url ?? process.env.CLICKHOUSE_URL;
  if (!url) {
    throw new Error("CLICKHOUSE_URL is not set");
  }

  return createClient({
    url,
    username: options.username ?? process.env.CLICKHOUSE_USER ?? "default",
    password: options.password ?? process.env.CLICKHOUSE_PASSWORD ?? "",
    database: options.database ?? process.env.CLICKHOUSE_DB ?? "default",
  });
}

export type { ClickHouseClient };
