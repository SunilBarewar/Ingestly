import { useOutletContext } from "react-router-dom";

import type { ProjectOutletContext } from "./ProjectPage";

export function ProjectOverviewPage() {
  const { project } = useOutletContext<ProjectOutletContext>();

  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight text-stone-900">{project.name}</h1>
      {project.description && <p className="mt-1 text-sm text-stone-500">{project.description}</p>}
    </>
  );
}
