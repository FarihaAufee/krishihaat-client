"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Calendar, MapPin, RefreshCw, Search, ShoppingBag, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/features/admin/admin-auth";
import {
  ORDER_PAYMENT_LABELS,
  ORDER_STATUS_LABELS,
  STATUS_PILL_ALERT_CLASS,
  STATUS_PILL_CLASS,
  STATUS_PILL_MUTED_CLASS,
  formatCurrency,
  formatDateTime,
  formatNumber,
} from "@/features/admin/overview-format";
import type { OrderListState, OrderPaymentFilter, OrderStatusFilter } from "@/features/admin/types";
import { ApiRequestError, getAdminOrders } from "@/lib/krishihaat-api";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message.trim()
    ? error.message
    : "The request could not be completed. Please try again.";

const formatDate = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

export function AdminOrderManager() {
  const { token, handleUnauthorized } = useAdminAuth();
  const [state, setState] = useState<OrderListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>("all");
  const [paymentFilter, setPaymentFilter] = useState<OrderPaymentFilter>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    void getAdminOrders(token, controller.signal)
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

  const orders = useMemo(() => (state.status === "success" ? state.data : []), [state]);
  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (paymentFilter !== "all" && o.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return [
        o.id,
        o.buyerName,
        o.buyerEmail,
        o.batchTitle,
        o.cropName,
        o.farmName,
        o.operatorEmail,
        o.deliveryDistrict,
        o.tranId,
        o.status,
        o.paymentStatus,
      ].some((v) => v.toLocaleLowerCase().includes(q));
    });
  }, [orders, statusFilter, paymentFilter, query]);

  const counts = useMemo(() => ({
    pending: orders.filter((o) => o.status === "pending").length,
    confirmed: orders.filter((o) => o.status === "confirmed").length,
    paid: orders.filter((o) => o.paymentStatus === "paid").length,
    refundPending: orders.filter((o) => o.paymentStatus === "refund_pending").length,
  }), [orders]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Marketplace operations</p>
          <h1 className="font-serif text-4xl leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl">Orders.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Monitor buyer orders, delivery details, amounts, and payment status across KrishiHaat.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={state.status === "loading"} onClick={retry} className="w-fit rounded-full">
          <RefreshCw size={14} aria-hidden="true" />Refresh
        </Button>
      </div>

      {state.status === "success" && (
        <div className="flex flex-wrap items-center gap-3" role="status">
          <span className="rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-medium text-foreground">Total: {orders.length}</span>
          <span className="rounded-full border border-[#82947a]/50 bg-[#82947a]/15 px-3.5 py-1.5 text-xs font-medium text-foreground">Confirmed: {counts.confirmed}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Pending: {counts.pending}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Paid: {counts.paid}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Refund pending: {counts.refundPending}</span>
        </div>
      )}

      <section className="rounded-xl border border-border bg-[#ebe9df]/60 p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <label className="block w-full max-w-md">
              <span className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Search orders</span>
              <div className="relative mt-2">
                <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Order ID, buyer, crop, tran ID..."
                  className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
              </div>
            </label>
            <div className="flex flex-wrap items-center gap-2" aria-label="Filter by payment status">
              {(["all", "unpaid", "paid", "refund_pending"] as const).map((value) => (
                <button key={value} type="button" aria-pressed={paymentFilter === value} disabled={state.status === "loading"}
                  onClick={() => setPaymentFilter(value)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] disabled:opacity-50 ${paymentFilter === value ? "border-[#14251d] bg-[#14251d] text-[#f3f0e6]" : "border-border bg-background text-foreground hover:bg-muted"}`}>
                  {value === "all" ? "All payments" : ORDER_PAYMENT_LABELS[value]}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2" aria-label="Filter by order status">
            {(["all", "pending", "confirmed", "dispatched", "delivered", "failed", "cancelled"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={statusFilter === value} disabled={state.status === "loading"}
                onClick={() => setStatusFilter(value)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] disabled:opacity-50 ${statusFilter === value ? "border-[#14251d] bg-[#14251d] text-[#f3f0e6]" : "border-border bg-background text-foreground hover:bg-muted"}`}>
                {value === "all" ? "All statuses" : ORDER_STATUS_LABELS[value]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {state.status === "loading" && (
        <div aria-busy="true" aria-live="polite" className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
          <span className="sr-only">Loading orders</span>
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
              <p className="font-serif text-2xl text-foreground">Orders could not be loaded.</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{state.message}</p>
              {state.unauthorized && <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in with an administrator account to continue.</p>}
              <Button type="button" size="lg" onClick={retry} className="mt-5 rounded-full"><RefreshCw size={14} aria-hidden="true" />Try again</Button>
            </div>
          </div>
        </div>
      )}

      {state.status === "success" && visible.length === 0 && (
        <div role="status" className="flex flex-col items-start rounded-xl border border-border bg-[#ebe9df]/70 px-6 py-10">
          <span className="flex size-11 items-center justify-center rounded-full bg-background text-foreground"><ShoppingBag size={19} aria-hidden="true" /></span>
          <p className="mt-5 font-serif text-2xl text-foreground">{orders.length === 0 ? "No orders yet." : "No matching orders."}</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {orders.length === 0 ? "Buyer orders will appear here once the marketplace has activity." : "Try a different search or filter."}
          </p>
        </div>
      )}

      {state.status === "success" && visible.length > 0 && (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
          {visible.map((order) => {
            const alert = order.status === "failed" || order.paymentStatus === "refund_pending";
            return (
              <li key={order.id} className="px-5 py-5 sm:px-6">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="truncate text-sm font-semibold text-foreground">{order.batchTitle || order.cropName || "Order"}</p>
                      <span className={alert ? STATUS_PILL_ALERT_CLASS : STATUS_PILL_CLASS}>{ORDER_STATUS_LABELS[order.status]}</span>
                      <span className={order.paymentStatus === "paid" ? STATUS_PILL_CLASS : STATUS_PILL_MUTED_CLASS}>{ORDER_PAYMENT_LABELS[order.paymentStatus]}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground/85">{order.cropName}</span>
                      <span aria-hidden="true"> · </span>{formatNumber(order.quantityKg)} kg
                      <span aria-hidden="true"> · </span>{formatCurrency(order.pricePerKg)}/kg
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5"><UserRound size={13} aria-hidden="true" />{order.buyerName || order.buyerEmail} <span className="text-muted-foreground/80">({order.buyerEmail})</span></span>
                      <span className="inline-flex items-center gap-1.5"><MapPin size={13} aria-hidden="true" />{order.deliveryDistrict}</span>
                      <span className="inline-flex items-center gap-1.5"><Calendar size={13} aria-hidden="true" />Harvest: {formatDate(order.harvestDate)}</span>
                    </div>
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      Created {formatDateTime(order.createdAt)} <span className="font-mono" title={order.id}>· Order {order.id}</span>
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Tran: <span className="font-mono">{order.tranId}</span>
                      <span aria-hidden="true"> · </span>Operator: {order.farmName || order.operatorEmail}
                    </p>
                  </div>

                  <div className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3 xl:w-[340px]">
                    <div>
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Total</p>
                      <p className="mt-1 font-semibold text-foreground">{formatCurrency(order.totalAmount)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Delivery</p>
                      <p className="mt-1 text-foreground">{formatCurrency(order.deliveryCharge)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Quantity</p>
                      <p className="mt-1 text-foreground">{formatNumber(order.quantityKg)} kg</p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {state.status === "success" && visible.length > 0 && (
        <p className="text-xs text-muted-foreground" role="status">Showing {visible.length} of {orders.length} orders.</p>
      )}
    </div>
  );
}
