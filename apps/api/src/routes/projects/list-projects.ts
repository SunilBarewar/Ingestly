import { listProjectsByAccount } from "@ingestly/db";
import { HttpStatus } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import { ProjectListResponse, security, toProjectData } from "./projects-schemas.ts";

export const listProjects: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/",
    {
      schema: {
        tags: ["projects"],
        summary: "List the authenticated account's projects",
        security,
        response: { [HttpStatus.OK]: ProjectListResponse },
      },
    },
    async (request, reply) => {
      const projects = await listProjectsByAccount(request.accountId);

      return successResponse(reply, HttpStatus.OK, {
        message: "OK",
        data: projects.map(toProjectData),
      });
    },
  );
};
