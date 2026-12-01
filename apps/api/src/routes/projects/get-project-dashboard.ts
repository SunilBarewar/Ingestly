import { getStats, getTimeseries, getTopEvents, getTopUsers } from "@ingestly/clickhouse";
import { findProjectById } from "@ingestly/db";
import { ErrorCode, HttpStatus, NotFoundError } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { bucketFor, resolveTimeRange } from "@/lib/time-range.ts";
import { successResponse } from "@/utils/response.ts";
import {
  DashboardQuery,
  DashboardResponse,
  IdParams,
  protectedErrorResponses,
  security,
} from "./projects-schemas.ts";

const TOP_LIST_SIZE = 5;

export const getProjectDashboard: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/:id/dashboard",
    {
      schema: {
        tags: ["projects"],
        summary: "Project dashboard stats",
        description:
          "Totals, an events-over-time series and the top events and users for the time range, in one response.",
        security,
        params: IdParams,
        querystring: DashboardQuery,
        response: { [HttpStatus.OK]: DashboardResponse, ...protectedErrorResponses },
      },
    },
    async (request, reply) => {
      // ClickHouse has no notion of accounts, so ownership is checked in Postgres first.
      const project = await findProjectById(request.accountId, request.params.id);
      if (!project) {
        throw new NotFoundError("Project not found", { code: ErrorCode.NOT_FOUND });
      }

      const { range } = request.query;
      const bucket = bucketFor(range);
      const window = {
        tenantId: request.accountId,
        projectId: project.id,
        ...resolveTimeRange(range),
      };

      const [stats, points, topEvents, topUsers] = await Promise.all([
        getStats(window),
        getTimeseries(window, bucket),
        getTopEvents(window, TOP_LIST_SIZE),
        getTopUsers(window, TOP_LIST_SIZE),
      ]);

      return successResponse(reply, HttpStatus.OK, {
        message: "OK",
        data: {
          range,
          from: window.from.toISOString(),
          to: window.to.toISOString(),
          stats,
          timeseries: { bucket, points },
          topEvents,
          topUsers,
        },
      });
    },
  );
};
