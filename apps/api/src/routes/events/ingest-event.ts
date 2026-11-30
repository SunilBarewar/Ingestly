import { HttpStatus } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { buildIngestedEvent, publishEvents } from "@/lib/event.ts";
import { successResponse } from "@/utils/response.ts";
import {
  EventAcceptedResponse,
  EventBody,
  ingestErrorResponses,
  security,
} from "./events-schemas.ts";

export const ingestEvent: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/",
    {
      schema: {
        tags: ["events"],
        summary: "Ingest a single event",
        description:
          "Validates the event and queues it for processing. The event id, tenant and project are assigned by the server. Returns 202 once the event is durably queued, or 503 if the queue is unavailable.",
        security,
        body: EventBody,
        response: { [HttpStatus.ACCEPTED]: EventAcceptedResponse, ...ingestErrorResponses },
      },
    },
    async (request, reply) => {
      const receivedAt = new Date().toISOString();
      const event = buildIngestedEvent(request.body, {
        accountId: request.accountId,
        projectId: request.projectId,
        receivedAt,
      });

      await publishEvents([event]);

      return successResponse(reply, HttpStatus.ACCEPTED, {
        message: "Event accepted",
        data: { eventId: event.eventId, receivedAt },
      });
    },
  );
};
