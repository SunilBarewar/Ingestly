import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { createProject } from "./create-project.ts";
import { deleteProjectRoute } from "./delete-project.ts";
import { generateProjectApiKey } from "./generate-project-api-key.ts";
import { getProject } from "./get-project.ts";
import { getProjectDashboard } from "./get-project-dashboard.ts";
import { listProjectEvents } from "./list-project-events.ts";
import { listProjects } from "./list-projects.ts";
import { updateProjectRoute } from "./update-project.ts";

/**
 * Routes on the authenticated account's projects. Registered inside the shared
 * protected scope (see routes/index.ts), so a valid JWT is already guaranteed here.
 */
export const projectRoutes: FastifyPluginAsyncZod = async (app) => {
  app.register(createProject);
  app.register(listProjects);
  app.register(listProjectEvents);
  app.register(getProjectDashboard);
  app.register(getProject);
  app.register(updateProjectRoute);
  app.register(deleteProjectRoute);
  app.register(generateProjectApiKey);
};
