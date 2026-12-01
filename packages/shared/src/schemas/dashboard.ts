import { z } from "zod";

import { TimeRange } from "./events.ts";
import { apiResponse } from "./response.ts";

export const DashboardQuery = z.object({
  range: TimeRange.default("24h"),
});

export const TIME_BUCKETS = ["minute", "hour", "day"] as const;

export const DashboardData = z.object({
  range: TimeRange,
  from: z.iso.datetime(),
  to: z.iso.datetime(),
  stats: z.object({
    totalEvents: z.number().int().nonnegative(),
    uniqueUsers: z.number().int().nonnegative(),
  }),
  timeseries: z.object({
    /** The size of each point, chosen from the range so the chart stays readable. */
    bucket: z.enum(TIME_BUCKETS),
    points: z.array(z.object({ time: z.iso.datetime(), count: z.number().int().nonnegative() })),
  }),
  topEvents: z.array(z.object({ event: z.string(), count: z.number().int().positive() })),
  topUsers: z.array(z.object({ userId: z.string(), count: z.number().int().positive() })),
});
export const DashboardResponse = apiResponse(DashboardData);

export type DashboardQuery = z.infer<typeof DashboardQuery>;
export type TimeBucket = (typeof TIME_BUCKETS)[number];
export type DashboardData = z.infer<typeof DashboardData>;
export type DashboardResponse = z.infer<typeof DashboardResponse>;
