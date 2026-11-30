import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import Fastify from "fastify";
import { serializerCompiler, validatorCompiler } from "fastify-type-provider-zod";

import { Config } from "@/env.ts";
import { registerApiDocs } from "@/plugins/api-docs.ts";
import { registerApiKeyAuth } from "@/plugins/api-key-auth.ts";
import { registerAuth } from "@/plugins/auth.ts";
import { registerErrorHandler } from "@/plugins/error-handler.ts";
import { registerRoutes } from "@/routes/index.ts";

export function buildApp() {
  const app = Fastify({ logger: { level: Config.LOG_LEVEL } });

  // Zod schemas on routes drive validation, serialization and the OpenAPI docs.
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(cors, {
    origin: Config.CORS_ORIGIN,
    credentials: true,
    // The plugin only allows GET, HEAD and POST by default.
    methods: ["GET", "HEAD", "POST", "PATCH", "DELETE"],
  });

  app.register(cookie);

  registerErrorHandler(app);
  app.register(registerAuth);
  app.register(registerApiKeyAuth);

  // Must be registered before the routes so they show up in the docs.
  registerApiDocs(app);

  app.register(registerRoutes);

  return app;
}
