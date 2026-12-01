import type { StoredEvent } from "@/lib/api";

interface EventsTableProps {
  events: StoredEvent[];
  onSelect: (event: StoredEvent) => void;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function EventsTable({ events, onSelect }: EventsTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
          <tr>
            <th className="px-4 py-2.5 font-medium">Received</th>
            <th className="px-4 py-2.5 font-medium">Event</th>
            <th className="px-4 py-2.5 font-medium">User</th>
            <th className="px-4 py-2.5 font-medium">Properties</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {events.map((event) => (
            <tr
              key={event.eventId}
              tabIndex={0}
              onClick={() => onSelect(event)}
              onKeyDown={(e) => e.key === "Enter" && onSelect(event)}
              className="cursor-pointer outline-none transition-colors hover:bg-stone-50 focus-visible:bg-stone-50"
            >
              <td className="whitespace-nowrap px-4 py-2.5 text-stone-600">
                {formatTime(event.receivedAt)}
              </td>
              <td className="whitespace-nowrap px-4 py-2.5 font-medium text-stone-900">
                {event.event}
              </td>
              <td className="whitespace-nowrap px-4 py-2.5 text-stone-600">{event.userId}</td>
              <td className="max-w-xs truncate px-4 py-2.5 font-mono text-xs text-stone-500">
                {JSON.stringify(event.properties)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
