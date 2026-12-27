"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Calendar, MapPin, Package, RefreshCw, Search, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/features/admin/admin-auth";
import { BATCH_STATUS_LABELS, formatCurrency, formatDateTime, formatNumber } from "@/features/admin/overview-format";
import type { BatchListState, BatchStatusFilter } from "@/features/admin/types";
import { ApiRequestError, getAdminBatches } from "@/lib/krishihaat-api";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message.trim()
    ? error.message
    : "The request could not be completed. Please try again.";

const formatDate = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

const statusPill = (status: string) => {
  switch (status) {
    case "open":
      return "border-[#82947a]/50 bg-[#82947a]/15 text-foreground";
    case "dispatched":
      return "border-[#5c7c6b]/40 bg-[#5c7c6b]/10 text-foreground";
    case "delivered":
      return "border-[#14251d]/30 bg-[#14251d]/10 text-foreground";
    case "cancelled":
      return "border-border bg-muted text-muted-foreground";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
};

export function AdminBatchManager() {
  const { token, handleUnauthorized } = useAdminAuth();
  const [state, setState] = useState<BatchListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [statusFilter, setStatusFilter] = useState<BatchStatusFilter>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    void getAdminBatches(token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: "success", data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const unauthorized =
          error instanceof ApiRequestError && (error.status === 401 || error.status === 403);
        if (unauthorized) handleUnauthorized(getErrorMessage(error));
        setState({ status: "error", message: getErrorMessage(error), unauthorized });
      });
    return () => controller.abort();
  }, [token, attempt, handleUnauthorized]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((c) => c + 1);
  }, []);

  const batches = useMemo(() => (state.status === "success" ? state.data : []), [state]);
  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return batches.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return [b.title, b.cropName, b.category, b.district, b.operatorName, b.operatorEmail, b.farmName, b.status]
        .some((v) => v.toLocaleLowerCase().includes(q));
    });
  }, [batches, statusFilter, query]);

  const counts = useMemo(() => ({
    open: batches.filter((b) => b.status === "open").length,
    dispatched: batches.filter((b) => b.status === "dispatched").length,
    delivered: batches.filter((b) => b.status === "delivered").length,
    cancelled: batches.filter((b) => b.status === "cancelled").length,
  }), [batches]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Marketplace operations</p>
          <h1 className="font-serif text-4xl leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl">Batches.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Monitor harvest batches across the marketplace, including operator, pricing, availability, and status.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={state.status === "loading"} onClick={retry} className="w-fit rounded-full">
          <RefreshCw size={14} aria-hidden="true" />Refresh
        </Button>
      </div>

      {state.status === "success" && (
        <div className="flex flex-wrap items-center gap-3" role="status">
          <span className="rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-medium text-foreground">Total: {batches.length}</span>
          <span className="rounded-full border border-[#82947a]/50 bg-[#82947a]/15 px-3.5 py-1.5 text-xs font-medium text-foreground">Open: {counts.open}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Dispatched: {counts.dispatched}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Delivered: {counts.delivered}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Cancelled: {counts.cancelled}</span>
        </div>
      )}

      <section className="rounded-xl border border-border bg-[#ebe9df]/60 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <label className="block w-full max-w-md">
            <span className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Search batches</span>
            <div className="relative mt-2">
              <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Title, crop, operator, district..."
                className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
            </div>
          </label>
          <div className="flex flex-wrap items-center gap-2" aria-label="Filter batches by status">
            {(["all", "open", "dispatched", "delivered", "cancelled"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={statusFilter === value} disabled={state.status === "loading"}
                onClick={() => setStatusFilter(value)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] disabled:opacity-50 ${statusFilter === value ? "border-[#14251d] bg-[#14251d] text-[#f3f0e6]" : "border-border bg-background text-foreground hover:bg-muted"}`}>
                {value === "all" ? "All statuses" : BATCH_STATUS_LABELS[value]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {state.status === "loading" && (
        <div aria-busy="true" aria-live="polite" className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
          <span className="sr-only">Loading batches</span>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} aria-hidden="true" className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <div className="h-5 w-56 animate-pulse rounded bg-muted" />
                <div className="h-3.5 w-72 animate-pulse rounded bg-muted/70" />
                <div className="h-3.5 w-52 animate-pulse rounded bg-muted/70" />
              </div>
              <div className="h-8 w-28 animate-pulse rounded-full bg-muted" />
            </div>
          ))}
        </div>
      )}

      {state.status === "error" && (
        <div role="alert" className="rounded-xl border border-border bg-background px-6 py-8">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 shrink-0 text-destructive" aria-hidden="true" />
            <div>
              <p className="font-serif text-2xl text-foreground">Batches could not be loaded.</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{state.message}</p>
              {state.unauthorized && <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in with an administrator account to continue.</p>}
              <Button type="button" size="lg" onClick={retry} className="mt-5 rounded-full"><RefreshCw size={14} aria-hidden="true" />Try again</Button>
            </div>
          </div>
        </div>
      )}

      {state.status === "success" && visible.length === 0 && (
        <div role="status" className="flex flex-col items-start rounded-xl border border-border bg-[#ebe9df]/70 px-6 py-10">
          <span className="flex size-11 items-center justify-center rounded-full bg-background text-foreground"><Package size={19} aria-hidden="true" /></span>
          <p className="mt-5 font-serif text-2xl text-foreground">{batches.length === 0 ? "No batches yet." : "No matching batches."}</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {batches.length === 0 ? "Harvest batches created by operators will appear here." : "Try a different search or status filter."}
          </p>
        </div>
      )}

      {state.status === "success" && visible.length > 0 && (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
          {visible.map((batch) => (
            <li key={batch.id} className="px-5 py-5 sm:px-6">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="truncate text-sm font-semibold text-foreground">{batch.title}</p>
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusPill(batch.status)}`}>
                      {BATCH_STATUS_LABELS[batch.status as keyof typeof BATCH_STATUS_LABELS] ?? batch.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/85">{batch.cropName}</span>
                    <span aria-hidden="true"> · </span>
                    {batch.category}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><UserRound size={13} aria-hidden="true" />{batch.operatorName || batch.operatorEmail}{batch.farmName ? ` (${batch.farmName})` : ""}</span>
                    <span className="inline-flex items-center gap-1.5"><MapPin size={13} aria-hidden="true" />{batch.district}</span>
                    <span className="inline-flex items-center gap-1.5"><Calendar size={13} aria-hidden="true" />Harvest: {formatDate(batch.harvestDate)}</span>
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">Created {formatDateTime(batch.createdAt)} <span className="font-mono" title={batch.id}>· ID {batch.id}</span></p>
                </div>

                <div className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4 xl:w-[420px]">
                  <div>
                    <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Price/kg</p>
                    <p className="mt-1 font-medium text-foreground">{formatCurrency(batch.pricePerKg)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Available</p>
                    <p className="mt-1 font-medium text-foreground">{formatNumber(batch.availableKg)} / {formatNumber(batch.totalKg)} kg</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Min order</p>
                    <p className="mt-1 text-foreground">{formatNumber(batch.minOrderKg)} kg</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Delivery</p>
                    <p className="mt-1 text-foreground">{formatCurrency(batch.deliveryCharge)}</p>
                  </div>
                </div>
              </div>
              {batch.description && <p className="mt-3 max-w-3xl text-xs leading-5 text-muted-foreground">{batch.description}</p>}
            </li>
          ))}
        </ul>
      )}

      {state.status === "success" && visible.length > 0 && (
        <p className="text-xs text-muted-foreground" role="status">Showing {visible.length} of {batches.length} batches.</p>
      )}
    </div>
  );
}
