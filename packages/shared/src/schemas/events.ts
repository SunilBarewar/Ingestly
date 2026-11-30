import { z } from "zod";

import { apiResponse } from "./response.ts";

export const MAX_BATCH_SIZE = 100;
const MAX_PROPERTIES = 50;

/** Flat key/value bag: primitives only, so it maps cleanly onto analytical storage. */
export const EventProperties = z
  .record(
    z.string().min(1).max(128),
    z.union([z.string().max(2048), z.number(), z.boolean(), z.null()]),
  )
  .refine((props) => Object.keys(props).length <= MAX_PROPERTIES, {
    message: `At most ${MAX_PROPERTIES} properties are allowed`,
  });

/**
 * What a client sends. `eventId`, `tenantId` and `projectId` are assigned by the server
 * (tenant and project come from the API key), so unknown keys are rejected.
 */
export const EventBody = z.strictObject({
  event: z.string().min(1).max(200),
  userId: z.string().min(1).max(255),
  timestamp: z.iso.datetime().optional(),
  properties: EventProperties.optional(),
});

export const BatchEventsBody = z.strictObject({
  events: z.array(EventBody).min(1).max(MAX_BATCH_SIZE),
});

/** The server-side envelope built from an `EventBody` before it is published downstream. */
export const IngestedEvent = EventBody.extend({
  eventId: z.string(),
  tenantId: z.uuid(),
  projectId: z.uuid(),
  receivedAt: z.iso.datetime(),
});

export const EventAcceptedData = z.object({
  eventId: z.string(),
  receivedAt: z.iso.datetime(),
});
export const EventAcceptedResponse = apiResponse(EventAcceptedData);

export const BatchAcceptedData = z.object({
  accepted: z.number().int().nonnegative(),
  eventIds: z.array(z.string()),
});
export const BatchAcceptedResponse = apiResponse(BatchAcceptedData);

export type EventProperties = z.infer<typeof EventProperties>;
export type EventBody = z.infer<typeof EventBody>;
export type BatchEventsBody = z.infer<typeof BatchEventsBody>;
export type IngestedEvent = z.infer<typeof IngestedEvent>;
export type EventAcceptedData = z.infer<typeof EventAcceptedData>;
export type EventAcceptedResponse = z.infer<typeof EventAcceptedResponse>;
export type BatchAcceptedData = z.infer<typeof BatchAcceptedData>;
export type BatchAcceptedResponse = z.infer<typeof BatchAcceptedResponse>;
