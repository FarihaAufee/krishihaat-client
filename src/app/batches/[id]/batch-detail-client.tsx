"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Leaf, MapPin, Package, RefreshCw, Tag, Truck } from "lucide-react";
import { BackendImage } from "@/components/marketing/backend-image";
import { Footer } from "@/components/marketing/footer";
import { Navbar } from "@/components/marketing/navbar";
import { BatchOrderForm } from "@/features/orders/components/batch-order-form";
import { ApiRequestError, fetchPublicItem, isBatchApiRecord, type BatchApiRecord } from "@/lib/krishihaat-api";

type LoadState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | { status: "success"; data: BatchApiRecord };

const currency = new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 2 });
const qty = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });
const dateFmt = new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "long", year: "numeric" });

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-sm border border-[#d6c7a6]/80 bg-[#f3f0e6] p-4">
      <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.14em] text-[#64745f] uppercase">{icon}{label}</p>
      <p className="mt-2 text-sm font-medium text-[#14251d]">{value}</p>
    </div>
  );
}

export function BatchDetailClient({ id }: { id: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    let active = true;
    const load = async () => {
      setState({ status: "loading" });
      try {
        const data = await fetchPublicItem("/api/batches/" + encodeURIComponent(id), isBatchApiRecord, controller.signal);
        if (!active) return;
        setState({ status: "success", data });
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        if (error instanceof ApiRequestError && (error.status === 400 || error.status === 404)) {
          setState({ status: "not-found" });
          return;
        }
        setState({ status: "error", message: error instanceof Error ? error.message : "Unable to load this batch." });
      }
    };
    void load();
    return () => { active = false; controller.abort(); };
  }, [id, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const resolvedState: LoadState = !id ? { status: "not-found" } : state;
  const batch = resolvedState.status === "success" ? resolvedState.data : null;
  const unavailable = batch ? batch.status !== "open" || batch.availableKg <= 0 : false;

  return (
    <div className="min-h-screen bg-[#f3f0e6] text-[#14251d]">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-14">
        <Link href="/batches" className="inline-flex items-center gap-2 text-sm font-medium text-[#586657] hover:text-[#14251d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]">
          <ArrowLeft size={15} aria-hidden="true" /> Back to harvests
        </Link>

        {resolvedState.status === "loading" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]" aria-busy="true" aria-live="polite">
            <span className="sr-only">Loading batch details</span>
            <div className="aspect-[1.1] animate-pulse bg-[#dcd8cb]" aria-hidden="true" />
            <div className="space-y-4 py-2" aria-hidden="true">
              <div className="h-4 w-32 animate-pulse bg-[#dcd8cb]" />
              <div className="h-12 w-4/5 animate-pulse bg-[#dcd8cb]" />
              <div className="h-20 w-full animate-pulse bg-[#e5e1d5]" />
              <div className="h-24 w-full animate-pulse bg-[#e5e1d5]" />
            </div>
          </div>
        )}

        {resolvedState.status === "not-found" && (
          <div className="mt-8 border border-[#d6c7a6] bg-[#ebe9df] px-6 py-10 sm:px-8" role="status">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#64745f] uppercase">Batch not found</p>
            <h1 className="mt-3 font-serif text-3xl tracking-[-0.03em] text-[#14251d] sm:text-4xl">This harvest is not available.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#586657]">The batch may have been removed, the link may be incorrect, or the ID is invalid.</p>
            <Link href="/batches" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#14251d] px-6 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">Browse open harvests</Link>
          </div>
        )}

        {resolvedState.status === "error" && (
          <div className="mt-8 border border-[#d6c7a6] bg-[#ebe9df] px-6 py-10 sm:px-8" role="alert">
            <p className="font-serif text-2xl text-[#14251d]">Batch details could not be loaded.</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#586657]">{resolvedState.status === "error" ? resolvedState.message : ""}</p>
            <button type="button" onClick={retry} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#14251d] px-5 py-3 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
              <RefreshCw size={15} aria-hidden="true" /> Try again
            </button>
          </div>
        )}

        {batch && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
            <div className="relative aspect-[1.1] overflow-hidden rounded-sm border border-[#d6c7a6]/80 bg-[#eae6d9]">
              <BackendImage src={batch.image} alt={batch.title + " - " + batch.cropName} sizes="(max-width: 1024px) 100vw, 55vw" />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="bg-[#f3f0e6] px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#36463a] uppercase">{batch.category}</span>
                <span className={"px-3 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase " + (batch.status === "open" ? "bg-[#14251d] text-[#f3f0e6]" : "bg-[#d6c7a6] text-[#36463a]")}>{batch.status}</span>
              </div>
            </div>

            <div className="py-1">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#687764] uppercase">
                <span className="h-px w-7 bg-[#82947a]" aria-hidden="true" />
                {batch.cropName}
              </p>
              <h1 className="mt-4 font-serif text-4xl leading-[1.05] tracking-[-0.035em] text-[#14251d] sm:text-5xl">{batch.title}</h1>
              <p className="mt-3 text-sm text-[#586657]">From {batch.farmName || batch.operatorName}{batch.district ? " in " + batch.district : ""}</p>

              {batch.description && <p className="mt-6 max-w-xl text-base leading-7 text-[#586657]">{batch.description}</p>}

              <div className="mt-8 border-y border-[#d6c7a6]/80 py-6">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#64745f] uppercase">Price</p>
                <p className="mt-2 font-serif text-4xl tracking-[-0.02em] text-[#14251d]">
                  {currency.format(batch.pricePerKg)}<span className="ml-2 font-sans text-base font-normal text-[#586657]">/ kg</span>
                </p>
                <p className="mt-2 text-sm text-[#586657]">Delivery charge: {currency.format(batch.deliveryCharge)}</p>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Detail icon={<Package size={12} aria-hidden="true" />} label="Available" value={qty.format(batch.availableKg) + " kg of " + qty.format(batch.totalKg) + " kg"} />
                <Detail icon={<Tag size={12} aria-hidden="true" />} label="Minimum order" value={qty.format(batch.minOrderKg) + " kg"} />
                <Detail icon={<Calendar size={12} aria-hidden="true" />} label="Harvest date" value={dateFmt.format(new Date(batch.harvestDate))} />
                <Detail icon={<MapPin size={12} aria-hidden="true" />} label="District" value={batch.district || "Not specified"} />
                <Detail icon={<Leaf size={12} aria-hidden="true" />} label="Farm" value={batch.farmName || "Not specified"} />
                <Detail icon={<Truck size={12} aria-hidden="true" />} label="Status" value={batch.status === "open" ? "Open for orders" : batch.status} />
              </div>

              {unavailable && (
                <p className="mt-6 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] px-4 py-3 text-sm leading-6 text-[#586657]" role="status">
                  This batch is not currently open for ordering. You can still browse other available harvests.
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/batches" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#14251d] px-6 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                  Browse more harvests
                </Link>
                <Link href="/#featured-crops" className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#c9c4b3] px-6 text-sm font-medium text-[#14251d] hover:bg-[#ebe9df] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                  Explore crops
                </Link>
              </div>
              <BatchOrderForm batch={batch} />
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
