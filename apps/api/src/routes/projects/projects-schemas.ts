import type { Project } from "@ingestly/db";
import { HttpStatus } from "@ingestly/shared";
import {
  AckResponse,
  ApiKeyResponse,
  CreateProjectBody,
  DashboardQuery,
  DashboardResponse,
  ListEventsQuery,
  ListEventsResponse,
  ProjectData,
  ProjectListResponse,
  ProjectResponse,
  UpdateProjectBody,
} from "@ingestly/shared/schemas";
import { z } from "zod";

import { ErrorResponse } from "@/schemas/error.ts";

export {
  AckResponse,
  ApiKeyResponse,
  CreateProjectBody,
  DashboardQuery,
  DashboardResponse,
  ListEventsQuery,
  ListEventsResponse,
  ProjectData,
  ProjectListResponse,
  ProjectResponse,
  UpdateProjectBody,
};

export const IdParams = z.object({ id: z.uuid() });

export function toProjectData(project: Project): ProjectData {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    apiKeyId: project.apiKeyId,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

/** Shown as a lock icon / "Authorize" box in the OpenAPI docs. */
export const security = [{ bearerAuth: [] }];

/** Responses every protected route can return. */
export const protectedErrorResponses = {
  [HttpStatus.UNAUTHORIZED]: ErrorResponse,
  [HttpStatus.FORBIDDEN]: ErrorResponse,
  [HttpStatus.NOT_FOUND]: ErrorResponse,
};
