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
 * Inserts events as one batch insert. Rejects if the insert fails, so the caller can retry.
 * Callers should pass large batches (the worker sends up to 1000), since each insert creates a part.
 */
export async function insertEvents(events: IngestedEvent[]): Promise<void> {
  if (events.length === 0) return;

  await getClickHouse().insert({
    table: EVENTS_TABLE,
    values: events.map(toEventRow),
    format: "JSONEachRow",
  });
}
