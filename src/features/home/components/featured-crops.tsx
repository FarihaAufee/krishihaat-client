import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CropCard } from "@/components/marketing/crop-card";
import { Reveal } from "@/components/marketing/reveal";
import { SectionHeading } from "@/components/marketing/section-heading";
import type { CropApiRecord } from "@/lib/krishihaat-api";
import type { ResourceState } from "@/features/home/types";

type FeaturedCropsProps = {
  state: ResourceState<CropApiRecord>;
  onRetry: () => void;
};

export function FeaturedCrops({ state, onRetry }: FeaturedCropsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categories =
    state.status === "success"
      ? [...new Set(state.data.map((crop) => crop.category))]
      : [];
  const visibleCrops =
    state.status === "success"
      ? state.data.filter(
          (crop) =>
            selectedCategory === null || crop.category === selectedCategory,
        )
      : [];

  return (
    <section
      id="featured-crops"
      className="border-y border-[#d6c7a6]/60 bg-[#ebe9df] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="mb-10 flex flex-col gap-6 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Grown around you"
            title="Crops in the market."
            description="Explore active crop listings and the categories currently shared by growers."
          />
          <Link
            href="/batches"
            className="inline-flex w-fit shrink-0 items-center gap-2 border-b border-[#82947a] pb-1 text-sm font-semibold text-[#14251d] transition-colors hover:border-[#14251d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]"
          >
            Browse all harvests
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {state.status === "success" && categories.length > 0 && (
          <div
            className="mb-8 flex flex-wrap items-center gap-2"
            aria-label="Filter crops by category"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === null}
              onClick={() => setSelectedCategory(null)}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] ${
                selectedCategory === null
                  ? "border-[#14251d] bg-[#14251d] text-[#f3f0e6]"
                  : "border-[#c9c4b3] text-[#36463a] hover:bg-[#f3f0e6]"
              }`}
            >
              All crops
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] ${
                  selectedCategory === category
                    ? "border-[#14251d] bg-[#14251d] text-[#f3f0e6]"
                    : "border-[#c9c4b3] text-[#36463a] hover:bg-[#f3f0e6]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {state.status === "loading" && (
          <div
            className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7"
            aria-busy="true"
            aria-live="polite"
          >
            <span className="sr-only">Loading crops</span>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} aria-hidden="true">
                <div className="aspect-[0.84] animate-pulse bg-[#dcd8cb]" />
                <div className="mt-4 h-6 w-3/4 animate-pulse bg-[#dcd8cb]" />
                <div className="mt-3 h-4 w-full animate-pulse bg-[#e5e1d5]" />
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
              Crop listings could not be loaded.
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

        {state.status === "success" && visibleCrops.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
            {visibleCrops.map((crop, index) => (
              <Reveal
                key={crop.id}
                delay={index * 0.06}
                className="h-full"
              >
                <CropCard crop={crop} />
              </Reveal>
            ))}
          </div>
        )}

        {state.status === "success" && visibleCrops.length === 0 && (
          <p
            role="status"
            className="border border-[#d6c7a6] px-6 py-8 text-sm leading-6 text-[#586657]"
          >
            {state.data.length === 0
              ? "No active crops are listed right now."
              : `No crops are listed in ${selectedCategory}.`}
          </p>
        )}
      </div>
    </section>
  );
}
