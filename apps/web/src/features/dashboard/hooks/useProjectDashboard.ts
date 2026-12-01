import { useQuery } from "@tanstack/react-query";

import { apiClient, type TimeRange } from "@/lib/api";

export function useProjectDashboard(projectId: string, range: TimeRange) {
  return useQuery({
    queryKey: ["projects", projectId, "dashboard", range] as const,
    queryFn: () => apiClient.projects.dashboard(projectId, { range }),
    select: (response) => response.data,
    // Switching ranges keeps showing the previous numbers until the new ones arrive.
    placeholderData: (previous) => previous,
  });
}
