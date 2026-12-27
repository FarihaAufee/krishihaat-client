"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, ArrowUpRight, Banknote, ClipboardList, Layers, Leaf, Package, RefreshCw, ShieldCheck, ShoppingBag, Sprout, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/features/admin/admin-auth";
import { AdminOverviewChart } from "@/features/admin/components/admin-overview-chart";
import { BATCH_STATUS_LABELS, formatCurrency, formatDateTime, formatNumber, ORDER_PAYMENT_LABELS, ORDER_STATUS_LABELS } from "@/features/admin/overview-format";
import type { OverviewState } from "@/features/admin/types";
import { ADMIN_ORDER_STATUSES, ApiRequestError, getAdminOverview, type AdminOverviewBatch, type AdminOverviewOrder, type AdminOverviewPayment, type AdminOverviewResponse } from "@/lib/krishihaat-api";

const PILL = "inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground";
const PILL_ALERT = "inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-900";

function statusCount(byStatus: Record<AdminOverviewOrder["status"], number>, status: AdminOverviewOrder["status"]): number { return byStatus[status] ?? 0; }

function StatCard({ icon, label, value, detail }: { icon: ReactNode; label: string; value: string; detail: string; }) {
  return (
    <article className="rounded-2xl border border-border bg-[#ebe9df]/60 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-full bg-background text-foreground" aria-hidden="true">{icon}</span>
      </div>
      <p className="mt-4 font-serif text-3xl tracking-[-0.02em] text-foreground">{value}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{detail}</p>
    </article>
  );
}

function StatCards({ data }: { data: AdminOverviewResponse }) {
  const pendingOrders = statusCount(data.orders.byStatus, "pending");
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <StatCard icon={<Users size={16} />} label="Users" value={formatNumber(data.users.total)} detail={formatNumber(data.users.verifiedOperators) + " verified operators"} />
      <StatCard icon={<Sprout size={16} />} label="Catalog" value={formatNumber(data.catalog.activeCrops)} detail={formatNumber(data.catalog.activeCategories) + " active categories"} />
      <StatCard icon={<Package size={16} />} label="Open batches" value={formatNumber(data.batches.open)} detail={formatNumber(data.batches.totalAvailableKg) + " kg available"} />
      <StatCard icon={<ShoppingBag size={16} />} label="Orders" value={formatNumber(data.orders.total)} detail={formatNumber(pendingOrders) + " pending"} />
      <StatCard icon={<Banknote size={16} />} label="Revenue (paid)" value={formatCurrency(data.revenue.totalPaid)} detail={formatCurrency(data.revenue.pendingPayments) + " pending"} />
    </div>
  );
}

