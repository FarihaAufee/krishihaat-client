"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, CircleHelp, RefreshCw } from "lucide-react";
import { Footer } from "@/components/marketing/footer";
import { Navbar } from "@/components/marketing/navbar";
import { Button } from "@/components/ui/button";
import {
  getBuyerOrder,
  getBuyerOrders,
  getStoredPublicSession,
  getStoredPublicToken,
  subscribeAdminAuth,
  type BuyerOrderRecord,
} from "@/lib/krishihaat-api";

type ResultKind = "success" | "fail" | "cancel";
type LoadState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "success"; order: BuyerOrderRecord };

const pageCopy: Record<ResultKind, { title: string; intro: string }> = {
  success: {
    title: "Payment status",
    intro: "We check your order directly with KrishiHaat before showing its payment status.",
  },
  fail: {
    title: "Payment not completed",
    intro: "Review the current order status before trying payment again.",
  },
  cancel: {
    title: "Payment cancelled",
    intro: "Check whether the order was cancelled or remains unpaid before taking another action.",
  },
};

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});

function getOrderMessage(
  kind: ResultKind,
  order: BuyerOrderRecord,
): { heading: string; body: string; tone: "success" | "warning" | "neutral" } {
  if (order.paymentStatus === "paid") {
    return {
      heading: "Payment confirmed",
      body: "Your order is paid. You can follow its latest status in My Orders.",
      tone: "success",
    };
  }

  if (order.paymentStatus === "refund_pending") {
    return {
      heading: "Payment received; refund handling is pending",
      body: "The server could not finalize order stock. The order is marked for refund handling; check My Orders for updates.",
      tone: "warning",
    };
  }

  if (order.status === "cancelled") {
    return {
      heading: "Order cancelled",
      body: "The server has marked this order as cancelled. You can browse other open harvests.",
      tone: "neutral",
    };
  }

  if (order.status === "failed") {
    return {
      heading: "Payment was not completed",
      body: "The order is marked failed. Review My Orders before placing another order.",
      tone: "warning",
    };
  }

  return {
    heading: kind === "cancel" ? "Order remains unpaid" : "Payment is not confirmed",
    body:
      kind === "cancel"
        ? "The order is still pending and unpaid. You can retry payment or cancel it from My Orders."
        : "The order is still pending and unpaid. The gateway response has not confirmed payment; check My Orders before retrying.",
    tone: "warning",
  };
}

