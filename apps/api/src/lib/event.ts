import { randomUUID } from "node:crypto";

import { publishEvents as publishToKafka } from "@ingestly/kafka";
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
 * Publishes events to Kafka; the worker writes them to ClickHouse from there. Resolves once Kafka
 * has acknowledged them, so a 202 means the events are durably queued. A failure is surfaced as a
 * 503 so the client knows the events were NOT accepted and can retry, instead of being told 202
 * for events that were lost.
 */
export async function publishEvents(events: IngestedEvent[]): Promise<void> {
  try {
    await publishToKafka(events);
  } catch (cause) {
    console.log(cause);
    throw new ServiceUnavailableError("Event queue is unavailable, retry later", {
      code: ErrorCode.SERVICE_UNAVAILABLE,
      cause,
    });
  }
}
