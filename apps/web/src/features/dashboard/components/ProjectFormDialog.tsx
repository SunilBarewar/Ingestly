import { isAxiosError } from "axios";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

export interface ProjectFormValues {
  name: string;
  description: string;
}

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel: string;
  initial?: ProjectFormValues;
  pending: boolean;
  error: unknown;
  onSubmit: (values: ProjectFormValues) => void;
}

export function ProjectFormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  initial,
  pending,
  error,
  onSubmit,
}: ProjectFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <ProjectForm
          initial={initial}
          submitLabel={submitLabel}
          pending={pending}
          error={error}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}

type ProjectFormProps = Pick<
  ProjectFormDialogProps,
  "initial" | "submitLabel" | "pending" | "error" | "onSubmit"
>;

// Only mounted while the dialog is open, so the fields reset to `initial` on every open.
function ProjectForm({ initial, submitLabel, pending, error, onSubmit }: ProjectFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");

  const isConflict = isAxiosError(error) && error.response?.status === 409;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit({ name: name.trim(), description: description.trim() });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
      <Input
        label="Name"
        placeholder="My project"
        maxLength={255}
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={isConflict ? "A project with this name already exists" : undefined}
        required
      />
      <Textarea
        label="Description"
        placeholder="What is this project for? (optional)"
        maxLength={2000}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {Boolean(error) && !isConflict && (
        <p className="text-sm text-red-500">Something went wrong. Please try again.</p>
      )}

      <DialogFooter className="mt-2">
        <DialogClose asChild>
          <Button type="button" variant="ghost">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" loading={pending} disabled={name.trim().length === 0}>
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
