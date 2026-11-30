import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { accountProtectedRoutes, accountPublicRoutes } from "./accounts/index.ts";
import { eventRoutes } from "./events/index.ts";
import { healthRoutes } from "./health.ts";
import { projectRoutes } from "./projects/index.ts";

/** Single place where every route module is registered (and given its URL prefix). */
export const registerRoutes: FastifyPluginAsyncZod = async (app) => {
  // Public routes: no token needed.
  app.register(healthRoutes);
  app.register(accountPublicRoutes, { prefix: "/accounts" });

  // API-key routes: end clients ingest events with a project key (x-api-key), not a JWT.
  app.register(eventRoutes, { prefix: "/v1/events" });

  // Protected routes: every module registered in this scope requires a valid JWT.
  app.register(async (protectedApp) => {
    protectedApp.addHook("onRequest", protectedApp.authenticate);

    protectedApp.register(accountProtectedRoutes, { prefix: "/accounts" });
    protectedApp.register(projectRoutes, { prefix: "/projects" });
  });
};
