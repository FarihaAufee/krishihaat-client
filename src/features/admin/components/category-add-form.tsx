"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminCategoryRecord } from "@/lib/krishihaat-api";
import {
  MAX_CATEGORY_NAME_LENGTH,
  validateCategoryDisplayName,
} from "@/features/admin/validation";

type CategoryAddFormProps = {
  categories: AdminCategoryRecord[];
  disabled: boolean;
  onCreate: (displayName: string) => Promise<void>;
};

export function CategoryAddForm({
  categories,
  disabled,
  onCreate,
}: CategoryAddFormProps) {
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const busy = disabled || isSubmitting;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) {
      return;
    }

    const validationError = validateCategoryDisplayName(displayName, categories);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onCreate(displayName.trim());
      setDisplayName("");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to create the category. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="add-category-heading"
      className="rounded-xl border border-border bg-[#ebe9df]/70 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="add-category-heading"
          className="font-serif text-2xl tracking-[-0.02em] text-foreground"
        >
          Add a category
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          New categories are created active and become available for crop and
          harvest listings immediately.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start"
      >
        <div className="flex-1">
          <label htmlFor="new-category-name" className="sr-only">
            Category display name
          </label>
          <input
            id="new-category-name"
            name="displayName"
            type="text"
            value={displayName}
            maxLength={MAX_CATEGORY_NAME_LENGTH}
            disabled={busy}
            onChange={(event) => {
              setDisplayName(event.target.value);
              if (error) {
                setError(null);
              }
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "new-category-error" : undefined}
            placeholder="Enter category display name"
            className="h-10 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
          />
          {error && (
            <p
              id="new-category-error"
              role="alert"
              className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-destructive"
            >
              <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={busy}
          className="rounded-full sm:h-10"
        >
          <Plus size={16} aria-hidden="true" />
          {isSubmitting ? "Adding..." : "Add category"}
        </Button>
      </form>
    </section>
  );
}
