import { HttpStatus } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { buildIngestedEvent, storeEvents } from "@/lib/event.ts";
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
          "Validates the event and stores it. The event id, tenant and project are assigned by the server. Returns 503 if storage is unavailable.",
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

      await storeEvents([event]);

      return successResponse(reply, HttpStatus.ACCEPTED, {
        message: "Event accepted",
        data: { eventId: event.eventId, receivedAt },
      });
    },
  );
};
