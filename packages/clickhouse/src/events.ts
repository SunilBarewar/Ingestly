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

export type ListEventsParams = {
  tenantId: string;
  projectId: string;
  /** Inclusive start and exclusive end of the `received_at` window. */
  from: Date;
  to: Date;
  event?: string;
  userId?: string;
  /** From a previous result's `nextCursor`. */
  cursor?: string;
  limit: number;
};

export type ListedEvent = {
  eventId: string;
  event: string;
  userId: string;
  timestamp: string;
  receivedAt: string;
  properties: NonNullable<IngestedEvent["properties"]>;
};

export class InvalidCursorError extends Error {
  constructor() {
    super("Invalid cursor");
    this.name = "InvalidCursorError";
  }
}

type Cursor = { at: string; id: string };

function encodeCursor(cursor: Cursor): string {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

function decodeCursor(value: string): Cursor {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "at" in parsed &&
      "id" in parsed &&
      typeof parsed.at === "string" &&
      typeof parsed.id === "string"
    ) {
      return { at: parsed.at, id: parsed.id };
    }
  } catch {
    // falls through to the error below
  }
  throw new InvalidCursorError();
}

type StoredRow = {
  event_id: string;
  event: string;
  user_id: string;
  timestamp: string;
  received_at: string;
  properties: ListedEvent["properties"];
};

/**
 * One page of a project's events, newest first by `received_at`. Pages with a keyset cursor
 * on `(received_at, event_id)`, so deep pages stay fast and don't shift as events arrive.
 *
 * Duplicates from redelivery can show up until ClickHouse merges them; `FINAL` is skipped
 * because it is slow and this is a raw view.
 */
export async function listEvents(
  params: ListEventsParams,
): Promise<{ events: ListedEvent[]; nextCursor: string | null }> {
  const { tenantId, projectId, from, to, event, userId, cursor, limit } = params;

  const query_params: Record<string, string | number> = {
    tenantId,
    projectId,
    from: from.toISOString(),
    to: to.toISOString(),
    // One extra row tells us whether another page exists.
    fetchLimit: limit + 1,
  };
  const where = [
    "tenant_id = {tenantId:UUID}",
    "project_id = {projectId:UUID}",
    "received_at >= parseDateTime64BestEffort({from:String}, 3, 'UTC')",
    "received_at < parseDateTime64BestEffort({to:String}, 3, 'UTC')",
  ];

  if (event) {
    where.push("event = {event:String}");
    query_params.event = event;
  }
  if (userId) {
    where.push("user_id = {userId:String}");
    query_params.userId = userId;
  }
  if (cursor) {
    const { at, id } = decodeCursor(cursor);
    where.push(
      "(received_at, event_id) < (parseDateTime64BestEffort({cursorAt:String}, 3, 'UTC'), {cursorId:UUID})",
    );
    query_params.cursorAt = at;
    query_params.cursorId = id;
  }

  const result = await getClickHouse().query({
    query: `
      SELECT event_id, event, user_id, timestamp, received_at, properties
      FROM ${EVENTS_TABLE}
      WHERE ${where.join(" AND ")}
      ORDER BY received_at DESC, event_id DESC
      LIMIT {fetchLimit:UInt32}
    `,
    query_params,
    format: "JSONEachRow",
    // Return ISO 8601 strings ("2026-12-01T02:19:48.276Z") instead of "2026-12-01 02:19:48.276".
    clickhouse_settings: { date_time_output_format: "iso" },
  });

  const rows = await result.json<StoredRow>();
  const page = rows.slice(0, limit);
  const last = page.at(-1);

  return {
    events: page.map((row) => ({
      eventId: row.event_id,
      event: row.event,
      userId: row.user_id,
      timestamp: row.timestamp,
      receivedAt: row.received_at,
      properties: row.properties,
    })),
    nextCursor:
      rows.length > limit && last
        ? encodeCursor({ at: last.received_at, id: last.event_id })
        : null,
  };
}
