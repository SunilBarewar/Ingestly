import { useState } from "react";
import { Navigate } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { useAuth } from "@/features/auth/context/AuthContext";
import { CreateProjectDialog } from "@/features/dashboard/components/CreateProjectDialog";
import { PageMessage } from "@/features/dashboard/components/PageMessage";
import { PageSpinner } from "@/features/dashboard/components/PageSpinner";
import { useProjects } from "@/features/dashboard/hooks/useProjects";

/** Entry point after sign-in: jumps to the account's default project. */
export function DashboardPage() {
  const { signOut } = useAuth();
  const { data: projects, isPending, isError, refetch } = useProjects();
  const [createOpen, setCreateOpen] = useState(false);

  if (isPending) return <PageSpinner />;

  if (isError) {
    return (
      <PageMessage
        title="Couldn't load your projects"
        description="Check your connection and retry."
      >
        <Button onClick={() => refetch()}>Retry</Button>
      </PageMessage>
    );
  }

  const [defaultProject] = projects;

  if (defaultProject) {
    return <Navigate to={`/project/${defaultProject.id}`} replace />;
  }

  // New accounts get a default project on signup, so this only covers accounts that predate that.
  return (
    <PageMessage
      title="Create your first project"
      description="Projects keep events and API keys separate."
    >
      <Button onClick={() => setCreateOpen(true)}>New project</Button>
      <Button variant="ghost" onClick={() => signOut()}>
        Log out
      </Button>
      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />
    </PageMessage>
  );
}
