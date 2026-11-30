import { HttpStatus } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { buildIngestedEvent, storeEvents } from "@/lib/event.ts";
import { successResponse } from "@/utils/response.ts";
import {
  BatchAcceptedResponse,
  BatchEventsBody,
  ingestErrorResponses,
  security,
} from "./events-schemas.ts";

export const ingestBatch: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/batch",
    {
      schema: {
        tags: ["events"],
        summary: "Ingest a batch of events",
        description:
          "Stores 1 to 100 events in one request. The batch is all-or-nothing: if any event is invalid, none are stored and the error details point at the offending event by index. Returns 503 if storage is unavailable.",
        security,
        body: BatchEventsBody,
        response: { [HttpStatus.ACCEPTED]: BatchAcceptedResponse, ...ingestErrorResponses },
      },
    },
    async (request, reply) => {
      // One receive time for the whole batch.
      const receivedAt = new Date().toISOString();
      const events = request.body.events.map((body) =>
        buildIngestedEvent(body, {
          accountId: request.accountId,
          projectId: request.projectId,
          receivedAt,
        }),
      );

      await storeEvents(events);

      return successResponse(reply, HttpStatus.ACCEPTED, {
        message: "Batch accepted",
        data: { accepted: events.length, eventIds: events.map((event) => event.eventId) },
      });
    },
  );
};
