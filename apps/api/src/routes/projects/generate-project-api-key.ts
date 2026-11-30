import { setProjectApiKey } from "@ingestly/db";
import { ErrorCode, HttpStatus, NotFoundError } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { successResponse } from "@/utils/response.ts";
import { generateApiKey } from "@/lib/api-key.ts";
import { ApiKeyResponse, IdParams, protectedErrorResponses, security } from "./projects-schemas.ts";

export const generateProjectApiKey: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/:id/api-key",
    {
      schema: {
        tags: ["projects"],
        summary: "Generate or rotate the project's API key",
        description: "The key is only returned here once. Rotating invalidates the previous key.",
        security,
        params: IdParams,
        response: { [HttpStatus.OK]: ApiKeyResponse, ...protectedErrorResponses },
      },
    },
    async (request, reply) => {
      const { apiKey, apiKeyId, apiKeyHash } = generateApiKey();

      const updated = await setProjectApiKey(
        request.accountId,
        request.params.id,
        apiKeyId,
        apiKeyHash,
      );

      if (!updated) {
        throw new NotFoundError("Project not found", { code: ErrorCode.NOT_FOUND });
      }

      return successResponse(reply, HttpStatus.OK, {
        message: "Store this key now, it won't be shown again",
        data: { apiKey, apiKeyId },
      });
    },
  );
};
