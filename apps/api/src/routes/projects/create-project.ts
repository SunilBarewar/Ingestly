import { insertProject } from "@ingestly/db";
import { HttpStatus } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import { ErrorResponse } from "@/schemas/error.ts";
import { CreateProjectBody, ProjectResponse, security, toProjectData } from "./projects-schemas.ts";

export const createProject: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/",
    {
      schema: {
        tags: ["projects"],
        summary: "Create a project",
        security,
        body: CreateProjectBody,
        response: {
          [HttpStatus.OK]: ProjectResponse,
          [HttpStatus.CONFLICT]: ErrorResponse,
          [HttpStatus.UNPROCESSABLE_ENTITY]: ErrorResponse,
          [HttpStatus.UNAUTHORIZED]: ErrorResponse,
        },
      },
    },
    async (request, reply) => {
      const { name, description } = request.body;

      // A taken name within this account throws a Postgres unique violation, which the error handler maps to a 409.
      const project = await insertProject({
        accountId: request.accountId,
        name,
        description: description ?? null,
      });

      return successResponse(reply, HttpStatus.OK, {
        message: "Project created",
        data: toProjectData(project),
      });
    },
  );
};
