"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import { BatchCard } from "@/components/marketing/batch-card";
import { Footer } from "@/components/marketing/footer";
import { Navbar } from "@/components/marketing/navbar";
import { fetchPublicList, isBatchApiRecord, type BatchApiRecord } from "@/lib/krishihaat-api";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: BatchApiRecord[] };

type SortKey = "newest" | "price-low" | "price-high" | "available";

function sortBatches(items: BatchApiRecord[], sort: SortKey): BatchApiRecord[] {
  const copy = [...items];
  if (sort === "price-low") copy.sort((a, b) => a.pricePerKg - b.pricePerKg);
  else if (sort === "price-high") copy.sort((a, b) => b.pricePerKg - a.pricePerKg);
  else if (sort === "available") copy.sort((a, b) => b.availableKg - a.availableKg);
  else copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return copy;
}

function BatchesPageContent() {
  const searchParams = useSearchParams();
  const requestedCategory = (searchParams.get("category") ?? "").trim();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [district, setDistrict] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const load = async () => {
      setState({ status: "loading" });
      try {
        const data = await fetchPublicList("/api/batches", isBatchApiRecord, controller.signal);
        if (!active) return;
        setState({ status: "success", data });
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        setState({ status: "error", message: error instanceof Error ? error.message : "Unable to load batches." });
      }
    };
    void load();
    return () => { active = false; controller.abort(); };
  }, [attempt]);

  const categories = useMemo(() => {
    if (state.status !== "success") return [];
    return [...new Set(state.data.map((b) => b.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  }, [state]);

  const effectiveCategory = categoryTouched
    ? category
    : (state.status === "success"
      ? (categories.find((c) => c.toLowerCase() === requestedCategory.toLowerCase()) ?? "all")
      : "all");

  const districts = useMemo(() => {
    if (state.status !== "success") return [];
    return [...new Set(state.data.map((b) => b.district).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  }, [state]);

  const filtered = useMemo(() => {
    if (state.status !== "success") return [];
    const q = query.trim().toLowerCase();
    const items = state.data.filter((b) => {
      if (effectiveCategory !== "all" && b.category !== effectiveCategory) return false;
      if (district !== "all" && b.district !== district) return false;
      if (!q) return true;
      const hay = [b.title, b.cropName, b.category, b.district, b.farmName, b.operatorName, b.description ?? ""].join(" ").toLowerCase();
      return hay.includes(q);
    });
    return sortBatches(items, sort);
  }, [state, query, effectiveCategory, district, sort]);

  const retry = useCallback(() => setAttempt((n) => n + 1), [setAttempt]);
  const hasActiveFilters = query.trim().length > 0 || effectiveCategory !== "all" || district !== "all";

  return (
    <div className="min-h-screen bg-[#f3f0e6] text-[#14251d]">
      <Navbar />
      <main id="main-content">
        <section className="border-b border-[#d6c7a6]/70 bg-[#ebe9df]">
          <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-14">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#586657] hover:text-[#14251d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]">
              <ArrowLeft size={15} aria-hidden="true" /> Back home
            </Link>
            <p className="mt-6 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#687764] uppercase">
              <span className="h-px w-7 bg-[#82947a]" aria-hidden="true" />
              The harvest marketplace
            </p>
            <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.05] tracking-[-0.035em] text-[#14251d] sm:text-5xl lg:text-6xl">
              Open harvests, ready to reserve.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#586657] sm:text-lg">
              Browse real batches listed by growers. See what is fresh, what it costs, and where it was harvested.
            </p>
          </div>
        </section>

        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="mb-8 grid gap-4 rounded-sm border border-[#d6c7a6]/80 bg-[#f3f0e6] p-4 sm:p-5 lg:grid-cols-[1fr_auto_auto_auto] lg:items-end">
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#64745f] uppercase"><Search size={13} aria-hidden="true" />Search harvests</span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Crop, title, farm, or district" className="min-h-11 w-full rounded-sm border border-[#c9c4b3] bg-[#ebe9df] px-4 text-sm text-[#14251d] placeholder:text-[#7a8676] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]" />
              </label>
              <label className="block">
                <span className="mb-2 block text-[11px] font-semibold tracking-[0.14em] text-[#64745f] uppercase">Category</span>
                <select value={effectiveCategory} onChange={(e) => { setCategoryTouched(true); setCategory(e.target.value); }} className="min-h-11 w-full rounded-sm border border-[#c9c4b3] bg-[#ebe9df] px-4 text-sm text-[#14251d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a] lg:min-w-44">
                  <option value="all">All categories</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-[11px] font-semibold tracking-[0.14em] text-[#64745f] uppercase">District</span>
                <select value={district} onChange={(e) => setDistrict(e.target.value)} className="min-h-11 w-full rounded-sm border border-[#c9c4b3] bg-[#ebe9df] px-4 text-sm text-[#14251d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a] lg:min-w-44">
                  <option value="all">All districts</option>
                  {districts.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#64745f] uppercase"><SlidersHorizontal size={13} aria-hidden="true" />Sort</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="min-h-11 w-full rounded-sm border border-[#c9c4b3] bg-[#ebe9df] px-4 text-sm text-[#14251d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a] lg:min-w-44">
                  <option value="newest">Newest first</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="available">Most available</option>
                </select>
              </label>
            </div>

            {state.status === "loading" && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6" aria-busy="true" aria-live="polite">
                <span className="sr-only">Loading harvest batches</span>
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} aria-hidden="true" className="overflow-hidden border border-[#d6c7a6]/80">
                    <div className="aspect-[1.28] animate-pulse bg-[#dcd8cb]" />
                    <div className="space-y-3 p-5">
                      <div className="h-4 w-1/3 animate-pulse bg-[#dcd8cb]" />
                      <div className="h-7 w-3/4 animate-pulse bg-[#dcd8cb]" />
                      <div className="h-4 w-full animate-pulse bg-[#e5e1d5]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {state.status === "error" && (
              <div role="alert" className="border border-[#d6c7a6] bg-[#ebe9df] px-6 py-10 sm:px-8">
                <p className="font-serif text-2xl text-[#14251d]">Harvest batches could not be loaded.</p>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#586657]">{state.message}</p>
                <button type="button" onClick={retry} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#14251d] px-5 py-3 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                  <RefreshCw size={15} aria-hidden="true" /> Try again
                </button>
              </div>
            )}

            {state.status === "success" && (
              <>
                <div className="mb-5 flex items-center justify-between gap-4">
                  <p className="text-sm text-[#586657]" aria-live="polite">
                    Showing <span className="font-semibold text-[#14251d]">{filtered.length}</span> of {state.data.length} open {state.data.length === 1 ? "batch" : "batches"}
                  </p>
                  {hasActiveFilters && (
                    <button type="button" onClick={() => { setQuery(""); setCategoryTouched(true); setCategory("all"); setDistrict("all"); }} className="text-sm font-medium text-[#36463a] underline decoration-[#82947a] underline-offset-4 hover:text-[#14251d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                      Clear filters
                    </button>
                  )}
                </div>

                {filtered.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                    {filtered.map((batch) => <BatchCard key={batch.id} batch={batch} />)}
                  </div>
                ) : (
                  <div role="status" className="border border-[#d6c7a6] bg-[#ebe9df] px-6 py-10 sm:px-8">
                    <p className="font-serif text-2xl text-[#14251d]">{state.data.length === 0 ? "No open harvests right now." : "No harvests match these filters."}</p>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#586657]">
                      {state.data.length === 0 ? "When growers list new open batches, they will appear here with real prices and availability." : "Try a different search, category, or district."}
                    </p>
                    {state.data.length > 0 && (
                      <button type="button" onClick={() => { setQuery(""); setCategoryTouched(true); setCategory("all"); setDistrict("all"); }} className="mt-5 rounded-full border border-[#c9c4b3] px-5 py-3 text-sm font-medium text-[#14251d] hover:bg-[#f3f0e6] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                        Clear filters
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default function BatchesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f3f0e6]" />}>
      <BatchesPageContent />
    </Suspense>
  );
}
