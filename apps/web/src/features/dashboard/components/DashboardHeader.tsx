import { KeyRound, LogOut } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { useAuth } from "@/features/auth/context/AuthContext";
import type { ProjectData } from "@/lib/api";
import { ApiKeyDialog } from "./ApiKeyDialog";
import { ProjectSwitcher } from "./ProjectSwitcher";
import { ProjectTabs } from "./ProjectTabs";

interface DashboardHeaderProps {
  project: ProjectData;
  projects: ProjectData[];
}

export function DashboardHeader({ project, projects }: DashboardHeaderProps) {
  const { signOut } = useAuth();
  const [apiKeyOpen, setApiKeyOpen] = useState(false);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-stone-200 bg-white px-4">
      <div className="flex items-center gap-4">
        <ProjectSwitcher project={project} projects={projects} />
        <ProjectTabs projectId={project.id} />
      </div>

      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="sm" onClick={() => setApiKeyOpen(true)}>
          <span className="relative">
            <KeyRound className="size-4" />
            {!project.apiKeyId && (
              <span
                aria-label="No API key yet"
                className="absolute -right-1 -top-1 size-2 rounded-full bg-orange-500 ring-2 ring-white"
              />
            )}
          </span>
          <span className="hidden sm:inline">API key</span>
        </Button>

        <Button variant="ghost" size="sm" onClick={() => signOut()}>
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Log out</span>
        </Button>
      </div>

      <ApiKeyDialog project={project} open={apiKeyOpen} onOpenChange={setApiKeyOpen} />
    </header>
  );
}
