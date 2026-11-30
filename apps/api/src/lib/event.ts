import { randomUUID } from "node:crypto";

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
