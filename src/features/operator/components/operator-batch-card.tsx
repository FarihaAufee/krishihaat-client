"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Calendar, MapPin, Package, RefreshCw, ShoppingBag, Trash2 } from "lucide-react";
import { BackendImage } from "@/components/marketing/backend-image";
import { Button } from "@/components/ui/button";
import {
  deleteOperatorBatch,
  getOperatorBatchOrders,
  updateOperatorBatchStatus,
  type BuyerOrderRecord,
  type OperatorBatchRecord,
  type OperatorBatchStatus,
} from "@/lib/krishihaat-api";

type OrdersState =
  | { status: "idle" | "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: BuyerOrderRecord[] };

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const formatDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
};

const getNextStatuses = (status: OperatorBatchStatus): OperatorBatchStatus[] => {
  if (status === "open") return ["dispatched", "cancelled"];
  if (status === "dispatched") return ["delivered"];
  return [];
};

const statusClass = (status: OperatorBatchStatus): string =>
  status === "open"
    ? "border-[#82947a]/50 bg-[#82947a]/15 text-[#36463a]"
    : status === "cancelled"
      ? "border-[#d6c7a6] bg-[#ebe9df] text-[#586657]"
      : "border-[#14251d]/25 bg-[#14251d]/10 text-[#14251d]";

