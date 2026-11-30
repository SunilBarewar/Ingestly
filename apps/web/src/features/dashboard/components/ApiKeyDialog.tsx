import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, RefreshCw, TriangleAlert } from "lucide-react";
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
import { projectsQueryKey } from "@/features/dashboard/hooks/useProjects";
import { apiClient, type ProjectData } from "@/lib/api";

interface ApiKeyDialogProps {
  project: ProjectData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApiKeyDialog({ project, open, onOpenChange }: ApiKeyDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>API key</DialogTitle>
          <DialogDescription>
            Authenticates events sent to <span className="font-medium">{project.name}</span>.
          </DialogDescription>
        </DialogHeader>
        <ApiKeyPanel project={project} />
      </DialogContent>
    </Dialog>
  );
}

// Only mounted while the dialog is open, so a freshly generated key is dropped when it closes.
function ApiKeyPanel({ project }: { project: ProjectData }) {
  const queryClient = useQueryClient();
  const [confirmingRotate, setConfirmingRotate] = useState(false);

  const mutation = useMutation({
    mutationFn: () => apiClient.projects.generateApiKey(project.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectsQueryKey }),
    onSettled: () => setConfirmingRotate(false),
  });

  const generated = mutation.data?.data;

  if (generated) {
    return <NewApiKey apiKey={generated.apiKey} />;
  }

  const errorMessage = mutation.isError && (
    <p className="mt-3 text-sm text-red-500">Couldn&apos;t generate a key. Please try again.</p>
  );

  if (!project.apiKeyId) {
    return (
      <>
        <p className="mt-5 text-sm text-stone-600">
          This project doesn&apos;t have an API key yet. Generate one to start sending events.
        </p>
        {errorMessage}
        <DialogFooter>
          <Button loading={mutation.isPending} onClick={() => mutation.mutate()}>
            Generate API key
          </Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <>
      <div className="mt-5 rounded-md border border-stone-200 bg-stone-50 px-3 py-2.5">
        <p className="text-xs text-stone-500">Key ID</p>
        <code className="font-mono text-sm text-stone-800">{project.apiKeyId}</code>
      </div>

      {confirmingRotate ? (
        <p className="mt-3 flex gap-2 text-sm text-amber-700">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          The current key stops working immediately. Anything still using it will be rejected.
        </p>
      ) : (
        <p className="mt-3 text-xs text-stone-500">
          The key itself is only shown when it&apos;s created. Rotating issues a new key and
          replaces this one.
        </p>
      )}
      {errorMessage}

      <DialogFooter>
        {confirmingRotate ? (
          <>
            <Button
              variant="ghost"
              disabled={mutation.isPending}
              onClick={() => setConfirmingRotate(false)}
            >
              Cancel
            </Button>
            <Button
              loading={mutation.isPending}
              className="bg-red-600 hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500"
              onClick={() => mutation.mutate()}
            >
              Yes, rotate key
            </Button>
          </>
        ) : (
          <Button variant="outline" onClick={() => setConfirmingRotate(true)}>
            <RefreshCw className="size-4" />
            Rotate key
          </Button>
        )}
      </DialogFooter>
    </>
  );
}

function NewApiKey({ apiKey }: { apiKey: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be unavailable (insecure context, denied permission); the key stays selectable.
    }
  }

  return (
    <>
      <div className="mt-5 flex items-center gap-2 rounded-md border border-stone-200 bg-stone-50 p-2 pl-3">
        <code className="min-w-0 flex-1 break-all font-mono text-xs text-stone-800">{apiKey}</code>
        <Button variant="outline" size="sm" onClick={copy}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <p className="mt-3 flex gap-2 text-sm text-amber-700">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
        Store this key now. It won&apos;t be shown again.
      </p>
      <DialogFooter>
        <DialogClose asChild>
          <Button>Done</Button>
        </DialogClose>
      </DialogFooter>
    </>
  );
}
