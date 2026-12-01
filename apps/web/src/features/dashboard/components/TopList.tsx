import { Link } from "react-router-dom";

interface TopListProps {
  title: string;
  items: { label: string; count: number; to: string }[];
}

/** Ranked rows with a bar scaled to the biggest count; each row links to the matching events. */
export function TopList({ title, items }: TopListProps) {
  const max = Math.max(...items.map((item) => item.count), 1);

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-4">
      <h2 className="text-sm font-medium text-stone-900">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-stone-400">Nothing yet.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-1">
          {items.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                className="group relative flex items-center justify-between gap-3 rounded px-2 py-1.5 text-sm"
              >
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 rounded bg-brand-50 transition-colors group-hover:bg-brand-100"
                  style={{ width: `${(item.count / max) * 100}%` }}
                />
                <span className="relative truncate text-stone-800">{item.label}</span>
                <span className="relative tabular-nums text-stone-500">
                  {item.count.toLocaleString()}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