function OrderStatusBreakdown({ byStatus }: { byStatus: AdminOverviewResponse["orders"]["byStatus"] }) {
  return (
    <section aria-labelledby="overview-order-status-heading" className="rounded-2xl border border-border bg-[#ebe9df]/60 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Orders</p>
          <h2 id="overview-order-status-heading" className="mt-2 font-serif text-2xl tracking-[-0.02em] text-foreground">By status</h2>
        </div>
        <span className="flex size-9 items-center justify-center rounded-full bg-background text-foreground" aria-hidden="true"><ClipboardList size={16} /></span>
      </div>
      <ul className="mt-5 space-y-2.5">
        {ADMIN_ORDER_STATUSES.map((status) => (
          <li key={status} className="flex items-center justify-between gap-4 rounded-xl border border-border/80 bg-background/60 px-3 py-2.5">
            <span className="text-sm text-foreground">{ORDER_STATUS_LABELS[status]}</span>
            <span className="text-sm font-semibold tabular-nums text-foreground">{formatNumber(statusCount(byStatus, status))}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AttentionPanel({ data }: { data: AdminOverviewResponse }) {
  const pendingOrders = statusCount(data.orders.byStatus, "pending");
  const failedOrders = statusCount(data.orders.byStatus, "failed");
  const items = [
    { label: "Pending orders", value: pendingOrders, href: "/admin/orders" },
    { label: "Failed orders", value: failedOrders, href: "/admin/orders" },
    { label: "Pending payments", value: data.revenue.pendingPayments, href: "/admin/transactions", money: true },
  ] as const;
  const needsAttention = items.some((i) => i.value > 0);
  return (
    <section aria-labelledby="overview-attention-heading" className="rounded-2xl border border-border bg-[#ebe9df]/60 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Needs attention</p>
          <h2 id="overview-attention-heading" className="mt-2 font-serif text-2xl tracking-[-0.02em] text-foreground">{needsAttention ? "Review these items" : "All clear"}</h2>
        </div>
        <span className={"flex size-9 items-center justify-center rounded-full " + (needsAttention ? "bg-amber-100 text-amber-900" : "bg-background text-foreground")} aria-hidden="true">
          {needsAttention ? <AlertCircle size={16} /> : <ShieldCheck size={16} />}
        </span>
      </div>
      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.label}>
            <Link href={item.href} className={"flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#82947a]/50 " + (item.value > 0 ? "border-amber-200 bg-amber-50/70 text-amber-950 hover:bg-amber-50" : "border-border/80 bg-background/60 text-foreground hover:bg-background")}>
              <span>{item.label}</span>
              <span className="inline-flex items-center gap-2 font-semibold tabular-nums">{"money" in item && item.money ? formatCurrency(item.value) : formatNumber(item.value)}<ArrowRight size={14} className="text-muted-foreground" aria-hidden="true" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecentOrderRow({ order }: { order: AdminOverviewOrder }) {
  const alert = order.status === "failed" || order.paymentStatus === "refund_pending";
  return (
    <li className="py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 truncate text-sm font-medium text-foreground" title={order.batchTitle}>{order.batchTitle || order.cropName || "Order"}</p>
        <p className="shrink-0 text-sm font-semibold text-foreground">{formatCurrency(order.totalAmount)}</p>
      </div>
      <p className="mt-1 truncate text-xs text-muted-foreground" title={order.buyerName + " - " + order.buyerEmail}>{(order.buyerName || order.buyerEmail) + " | " + formatNumber(order.quantityKg) + " kg"}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className={alert ? PILL_ALERT : PILL}>{ORDER_STATUS_LABELS[order.status]}</span>
        <span className={PILL}>{ORDER_PAYMENT_LABELS[order.paymentStatus]}</span>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">{formatDateTime(order.createdAt)}</p>
    </li>
  );
}

function RecentPaymentRow({ payment }: { payment: AdminOverviewPayment }) {
  const alert = payment.status !== "VALID" || payment.resolutionOutcome === "refund_pending";
  return (
    <li className="py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 truncate text-sm font-medium text-foreground" title={payment.tranId || payment.id}>{payment.tranId || "Transaction"}</p>
        <p className="shrink-0 text-sm font-semibold text-foreground">{formatCurrency(payment.amount, payment.currency || "BDT")}</p>
      </div>
      <p className="mt-1 truncate text-xs text-muted-foreground" title={payment.buyerEmail}>{payment.buyerEmail || "Unknown buyer"}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
        <span className={alert ? PILL_ALERT : PILL}>{payment.resolutionOutcome === "refund_pending" ? "Refund pending" : payment.status}</span>
        <span className="text-[11px] text-muted-foreground">{formatDateTime(payment.createdAt)}</span>
      </div>
    </li>
  );
}

function RecentBatchRow({ batch }: { batch: AdminOverviewBatch }) {
  return (
    <li className="py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 truncate text-sm font-medium text-foreground" title={batch.title}>{batch.title || batch.cropName || "Batch"}</p>
        <span className="shrink-0 rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">{BATCH_STATUS_LABELS[batch.status]}</span>
      </div>
      <p className="mt-1 truncate text-xs text-muted-foreground">{batch.cropName + (batch.district ? " | " + batch.district : "")}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-muted-foreground">
        <span>{formatNumber(batch.availableKg) + " / " + formatNumber(batch.totalKg) + " kg | " + formatCurrency(batch.pricePerKg) + "/kg"}</span>
        <time dateTime={batch.createdAt} title={batch.createdAt}>{formatDateTime(batch.createdAt)}</time>
      </div>
    </li>
  );
}

function QuickActions() {
  const linkClass = "group flex items-start justify-between gap-4 rounded-xl border border-border bg-[#ebe9df]/60 p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#82947a]/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#82947a]/50 focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none";
  return (
    <section aria-labelledby="overview-quick-actions-heading" className="space-y-4">
      <h2 id="overview-quick-actions-heading" className="font-serif text-2xl tracking-[-0.02em] text-foreground">Quick actions</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/admin/categories" className={linkClass}><div className="flex items-start gap-3"><span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-foreground"><Layers size={16} aria-hidden="true" /></span><div><p className="text-sm font-medium text-foreground">Manage categories</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Add or update the crop categories used across the catalog.</p></div></div><ArrowUpRight size={16} className="mt-1 shrink-0 text-muted-foreground" aria-hidden="true" /></Link>
        <Link href="/admin/crops" className={linkClass}><div className="flex items-start gap-3"><span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-foreground"><Leaf size={16} aria-hidden="true" /></span><div><p className="text-sm font-medium text-foreground">Manage crops</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Review catalog entries, activate crops, and keep details current.</p></div></div><ArrowUpRight size={16} className="mt-1 shrink-0 text-muted-foreground" aria-hidden="true" /></Link>
        <Link href="/admin/batches" className={linkClass}><div className="flex items-start gap-3"><span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-foreground"><Package size={16} aria-hidden="true" /></span><div><p className="text-sm font-medium text-foreground">Manage batches</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Check harvest availability, pricing, and listing status.</p></div></div><ArrowUpRight size={16} className="mt-1 shrink-0 text-muted-foreground" aria-hidden="true" /></Link>
        <Link href="/admin/users" className={linkClass}><div className="flex items-start gap-3"><span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-foreground"><Users size={16} aria-hidden="true" /></span><div><p className="text-sm font-medium text-foreground">Manage users</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Review accounts, roles, and operator verification.</p></div></div><ArrowUpRight size={16} className="mt-1 shrink-0 text-muted-foreground" aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

function hasNoActivity(data: AdminOverviewResponse): boolean {
  return data.users.total === 0 && data.catalog.activeCrops === 0 && data.batches.open === 0 && data.orders.total === 0 && data.revenue.totalPaid === 0 && data.revenue.pendingPayments === 0;
}

export function AdminOverview() {
  const { token, handleUnauthorized } = useAdminAuth();
  const [state, setState] = useState<OverviewState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    let active = true;
    const load = async () => {
      setState({ status: "loading" });
      try {
        const data = await getAdminOverview(token, controller.signal);
        if (!active) return;
        if (!data) { setState({ status: "error", unauthorized: false, message: "The admin overview response was missing or invalid. Please try again." }); return; }
        setState({ status: "success", data });
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        const unauthorized = error instanceof ApiRequestError && (error.status === 401 || error.status === 403);
        if (unauthorized) { handleUnauthorized(); return; }
        setState({ status: "error", unauthorized: false, message: error instanceof Error ? error.message : "Unable to load the admin overview." });
      }
    };
    void load();
    return () => { active = false; controller.abort(); };
  }, [token, attempt, handleUnauthorized]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Overview</p>
          <h1 className="mt-2 font-serif text-3xl tracking-[-0.02em] text-foreground sm:text-4xl">Admin overview</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">A live snapshot of KrishiHaat users, catalog, batches, orders, and payments.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={retry} disabled={state.status === "loading"} className="shrink-0 rounded-full">
          <RefreshCw size={14} className={state.status === "loading" ? "animate-spin" : ""} aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {state.status === "loading" && (
        <div className="space-y-4" aria-label="Loading admin overview" aria-busy="true">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />)}</div>
          <div className="h-72 animate-pulse rounded-2xl bg-muted" />
        </div>
      )}

      {state.status === "error" && (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-foreground">Could not load overview</p>
              <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
              <Button type="button" variant="outline" size="sm" onClick={retry} className="mt-4 rounded-full">Try again</Button>
            </div>
          </div>
        </div>
      )}

      {state.status === "success" && (
        <>
          <StatCards data={state.data} />
          {hasNoActivity(state.data) && (
            <div className="rounded-2xl border border-border bg-[#ebe9df]/60 p-6 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">No activity yet</p>
              <p className="mt-1">Once users, crops, batches, orders, and payments start flowing in, this overview will fill up automatically.</p>
            </div>
          )}
          <AdminOverviewChart daily={state.data.chart.daily} />
          <div className="grid gap-4 lg:grid-cols-2">
            <OrderStatusBreakdown byStatus={state.data.orders.byStatus} />
            <AttentionPanel data={state.data} />
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <section aria-labelledby="overview-recent-orders" className="rounded-2xl border border-border bg-[#ebe9df]/60 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3"><h2 id="overview-recent-orders" className="font-serif text-xl tracking-[-0.02em] text-foreground">Recent orders</h2><Link href="/admin/orders" className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">View all</Link></div>
              {state.data.recent.orders.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No orders yet.</p> : <ul className="mt-4 divide-y divide-border/70">{state.data.recent.orders.map((o) => <RecentOrderRow key={o.id} order={o} />)}</ul>}
            </section>
            <section aria-labelledby="overview-recent-payments" className="rounded-2xl border border-border bg-[#ebe9df]/60 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3"><h2 id="overview-recent-payments" className="font-serif text-xl tracking-[-0.02em] text-foreground">Recent payments</h2><Link href="/admin/transactions" className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">View all</Link></div>
              {state.data.recent.payments.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No payments yet.</p> : <ul className="mt-4 divide-y divide-border/70">{state.data.recent.payments.map((p) => <RecentPaymentRow key={p.id} payment={p} />)}</ul>}
            </section>
            <section aria-labelledby="overview-recent-batches" className="rounded-2xl border border-border bg-[#ebe9df]/60 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3"><h2 id="overview-recent-batches" className="font-serif text-xl tracking-[-0.02em] text-foreground">Recent batches</h2><Link href="/admin/batches" className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">View all</Link></div>
              {state.data.recent.batches.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No batches yet.</p> : <ul className="mt-4 divide-y divide-border/70">{state.data.recent.batches.map((b) => <RecentBatchRow key={b.id} batch={b} />)}</ul>}
            </section>
          </div>
          <QuickActions />
        </>
      )}
    </div>
  );
}
