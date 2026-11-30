import { findProjectByApiKeyId } from "@ingestly/db";
import { ErrorCode, UnauthorizedError } from "@ingestly/shared";
import type { FastifyInstance, FastifyRequest } from "fastify";
import fp from "fastify-plugin";

import { parseApiKeyId, verifyApiKey } from "@/lib/api-key.ts";

const API_KEY_HEADER = "x-api-key";

declare module "fastify" {
  interface FastifyRequest {
    /** Set by `app.authenticateApiKey`; the project the presented API key belongs to. */
    projectId: string;
  }
  interface FastifyInstance {
    /** Use as a route/plugin hook: `onRequest: app.authenticateApiKey`. */
    authenticateApiKey: (request: FastifyRequest) => Promise<void>;
  }
}

// Every failure returns the same error so a caller can't tell a malformed key from an unknown or wrong one.
function invalidApiKey(): UnauthorizedError {
  return new UnauthorizedError("Invalid or missing API key", { code: ErrorCode.UNAUTHORIZED });
}

async function resolveProject(request: FastifyRequest) {
  const apiKey = request.headers[API_KEY_HEADER];
  if (typeof apiKey !== "string") throw invalidApiKey();

  const apiKeyId = parseApiKeyId(apiKey);
  if (!apiKeyId) throw invalidApiKey();

  const project = await findProjectByApiKeyId(apiKeyId);
  if (!project?.apiKeyHash || !verifyApiKey(apiKey, project.apiKeyHash)) throw invalidApiKey();

  return project;
}

// fastify-plugin disables encapsulation so the decorators are visible to sibling plugins (routes).
// `request.accountId` is declared and decorated by `registerAuth` (the tenant: the account that
// owns the project), so that plugin must be registered first.
export const registerApiKeyAuth = fp(async (app: FastifyInstance) => {
  app.decorateRequest("projectId", "");

  app.decorate("authenticateApiKey", async (request: FastifyRequest) => {
    const project = await resolveProject(request);
    request.projectId = project.id;
    request.accountId = project.accountId;
  });
});
