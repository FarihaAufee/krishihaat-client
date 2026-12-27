"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AlertCircle, Calendar, MapPin, Package, RefreshCw, ShoppingBag } from "lucide-react";
import { BackendImage } from "@/components/marketing/backend-image";
import { Footer } from "@/components/marketing/footer";
import { Navbar } from "@/components/marketing/navbar";
import { Button } from "@/components/ui/button";
import {
  cancelBuyerOrder,
  getBuyerOrders,
  getStoredPublicSession,
  getStoredPublicToken,
  initializeBuyerPayment,
  subscribeAdminAuth,
  type BuyerOrderRecord,
} from "@/lib/krishihaat-api";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: BuyerOrderRecord[] };

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const canPayOrCancel = (order: BuyerOrderRecord): boolean =>
  order.status === "pending" && order.paymentStatus === "unpaid";

const formatDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
};

const statusClass = (status: BuyerOrderRecord["status"]): string =>
  status === "confirmed" || status === "dispatched" || status === "delivered"
    ? "border-[#82947a]/50 bg-[#82947a]/15 text-[#36463a]"
    : status === "failed" || status === "cancelled"
      ? "border-[#d6c7a6] bg-[#ebe9df] text-[#586657]"
      : "border-amber-300 bg-amber-50 text-amber-900";

