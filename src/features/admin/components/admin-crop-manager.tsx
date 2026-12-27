"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AlertCircle, Pencil, Plus, Power, RefreshCw, Search, Sprout, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/features/admin/admin-auth";
import type { CropFilter, CropListState } from "@/features/admin/types";
import {
  MAX_CROP_DESCRIPTION_LENGTH,
  MAX_CROP_IMAGE_LENGTH,
  MAX_CROP_NAME_LENGTH,
  MAX_CROP_SEASON_LENGTH,
  validateCropForm,
  type CropFormErrors,
  type CropFormValues,
} from "@/features/admin/validation";
import {
  ApiRequestError,
  createAdminCrop,
  deactivateAdminCrop,
  deleteAdminCrop,
  getAdminCategories,
  getAdminCrops,
  getBackendImageUrl,
  updateAdminCrop,
  type AdminCategoryRecord,
  type CropApiRecord,
} from "@/lib/krishihaat-api";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message.trim()
    ? error.message
    : "The request could not be completed. Please try again.";

const emptyForm = (): CropFormValues => ({
  name: "",
  category: "",
  image: "",
  season: "",
  description: "",
  isActive: true,
});

const toFormValues = (crop: CropApiRecord): CropFormValues => ({
  name: crop.name,
  category: crop.category,
  image: crop.image ?? "",
  season: crop.season ?? "",
  description: crop.description ?? "",
  isActive: crop.isActive,
});

const toPayload = (values: CropFormValues) => ({
  name: values.name.trim(),
  category: values.category.trim(),
  image: values.image.trim(),
  season: values.season.trim(),
  description: values.description.trim(),
  isActive: values.isActive,
});

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-destructive">
      <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

