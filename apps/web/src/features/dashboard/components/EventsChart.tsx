import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { DashboardData, TimeBucket } from "@/lib/api";

const BRAND = "#0284c7";

function formatTick(iso: string, bucket: TimeBucket, range: DashboardData["range"]) {
  const date = new Date(iso);
  if (bucket === "day")
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  if (bucket === "hour" && range !== "24h") {
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

function formatTooltipTime(iso: string, bucket: TimeBucket) {
  const date = new Date(iso);
  return bucket === "day"
    ? date.toLocaleDateString(undefined, { dateStyle: "medium" })
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function EventsChart({ timeseries, range }: Pick<DashboardData, "timeseries" | "range">) {
  const { bucket, points } = timeseries;

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <defs>
            <linearGradient id="events-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BRAND} stopOpacity={0.25} />
              <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#e7e5e4" />
          <XAxis
            dataKey="time"
            tickFormatter={(value: string) => formatTick(value, bucket, range)}
            tick={{ fontSize: 12, fill: "#78716c" }}
            tickLine={false}
            axisLine={false}
            minTickGap={40}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "#78716c" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            labelFormatter={(value) => formatTooltipTime(String(value), bucket)}
            formatter={(value) => [value, "Events"]}
            contentStyle={{ borderRadius: 8, borderColor: "#e7e5e4", fontSize: 13 }}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke={BRAND}
            strokeWidth={2}
            fill="url(#events-fill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
