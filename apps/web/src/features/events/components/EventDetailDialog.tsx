import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import type { StoredEvent } from "@/lib/api";

interface EventDetailDialogProps {
  event: StoredEvent | null;
  onClose: () => void;
}

export function EventDetailDialog({ event, onClose }: EventDetailDialogProps) {
  return (
    <Dialog open={event !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        {event && (
          <>
            <DialogHeader>
              <DialogTitle>{event.event}</DialogTitle>
              <DialogDescription>
                {event.userId} · received {new Date(event.receivedAt).toLocaleString()}
              </DialogDescription>
            </DialogHeader>
            <pre className="mt-4 max-h-96 overflow-auto rounded-md bg-stone-50 p-4 font-mono text-xs text-stone-800">
              {JSON.stringify(event, null, 2)}
            </pre>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
