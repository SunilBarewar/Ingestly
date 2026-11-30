import { findProjectById } from "@ingestly/db";
import { ErrorCode, HttpStatus, NotFoundError } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import {
  IdParams,
  ProjectResponse,
  protectedErrorResponses,
  security,
  toProjectData,
} from "./projects-schemas.ts";

export const getProject: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/:id",
    {
      schema: {
        tags: ["projects"],
        summary: "Get a project by id",
        security,
        params: IdParams,
        response: { [HttpStatus.OK]: ProjectResponse, ...protectedErrorResponses },
      },
    },
    async (request, reply) => {
      const project = await findProjectById(request.accountId, request.params.id);

      if (!project) {
        throw new NotFoundError("Project not found", { code: ErrorCode.NOT_FOUND });
      }

      return successResponse(reply, HttpStatus.OK, { message: "OK", data: toProjectData(project) });
    },
  );
};
