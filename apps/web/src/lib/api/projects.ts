import type {
  ApiKeyResponse,
  CreateProjectBody,
  ProjectListResponse,
  ProjectResponse,
  UpdateProjectBody,
} from "@ingestly/shared/schemas";

import { api } from "@/lib/axios";

export const projects = {
  list: () => api.get<ProjectListResponse>("/projects").then((r) => r.data),

  create: (data: CreateProjectBody) =>
    api.post<ProjectResponse>("/projects", data).then((r) => r.data),

  update: (id: string, data: UpdateProjectBody) =>
    api.patch<ProjectResponse>(`/projects/${id}`, data).then((r) => r.data),

  generateApiKey: (id: string) =>
    api.post<ApiKeyResponse>(`/projects/${id}/api-key`).then((r) => r.data),
};
