"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { AlertCircle, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminCategoryRecord } from "@/lib/krishihaat-api";

export type CategoryToggleTarget = {
  category: AdminCategoryRecord;
  nextActive: boolean;
};

type ConfirmCategoryDialogProps = {
  target: CategoryToggleTarget | null;
  isPending: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmCategoryDialog({
  target,
  isPending,
  error,
  onCancel,
  onConfirm,
}: ConfirmCategoryDialogProps) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!target) {
      return;
    }

    confirmRef.current?.focus();

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [target, isPending, onCancel]);

  if (!target) {
    return null;
  }

  const { category, nextActive } = target;
  const actionLabel = nextActive ? "Activate" : "Deactivate";
  const pendingLabel = nextActive ? "Activating..." : "Deactivating...";

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !isPending) {
      onCancel();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14251d]/60 px-5 py-8"
      onMouseDown={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-category-title"
        aria-describedby="confirm-category-description"
        className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-[0_24px_80px_-30px_rgba(20,37,29,0.6)] sm:p-7"
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-muted text-foreground">
          <Power size={18} aria-hidden="true" />
        </span>

        <h2
          id="confirm-category-title"
          className="mt-5 font-serif text-2xl tracking-[-0.02em] text-foreground"
        >
          {actionLabel} &ldquo;{category.displayName}&rdquo;?
        </h2>
        <p
          id="confirm-category-description"
          className="mt-3 text-sm leading-6 text-muted-foreground"
        >
          {nextActive
            ? "This category will be active again and available for new crop and harvest listings."
            : "This category will be hidden from new crop and harvest listings. Existing listings linked to it will remain unchanged."}
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm leading-6 text-destructive"
          >
            <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isPending}
            onClick={onCancel}
            className="rounded-full"
          >
            Cancel
          </Button>
          <Button
            ref={confirmRef}
            type="button"
            variant={nextActive ? "default" : "destructive"}
            size="lg"
            disabled={isPending}
            onClick={onConfirm}
            className="rounded-full"
          >
            {isPending ? pendingLabel : `${actionLabel} category`}
          </Button>
        </div>
      </div>
    </div>
  );
}
