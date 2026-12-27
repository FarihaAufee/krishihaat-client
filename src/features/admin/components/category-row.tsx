"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AlertCircle, Check, Pencil, Power, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminCategoryRecord } from "@/lib/krishihaat-api";
import {
  MAX_CATEGORY_NAME_LENGTH,
  validateCategoryDisplayName,
} from "@/features/admin/validation";

type CategoryEditFormProps = {
  category: AdminCategoryRecord;
  categories: AdminCategoryRecord[];
  disabled: boolean;
  onCancel: () => void;
  onSave: (key: string, displayName: string) => Promise<void>;
};

function CategoryEditForm({
  category,
  categories,
  disabled,
  onCancel,
  onSave,
}: CategoryEditFormProps) {
  const [displayName, setDisplayName] = useState(category.displayName);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled || isSaving) {
      return;
    }

    const trimmed = displayName.trim();
    if (trimmed === category.displayName) {
      onCancel();
      return;
    }

    const validationError = validateCategoryDisplayName(
      displayName,
      categories,
      category.key,
    );
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await onSave(category.key, trimmed);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to update this category. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && !isSaving) {
      onCancel();
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <label htmlFor={`edit-${category.key}`} className="sr-only">
            Edit display name for {category.displayName}
          </label>
          <input
            id={`edit-${category.key}`}
            type="text"
            value={displayName}
            maxLength={MAX_CATEGORY_NAME_LENGTH}
            disabled={disabled || isSaving}
            onChange={(event) => {
              setDisplayName(event.target.value);
              if (error) {
                setError(null);
              }
            }}
            onKeyDown={handleKeyDown}
            ref={inputRef}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `edit-error-${category.key}` : undefined}
            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="submit"
            size="sm"
            disabled={disabled || isSaving}
            className="rounded-full"
          >
            <Check size={14} aria-hidden="true" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || isSaving}
            onClick={onCancel}
            className="rounded-full"
          >
            <X size={14} aria-hidden="true" />
            Cancel
          </Button>
        </div>
      </div>
      {error && (
        <p
          id={`edit-error-${category.key}`}
          role="alert"
          className="flex items-start gap-1.5 text-xs leading-5 text-destructive"
        >
          <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </form>
  );
}

type CategoryRowProps = {
  category: AdminCategoryRecord;
  categories: AdminCategoryRecord[];
  disabled: boolean;
  isEditing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: (key: string, displayName: string) => Promise<void>;
  onRequestToggle: (category: AdminCategoryRecord) => void;
};

export function CategoryRow({
  category,
  categories,
  disabled,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onRequestToggle,
}: CategoryRowProps) {
  if (isEditing) {
    return (
      <li className="px-5 py-4 sm:px-6">
        <CategoryEditForm
          key={category.key}
          category={category}
          categories={categories}
          disabled={disabled}
          onCancel={onCancelEdit}
          onSave={onSaveEdit}
        />
      </li>
    );
  }

  return (
    <li className="px-5 py-4 transition-colors hover:bg-muted/40 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="truncate text-sm font-semibold text-foreground">
              {category.displayName}
            </p>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                category.isActive
                  ? "border-[#82947a]/50 bg-[#82947a]/15 text-foreground"
                  : "border-border bg-muted text-muted-foreground"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  category.isActive ? "bg-[#4d744f]" : "bg-muted-foreground"
                }`}
                aria-hidden="true"
              />
              {category.isActive ? "Active" : "Inactive"}
            </span>
          </div>
          <p className="mt-1 truncate font-mono text-xs text-muted-foreground">
            {category.key}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={onStartEdit}
            className="rounded-full"
          >
            <Pencil size={14} aria-hidden="true" />
            Edit name
          </Button>
          <Button
            type="button"
            variant={category.isActive ? "destructive" : "secondary"}
            size="sm"
            disabled={disabled}
            onClick={() => onRequestToggle(category)}
            className="rounded-full"
          >
            <Power size={14} aria-hidden="true" />
            {category.isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      </div>
    </li>
  );
}
