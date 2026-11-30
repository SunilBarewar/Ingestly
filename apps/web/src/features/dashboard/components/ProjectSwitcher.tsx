import { Check, ChevronsUpDown, Plus, Search, Settings, type LucideIcon } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import type { ProjectData } from "@/lib/api";
import { cn } from "@/lib/utils";
import { CreateProjectDialog } from "./CreateProjectDialog";
import { ProjectAvatar } from "./ProjectAvatar";
import { ProjectSettingsDialog } from "./ProjectSettingsDialog";

interface ProjectSwitcherProps {
  project: ProjectData;
  projects: ProjectData[];
}

export function ProjectSwitcher({ project, projects }: ProjectSwitcherProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const visibleProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? projects.filter((p) => p.name.toLowerCase().includes(needle)) : projects;
  }, [projects, query]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
  }

  function selectProject(id: string) {
    handleOpenChange(false);
    navigate(`/project/${id}`);
  }

  // The dialogs live outside the popover, so they survive it closing.
  function openDialog(open: (value: boolean) => void) {
    handleOpenChange(false);
    open(true);
  }

  return (
    <>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="flex h-10 cursor-pointer items-center gap-2 rounded-md bg-stone-100 pl-2 pr-2.5 text-sm font-medium text-stone-900 outline-none transition-colors hover:bg-stone-200/70 focus-visible:ring-2 focus-visible:ring-brand-500 data-[state=open]:bg-stone-200/70"
          >
            <ProjectAvatar name={project.name} />
            <span className="max-w-40 truncate sm:max-w-64">{project.name}</span>
            <ChevronsUpDown className="size-4 text-stone-400" />
          </button>
        </PopoverTrigger>

        <PopoverContent>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects"
              aria-label="Search projects"
              className="h-9 w-full rounded-md border border-stone-200 bg-stone-50 pl-8 pr-3 text-sm text-stone-900 outline-none transition-all placeholder:text-stone-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
            />
          </div>

          <p className="px-2 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
            Projects
          </p>
          <ul className="max-h-60 overflow-y-auto">
            {visibleProjects.map((p) => {
              const isCurrent = p.id === project.id;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-current={isCurrent ? "true" : undefined}
                    onClick={() => selectProject(p.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-stone-900 transition-colors hover:bg-stone-100",
                      isCurrent && "bg-stone-100",
                    )}
                  >
                    <Check
                      className={cn("size-4 shrink-0 text-stone-700", !isCurrent && "invisible")}
                    />
                    <ProjectAvatar name={p.name} />
                    <span className="truncate">{p.name}</span>
                  </button>
                </li>
              );
            })}
            {visibleProjects.length === 0 && (
              <li className="px-2 py-3 text-sm text-stone-500">No projects found</li>
            )}
          </ul>

          <div className="mt-1.5 border-t border-stone-200 pt-1.5">
            <MenuItem icon={Settings} onClick={() => openDialog(setSettingsOpen)}>
              Project settings
            </MenuItem>
            <MenuItem icon={Plus} onClick={() => openDialog(setCreateOpen)}>
              New project
            </MenuItem>
          </div>
        </PopoverContent>
      </Popover>

      <ProjectSettingsDialog
        project={project}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}

interface MenuItemProps {
  icon: LucideIcon;
  onClick: () => void;
  children: ReactNode;
}

function MenuItem({ icon: Icon, onClick, children }: MenuItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-stone-900 transition-colors hover:bg-stone-100"
    >
      <Icon className="size-4 shrink-0 text-stone-600" />
      {children}
    </button>
  );
}