function CropFields({
  idPrefix,
  values,
  errors,
  categories,
  disabled,
  onChange,
  includeActiveToggle,
}: {
  idPrefix: string;
  values: CropFormValues;
  errors: CropFormErrors;
  categories: AdminCategoryRecord[];
  disabled: boolean;
  onChange: (next: CropFormValues) => void;
  includeActiveToggle: boolean;
}) {
  const activeCategories = categories.filter((c) => c.isActive);
  const currentMissing =
    values.category &&
    !activeCategories.some((c) => c.displayName === values.category);
  const options = currentMissing
    ? [{ key: "__current__", displayName: values.category, isActive: false }, ...activeCategories]
    : activeCategories;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={`${idPrefix}-name`} className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Name</label>
        <input id={`${idPrefix}-name`} value={values.name} maxLength={MAX_CROP_NAME_LENGTH} disabled={disabled}
          onChange={(e) => onChange({ ...values, name: e.target.value })}
          aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${idPrefix}-name-error` : undefined}
          className="mt-2 h-10 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-invalid:border-destructive" />
        <FieldError id={`${idPrefix}-name-error`} message={errors.name} />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-category`} className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Category</label>
        <select id={`${idPrefix}-category`} value={values.category} disabled={disabled}
          onChange={(e) => onChange({ ...values, category: e.target.value })}
          aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? `${idPrefix}-category-error` : undefined}
          className="mt-2 h-10 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-invalid:border-destructive">
          <option value="">Select an active category</option>
          {options.map((c) => (
            <option key={c.key} value={c.displayName}>{c.displayName}{!c.isActive ? " (inactive)" : ""}</option>
          ))}
        </select>
        <FieldError id={`${idPrefix}-category-error`} message={errors.category} />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-season`} className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Season (optional)</label>
        <input id={`${idPrefix}-season`} value={values.season} maxLength={MAX_CROP_SEASON_LENGTH} disabled={disabled}
          onChange={(e) => onChange({ ...values, season: e.target.value })}
          aria-invalid={Boolean(errors.season)} aria-describedby={errors.season ? `${idPrefix}-season-error` : undefined}
          className="mt-2 h-10 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-invalid:border-destructive" />
        <FieldError id={`${idPrefix}-season-error`} message={errors.season} />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-image`} className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Image URL (optional)</label>
        <input id={`${idPrefix}-image`} value={values.image} maxLength={MAX_CROP_IMAGE_LENGTH} disabled={disabled}
          onChange={(e) => onChange({ ...values, image: e.target.value })}
          aria-invalid={Boolean(errors.image)} aria-describedby={errors.image ? `${idPrefix}-image-error` : undefined}
          placeholder="https://..."
          className="mt-2 h-10 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-invalid:border-destructive" />
        <FieldError id={`${idPrefix}-image-error`} message={errors.image} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-description`} className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Description (optional)</label>
        <textarea id={`${idPrefix}-description`} value={values.description} maxLength={MAX_CROP_DESCRIPTION_LENGTH} disabled={disabled} rows={3}
          onChange={(e) => onChange({ ...values, description: e.target.value })}
          aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? `${idPrefix}-description-error` : undefined}
          className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-invalid:border-destructive" />
        <FieldError id={`${idPrefix}-description-error`} message={errors.description} />
      </div>
      {includeActiveToggle && (
        <label className="flex items-center gap-2.5 text-sm text-foreground sm:col-span-2">
          <input type="checkbox" checked={values.isActive} disabled={disabled}
            onChange={(e) => onChange({ ...values, isActive: e.target.checked })}
            className="size-4 rounded border-input accent-[#14251d]" />
          Active (available for listings)
        </label>
      )}
    </div>
  );
}
export function AdminCropManager() {
  const { token, handleUnauthorized } = useAdminAuth();
  const [state, setState] = useState<CropListState>({ status: "loading" });
  const [categories, setCategories] = useState<AdminCategoryRecord[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState<CropFilter>("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<CropApiRecord | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const pendingActionRef = useRef<string | null>(null);

  const [createValues, setCreateValues] = useState<CropFormValues>(emptyForm());
  const [createErrors, setCreateErrors] = useState<CropFormErrors>({});
  const [editValues, setEditValues] = useState<CropFormValues>(emptyForm());
  const [editErrors, setEditErrors] = useState<CropFormErrors>({});

  const handleMutationError = useCallback((error: unknown): string => {
    const message = getErrorMessage(error);
    if (error instanceof ApiRequestError && (error.status === 401 || error.status === 403)) {
      handleUnauthorized(message);
    } else {
      toast.error(message);
    }
    return message;
  }, [handleUnauthorized]);

  const runExclusive = useCallback(async <T,>(actionId: string, action: () => Promise<T>): Promise<T> => {
    if (pendingActionRef.current) throw new Error("Another crop update is already in progress.");
    pendingActionRef.current = actionId;
    setPendingAction(actionId);
    try { return await action(); } finally { pendingActionRef.current = null; setPendingAction(null); }
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    Promise.all([getAdminCrops(token, controller.signal), getAdminCategories(token, controller.signal)])
      .then(([crops, cats]) => {
        if (controller.signal.aborted) return;
        setState({ status: "success", data: crops });
        setCategories(cats);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const unauthorized = error instanceof ApiRequestError && (error.status === 401 || error.status === 403);
        if (unauthorized) handleUnauthorized(getErrorMessage(error));
        setState({ status: "error", message: getErrorMessage(error), unauthorized });
      });
    return () => controller.abort();
  }, [token, attempt, handleUnauthorized]);

  const retry = useCallback(() => { setState({ status: "loading" }); setAttempt((c) => c + 1); }, []);
  const crops = useMemo(() => (state.status === "success" ? state.data : []), [state]);
  const busy = pendingAction !== null;

  const visibleCrops = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return crops.filter((crop) => {
      if (filter === "active" && !crop.isActive) return false;
      if (filter === "inactive" && crop.isActive) return false;
      if (!q) return true;
      return [crop.name, crop.category, crop.season ?? "", crop.description ?? ""]
        .some((v) => v.toLocaleLowerCase().includes(q));
    });
  }, [crops, filter, query]);

  const activeCount = crops.filter((c) => c.isActive).length;
  const inactiveCount = crops.length - activeCount;

  const replaceCrop = (updated: CropApiRecord) => {
    setState((current) => current.status === "success"
      ? { ...current, data: current.data.map((c) => (c.id === updated.id ? updated : c)) }
      : current);
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || busy) return;
    const errors = validateCropForm(createValues, crops, categories);
    setCreateErrors(errors);
    if (Object.keys(errors).length > 0) return;
    try {
      const created = await runExclusive("create", () => createAdminCrop(token, toPayload(createValues)));
      setState((current) => current.status === "success" ? { ...current, data: [created, ...current.data] } : current);
      setCreateValues(emptyForm());
      setCreateErrors({});
      toast.success("Crop created", { description: created.name });
    } catch (error) { handleMutationError(error); }
  };

  const startEdit = (crop: CropApiRecord) => { setEditingId(crop.id); setEditValues(toFormValues(crop)); setEditErrors({}); };

  const handleSaveEdit = async (crop: CropApiRecord) => {
    if (!token || busy) return;
    const errors = validateCropForm(editValues, crops, categories, crop.id);
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) return;
    try {
      const updated = await runExclusive(`edit:${crop.id}`, () => updateAdminCrop(token, crop.id, toPayload(editValues)));
      replaceCrop(updated);
      setEditingId(null);
      toast.success("Crop updated", { description: updated.name });
    } catch (error) { handleMutationError(error); }
  };

  const handleToggleActive = async (crop: CropApiRecord) => {
    if (!token || busy) return;
    try {
      const updated = await runExclusive(`toggle:${crop.id}`, () =>
        crop.isActive
          ? deactivateAdminCrop(token, crop.id)
          : updateAdminCrop(token, crop.id, { isActive: true }),
      );
      replaceCrop(updated);
      toast.success(updated.isActive ? "Crop activated" : "Crop deactivated", { description: updated.name });
    } catch (error) { handleMutationError(error); }
  };

  const handleDelete = async () => {
    if (!token || !confirmDelete || busy) return;
    try {
      await runExclusive(`delete:${confirmDelete.id}`, () => deleteAdminCrop(token, confirmDelete.id));
      setState((current) => current.status === "success"
        ? { ...current, data: current.data.filter((c) => c.id !== confirmDelete.id) }
        : current);
      toast.success("Crop deleted", { description: confirmDelete.name });
      setConfirmDelete(null);
      setDeleteError(null);
    } catch (error) { setDeleteError(handleMutationError(error)); }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Catalog management</p>
          <h1 className="font-serif text-4xl leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl">Crops.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Create and maintain the crops available to harvest batches across KrishiHaat.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={busy || state.status === "loading"} onClick={retry} className="w-fit rounded-full">
          <RefreshCw size={14} aria-hidden="true" />Refresh
        </Button>
      </div>

      {state.status === "success" && (
        <div className="flex flex-wrap items-center gap-3" role="status">
          <span className="rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-medium text-foreground">Total: {crops.length}</span>
          <span className="rounded-full border border-[#82947a]/50 bg-[#82947a]/15 px-3.5 py-1.5 text-xs font-medium text-foreground">Active: {activeCount}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Inactive: {inactiveCount}</span>
        </div>
      )}

      <section aria-labelledby="add-crop-heading" className="rounded-xl border border-border bg-[#ebe9df]/70 p-5 sm:p-6">
        <h2 id="add-crop-heading" className="font-serif text-2xl tracking-[-0.02em] text-foreground">Add a crop</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">New crops use an active catalog category. You can deactivate or edit them later.</p>
        <form onSubmit={handleCreate} noValidate className="mt-5 space-y-4">
          <CropFields idPrefix="create-crop" values={createValues} errors={createErrors} categories={categories} disabled={busy || state.status !== "success"} onChange={(v) => { setCreateValues(v); setCreateErrors({}); }} includeActiveToggle />
          <Button type="submit" size="lg" disabled={busy || state.status !== "success"} className="rounded-full">
            <Plus size={16} aria-hidden="true" />{pendingAction === "create" ? "Adding..." : "Add crop"}
          </Button>
        </form>
      </section>

      <section aria-labelledby="crop-list-heading" className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="crop-list-heading" className="font-serif text-2xl tracking-[-0.02em] text-foreground">All crops</h2>
            <p className="mt-1 text-xs text-muted-foreground">Search and filter the catalog. Edits save to the backend.</p>
          </div>
          {state.status === "success" && crops.length > 0 && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative block">
                <span className="sr-only">Search crops</span>
                <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, category..."
                  className="h-9 w-full rounded-full border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-64" />
              </label>
              <div className="flex flex-wrap items-center gap-2" aria-label="Filter crops by status">
                {(["all", "active", "inactive"] as const).map((value) => {
                  const count = value === "all" ? crops.length : value === "active" ? activeCount : inactiveCount;
                  const label = value[0].toUpperCase() + value.slice(1);
                  return (
                    <button key={value} type="button" aria-pressed={filter === value} disabled={busy}
                      onClick={() => { setFilter(value); setEditingId(null); }}
                      className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] disabled:opacity-50 ${filter === value ? "border-[#82947a] bg-[#82947a]/15 text-foreground" : "border-border bg-background text-muted-foreground hover:text-foreground"}}`}>
                      {label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        {state.status === "loading" && (
          <div aria-busy="true" aria-live="polite" className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
            <span className="sr-only">Loading crops</span>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} aria-hidden="true" className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-4">
                  <div className="h-16 w-16 animate-pulse rounded-lg bg-muted" />
                  <div className="space-y-2">
                    <div className="h-5 w-44 animate-pulse rounded bg-muted" />
                    <div className="h-3.5 w-64 animate-pulse rounded bg-muted/70" />
                    <div className="h-3.5 w-40 animate-pulse rounded bg-muted/70" />
                  </div>
                </div>
                <div className="flex gap-2"><div className="h-8 w-20 animate-pulse rounded-full bg-muted" /><div className="h-8 w-24 animate-pulse rounded-full bg-muted" /></div>
              </div>
            ))}
          </div>
        )}

        {state.status === "error" && (
          <div role="alert" className="rounded-xl border border-border bg-background px-6 py-8">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="mt-0.5 shrink-0 text-destructive" aria-hidden="true" />
              <div>
                <p className="font-serif text-2xl text-foreground">Crops could not be loaded.</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{state.message}</p>
                {state.unauthorized && <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in with an administrator account to continue.</p>}
                <Button type="button" size="lg" disabled={busy} onClick={retry} className="mt-5 rounded-full"><RefreshCw size={14} aria-hidden="true" />Try again</Button>
              </div>
            </div>
          </div>
        )}

        {state.status === "success" && crops.length === 0 && (
          <div role="status" className="flex flex-col items-start rounded-xl border border-border bg-[#ebe9df]/70 px-6 py-10">
            <span className="flex size-11 items-center justify-center rounded-full bg-background text-foreground"><Sprout size={19} aria-hidden="true" /></span>
            <p className="mt-5 font-serif text-2xl text-foreground">No crops yet.</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">The crop catalog is empty. Add a crop above to make it available for harvest batches.</p>
          </div>
        )}

        {state.status === "success" && crops.length > 0 && visibleCrops.length === 0 && (
          <div role="status" className="rounded-xl border border-border bg-background px-6 py-9">
            <p className="font-serif text-xl text-foreground">No crops match.</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Try a different search or filter.</p>
            <Button type="button" variant="outline" size="sm" onClick={() => { setQuery(""); setFilter("all"); }} className="mt-4 rounded-full">Clear filters</Button>
          </div>
        )}

        {state.status === "success" && visibleCrops.length > 0 && (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
            {visibleCrops.map((crop) => {
              const imageUrl = getBackendImageUrl(crop.image);
              const isEditing = editingId === crop.id;
              return (
                <li key={crop.id} className="px-5 py-5 sm:px-6">
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-serif text-xl text-foreground">Edit crop</p>
                        <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setEditingId(null)} className="rounded-full"><X size={14} aria-hidden="true" />Cancel</Button>
                      </div>
                      <CropFields idPrefix={`edit-${crop.id}`} values={editValues} errors={editErrors} categories={categories} disabled={busy} onChange={(v) => { setEditValues(v); setEditErrors({}); }} includeActiveToggle />
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" size="sm" disabled={busy} onClick={() => void handleSaveEdit(crop)} className="rounded-full">{pendingAction === `edit:${crop.id}` ? "Saving..." : "Save changes"}</Button>
                        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setEditingId(null)} className="rounded-full">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex min-w-0 gap-4">
                        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-[#ebe9df] text-muted-foreground">
                          {imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={imageUrl} alt={crop.name} className="h-full w-full object-cover" />
                          ) : (
                            <Sprout size={22} aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <p className="truncate text-sm font-semibold text-foreground">{crop.name}</p>
                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${crop.isActive ? "border-[#82947a]/50 bg-[#82947a]/15 text-foreground" : "border-border bg-muted text-muted-foreground"}}`}>
                              <span className={`size-1.5 rounded-full ${crop.isActive ? "bg-[#4d744f]" : "bg-muted-foreground"}`} aria-hidden="true" />
                              {crop.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            <span className="font-medium text-foreground/80">{crop.category}</span>
                            {crop.season ? <> <span aria-hidden="true">�</span> Season: {crop.season}</> : null}
                          </p>
                          {crop.description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{crop.description}</p> : <p className="mt-2 text-sm text-muted-foreground">No description.</p>}
                          <p className="mt-2 truncate font-mono text-[11px] text-muted-foreground" title={crop.id}>
                            ID: {crop.id} � Added: {new Date(crop.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => startEdit(crop)} className="rounded-full">
                          <Pencil size={14} aria-hidden="true" />Edit
                        </Button>
                        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void handleToggleActive(crop)} className="rounded-full">
                          <Power size={14} aria-hidden="true" />{crop.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => { setDeleteError(null); setConfirmDelete(crop); }} className="rounded-full border-destructive/40 text-destructive hover:bg-destructive/10">
                          <Trash2 size={14} aria-hidden="true" />Delete
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" role="dialog" aria-modal="true" aria-labelledby="delete-crop-title">
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-lg">
            <h2 id="delete-crop-title" className="font-serif text-2xl text-foreground">Delete crop?</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This permanently deletes <span className="font-medium text-foreground">{confirmDelete.name}</span>. Crops referenced by batches cannot be deleted.
            </p>
            {deleteError && <p role="alert" className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{deleteError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => { if (!busy) { setConfirmDelete(null); setDeleteError(null); } }} className="rounded-full">Cancel</Button>
              <Button type="button" size="sm" disabled={busy} onClick={() => void handleDelete()} className="rounded-full bg-destructive text-white hover:bg-destructive/90">
                {pendingAction === `delete:${confirmDelete.id}` ? "Deleting..." : "Delete crop"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

