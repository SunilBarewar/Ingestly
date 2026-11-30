import { deleteProject } from "@ingestly/db";
import { ErrorCode, HttpStatus, NotFoundError } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import { AckResponse, IdParams, protectedErrorResponses, security } from "./projects-schemas.ts";

export const deleteProjectRoute: FastifyPluginAsyncZod = async (app) => {
  app.delete(
    "/:id",
    {
      schema: {
        tags: ["projects"],
        summary: "Delete a project",
        security,
        params: IdParams,
        response: { [HttpStatus.OK]: AckResponse, ...protectedErrorResponses },
      },
    },
    async (request, reply) => {
      const deleted = await deleteProject(request.accountId, request.params.id);

      if (!deleted) {
        throw new NotFoundError("Project not found", { code: ErrorCode.NOT_FOUND });
      }

      return successResponse(reply, HttpStatus.OK, { message: "Project deleted", data: null });
    },
  );
};
