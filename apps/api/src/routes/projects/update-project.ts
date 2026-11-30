import { updateProject } from "@ingestly/db";
import { ErrorCode, HttpStatus, NotFoundError } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import { ErrorResponse } from "@/schemas/error.ts";
import {
  IdParams,
  ProjectResponse,
  UpdateProjectBody,
  protectedErrorResponses,
  security,
  toProjectData,
} from "./projects-schemas.ts";

export const updateProjectRoute: FastifyPluginAsyncZod = async (app) => {
  app.patch(
    "/:id",
    {
      schema: {
        tags: ["projects"],
        summary: "Update a project's name and/or description",
        security,
        params: IdParams,
        body: UpdateProjectBody,
        response: {
          [HttpStatus.OK]: ProjectResponse,
          [HttpStatus.CONFLICT]: ErrorResponse,
          [HttpStatus.UNPROCESSABLE_ENTITY]: ErrorResponse,
          ...protectedErrorResponses,
        },
      },
    },
    async (request, reply) => {
      const { name, description } = request.body;

      // A taken name within this account throws a Postgres unique violation, which the error handler maps to a 409.
      const project = await updateProject(request.accountId, request.params.id, {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
      });

      if (!project) {
        throw new NotFoundError("Project not found", { code: ErrorCode.NOT_FOUND });
      }

      return successResponse(reply, HttpStatus.OK, {
        message: "Project updated",
        data: toProjectData(project),
      });
    },
  );
};
