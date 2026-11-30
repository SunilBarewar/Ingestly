import { ErrorCode, UnauthorizedError } from "@ingestly/shared";
import type { FastifyInstance, FastifyRequest } from "fastify";
import fp from "fastify-plugin";

import { verifyAccountToken } from "@/lib/jwt.ts";

const BEARER_PREFIX = "Bearer ";

/** Reads the JWT from the auth_token cookie, falling back to Authorization: Bearer. */
async function getAccountId(request: FastifyRequest): Promise<string> {
  const cookieToken = request.cookies?.auth_token;
  const header = request.headers.authorization;

  const token =
    cookieToken ??
    (header?.startsWith(BEARER_PREFIX) ? header.slice(BEARER_PREFIX.length).trim() : null);

  if (!token) {
    throw new UnauthorizedError("Missing credentials", {
      code: ErrorCode.UNAUTHORIZED,
    });
  }

  try {
    return await verifyAccountToken(token);
  } catch (cause) {
    throw new UnauthorizedError("Invalid or expired token", {
      code: ErrorCode.UNAUTHORIZED,
      cause,
    });
  }
}

declare module "fastify" {
  interface FastifyRequest {
    /** Set by `app.authenticate`; only defined on routes that run that hook. */
    accountId: string;
  }
  interface FastifyInstance {
    /** Use as a route/plugin hook: `onRequest: app.authenticate`. */
    authenticate: (request: FastifyRequest) => Promise<void>;
  }
}

// fastify-plugin disables encapsulation so the decorators are visible to sibling plugins (routes).
export const registerAuth = fp(async (app: FastifyInstance) => {
  app.decorateRequest("accountId", "");

  app.decorate("authenticate", async (request: FastifyRequest) => {
    request.accountId = await getAccountId(request);
  });
});
