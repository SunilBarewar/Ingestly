import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { ingestBatch } from "./ingest-batch.ts";
import { ingestEvent } from "./ingest-event.ts";

/**
 * Ingestion routes, called by end clients with a project API key (`x-api-key`) rather than
 * an account JWT. The hook resolves `request.projectId` and `request.accountId` from the key.
 */
export const eventRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook("onRequest", app.authenticateApiKey);

  app.register(ingestEvent);
  app.register(ingestBatch);
};