export function OperatorBatchCard({
  batch,
  token,
  onEdit,
  onUpdated,
  onDeleted,
}: {
  batch: OperatorBatchRecord;
  token: string;
  onEdit: () => void;
  onUpdated: (batch: OperatorBatchRecord) => void;
  onDeleted: (batchId: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showOrders, setShowOrders] = useState(false);
  const [ordersState, setOrdersState] = useState<OrdersState>({ status: "idle" });
  const ordersController = useRef<AbortController | null>(null);

  useEffect(
    () => () => ordersController.current?.abort(),
    [],
  );

  const loadOrders = async () => {
    ordersController.current?.abort();
    const controller = new AbortController();
    ordersController.current = controller;
    setOrdersState({ status: "loading" });
    try {
      const data = await getOperatorBatchOrders(token, batch.id, controller.signal);
      if (!controller.signal.aborted) {
        setOrdersState({ status: "success", data });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setOrdersState({
          status: "error",
          message: error instanceof Error ? error.message : "Unable to load orders for this batch.",
        });
      }
    }
  };

  const toggleOrders = () => {
    const next = !showOrders;
    setShowOrders(next);
    if (next && (ordersState.status === "idle" || ordersState.status === "error")) {
      void loadOrders();
    }
  };

  const changeStatus = async (status: OperatorBatchStatus) => {
    if (busy || !getNextStatuses(batch.status).includes(status)) return;
    if (
      status === "cancelled" &&
      !window.confirm(
        "Cancel this batch? The server will cancel pending orders and apply its existing refund handling for confirmed orders.",
      )
    ) {
      return;
    }

    setBusy(true);
    setActionError(null);
    try {
      onUpdated(await updateOperatorBatchStatus(token, batch.id, status));
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update this batch status.",
      );
    } finally {
      setBusy(false);
    }
  };

  const removeBatch = async () => {
    if (busy || batch.status !== "open") return;
    if (
      !window.confirm(
        "Delete this open batch? The server will reject deletion if confirmed orders exist.",
      )
    ) {
      return;
    }

    setBusy(true);
    setActionError(null);
    try {
      await deleteOperatorBatch(token, batch.id);
      onDeleted(batch.id);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete this batch.",
      );
    } finally {
      setBusy(false);
    }
  };

  const nextStatuses = getNextStatuses(batch.status);

  return (
    <article className="overflow-hidden rounded-sm border border-[#d6c7a6]/80 bg-[#ebe9df]">
      <div className="grid gap-0 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div className="relative aspect-[1.4] bg-[#e5e1d5] sm:aspect-auto sm:min-h-52">
          <BackendImage
            src={batch.image}
            alt={`${batch.title} - ${batch.cropName}`}
            sizes="(max-width: 640px) 100vw, 200px"
          />
        </div>
        <div className="min-w-0 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#64745f] uppercase">
                {batch.cropName} · {batch.category}
              </p>
              <h2 className="mt-2 font-serif text-2xl leading-tight text-[#14251d]">{batch.title}</h2>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${statusClass(batch.status)}`}>
              {batch.status}
            </span>
          </div>

          <div className="mt-4 grid gap-2 text-sm text-[#586657] sm:grid-cols-2">
            <p className="flex items-center gap-2"><MapPin size={14} aria-hidden="true" />{batch.district}</p>
            <p className="flex items-center gap-2"><Calendar size={14} aria-hidden="true" />Harvest: {formatDate(batch.harvestDate)}</p>
            <p className="flex items-center gap-2"><Package size={14} aria-hidden="true" />Available: {batch.availableKg} / {batch.totalKg} kg</p>
            <p>{currency.format(batch.pricePerKg)} / kg · minimum {batch.minOrderKg} kg</p>
          </div>
          {batch.description && (
            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#586657]">{batch.description}</p>
          )}

          <div className="mt-5 flex flex-wrap gap-2 border-t border-[#d6c7a6] pt-4">
            {batch.status === "open" && (
              <>
                <Button type="button" variant="outline" disabled={busy} onClick={onEdit} className="rounded-full">
                  Edit batch
                </Button>
                <Button type="button" variant="outline" disabled={busy} onClick={() => void removeBatch()} className="rounded-full">
                  <Trash2 size={14} aria-hidden="true" /> Delete
                </Button>
              </>
            )}
            {nextStatuses.map((status) => (
              <Button
                key={status}
                type="button"
                variant={status === "cancelled" ? "outline" : "default"}
                disabled={busy}
                onClick={() => void changeStatus(status)}
                className="rounded-full capitalize"
              >
                {busy ? "Updating..." : status === "dispatched" ? "Mark dispatched" : status === "delivered" ? "Mark delivered" : "Cancel batch"}
              </Button>
            ))}
            <Button
              type="button"
              variant="outline"
              aria-expanded={showOrders}
              onClick={toggleOrders}
              className="rounded-full"
            >
              <ShoppingBag size={14} aria-hidden="true" />
              {showOrders ? "Hide orders" : "View orders"}
            </Button>
          </div>

          {actionError && (
            <p role="alert" className="mt-4 flex items-start gap-2 text-sm leading-6 text-[#8a3c2f]">
              <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
              <span>{actionError}</span>
            </p>
          )}
        </div>
      </div>

      {showOrders && (
        <section className="border-t border-[#d6c7a6] bg-[#f3f0e6] p-5 sm:p-6" aria-label={`Orders for ${batch.title}`}>
          <h3 className="font-serif text-xl text-[#14251d]">Orders for this batch</h3>
          {ordersState.status === "loading" && (
            <p className="mt-3 text-sm text-[#586657]" aria-live="polite">Loading orders…</p>
          )}
          {ordersState.status === "error" && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3" role="alert">
              <p className="text-sm text-[#8a3c2f]">{ordersState.message}</p>
              <Button type="button" variant="outline" onClick={() => void loadOrders()} className="rounded-full">
                <RefreshCw size={14} aria-hidden="true" /> Retry
              </Button>
            </div>
          )}
          {ordersState.status === "success" && ordersState.data.length === 0 && (
            <p className="mt-3 text-sm text-[#586657]" role="status">No orders have been placed for this batch.</p>
          )}
          {ordersState.status === "success" && ordersState.data.length > 0 && (
            <ul className="mt-4 divide-y divide-[#d6c7a6] rounded-sm border border-[#d6c7a6]/80">
              {ordersState.data.map((order) => (
                <li key={order.id} className="grid gap-3 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="font-medium text-[#14251d]">{order.buyerName} · {order.buyerPhone}</p>
                    <p className="mt-1 break-words text-[#586657]">{order.deliveryAddress}, {order.deliveryDistrict}</p>
                    <p className="mt-1 text-xs text-[#687764]">
                      {order.quantityKg} kg · Ref {order.tranId}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-semibold text-[#14251d]">{currency.format(order.totalAmount)}</p>
                    <p className="mt-1 capitalize text-[#586657]">
                      Order: {order.status.replace("_", " ")} · Payment: {order.paymentStatus.replace("_", " ")}
                    </p>
                    <p className="mt-1 text-xs text-[#687764]">{formatDate(order.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </article>
  );
}
