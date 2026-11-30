import { HttpStatus } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import { AckResponse } from "./accounts-schemas.ts";

export const logout: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/logout",
    {
      schema: {
        tags: ["accounts"],
        summary: "Log out — clears the auth cookie",
        response: { [HttpStatus.OK]: AckResponse },
      },
    },
    async (_request, reply) => {
      reply.clearCookie("auth_token", { path: "/" });
      return successResponse(reply, HttpStatus.OK, { message: "Logged out", data: null });
    },
  );
};
