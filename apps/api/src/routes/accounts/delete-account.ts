import { deleteAccount } from "@ingestly/db";
import { ErrorCode, HttpStatus, NotFoundError } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import { AckResponse, IdParams, protectedErrorResponses, security } from "./accounts-schemas.ts";

export const deleteAccountRoute: FastifyPluginAsyncZod = async (app) => {
  app.delete(
    "/:id",
    {
      schema: {
        tags: ["accounts"],
        summary: "Delete an account",
        security,
        params: IdParams,
        response: { [HttpStatus.OK]: AckResponse, ...protectedErrorResponses },
      },
    },
    async (request, reply) => {
      const deleted = await deleteAccount(request.params.id);

      if (!deleted) {
        throw new NotFoundError("Account not found", { code: ErrorCode.NOT_FOUND });
      }

      return successResponse(reply, HttpStatus.OK, { message: "Account deleted", data: null });
    },
  );
};
