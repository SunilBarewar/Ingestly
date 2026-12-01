import type {
  ApiKeyResponse,
  CreateProjectBody,
  DashboardQuery,
  DashboardResponse,
  ListEventsQuery,
  ListEventsResponse,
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

  dashboard: (id: string, params: Partial<DashboardQuery>) =>
    api.get<DashboardResponse>(`/projects/${id}/dashboard`, { params }).then((r) => r.data),

  listEvents: (id: string, params: Partial<ListEventsQuery>) =>
    api.get<ListEventsResponse>(`/projects/${id}/events`, { params }).then((r) => r.data),

  generateApiKey: (id: string) =>
    api.post<ApiKeyResponse>(`/projects/${id}/api-key`).then((r) => r.data),
};
