import { TIME_RANGES, type TimeRange } from "@/lib/api";
import { cn } from "@/lib/utils";

const LABELS: Record<TimeRange, string> = { "1h": "1h", "24h": "24h", "7d": "7d", "30d": "30d" };

interface RangePickerProps {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
}

export function RangePicker({ value, onChange }: RangePickerProps) {
  return (
    <fieldset className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
      <legend className="sr-only">Time range</legend>
      {TIME_RANGES.map((range) => (
        <button
          key={range}
          type="button"
          aria-pressed={range === value}
          onClick={() => onChange(range)}
          className={cn(
            "cursor-pointer rounded px-3 py-1 text-sm font-medium transition-colors",
            range === value
              ? "bg-stone-900 text-white"
              : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
          )}
        >
          {LABELS[range]}
        </button>
      ))}
    </fieldset>
  );
}
