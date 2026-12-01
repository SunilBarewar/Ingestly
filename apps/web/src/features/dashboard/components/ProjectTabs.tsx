import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";

const tabs = [
  { label: "Overview", to: "", end: true },
  { label: "Events", to: "events", end: false },
];

export function ProjectTabs({ projectId }: { projectId: string }) {
  return (
    <nav className="flex items-center gap-1" aria-label="Project">
      {tabs.map((tab) => (
        <NavLink
          key={tab.label}
          to={`/project/${projectId}${tab.to ? `/${tab.to}` : ""}`}
          end={tab.end}
          className={({ isActive }) =>
            cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-stone-100 text-stone-900"
                : "text-stone-500 hover:bg-stone-50 hover:text-stone-900",
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
