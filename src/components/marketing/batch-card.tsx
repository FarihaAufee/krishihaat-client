import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { BackendImage } from "@/components/marketing/backend-image";
import type { BatchApiRecord } from "@/lib/krishihaat-api";

type BatchCardProps = {
  batch: BatchApiRecord;
};

const currencyFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});

const quantityFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function BatchCard({ batch }: BatchCardProps) {
  const href = `/batches/${encodeURIComponent(batch.id)}`;

  return (
    <article className="group overflow-hidden rounded-sm border border-[#d6c7a6]/80 bg-[#f3f0e6]">
      <Link
        href={href}
        className="relative block aspect-[1.28] overflow-hidden bg-[#eae6d9] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#82947a]"
        aria-label={`View ${batch.title} details`}
      >
        <BackendImage
          src={batch.image}
          alt={`${batch.title} - ${batch.cropName}`}
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 44vw, 31vw"
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="bg-[#f3f0e6] px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#36463a] uppercase">
            {batch.category}
          </span>
          <span className="bg-[#f3f0e6] px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#36463a] uppercase">
            {batch.status}
          </span>
        </div>
        <span className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-[#f3f0e6] text-[#14251d] transition-colors group-hover:bg-[#14251d] group-hover:text-[#f3f0e6]">
          <ArrowUpRight size={17} aria-hidden="true" />
        </span>
      </Link>
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#64745f]">
          <MapPin size={13} aria-hidden="true" />
          {batch.district}
        </div>
        <h3 className="mt-2 font-serif text-[1.65rem] leading-tight text-[#14251d]">
          <Link
            href={href}
            className="rounded-sm hover:text-[#64745f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a]"
          >
            {batch.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-[#586657]">
          {batch.farmName || batch.operatorName}
        </p>
        {batch.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#586657]">
            {batch.description}
          </p>
        )}
        <p className="mt-3 text-xs text-[#64745f]">
          Harvest date: {dateFormatter.format(new Date(batch.harvestDate))}
        </p>
        <div className="mt-5 flex items-end justify-between border-t border-[#d6c7a6]/80 pt-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#64745f] uppercase">
              Price per kg
            </p>
            <p className="mt-1 text-sm font-semibold text-[#14251d]">
              {currencyFormatter.format(batch.pricePerKg)}
              <span className="ml-1 font-normal text-[#586657]">/ kg</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#64745f] uppercase">
              Available
            </p>
            <p className="mt-1 text-sm font-semibold text-[#14251d]">
              {quantityFormatter.format(batch.availableKg)} kg
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
