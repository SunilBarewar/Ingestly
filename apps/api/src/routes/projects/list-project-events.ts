import { InvalidCursorError, listEvents } from "@ingestly/clickhouse";
import { findProjectById } from "@ingestly/db";
import { BadRequestError, ErrorCode, HttpStatus, NotFoundError } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { resolveTimeRange } from "@/lib/time-range.ts";
import { successResponse } from "@/utils/response.ts";
import {
  IdParams,
  ListEventsQuery,
  ListEventsResponse,
  protectedErrorResponses,
  security,
} from "./projects-schemas.ts";
import { ErrorResponse } from "@/schemas/error.ts";

export const listProjectEvents: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/:id/events",
    {
      schema: {
        tags: ["projects"],
        summary: "List project events",
        description:
          "Newest first by receive time. Pass the returned `nextCursor` as `cursor` to get the next page; it is null on the last page.",
        security,
        params: IdParams,
        querystring: ListEventsQuery,
        response: {
          [HttpStatus.OK]: ListEventsResponse,
          [HttpStatus.BAD_REQUEST]: ErrorResponse,
          ...protectedErrorResponses,
        },
      },
    },
    async (request, reply) => {
      // ClickHouse has no notion of accounts, so ownership is checked in Postgres first.
      const project = await findProjectById(request.accountId, request.params.id);
      if (!project) {
        throw new NotFoundError("Project not found", { code: ErrorCode.NOT_FOUND });
      }

      const { range, event, userId, cursor, limit } = request.query;

      try {
        const data = await listEvents({
          tenantId: request.accountId,
          projectId: project.id,
          ...resolveTimeRange(range),
          event,
          userId,
          cursor,
          limit,
        });
        return successResponse(reply, HttpStatus.OK, { message: "OK", data });
      } catch (error) {
        if (error instanceof InvalidCursorError) {
          throw new BadRequestError("Invalid cursor", { code: ErrorCode.BAD_REQUEST });
        }
        throw error;
      }
    },
  );
};
