import { useOutletContext, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { TIME_RANGES, type TimeRange } from "@/lib/api";
import { EventsChart } from "../components/EventsChart";
import { RangePicker } from "../components/RangePicker";
import { StatCard } from "../components/StatCard";
import { TopList } from "../components/TopList";
import { useProjectDashboard } from "../hooks/useProjectDashboard";
import type { ProjectOutletContext } from "./ProjectPage";

const DEFAULT_RANGE: TimeRange = "24h";

function parseRange(value: string | null): TimeRange {
  return TIME_RANGES.find((range) => range === value) ?? DEFAULT_RANGE;
}

function formatRate(perMinute: number) {
  if (perMinute === 0) return "0";
  return perMinute < 10 ? perMinute.toFixed(2) : Math.round(perMinute).toLocaleString();
}

export function ProjectOverviewPage() {
  const { project } = useOutletContext<ProjectOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();
  const range = parseRange(searchParams.get("range"));

  const { data, isPending, isError, isFetching, refetch } = useProjectDashboard(project.id, range);

  function changeRange(next: TimeRange) {
    setSearchParams(next === DEFAULT_RANGE ? {} : { range: next }, { replace: true });
  }

  // Top-list rows open the events page already filtered, in the same time range.
  function eventsLink(filter: "event" | "user", value: string) {
    const params = new URLSearchParams({ [filter]: value });
    if (range !== DEFAULT_RANGE) params.set("range", range);
    return `/project/${project.id}/events?${params}`;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-stone-900">{project.name}</h1>
          {project.description && (
            <p className="mt-1 text-sm text-stone-500">{project.description}</p>
          )}
        </div>
        <RangePicker value={range} onChange={changeRange} />
      </div>

      {isPending ? (
        <p className="py-16 text-center text-sm text-stone-500">Loading dashboard…</p>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-stone-600">Couldn't load the dashboard.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : data.stats.totalEvents === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm font-medium text-stone-700">No events in this time range</p>
          <p className="mt-1 text-sm text-stone-500">
            Send events with this project's API key, or pick a wider range.
          </p>
        </div>
      ) : (
        <div
          className={
            isFetching ? "flex flex-col gap-4 opacity-60 transition-opacity" : "flex flex-col gap-4"
          }
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total events" value={data.stats.totalEvents.toLocaleString()} />
            <StatCard label="Unique users" value={data.stats.uniqueUsers.toLocaleString()} />
            <StatCard
              label="Events per minute"
              value={formatRate(
                data.stats.totalEvents / ((Date.parse(data.to) - Date.parse(data.from)) / 60_000),
              )}
              hint="Average over the range"
            />
            <StatCard label="Top event" value={data.topEvents[0]?.event ?? "—"} />
          </div>

          <section className="rounded-lg border border-stone-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-medium text-stone-900">Events over time</h2>
            <EventsChart timeseries={data.timeseries} range={data.range} />
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <TopList
              title="Top events"
              items={data.topEvents.map((item) => ({
                label: item.event,
                count: item.count,
                to: eventsLink("event", item.event),
              }))}
            />
            <TopList
              title="Most active users"
              items={data.topUsers.map((item) => ({
                label: item.userId,
                count: item.count,
                to: eventsLink("user", item.userId),
              }))}
            />
          </div>
        </div>
      )}
    </div>
  );
}
