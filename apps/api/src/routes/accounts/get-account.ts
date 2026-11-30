import { findAccountById } from "@ingestly/db";
import { ErrorCode, HttpStatus, NotFoundError } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import {
  AccountResponse,
  IdParams,
  protectedErrorResponses,
  security,
  toAccountData,
} from "./accounts-schemas.ts";

export const getAccount: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/:id",
    {
      schema: {
        tags: ["accounts"],
        summary: "Get an account by id",
        security,
        params: IdParams,
        response: { [HttpStatus.OK]: AccountResponse, ...protectedErrorResponses },
      },
    },
    async (request, reply) => {
      const account = await findAccountById(request.params.id);

      if (!account) {
        throw new NotFoundError("Account not found", { code: ErrorCode.NOT_FOUND });
      }

      return successResponse(reply, HttpStatus.OK, { message: "OK", data: toAccountData(account) });
    },
  );
};
