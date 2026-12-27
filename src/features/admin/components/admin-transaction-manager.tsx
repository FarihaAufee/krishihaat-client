"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CreditCard, RefreshCw, Search, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/features/admin/admin-auth";
import {
  GATEWAY_PAYMENT_LABELS,
  STATUS_PILL_ALERT_CLASS,
  STATUS_PILL_CLASS,
  formatCurrency,
  formatDateTime,
} from "@/features/admin/overview-format";
import type { PaymentListState, PaymentStatusFilter } from "@/features/admin/types";
import { ApiRequestError, getAdminPayments } from "@/lib/krishihaat-api";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message.trim()
    ? error.message
    : "The request could not be completed. Please try again.";

export function AdminTransactionManager() {
  const { token, handleUnauthorized } = useAdminAuth();
  const [state, setState] = useState<PaymentListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [statusFilter, setStatusFilter] = useState<PaymentStatusFilter>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    void getAdminPayments(token, controller.signal)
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

  const payments = useMemo(() => (state.status === "success" ? state.data : []), [state]);
  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return [p.tranId, p.id, p.orderId, p.buyerEmail, p.operatorEmail, p.cropName, p.status, p.currency, p.cardType ?? "", p.valId ?? ""]
        .some((v) => v.toLocaleLowerCase().includes(q));
    });
  }, [payments, statusFilter, query]);

  const counts = useMemo(() => ({
    valid: payments.filter((p) => p.status === "VALID").length,
    failed: payments.filter((p) => p.status === "FAILED").length,
    cancelled: payments.filter((p) => p.status === "CANCELLED").length,
  }), [payments]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Marketplace operations</p>
          <h1 className="font-serif text-4xl leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl">Transactions.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Monitor gateway payment transactions, their status, and related order references.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={state.status === "loading"} onClick={retry} className="w-fit rounded-full">
          <RefreshCw size={14} aria-hidden="true" />Refresh
        </Button>
      </div>

      {state.status === "success" && (
        <div className="flex flex-wrap items-center gap-3" role="status">
          <span className="rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-medium text-foreground">Total: {payments.length}</span>
          <span className="rounded-full border border-[#82947a]/50 bg-[#82947a]/15 px-3.5 py-1.5 text-xs font-medium text-foreground">Valid: {counts.valid}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Failed: {counts.failed}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Cancelled: {counts.cancelled}</span>
        </div>
      )}

      <section className="rounded-xl border border-border bg-[#ebe9df]/60 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <label className="block w-full max-w-md">
            <span className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Search transactions</span>
            <div className="relative mt-2">
              <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tran ID, order, buyer, crop..."
                className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
            </div>
          </label>
          <div className="flex flex-wrap items-center gap-2" aria-label="Filter by payment status">
            {(["all", "VALID", "FAILED", "CANCELLED"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={statusFilter === value} disabled={state.status === "loading"}
                onClick={() => setStatusFilter(value)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] disabled:opacity-50 ${statusFilter === value ? "border-[#14251d] bg-[#14251d] text-[#f3f0e6]" : "border-border bg-background text-foreground hover:bg-muted"}`}>
                {value === "all" ? "All statuses" : GATEWAY_PAYMENT_LABELS[value]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {state.status === "loading" && (
        <div aria-busy="true" aria-live="polite" className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
          <span className="sr-only">Loading transactions</span>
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
              <p className="font-serif text-2xl text-foreground">Transactions could not be loaded.</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{state.message}</p>
              {state.unauthorized && <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in with an administrator account to continue.</p>}
              <Button type="button" size="lg" onClick={retry} className="mt-5 rounded-full"><RefreshCw size={14} aria-hidden="true" />Try again</Button>
            </div>
          </div>
        </div>
      )}

      {state.status === "success" && visible.length === 0 && (
        <div role="status" className="flex flex-col items-start rounded-xl border border-border bg-[#ebe9df]/70 px-6 py-10">
          <span className="flex size-11 items-center justify-center rounded-full bg-background text-foreground"><CreditCard size={19} aria-hidden="true" /></span>
          <p className="mt-5 font-serif text-2xl text-foreground">{payments.length === 0 ? "No transactions yet." : "No matching transactions."}</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {payments.length === 0 ? "Gateway payment transactions will appear here." : "Try a different search or status filter."}
          </p>
        </div>
      )}

      {state.status === "success" && visible.length > 0 && (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
          {visible.map((p) => (
            <li key={p.id} className="px-5 py-5 sm:px-6">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="truncate font-mono text-sm font-semibold text-foreground">{p.tranId}</p>
                    <span className={p.status === "VALID" ? STATUS_PILL_CLASS : STATUS_PILL_ALERT_CLASS}>
                      {GATEWAY_PAYMENT_LABELS[p.status]}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {p.currency || "BDT"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/85">{p.cropName}</span>
                    <span aria-hidden="true"> · </span>Order <span className="font-mono">{p.orderId}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><UserRound size={13} aria-hidden="true" />Buyer: {p.buyerEmail}</span>
                    <span className="inline-flex items-center gap-1.5">Operator: {p.operatorEmail}</span>
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Created {formatDateTime(p.createdAt)} <span className="font-mono" title={p.id}>· Tx {p.id}</span>
                    {p.cardType ? <span> · {p.cardType}</span> : null}
                    {p.valId ? <span> · Val <span className="font-mono">{p.valId}</span></span> : null}
                  </p>
                </div>
                <div className="shrink-0 text-left xl:text-right">
                  <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Amount</p>
                  <p className="mt-1 font-semibold text-foreground">{formatCurrency(p.amount, p.currency)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {state.status === "success" && visible.length > 0 && (
        <p className="text-xs text-muted-foreground" role="status">Showing {visible.length} of {payments.length} transactions.</p>
      )}
    </div>
  );
}
