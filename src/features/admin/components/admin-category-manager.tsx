"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Plus, RefreshCw, Tags } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/features/admin/admin-auth";
import type { CategoryFilter, CategoryListState } from "@/features/admin/types";
import {
  ApiRequestError,
  createAdminCategory,
  getAdminCategories,
  updateAdminCategory,
  type AdminCategoryRecord,
} from "@/lib/krishihaat-api";
import { CategoryAddForm } from "@/features/admin/components/category-add-form";
import { CategoryRow } from "@/features/admin/components/category-row";
import {
  ConfirmCategoryDialog,
  type CategoryToggleTarget,
} from "@/features/admin/components/confirm-category-dialog";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message.trim()
    ? error.message
    : "The request could not be completed. Please try again.";

export function AdminCategoryManager() {
  const { token, handleUnauthorized } = useAdminAuth();
  const [state, setState] = useState<CategoryListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [toggleTarget, setToggleTarget] = useState<CategoryToggleTarget | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const pendingActionRef = useRef<string | null>(null);

  const handleMutationError = useCallback(
    (error: unknown): string => {
      const message = getErrorMessage(error);
      if (
        error instanceof ApiRequestError &&
        (error.status === 401 || error.status === 403)
      ) {
        handleUnauthorized(message);
      } else {
        toast.error(message);
      }
      return message;
    },
    [handleUnauthorized],
  );

  const runExclusive = useCallback(
    async <T,>(actionId: string, action: () => Promise<T>): Promise<T> => {
      if (pendingActionRef.current) {
        throw new Error("Another category update is already in progress.");
      }

      pendingActionRef.current = actionId;
      setPendingAction(actionId);

      try {
        return await action();
      } finally {
        pendingActionRef.current = null;
        setPendingAction(null);
      }
    },
    [],
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    const controller = new AbortController();

    void getAdminCategories(token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", data });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        const unauthorized =
          error instanceof ApiRequestError &&
          (error.status === 401 || error.status === 403);

        if (unauthorized) {
          handleUnauthorized(getErrorMessage(error));
        }

        setState({
          status: "error",
          message: getErrorMessage(error),
          unauthorized,
        });
      });

    return () => controller.abort();
  }, [token, attempt, handleUnauthorized]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((currentAttempt) => currentAttempt + 1);
  }, []);

  const replaceCategory = (updated: AdminCategoryRecord) => {
    setState((current) =>
      current.status === "success"
        ? {
            ...current,
            data: current.data.map((category) =>
              category.key === updated.key ? updated : category,
            ),
          }
        : current,
    );
  };

  const handleCreate = async (displayName: string): Promise<void> => {
    if (!token) {
      return;
    }

    try {
      const created = await runExclusive("create", () =>
        createAdminCategory(token, displayName),
      );
      setState((current) =>
        current.status === "success"
          ? { ...current, data: [...current.data, created] }
          : current,
      );
      setFilter("all");
      toast.success("Category created", {
        description: `${created.displayName} is now active.`,
      });
    } catch (error) {
      throw new Error(handleMutationError(error));
    }
  };

  const handleSaveEdit = async (
    key: string,
    displayName: string,
  ): Promise<void> => {
    if (!token) {
      return;
    }

    try {
      const updated = await runExclusive(`edit:${key}`, () =>
        updateAdminCategory(token, key, { displayName }),
      );
      replaceCategory(updated);
      setEditingKey(null);
      toast.success("Category name updated", {
        description: updated.displayName,
      });
    } catch (error) {
      throw new Error(handleMutationError(error));
    }
  };

  const handleConfirmToggle = async () => {
    if (!token || !toggleTarget) {
      return;
    }

    const { category, nextActive } = toggleTarget;

    try {
      const updated = await runExclusive(`toggle:${category.key}`, () =>
        updateAdminCategory(token, category.key, { isActive: nextActive }),
      );
      replaceCategory(updated);
      setToggleTarget(null);
      setToggleError(null);
      toast.success(
        nextActive ? "Category activated" : "Category deactivated",
        { description: updated.displayName },
      );
    } catch (error) {
      setToggleError(handleMutationError(error));
    }
  };

  const openToggleDialog = (category: AdminCategoryRecord) => {
    setToggleError(null);
    setToggleTarget({ category, nextActive: !category.isActive });
  };

  const categories = state.status === "success" ? state.data : [];
  const activeCount = categories.filter((category) => category.isActive).length;
  const inactiveCount = categories.length - activeCount;
  const visibleCategories = categories.filter((category) =>
    filter === "all" ? true : filter === "active" ? category.isActive : !category.isActive,
  );
  const busy = pendingAction !== null;

  const focusAddForm = () => {
    document.getElementById("new-category-name")?.focus();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Catalog management
          </p>
          <h1 className="font-serif text-4xl leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl">
            Categories.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Add categories, refine display names, and control which ones are
            active across the KrishiHaat marketplace.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy || state.status === "loading"}
          onClick={retry}
          className="w-fit rounded-full"
        >
          <RefreshCw size={14} aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {state.status === "success" && (
        <div className="flex flex-wrap items-center gap-3" role="status">
          <span className="rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-medium text-foreground">
            Total: {categories.length}
          </span>
          <span className="rounded-full border border-[#82947a]/50 bg-[#82947a]/15 px-3.5 py-1.5 text-xs font-medium text-foreground">
            Active: {activeCount}
          </span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
            Inactive: {inactiveCount}
          </span>
        </div>
      )}

      <CategoryAddForm
        categories={categories}
        disabled={busy || state.status !== "success"}
        onCreate={handleCreate}
      />

      <section aria-labelledby="category-list-heading" className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="category-list-heading"
            className="font-serif text-2xl tracking-[-0.02em] text-foreground"
          >
            All categories
          </h2>

          {state.status === "success" && categories.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-2"
              aria-label="Filter categories by status"
            >
              {(
                [
                  { value: "all", label: "All", count: categories.length },
                  { value: "active", label: "Active", count: activeCount },
                  { value: "inactive", label: "Inactive", count: inactiveCount },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={filter === option.value}
                  disabled={busy}
                  onClick={() => {
                    setFilter(option.value);
                    setEditingKey(null);
                  }}
                  className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] disabled:opacity-50 ${
                    filter === option.value
                      ? "border-[#14251d] bg-[#14251d] text-[#f3f0e6]"
                      : "border-border text-foreground hover:bg-muted"
                  }`}
                >
                  {option.label} ({option.count})
                </button>
              ))}
            </div>
          )}
        </div>

        {state.status === "loading" && (
          <div
            aria-busy="true"
            aria-live="polite"
            className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background"
          >
            <span className="sr-only">Loading categories</span>
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-2">
                  <div className="h-5 w-44 animate-pulse rounded bg-muted" />
                  <div className="h-3.5 w-56 animate-pulse rounded bg-muted/70" />
                </div>
                <div className="flex gap-2">
                  <div className="h-8 w-24 animate-pulse rounded-full bg-muted" />
                  <div className="h-8 w-28 animate-pulse rounded-full bg-muted" />
                </div>
              </div>
            ))}
          </div>
        )}

        {state.status === "error" && (
          <div
            role="alert"
            className="rounded-xl border border-border bg-background px-6 py-8"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <div>
                <p className="font-serif text-2xl text-foreground">
                  Categories could not be loaded.
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {state.message}
                </p>
                {state.unauthorized && (
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Sign in with an administrator account to continue.
                  </p>
                )}
                <Button
                  type="button"
                  size="lg"
                  disabled={busy}
                  onClick={retry}
                  className="mt-5 rounded-full"
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  Try again
                </Button>
              </div>
            </div>
          </div>
        )}

        {state.status === "success" && categories.length === 0 && (
          <div
            role="status"
            className="flex flex-col items-start rounded-xl border border-border bg-[#ebe9df]/70 px-6 py-10"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-background text-foreground">
              <Tags size={19} aria-hidden="true" />
            </span>
            <p className="mt-5 font-serif text-2xl text-foreground">
              No categories yet.
            </p>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              The category catalog is empty. Add a category above to start
              organizing crops and harvest batches.
            </p>
            <Button
              type="button"
              size="lg"
              disabled={busy}
              onClick={focusAddForm}
              className="mt-5 rounded-full"
            >
              <Plus size={16} aria-hidden="true" />
              Add your first category
            </Button>
          </div>
        )}

        {state.status === "success" && categories.length > 0 && (
          <>
            {visibleCategories.length > 0 ? (
              <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
                {visibleCategories.map((category) => (
                  <CategoryRow
                    key={category.key}
                    category={category}
                    categories={categories}
                    disabled={busy}
                    isEditing={editingKey === category.key}
                    onStartEdit={() => setEditingKey(category.key)}
                    onCancelEdit={() => setEditingKey(null)}
                    onSaveEdit={handleSaveEdit}
                    onRequestToggle={openToggleDialog}
                  />
                ))}
              </ul>
            ) : (
              <div
                role="status"
                className="rounded-xl border border-border bg-background px-6 py-9"
              >
                <p className="font-serif text-xl text-foreground">
                  No {filter} categories.
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Try switching the filter to see other categories in the
                  catalog.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFilter("all")}
                  className="mt-4 rounded-full"
                >
                  Show all categories
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <ConfirmCategoryDialog
        target={toggleTarget}
        isPending={busy}
        error={toggleError}
        onCancel={() => {
          if (!busy) {
            setToggleTarget(null);
            setToggleError(null);
          }
        }}
        onConfirm={() => void handleConfirmToggle()}
      />
    </div>
  );
}
