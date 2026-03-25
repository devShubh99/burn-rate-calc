"use client";
import { CheckCircleIcon, AlertCircleIcon, Loader2Icon } from "lucide-react";

type Props = {
  status: "idle" | "saving" | "saved" | "error";
  lastSavedAt: Date | null;
  onRetry?: () => void;
};

export function AutoSaveIndicator({ status, lastSavedAt, onRetry }: Props) {
  if (status === "idle") return null;

  return (
    <div className="flex items-center gap-2 text-sm font-mono">
      {status === "saving" && (
        <>
          <Loader2Icon size={14} className="animate-spin text-[var(--text-muted)]" />
          <span className="text-[var(--text-muted)]">Saving...</span>
        </>
      )}
      {status === "saved" && (
        <>
          <CheckCircleIcon size={14} className="text-[var(--green)]" />
          <span className="text-[var(--green)]">Saved just now</span>
        </>
      )}
      {status === "error" && (
        <>
          <AlertCircleIcon size={14} className="text-[var(--red)]" />
          <span className="text-[var(--red)]">Save failed</span>
          {onRetry && (
            <button
              onClick={onRetry}
              className="underline text-[var(--red)] hover:text-[var(--text-primary)]"
            >
              Retry
            </button>
          )}
        </>
      )}
    </div>
  );
}
