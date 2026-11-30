import { setAccountApiKeyHash } from "@ingestly/db";
import { ErrorCode, HttpStatus, NotFoundError } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import { generateApiKey } from "@/lib/api-key.ts";
import { ApiKeyResponse, IdParams, protectedErrorResponses, security } from "./accounts-schemas.ts";

export const generateAccountApiKey: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/:id/api-key",
    {
      schema: {
        tags: ["accounts"],
        summary: "Generate or rotate the account's API key",
        description: "The key is only returned here once. Rotating invalidates the previous key.",
        security,
        params: IdParams,
        response: { [HttpStatus.OK]: ApiKeyResponse, ...protectedErrorResponses },
      },
    },
    async (request, reply) => {
      const { apiKey, apiKeyHash } = generateApiKey();

      const updated = await setAccountApiKeyHash(request.params.id, apiKeyHash);

      if (!updated) {
        throw new NotFoundError("Account not found", { code: ErrorCode.NOT_FOUND });
      }

      return successResponse(reply, HttpStatus.OK, {
        message: "Store this key now, it won't be shown again",
        data: { apiKey },
      });
    },
  );
};
