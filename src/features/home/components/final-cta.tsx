import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";
import { Reveal } from "@/components/marketing/reveal";

export function FinalCta() {
  return (
    <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
      <Reveal className="mx-auto max-w-[1440px]">
        <div className="grid overflow-hidden rounded-[1.25rem] bg-[#d6c7a6] lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col items-start justify-center px-7 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-20">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#465641] uppercase">
              <Leaf size={15} aria-hidden="true" />
              Your table, a little closer to the land
            </p>
            <h2 className="mt-5 max-w-xl font-serif text-4xl leading-[1.05] tracking-[-0.035em] text-[#14251d] sm:text-5xl lg:text-6xl">
              Make room for a better kind of good.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#36463a]">
              Find your next favorite harvest, meet the people who grow it and
              bring something good to the table.
            </p>
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/batches"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#14251d] px-6 text-sm font-medium text-[#f3f0e6] transition-colors hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#64745f]"
              >
                Find your harvest
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-12 items-center justify-center rounded-full px-5 text-sm font-semibold text-[#14251d] transition-colors hover:bg-[#f3f0e6]/50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#64745f]"
              >
                Join the community
              </Link>
            </div>
          </div>
          <div className="relative min-h-64 sm:min-h-80 lg:min-h-[480px]">
            <Image
              src="/images/hero-farm.jpg"
              alt="Sun setting over fields, a reminder of where good food begins"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