function PaymentResultContent({ kind }: { kind: ResultKind }) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const tranId = searchParams.get("tranId") ?? "";
  const token = useSyncExternalStore(
    subscribeAdminAuth,
    getStoredPublicToken,
    () => null,
  );
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const session = token ? getStoredPublicSession() : null;
  const hasValidOrderId = /^[0-9a-fA-F]{24}$/.test(orderId);
  const hasValidTranId = tranId.trim().length > 0 && tranId.length <= 120;
  const requestKey = `${orderId}|${tranId}|${token ?? ""}|${attempt}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!hasValidOrderId && !hasValidTranId) {
      return;
    }

    if (!token || session?.role !== "user") {
      return;
    }

    const controller = new AbortController();
    const orderRequest = hasValidOrderId
      ? getBuyerOrder(token, orderId, controller.signal)
      : getBuyerOrders(token, controller.signal).then((orders) => {
          const order = orders.find((candidate) => candidate.tranId === tranId);
          if (!order) {
            throw new Error("No matching order was found in your buyer account.");
          }
          return order;
        });

    void orderRequest
      .then((order) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", order });
          setLoadedKey(requestKey);
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            status: "error",
            message: error instanceof Error ? error.message : "Unable to verify this order.",
          });
          setLoadedKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [kind, orderId, tranId, token, session?.role, requestKey, hasValidOrderId, hasValidTranId]);

  const retry = () => setAttempt((current) => current + 1);
  const callbackReference = hasValidOrderId
    ? `orderId=${encodeURIComponent(orderId)}`
    : hasValidTranId
      ? `tranId=${encodeURIComponent(tranId)}`
      : "";
  const returnPath = `/payment/${kind}${callbackReference ? `?${callbackReference}` : ""}`;
  const resultState: LoadState =
    !hasValidOrderId && !hasValidTranId
      ? { status: "missing" }
      : !token || session?.role !== "user"
        ? { status: "unauthenticated" }
        : loadedKey === requestKey
          ? state
          : { status: "loading" };

  return (
    <div className="min-h-screen bg-[#f3f0e6] text-[#14251d]">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="text-xs font-semibold tracking-[0.18em] text-[#687764] uppercase">KrishiHaat checkout</p>
        <h1 className="mt-3 font-serif text-4xl tracking-[-0.035em] sm:text-5xl">{pageCopy[kind].title}</h1>
        <p className="mt-3 text-sm leading-6 text-[#586657]">{pageCopy[kind].intro}</p>

        {resultState.status === "loading" && (
          <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] p-6" aria-busy="true" aria-live="polite">
            <span className="sr-only">Checking order status</span>
            <div className="h-6 w-56 animate-pulse bg-[#dcd8cb]" aria-hidden="true" />
            <div className="mt-4 h-4 w-full max-w-lg animate-pulse bg-[#e5e1d5]" aria-hidden="true" />
            <div className="mt-2 h-4 w-2/3 animate-pulse bg-[#e5e1d5]" aria-hidden="true" />
          </section>
        )}

        {resultState.status === "missing" && (
          <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] p-6" role="alert">
            <CircleHelp size={22} className="text-[#64745f]" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-2xl">We could not verify this result</h2>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              This link does not include a valid order reference. Check your order history for the latest status.
            </p>
          </section>
        )}

        {resultState.status === "unauthenticated" && (
          <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] p-6" role="status">
            <h2 className="font-serif text-2xl">Sign in to verify your order</h2>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              Payment status is shown from the buyer-only order record, not from callback URL parameters.
            </p>
            <Link href={`/login?next=${encodeURIComponent(returnPath)}`} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#14251d] px-5 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
              Sign in to view status
            </Link>
          </section>
        )}

        {resultState.status === "error" && (
          <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] p-6" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="mt-1 shrink-0 text-[#8a3c2f]" aria-hidden="true" />
              <div>
                <h2 className="font-serif text-2xl">Order status could not be checked</h2>
                <p className="mt-2 text-sm leading-6 text-[#586657]">{resultState.message}</p>
                <Button type="button" onClick={retry} className="mt-5 rounded-full">
                  <RefreshCw size={14} aria-hidden="true" /> Try again
                </Button>
              </div>
            </div>
          </section>
        )}

        {resultState.status === "success" && (() => {
          const message = getOrderMessage(kind, resultState.order);
          const toneClass =
            message.tone === "success"
              ? "border-[#82947a]/60 bg-[#e6ebdf]"
              : message.tone === "warning"
                ? "border-amber-300 bg-amber-50"
                : "border-[#d6c7a6] bg-[#ebe9df]";
          return (
            <section className={`mt-8 rounded-sm border p-6 ${toneClass}`} role="status">
              {message.tone === "success" ? (
                <CheckCircle2 size={22} className="text-[#4f6a56]" aria-hidden="true" />
              ) : (
                <AlertCircle size={22} className="text-[#8a3c2f]" aria-hidden="true" />
              )}
              <h2 className="mt-3 font-serif text-2xl">{message.heading}</h2>
              <p className="mt-2 text-sm leading-6 text-[#586657]">{message.body}</p>
              <dl className="mt-5 grid gap-3 border-t border-[#d6c7a6] pt-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#687764]">Order reference</dt>
                  <dd className="mt-1 font-mono text-[#14251d]">{resultState.order.tranId}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#687764]">Server-calculated total</dt>
                  <dd className="mt-1 font-semibold text-[#14251d]">{currency.format(resultState.order.totalAmount)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#687764]">Order status</dt>
                  <dd className="mt-1 capitalize text-[#14251d]">{resultState.order.status}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#687764]">Payment status</dt>
                  <dd className="mt-1 capitalize text-[#14251d]">
                    {resultState.order.paymentStatus === "refund_pending" ? "Refund pending" : resultState.order.paymentStatus}
                  </dd>
                </div>
              </dl>
            </section>
          );
        })()}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/orders" className="inline-flex min-h-11 items-center rounded-full bg-[#14251d] px-5 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
            My Orders
          </Link>
          <Link href="/batches" className="inline-flex min-h-11 items-center rounded-full border border-[#c9c4b3] px-5 text-sm font-medium text-[#14251d] hover:bg-[#ebe9df] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
            Browse harvests
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function PaymentResultClient({ kind }: { kind: ResultKind }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f3f0e6]" />}>
      <PaymentResultContent kind={kind} />
    </Suspense>
  );
}
