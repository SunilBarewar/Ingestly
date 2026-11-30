import type { IngestedEvent } from "@ingestly/shared/schemas";

import { getClickHouse } from "./instance.ts";

const EVENTS_TABLE = "events";

/** Column names of the `events` table (see migrations/0001_create_events.sql). */
type EventRow = {
  event_id: string;
  tenant_id: string;
  project_id: string;
  event: string;
  user_id: string;
  timestamp: string;
  received_at: string;
  properties: NonNullable<IngestedEvent["properties"]>;
};

function toEventRow(event: IngestedEvent): EventRow {
  return {
    event_id: event.eventId,
    tenant_id: event.tenantId,
    project_id: event.projectId,
    event: event.event,
    user_id: event.userId,
    timestamp: event.timestamp ?? event.receivedAt,
    received_at: event.receivedAt,
    properties: event.properties ?? {},
  };
}

/**
 * Inserts events into ClickHouse. Rejects if the insert fails, so the caller can surface it.
 *
 * Uses async inserts: ClickHouse buffers small concurrent inserts server-side and flushes them
 * as larger parts, so one insert per request doesn't create a part per request. With
 * `wait_for_async_insert: 1` the call resolves only after the buffer is flushed, so a failed
 * write is an error here and not a silently dropped event (at the cost of up to the server's
 * async flush timeout in latency).
 */
export async function insertEvents(events: IngestedEvent[]): Promise<void> {
  if (events.length === 0) return;

  await getClickHouse().insert({
    table: EVENTS_TABLE,
    values: events.map(toEventRow),
    format: "JSONEachRow",
    clickhouse_settings: {
      async_insert: 1,
      wait_for_async_insert: 1,
    },
  });
}
