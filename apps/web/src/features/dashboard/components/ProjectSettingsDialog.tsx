import { useMutation, useQueryClient } from "@tanstack/react-query";

import { projectsQueryKey } from "@/features/dashboard/hooks/useProjects";
import { apiClient, type ProjectData } from "@/lib/api";
import { ProjectFormDialog } from "./ProjectFormDialog";

interface ProjectSettingsDialogProps {
  project: ProjectData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProjectSettingsDialog({ project, open, onOpenChange }: ProjectSettingsDialogProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (values: { name: string; description: string }) =>
      apiClient.projects.update(project.id, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectsQueryKey });
      onOpenChange(false);
    },
  });

  function handleOpenChange(next: boolean) {
    if (!next) mutation.reset();
    onOpenChange(next);
  }

  return (
    <ProjectFormDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Project settings"
      description="Rename this project or change its description."
      submitLabel="Save changes"
      initial={{ name: project.name, description: project.description ?? "" }}
      pending={mutation.isPending}
      error={mutation.error}
      onSubmit={(values) => mutation.mutate(values)}
    />
  );
}
