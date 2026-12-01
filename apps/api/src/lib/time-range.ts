import type { TimeBucket, TimeRange } from "@ingestly/shared/schemas";

const RANGE_MS: Record<TimeRange, number> = {
  "1h": 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

/** Keeps a chart between roughly 30 and 170 points whatever the range. */
const RANGE_BUCKET: Record<TimeRange, TimeBucket> = {
  "1h": "minute",
  "24h": "hour",
  "7d": "hour",
  "30d": "day",
};

/** The window `[from, to)` ending now. */
export function resolveTimeRange(range: TimeRange, now = new Date()): { from: Date; to: Date } {
  return { from: new Date(now.getTime() - RANGE_MS[range]), to: now };
}

export function bucketFor(range: TimeRange): TimeBucket {
  return RANGE_BUCKET[range];
}
