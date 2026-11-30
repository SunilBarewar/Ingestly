import { randomUUID } from "node:crypto";

import { insertEvents } from "@ingestly/clickhouse";
import { ErrorCode, ServiceUnavailableError } from "@ingestly/shared";
import type { EventBody, IngestedEvent } from "@ingestly/shared/schemas";

export function generateEventId(): string {
  return randomUUID();
}

/**
 * Wraps a validated client event in the server-side envelope. The ids come from the
 * authenticated API key and the server, never from the request body.
 */
export function buildIngestedEvent(
  body: EventBody,
  ctx: { accountId: string; projectId: string; receivedAt: string },
): IngestedEvent {
  return {
    ...body,
    eventId: generateEventId(),
    tenantId: ctx.accountId,
    projectId: ctx.projectId,
    receivedAt: ctx.receivedAt,
    // The client timestamp is optional; fall back to when we received the event.
    timestamp: body.timestamp ?? ctx.receivedAt,
  };
}

/**
 * Writes events to ClickHouse. A storage failure is surfaced as a 503 so the client knows the
 * events were NOT accepted and can retry, instead of being told 202 for events that were lost.
 */
export async function storeEvents(events: IngestedEvent[]): Promise<void> {
  try {
    await insertEvents(events);
  } catch (cause) {
    throw new ServiceUnavailableError("Event storage is unavailable, retry later", {
      code: ErrorCode.SERVICE_UNAVAILABLE,
      cause,
    });
  }
}
