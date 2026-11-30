import { Link, useParams } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { DashboardHeader } from "@/features/dashboard/components/DashboardHeader";
import { PageMessage } from "@/features/dashboard/components/PageMessage";
import { PageSpinner } from "@/features/dashboard/components/PageSpinner";
import { useProjects } from "@/features/dashboard/hooks/useProjects";

export function ProjectPage() {
  const { projectId } = useParams();
  const { data: projects, isPending, isError, refetch } = useProjects();

  if (isPending) return <PageSpinner />;

  if (isError) {
    return (
      <PageMessage title="Couldn't load your projects" description="Check your connection and retry.">
        <Button onClick={() => refetch()}>Retry</Button>
      </PageMessage>
    );
  }

  const project = projects.find((p) => p.id === projectId);

  if (!project) {
    return (
      <PageMessage
        title="Project not found"
        description="It may have been removed, or it belongs to another account."
      >
        <Link
          to="/dashboard"
          className="text-sm font-medium text-brand-600 transition-colors hover:text-brand-700"
        >
          Go to your projects
        </Link>
      </PageMessage>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <DashboardHeader project={project} projects={projects} />
      <main className="flex-1 p-6">
        <h1 className="text-xl font-semibold tracking-tight text-stone-900">{project.name}</h1>
        {project.description && (
          <p className="mt-1 text-sm text-stone-500">{project.description}</p>
        )}
      </main>
    </div>
  );
}
