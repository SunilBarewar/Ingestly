import { useState, type SubmitEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TIME_RANGES, type TimeRange } from "@/lib/api";

const RANGE_LABELS: Record<TimeRange, string> = {
  "1h": "Last hour",
  "24h": "Last 24 hours",
  "7d": "Last 7 days",
  "30d": "Last 30 days",
};

export interface AppliedFilters {
  range: TimeRange;
  event: string;
  userId: string;
}

interface EventsFiltersProps {
  applied: AppliedFilters;
  defaultRange: TimeRange;
  onApply: (filters: AppliedFilters) => void;
}

/** Edits stay local until Apply (or Enter), so typing never triggers a request. */
export function EventsFilters({ applied, defaultRange, onApply }: EventsFiltersProps) {
  const [draft, setDraft] = useState(applied);

  const isDefault = !applied.event && !applied.userId && applied.range === defaultRange;

  function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    onApply({ ...draft, event: draft.event.trim(), userId: draft.userId.trim() });
  }

  function clear() {
    const cleared = { range: defaultRange, event: "", userId: "" };
    setDraft(cleared);
    onApply(cleared);
  }

  return (
    <form onSubmit={submit} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="range" className="text-sm font-medium text-stone-700">
          Time range
        </label>
        <select
          id="range"
          value={draft.range}
          onChange={(e) => setDraft({ ...draft, range: e.target.value as TimeRange })}
          className="h-10 w-full rounded-[var(--radius-md)] border border-stone-200 bg-white px-3 text-sm text-stone-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
        >
          {TIME_RANGES.map((value) => (
            <option key={value} value={value}>
              {RANGE_LABELS[value]}
            </option>
          ))}
        </select>
      </div>
      <Input
        label="Event"
        placeholder="e.g. signup"
        value={draft.event}
        onChange={(e) => setDraft({ ...draft, event: e.target.value })}
      />
      <Input
        label="User ID"
        placeholder="e.g. user_42"
        value={draft.userId}
        onChange={(e) => setDraft({ ...draft, userId: e.target.value })}
      />
      <div className="flex gap-2">
        <Button type="submit">Apply</Button>
        {!isDefault && (
          <Button type="button" variant="ghost" onClick={clear}>
            Clear
          </Button>
        )}
      </div>
    </form>
  );
}
