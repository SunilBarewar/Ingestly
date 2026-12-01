import { getClickHouse } from "./instance.ts";

const EVENTS_TABLE = "events";

/** The project and the `received_at` window `[from, to)` every dashboard query is scoped to. */
export type DashboardWindow = {
  tenantId: string;
  projectId: string;
  from: Date;
  to: Date;
};

export type TimeBucket = "minute" | "hour" | "day";

export type DashboardStats = { totalEvents: number; uniqueUsers: number };
export type TimeseriesPoint = { time: string; count: number };
export type EventCount = { event: string; count: number };
export type UserCount = { userId: string; count: number };

// Interval units can't be query parameters, so they come from this fixed list.
const BUCKET_SQL: Record<TimeBucket, string> = {
  minute: "INTERVAL 1 MINUTE",
  hour: "INTERVAL 1 HOUR",
  day: "INTERVAL 1 DAY",
};

const WINDOW_WHERE = `
  tenant_id = {tenantId:UUID}
  AND project_id = {projectId:UUID}
  AND received_at >= parseDateTime64BestEffort({from:String}, 3, 'UTC')
  AND received_at < parseDateTime64BestEffort({to:String}, 3, 'UTC')`;

function windowParams({ tenantId, projectId, from, to }: DashboardWindow) {
  return { tenantId, projectId, from: from.toISOString(), to: to.toISOString() };
}

async function select<Row>(query: string, query_params: Record<string, string | number>) {
  const result = await getClickHouse().query({
    query,
    query_params,
    format: "JSONEachRow",
    // ISO 8601 strings ("2026-12-01T02:00:00Z") instead of "2026-12-01 02:00:00".
    clickhouse_settings: { date_time_output_format: "iso" },
  });
  return result.json<Row>();
}

/** Total events and distinct users in the window. */
export async function getStats(window: DashboardWindow): Promise<DashboardStats> {
  // 64-bit counts come back as strings in JSON, hence the Number() conversions.
  const [row] = await select<{ total: string; users: string }>(
    `SELECT count() AS total, uniq(user_id) AS users FROM ${EVENTS_TABLE} WHERE ${WINDOW_WHERE}`,
    windowParams(window),
  );
  return { totalEvents: Number(row?.total ?? 0), uniqueUsers: Number(row?.users ?? 0) };
}

/** Events per time bucket, oldest first, with empty buckets filled in as zero. */
export async function getTimeseries(
  window: DashboardWindow,
  bucket: TimeBucket,
): Promise<TimeseriesPoint[]> {
  const step = BUCKET_SQL[bucket];
  // toStartOfInterval returns a plain DateTime, so the fill bounds must be DateTime too.
  const start = `toStartOfInterval(toDateTime(parseDateTime64BestEffort({from:String}, 3, 'UTC'), 'UTC'), ${step})`;
  const end = `toDateTime(parseDateTime64BestEffort({to:String}, 3, 'UTC'), 'UTC')`;

  const rows = await select<{ time: string; count: string }>(
    `
    SELECT toStartOfInterval(received_at, ${step}) AS time, count() AS count
    FROM ${EVENTS_TABLE}
    WHERE ${WINDOW_WHERE}
    GROUP BY time
    ORDER BY time WITH FILL FROM ${start} TO ${end} STEP ${step}
    `,
    windowParams(window),
  );
  return rows.map((row) => ({ time: row.time, count: Number(row.count) }));
}

/** The most frequent events in the window. */
export async function getTopEvents(window: DashboardWindow, limit: number): Promise<EventCount[]> {
  const rows = await select<{ event: string; count: string }>(
    `
    SELECT event, count() AS count
    FROM ${EVENTS_TABLE}
    WHERE ${WINDOW_WHERE}
    GROUP BY event
    ORDER BY count DESC, event
    LIMIT {limit:UInt32}
    `,
    { ...windowParams(window), limit },
  );
  return rows.map((row) => ({ event: row.event, count: Number(row.count) }));
}

/** The users who sent the most events in the window. */
export async function getTopUsers(window: DashboardWindow, limit: number): Promise<UserCount[]> {
  const rows = await select<{ user_id: string; count: string }>(
    `
    SELECT user_id, count() as count
    FROM ${EVENTS_TABLE}
    WHERE ${WINDOW_WHERE}
    GROUP BY user_id
    ORDER_BY count DESC, user_id
    LIMIT {limit:UInt32}
    `,
    { ...windowParams(window), limit },
  );
  return rows.map((row) => ({ userId: row.user_id, count: Number(row.count) }));
}
