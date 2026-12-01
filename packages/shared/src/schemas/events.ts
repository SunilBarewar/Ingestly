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

// --- Reading events back (project dashboard and events page) ---

export const TIME_RANGES = ["1h", "24h", "7d", "30d"] as const;
export const TimeRange = z.enum(TIME_RANGES);

export const DEFAULT_EVENTS_PAGE_SIZE = 50;
export const MAX_EVENTS_PAGE_SIZE = 200;

export const ListEventsQuery = z.object({
  range: TimeRange.default("24h"),
  event: z.string().min(1).max(200).optional(),
  userId: z.string().min(1).max(255).optional(),
  /** Opaque value from the previous page's `nextCursor`. */
  cursor: z.string().min(1).max(500).optional(),
  limit: z.coerce.number().int().min(1).max(MAX_EVENTS_PAGE_SIZE).default(DEFAULT_EVENTS_PAGE_SIZE),
});

/** An event as stored, sorted newest first by `receivedAt`. */
export const StoredEvent = z.object({
  eventId: z.string(),
  event: z.string(),
  userId: z.string(),
  /** When the client says it happened; `receivedAt` is when the server got it. */
  timestamp: z.iso.datetime(),
  receivedAt: z.iso.datetime(),
  properties: EventProperties,
});

export const ListEventsData = z.object({
  events: z.array(StoredEvent),
  /** Pass as `cursor` to get the next page; null when there are no more events. */
  nextCursor: z.string().nullable(),
});
export const ListEventsResponse = apiResponse(ListEventsData);

export type EventProperties = z.infer<typeof EventProperties>;
export type EventBody = z.infer<typeof EventBody>;
export type BatchEventsBody = z.infer<typeof BatchEventsBody>;
export type IngestedEvent = z.infer<typeof IngestedEvent>;
export type EventAcceptedData = z.infer<typeof EventAcceptedData>;
export type EventAcceptedResponse = z.infer<typeof EventAcceptedResponse>;
export type BatchAcceptedData = z.infer<typeof BatchAcceptedData>;
export type BatchAcceptedResponse = z.infer<typeof BatchAcceptedResponse>;
export type TimeRange = z.infer<typeof TimeRange>;
export type ListEventsQuery = z.infer<typeof ListEventsQuery>;
export type StoredEvent = z.infer<typeof StoredEvent>;
export type ListEventsData = z.infer<typeof ListEventsData>;
export type ListEventsResponse = z.infer<typeof ListEventsResponse>;
