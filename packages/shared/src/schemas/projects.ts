import { z } from "zod";

import { apiResponse } from "./response.ts";

export const ProjectData = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  apiKeyId: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const ProjectResponse = apiResponse(ProjectData);
export const ProjectListResponse = apiResponse(z.array(ProjectData));

export const CreateProjectBody = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(2000).optional(),
});

export const UpdateProjectBody = z
  .object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().max(2000).optional(),
  })
  .refine((body) => body.name !== undefined || body.description !== undefined, {
    message: "Provide at least one of: name, description",
  });

export const ApiKeyData = z.object({ apiKey: z.string(), apiKeyId: z.string() });
export const ApiKeyResponse = apiResponse(ApiKeyData);

export type ProjectData = z.infer<typeof ProjectData>;
export type ProjectResponse = z.infer<typeof ProjectResponse>;
export type ProjectListResponse = z.infer<typeof ProjectListResponse>;
export type CreateProjectBody = z.infer<typeof CreateProjectBody>;
export type UpdateProjectBody = z.infer<typeof UpdateProjectBody>;
export type ApiKeyData = z.infer<typeof ApiKeyData>;
export type ApiKeyResponse = z.infer<typeof ApiKeyResponse>;
