import { useInfiniteQuery } from "@tanstack/react-query";

import { apiClient, type TimeRange } from "@/lib/api";

const PAGE_SIZE = 50;
const AUTO_REFRESH_MS = 5000;

export interface EventFilters {
  range: TimeRange;
  event?: string;
  userId?: string;
}

/** A project's events, newest first, loaded page by page. `autoRefresh` refetches every few seconds. */
export function useProjectEvents(projectId: string, filters: EventFilters, autoRefresh: boolean) {
  return useInfiniteQuery({
    queryKey: ["projects", projectId, "events", filters] as const,
    queryFn: ({ pageParam }) =>
      apiClient.projects.listEvents(projectId, { ...filters, cursor: pageParam, limit: PAGE_SIZE }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.data.nextCursor ?? undefined,
    select: (data) => data.pages.flatMap((page) => page.data.events),
    refetchInterval: autoRefresh ? AUTO_REFRESH_MS : false,
  });
}