export function OrdersPageClient() {
  const sessionToken = useSyncExternalStore(
    subscribeAdminAuth,
    getStoredPublicToken,
    () => null,
  );
  const buyerSession = useMemo(
    () => (sessionToken ? getStoredPublicSession() : null),
    [sessionToken],
  );
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<{ id: string; message: string } | null>(null);
  const requestKey = `${sessionToken ?? ""}|${attempt}`;

  useEffect(() => {
    if (!buyerSession || buyerSession.role !== "user") {
      return;
    }

    const controller = new AbortController();
    void getBuyerOrders(buyerSession.token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", data });
          setLoadedKey(requestKey);
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            status: "error",
            message: error instanceof Error ? error.message : "Unable to load your orders.",
          });
          setLoadedKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [buyerSession, requestKey]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);
  const viewState: LoadState =
    loadedKey === requestKey ? state : { status: "loading" };

  const orders =
    viewState.status === "success"
      ? [...viewState.data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
      : [];

  const updateOrder = (updated: BuyerOrderRecord) => {
    setState((current) =>
      current.status === "success"
        ? {
            ...current,
            data: current.data.map((order) => (order.id === updated.id ? updated : order)),
          }
        : current,
    );
  };

  const handleCancel = async (order: BuyerOrderRecord) => {
    if (!buyerSession || !canPayOrCancel(order) || actionId) {
      return;
    }

    setActionId(order.id);
    setActionError(null);
    try {
      updateOrder(await cancelBuyerOrder(buyerSession.token, order.id));
    } catch (error) {
      setActionError({
        id: order.id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to cancel this order. Refresh and check its current status.",
      });
    } finally {
      setActionId(null);
    }
  };

  const handlePay = async (order: BuyerOrderRecord) => {
    if (!buyerSession || !canPayOrCancel(order) || actionId) {
      return;
    }

    setActionId(order.id);
    setActionError(null);
    try {
      const payment = await initializeBuyerPayment(buyerSession.token, order.id);
      window.location.assign(payment.gatewayUrl);
    } catch (error) {
      setActionError({
        id: order.id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to start secure payment. Please try again.",
      });
      setActionId(null);
    }
  };

  const safeNext = "/orders";
  const loginHref = `/login?next=${encodeURIComponent(safeNext)}`;

  return (
    <div className="min-h-screen bg-[#f3f0e6] text-[#14251d]">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 sm:py-14 lg:px-14">
        <p className="text-xs font-semibold tracking-[0.18em] text-[#687764] uppercase">Your account</p>
        <h1 className="mt-3 font-serif text-4xl tracking-[-0.035em] sm:text-5xl">My Orders.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#586657] sm:text-base">
          Review your order details and payment status. Payment amounts are confirmed by the server.
        </p>

        {(!buyerSession || buyerSession.role !== "user") && (
          <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] px-6 py-8" role="status">
            <h2 className="font-serif text-2xl text-[#14251d]">Sign in to view your orders</h2>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              Order history is available to the buyer account that placed each order.
            </p>
            <Link href={loginHref} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#14251d] px-5 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
              Sign in
            </Link>
          </section>
        )}

        {buyerSession?.role === "user" && viewState.status === "loading" && (
          <div className="mt-8 divide-y divide-[#d6c7a6] overflow-hidden rounded-sm border border-[#d6c7a6]/80" aria-busy="true" aria-live="polite">
            <span className="sr-only">Loading your orders</span>
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} aria-hidden="true" className="flex flex-col gap-4 bg-[#ebe9df] p-5 sm:flex-row">
                <div className="aspect-[1.4] w-full animate-pulse bg-[#dcd8cb] sm:w-40" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 w-2/3 animate-pulse bg-[#dcd8cb]" />
                  <div className="h-4 w-1/2 animate-pulse bg-[#e5e1d5]" />
                  <div className="h-4 w-1/3 animate-pulse bg-[#e5e1d5]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {buyerSession?.role === "user" && viewState.status === "error" && (
          <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] px-6 py-8" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle size={19} className="mt-1 shrink-0 text-[#8a3c2f]" aria-hidden="true" />
              <div>
                <h2 className="font-serif text-2xl text-[#14251d]">Orders could not be loaded.</h2>
                <p className="mt-2 text-sm leading-6 text-[#586657]">{viewState.message}</p>
                <Button type="button" onClick={retry} className="mt-5 rounded-full">
                  <RefreshCw size={14} aria-hidden="true" /> Try again
                </Button>
              </div>
            </div>
          </section>
        )}

        {buyerSession?.role === "user" && viewState.status === "success" && orders.length === 0 && (
          <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] px-6 py-10" role="status">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#f3f0e6] text-[#36463a]">
              <ShoppingBag size={19} aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-serif text-2xl text-[#14251d]">No orders yet.</h2>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              Browse open harvests to find produce from local growers.
            </p>
            <Link href="/batches" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#14251d] px-5 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
              Browse harvests
            </Link>
          </section>
        )}

        {buyerSession?.role === "user" && viewState.status === "success" && orders.length > 0 && (
          <ul className="mt-8 divide-y divide-[#d6c7a6] overflow-hidden rounded-sm border border-[#d6c7a6]/80 bg-[#ebe9df]">
            {orders.map((order) => {
              const isBusy = actionId === order.id;
              const allowed = canPayOrCancel(order);
              return (
                <li key={order.id} className="p-5 sm:p-6">
                  <div className="grid gap-5 md:grid-cols-[180px_minmax(0,1fr)]">
                    <div className="relative aspect-[1.4] overflow-hidden border border-[#d6c7a6]/80 bg-[#e5e1d5]">
                      <BackendImage
                        src={order.image}
                        alt={`${order.batchTitle} - ${order.cropName}`}
                        sizes="(max-width: 768px) 100vw, 180px"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="font-serif text-2xl leading-tight text-[#14251d]">{order.batchTitle}</h2>
                          <p className="mt-1 text-sm text-[#586657]">{order.cropName} · {order.farmName || order.operatorEmail}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${statusClass(order.status)}`}>
                            {order.status.replace("_", " ")}
                          </span>
                          <span className="rounded-full border border-[#c9c4b3] bg-[#f3f0e6] px-3 py-1 text-xs font-medium text-[#36463a]">
                            {order.paymentStatus === "refund_pending" ? "Refund pending" : order.paymentStatus}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-2 text-sm text-[#586657] sm:grid-cols-2">
                        <p className="flex items-center gap-2"><Package size={14} aria-hidden="true" />{order.quantityKg} kg · {currency.format(order.pricePerKg)}/kg</p>
                        <p className="flex items-center gap-2"><Calendar size={14} aria-hidden="true" />Harvest: {formatDate(order.harvestDate)}</p>
                        <p className="flex items-center gap-2"><MapPin size={14} aria-hidden="true" />Delivery: {order.deliveryDistrict}</p>
                        <p>Order placed: {formatDate(order.createdAt)}</p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-[#d6c7a6] pt-4">
                        <div className="text-sm text-[#586657]">
                          <p>Delivery: {currency.format(order.deliveryCharge)}</p>
                          <p className="mt-1 font-semibold text-[#14251d]">Total: {currency.format(order.totalAmount)}</p>
                          <p className="mt-1 text-xs">Reference: <span className="font-mono">{order.tranId}</span></p>
                        </div>
                        {allowed && (
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              disabled={Boolean(actionId)}
                              onClick={() => void handlePay(order)}
                              className="rounded-full"
                            >
                              {isBusy ? "Connecting..." : "Continue to payment"}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              disabled={Boolean(actionId)}
                              onClick={() => void handleCancel(order)}
                              className="rounded-full"
                            >
                              {isBusy ? "Please wait..." : "Cancel order"}
                            </Button>
                          </div>
                        )}
                      </div>
                      {actionError?.id === order.id && (
                        <p role="alert" className="mt-4 flex items-start gap-2 text-sm leading-6 text-[#8a3c2f]">
                          <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
                          <span>{actionError.message}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}
