import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api";

export const projectsQueryKey = ["projects"] as const;

/** The signed-in account's projects, oldest first (the default project is the first entry). */
export function useProjects() {
  return useQuery({
    queryKey: projectsQueryKey,
    queryFn: apiClient.projects.list,
    select: (response) => response.data,
  });
}
