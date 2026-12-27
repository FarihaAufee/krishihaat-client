import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Leaf } from "lucide-react";
import { Reveal } from "@/components/marketing/reveal";

export function Hero() {
  return (
    <section className="overflow-hidden">
      <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:px-14 lg:py-[4.5rem]">
        <Reveal className="relative z-10">
          <p className="mb-6 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#64745f] uppercase">
            <span className="h-px w-8 bg-[#82947a]" />
            A more thoughtful way to shop
          </p>
          <h1 className="max-w-[660px] text-[3.55rem] leading-[0.98] tracking-[-0.055em] text-[#14251d] sm:text-7xl lg:text-[5.5rem]">
            Good food
            <br />
            begins with
            <br />
            <span className="text-[#82947a]">good ground.</span>
          </h1>
          <p className="mt-7 max-w-[440px] text-base leading-7 text-[#586657] sm:text-lg sm:leading-8">
            Meet the growers behind your groceries. Bring home honest,
            seasonal food, harvested with care and shared while it is at its
            best.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/batches"
              className="inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-[#14251d] px-7 text-sm font-medium text-[#f3f0e6] transition-colors hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]"
            >
              Explore this week&apos;s harvest
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-[#14251d] transition-colors hover:bg-[#eae6d9] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]"
            >
              Meet the growers
            </Link>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#d6c7a6] pt-5 text-xs font-medium text-[#586657] sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <Leaf size={15} className="text-[#82947a]" aria-hidden="true" />
              Grown with care
            </span>
            <span>Harvested in season</span>
            <span>Shared close to home</span>
          </div>
        </Reveal>

        <Reveal delay={0.12} className="relative">
          <div className="relative aspect-[0.94] min-h-[360px] overflow-hidden rounded-[1.25rem] bg-[#d6c7a6] sm:aspect-[1.08] lg:aspect-[0.96]">
            <Image
              src="/images/hero-farm.jpg"
              alt="Golden evening light falling over an open farm field"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 56vw"
              className="object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-5 bg-gradient-to-t from-[#14251d]/75 via-[#14251d]/15 to-transparent px-6 pb-6 pt-24 text-[#f3f0e6] sm:px-8 sm:pb-8">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#d9e0d1]">
                  From the field
                </p>
                <p className="mt-1 font-serif text-2xl sm:text-3xl">
                  A better beginning.
                </p>
              </div>
              <span className="mb-1 hidden items-center gap-2 text-xs text-[#f3f0e6]/90 sm:flex">
                <span className="size-1.5 rounded-full bg-[#c4d2a7]" />
                Grown close, shared fresh
              </span>
            </div>
            <div className="absolute left-5 top-5 flex size-[5.4rem] flex-col items-center justify-center rounded-full bg-[#f3f0e6] text-center text-[#14251d] shadow-sm sm:left-7 sm:top-7">
              <Leaf size={17} className="mb-1 text-[#64745f]" aria-hidden="true" />
              <span className="text-[9px] leading-3 font-semibold tracking-[0.12em] uppercase">
                Rooted
                <br />
                in care
              </span>
            </div>
          </div>
          <a
            href="#featured-crops"
            className="mt-5 inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#64745f] hover:text-[#14251d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]"
          >
            Take a look around
            <ArrowDown size={14} aria-hidden="true" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
