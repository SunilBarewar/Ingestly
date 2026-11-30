import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { projectsQueryKey } from "@/features/dashboard/hooks/useProjects";
import { apiClient } from "@/lib/api";
import { ProjectFormDialog } from "./ProjectFormDialog";

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateProjectDialog({ open, onOpenChange }: CreateProjectDialogProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: apiClient.projects.create,
    onSuccess: async (response) => {
      // Wait for the list to include the new project so the page we navigate to can find it.
      await queryClient.invalidateQueries({ queryKey: projectsQueryKey });
      onOpenChange(false);
      navigate(`/project/${response.data.id}`);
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
      title="New project"
      description="Each project has its own events and API key."
      submitLabel="Create project"
      pending={mutation.isPending}
      error={mutation.error}
      onSubmit={({ name, description }) =>
        mutation.mutate({ name, ...(description && { description }) })
      }
    />
  );
}
