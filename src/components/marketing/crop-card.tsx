import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BackendImage } from "@/components/marketing/backend-image";
import type { CropApiRecord } from "@/lib/krishihaat-api";

type CropCardProps = {
  crop: CropApiRecord;
};

export function CropCard({ crop }: CropCardProps) {
  return (
    <Link
      href="/batches"
      className="group block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]"
      aria-label={`Browse batches for ${crop.name}`}
    >
      <div className="relative aspect-[0.84] overflow-hidden bg-[#eae6d9]">
        <BackendImage
          src={crop.image}
          alt={crop.name}
          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 42vw, 24vw"
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="bg-[#f3f0e6] px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#36463a] uppercase">
            {crop.category}
          </span>
          {crop.season && (
            <span className="bg-[#f3f0e6] px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#36463a] uppercase">
              {crop.season}
            </span>
          )}
        </div>
        <span className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-[#f3f0e6] text-[#14251d] transition-colors group-hover:bg-[#14251d] group-hover:text-[#f3f0e6]">
          <ArrowUpRight size={17} aria-hidden="true" />
        </span>
      </div>
      <div className="border-b border-[#d6c7a6] py-4">
        <h3 className="font-serif text-2xl leading-tight text-[#14251d] sm:text-[1.7rem]">
          {crop.name}
        </h3>
        {crop.description && (
          <p className="mt-1.5 text-sm leading-6 text-[#586657]">
            {crop.description}
          </p>
        )}
      </div>
    </Link>
  );
}
