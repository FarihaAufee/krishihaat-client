"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { AlertCircle, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createBuyerOrder,
  getStoredPublicSession,
  getStoredPublicToken,
  initializeBuyerPayment,
  subscribeAdminAuth,
  type BatchApiRecord,
  type BuyerOrderRecord,
} from "@/lib/krishihaat-api";

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});

export function BatchOrderForm({ batch }: { batch: BatchApiRecord }) {
  const sessionToken = useSyncExternalStore(
    subscribeAdminAuth,
    getStoredPublicToken,
    () => null,
  );
  const session = sessionToken ? getStoredPublicSession() : null;
  const [quantity, setQuantity] = useState(String(Math.ceil(batch.minOrderKg)));
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState(batch.district);
  const [formError, setFormError] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [pendingOrder, setPendingOrder] = useState<BuyerOrderRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  const minimumQuantity = Math.ceil(batch.minOrderKg);
  const maximumQuantity = Math.floor(batch.availableKg);
  const harvestTime = new Date(batch.harvestDate).getTime();
  const eligible =
    batch.status === "open" &&
    maximumQuantity >= minimumQuantity;
  const nextPath = `/batches/${encodeURIComponent(batch.id)}`;
  const loginHref = `/login?next=${encodeURIComponent(nextPath)}`;

  const startPayment = async (orderId: string, token: string): Promise<void> => {
    setIsInitializing(true);
    setPaymentError(null);
    try {
      const result = await initializeBuyerPayment(token, orderId);
      window.location.assign(result.gatewayUrl);
    } catch (error) {
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Unable to start secure payment. Your order is still available in My Orders.",
      );
    } finally {
      setIsInitializing(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !session || session.role !== "user" || !eligible) {
      return;
    }

    if (!Number.isFinite(harvestTime) || harvestTime <= Date.now()) {
      setFormError("This batch has passed its harvest date and can no longer be ordered.");
      return;
    }

    const quantityKg = Number(quantity);
    if (
      !Number.isSafeInteger(quantityKg) ||
      quantityKg < minimumQuantity ||
      quantityKg > maximumQuantity
    ) {
      setFormError(
        `Enter a whole-number quantity from ${minimumQuantity} to ${maximumQuantity} kg.`,
      );
      return;
    }

    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();
    const trimmedDistrict = district.trim();
    if (!trimmedPhone || trimmedPhone.length > 30) {
      setFormError("Enter a phone number of up to 30 characters.");
      return;
    }
    if (!trimmedAddress || trimmedAddress.length > 500) {
      setFormError("Enter a delivery address of up to 500 characters.");
      return;
    }
    if (!trimmedDistrict || trimmedDistrict.length > 120) {
      setFormError("Enter a delivery district of up to 120 characters.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    setPaymentError(null);
    try {
      const order = await createBuyerOrder(session.token, {
        batchId: batch.id,
        quantityKg,
        buyerPhone: trimmedPhone,
        deliveryAddress: trimmedAddress,
        deliveryDistrict: trimmedDistrict,
      });
      setPendingOrder(order);
      await startPayment(order.id, session.token);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to place this order right now. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!session || session.role !== "user") {
    return (
      <section className="mt-8 rounded-sm border border-[#d6c7a6]/80 bg-[#ebe9df] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <LockKeyhole size={18} className="mt-0.5 shrink-0 text-[#64745f]" aria-hidden="true" />
          <div>
            <h2 className="font-serif text-2xl tracking-[-0.03em] text-[#14251d]">Reserve this harvest</h2>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              Sign in with a buyer account to place an order and continue to secure payment.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={loginHref} className="inline-flex min-h-11 items-center rounded-full bg-[#14251d] px-5 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                Sign in to order
              </Link>
              <Link href={`/register?next=${encodeURIComponent(nextPath)}`} className="inline-flex min-h-11 items-center rounded-full border border-[#c9c4b3] px-5 text-sm font-medium text-[#14251d] hover:bg-[#f3f0e6] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                Create account
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!eligible) {
    return (
      <section className="mt-8 rounded-sm border border-[#d6c7a6]/80 bg-[#ebe9df] p-5 sm:p-6" role="status">
        <h2 className="font-serif text-2xl tracking-[-0.03em] text-[#14251d]">Ordering unavailable</h2>
        <p className="mt-2 text-sm leading-6 text-[#586657]">
          This batch is closed, past its harvest date, or does not have enough whole kilograms available to meet its minimum order.
        </p>
      </section>
    );
  }

  const quantityKg = Number(quantity);
  const estimate =
    Number.isSafeInteger(quantityKg) && quantityKg > 0
      ? quantityKg * batch.pricePerKg + batch.deliveryCharge
      : null;

  return (
    <section className="mt-8 rounded-sm border border-[#d6c7a6]/80 bg-[#ebe9df] p-5 sm:p-6">
      <h2 className="font-serif text-2xl tracking-[-0.03em] text-[#14251d]">Reserve this harvest</h2>
      <p className="mt-2 text-sm leading-6 text-[#586657]">
        Enter your delivery details. The server calculates the final order total from the batch price.
      </p>

      {pendingOrder ? (
        <div className="mt-5 rounded-sm border border-[#d6c7a6] bg-[#f3f0e6] p-4">
          <p className="text-sm font-medium text-[#14251d]">
            Order {pendingOrder.tranId} is ready for payment.
          </p>
          <p className="mt-1 text-sm text-[#586657]">
            Total: {currency.format(pendingOrder.totalAmount)}
          </p>
          {paymentError && (
            <p role="alert" className="mt-3 flex items-start gap-2 text-sm leading-6 text-[#8a3c2f]">
              <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
              <span>{paymentError}</span>
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={() => void startPayment(pendingOrder.id, session.token)}
              disabled={isInitializing}
              className="rounded-full"
            >
              {isInitializing ? "Connecting to payment..." : "Try payment again"}
            </Button>
            <Link href="/orders" className="inline-flex min-h-11 items-center rounded-full border border-[#c9c4b3] px-5 text-sm font-medium text-[#14251d] hover:bg-[#ebe9df] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
              View My Orders
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block text-xs font-semibold tracking-[0.1em] text-[#64745f] uppercase">Quantity (kg)</span>
              <input
                type="number"
                min={minimumQuantity}
                max={maximumQuantity}
                step="1"
                required
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className="mt-2 min-h-11 w-full rounded-sm border border-[#c9c4b3] bg-[#f3f0e6] px-3 text-sm text-[#14251d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]"
              />
              <span className="mt-1 block text-xs text-[#586657]">
                Minimum {minimumQuantity} kg · up to {maximumQuantity} kg
              </span>
            </label>
            <label className="block">
              <span className="block text-xs font-semibold tracking-[0.1em] text-[#64745f] uppercase">Phone</span>
              <input
                type="tel"
                autoComplete="tel"
                maxLength={30}
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="mt-2 min-h-11 w-full rounded-sm border border-[#c9c4b3] bg-[#f3f0e6] px-3 text-sm text-[#14251d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]"
              />
            </label>
          </div>
          <label className="block">
            <span className="block text-xs font-semibold tracking-[0.1em] text-[#64745f] uppercase">Delivery address</span>
            <textarea
              autoComplete="street-address"
              maxLength={500}
              required
              rows={3}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              className="mt-2 w-full resize-y rounded-sm border border-[#c9c4b3] bg-[#f3f0e6] px-3 py-2.5 text-sm text-[#14251d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold tracking-[0.1em] text-[#64745f] uppercase">Delivery district</span>
            <input
              autoComplete="address-level2"
              maxLength={120}
              required
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-sm border border-[#c9c4b3] bg-[#f3f0e6] px-3 text-sm text-[#14251d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]"
            />
          </label>

          {estimate !== null && (
            <p className="rounded-sm border border-[#d6c7a6] bg-[#f3f0e6] px-3 py-2 text-sm text-[#36463a]">
              Estimated total: <span className="font-semibold">{currency.format(estimate)}</span>
              <span className="mt-1 block text-xs text-[#586657]">
                This is an estimate; the server determines the payable amount.
              </span>
            </p>
          )}
          {formError && (
            <p role="alert" className="flex items-start gap-2 text-sm leading-6 text-[#8a3c2f]">
              <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </p>
          )}
          <Button type="submit" disabled={isSubmitting || isInitializing} className="w-full rounded-full sm:w-auto">
            {isSubmitting || isInitializing ? "Preparing secure payment..." : "Place order and pay"}
          </Button>
        </form>
      )}
    </section>
  );
}
