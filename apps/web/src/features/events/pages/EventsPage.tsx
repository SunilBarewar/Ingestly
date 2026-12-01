import { useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import type { ProjectOutletContext } from "@/features/dashboard/pages/ProjectPage";
import { TIME_RANGES, type StoredEvent, type TimeRange } from "@/lib/api";
import { cn } from "@/lib/utils";
import { EventDetailDialog } from "../components/EventDetailDialog";
import { EventsFilters, type AppliedFilters } from "../components/EventsFilters";
import { EventsTable } from "../components/EventsTable";
import { useProjectEvents } from "../hooks/useProjectEvents";

const DEFAULT_RANGE: TimeRange = "24h";

function parseRange(value: string | null): TimeRange {
  return TIME_RANGES.find((range) => range === value) ?? DEFAULT_RANGE;
}

export function EventsPage() {
  const { project } = useOutletContext<ProjectOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [selected, setSelected] = useState<StoredEvent | null>(null);

  const range = parseRange(searchParams.get("range"));
  const event = searchParams.get("event") ?? "";
  const userId = searchParams.get("user") ?? "";

  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useProjectEvents(
      project.id,
      { range, event: event || undefined, userId: userId || undefined },
      autoRefresh,
    );

  // The filters live in the URL so a view can be shared or linked to.
  function applyFilters(filters: AppliedFilters) {
    // Applying the same filters again acts as a refresh.
    if (filters.range === range && filters.event === event && filters.userId === userId) {
      void refetch();
      return;
    }
    const params = new URLSearchParams();
    if (filters.range !== DEFAULT_RANGE) params.set("range", filters.range);
    if (filters.event) params.set("event", filters.event);
    if (filters.userId) params.set("user", filters.userId);
    setSearchParams(params, { replace: true });
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-stone-900">Events</h1>
          <p className="mt-1 text-sm text-stone-500">Everything this project has received.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={autoRefresh}
          onClick={() => setAutoRefresh((value) => !value)}
          className="flex cursor-pointer items-center gap-2.5 rounded-md text-sm text-stone-700 outline-none focus-visible:ring-2 focus-visible:ring-stone-400"
        >
          <span
            className={cn(
              "relative h-5 w-9 rounded-full transition-colors",
              autoRefresh ? "bg-brand-600" : "bg-stone-300",
            )}
          >
            <span
              className={cn(
                "absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform",
                autoRefresh && "translate-x-4",
              )}
            />
          </span>
          <span>
            Auto-refresh
            <span className="ml-1.5 text-stone-400">{autoRefresh ? "on · every 5s" : "off"}</span>
          </span>
        </button>
      </div>

      <EventsFilters
        applied={{ range, event, userId }}
        defaultRange={DEFAULT_RANGE}
        onApply={applyFilters}
      />

      {isPending ? (
        <p className="py-16 text-center text-sm text-stone-500">Loading events…</p>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-stone-600">Couldn't load events.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : data.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm font-medium text-stone-700">No events found</p>
          <p className="mt-1 text-sm text-stone-500">
            Try a wider time range or clear the filters. New events appear here within seconds.
          </p>
        </div>
      ) : (
        <>
          <EventsTable events={data} onSelect={setSelected} />
          {hasNextPage && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                loading={isFetchingNextPage}
                onClick={() => fetchNextPage()}
              >
                Load more
              </Button>
            </div>
          )}
        </>
      )}

      <EventDetailDialog event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
