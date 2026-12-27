import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BatchCard } from "@/components/marketing/batch-card";
import { Reveal } from "@/components/marketing/reveal";
import { SectionHeading } from "@/components/marketing/section-heading";
import type { BatchApiRecord } from "@/lib/krishihaat-api";
import type { ResourceState } from "@/features/home/types";

type FeaturedBatchesProps = {
  state: ResourceState<BatchApiRecord>;
  onRetry: () => void;
};

export function FeaturedBatches({ state, onRetry }: FeaturedBatchesProps) {
  const latestBatches =
    state.status === "success" ? state.data.slice(0, 3) : [];

  return (
    <section className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="mb-10 flex flex-col gap-6 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Fresh from the growers"
            title="Latest open harvests."
            description="See what is currently open, with prices and remaining quantities from each grower's listing."
          />
          <Link
            href="/batches"
            className="inline-flex w-fit shrink-0 items-center gap-2 border-b border-[#82947a] pb-1 text-sm font-semibold text-[#14251d] transition-colors hover:border-[#14251d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]"
          >
            See all batches
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {state.status === "loading" && (
          <div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
            aria-busy="true"
            aria-live="polite"
          >
            <span className="sr-only">Loading harvest batches</span>
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="overflow-hidden border border-[#d6c7a6]/80"
              >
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
          <div
            role="alert"
            className="border border-[#d6c7a6] bg-[#f3f0e6] px-6 py-8"
          >
            <p className="font-serif text-2xl text-[#14251d]">
              Harvest batches could not be loaded.
            </p>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              {state.message}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 rounded-full bg-[#14251d] px-5 py-3 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]"
            >
              Try again
            </button>
          </div>
        )}

        {state.status === "success" && latestBatches.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {latestBatches.map((batch, index) => (
              <Reveal
                key={batch.id}
                delay={index * 0.07}
                className="h-full"
              >
                <BatchCard batch={batch} />
              </Reveal>
            ))}
          </div>
        )}

        {state.status === "success" && latestBatches.length === 0 && (
          <p
            role="status"
            className="border border-[#d6c7a6] px-6 py-8 text-sm leading-6 text-[#586657]"
          >
            No open harvest batches are available right now.
          </p>
        )}
      </div>
    </section>
  );
}
