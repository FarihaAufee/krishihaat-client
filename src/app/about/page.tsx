import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, MapPin, Sprout, Users } from "lucide-react";
import { Footer } from "@/components/marketing/footer";
import { Navbar } from "@/components/marketing/navbar";

const values = [
  {
    icon: Sprout,
    title: "Rooted in real harvests",
    description: "KrishiHaat is built around actual crop and batch listings from growers, with clear prices, quantities, and harvest details.",
  },
  {
    icon: Users,
    title: "Closer to the grower",
    description: "The marketplace makes it easier to see who grew the food, where it came from, and what is available right now.",
  },
  {
    icon: MapPin,
    title: "Local by design",
    description: "By connecting nearby growers and buyers, KrishiHaat supports fresher food, fairer visibility, and stronger local food systems.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f3f0e6] text-[#14251d]">
      <Navbar />
      <main id="main-content">
        <section className="border-b border-[#d6c7a6]/70 bg-[#ebe9df]">
          <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-end lg:px-14 lg:py-20">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#687764] uppercase">
                <span className="h-px w-7 bg-[#82947a]" aria-hidden="true" />
                Our story
              </p>
              <h1 className="mt-5 max-w-3xl font-serif text-4xl leading-[1.04] tracking-[-0.04em] text-[#14251d] sm:text-5xl lg:text-6xl">
                A marketplace that keeps food close to its source.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-[#586657] sm:text-lg">
                KrishiHaat connects local growers and buyers through a simple harvest marketplace. Growers list real batches. Buyers see what is fresh, what it costs, and where it comes from.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/batches" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#14251d] px-6 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                  Browse the harvest <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/#featured-crops" className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#c9c4b3] px-6 text-sm font-medium text-[#14251d] hover:bg-[#f3f0e6] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                  Explore crops
                </Link>
              </div>
            </div>
            <div className="relative aspect-[1.05] overflow-hidden rounded-[1.25rem] bg-[#d6c7a6]">
              <Image src="/images/hero-farm.jpg" alt="Farm field in warm evening light" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#14251d]/70 to-transparent px-6 pb-6 pt-24 text-[#f3f0e6]">
                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#d9e0d1]">KrishiHaat</p>
                <p className="mt-1 font-serif text-2xl">Good food, grown close.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#687764] uppercase">What KrishiHaat does</p>
              <h2 className="mt-4 font-serif text-3xl tracking-[-0.03em] text-[#14251d] sm:text-4xl">Simple, honest, and practical.</h2>
              <p className="mt-4 text-base leading-7 text-[#586657]">
                The goal is not to make food feel distant or complicated. It is to make local harvests visible, trustworthy, and easy to buy.
              </p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {values.map((value) => {
                const Icon = value.icon;
                return (
                  <article key={value.title} className="rounded-sm border border-[#d6c7a6]/80 bg-[#ebe9df] p-6">
                    <span className="flex size-11 items-center justify-center rounded-full bg-[#14251d] text-[#f3f0e6]">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-serif text-2xl tracking-[-0.02em] text-[#14251d]">{value.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#586657]">{value.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-[#d6c7a6]/60 bg-[#ebe9df] py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1440px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-14">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#687764] uppercase">How it works</p>
              <h2 className="mt-4 font-serif text-3xl tracking-[-0.03em] text-[#14251d] sm:text-4xl">From field to table, with clarity.</h2>
            </div>
            <ol className="grid gap-6 sm:grid-cols-2">
              {[
                ["01", "Growers list harvests", "Verified operators create crop batches with real availability, pricing, and harvest details."],
                ["02", "Buyers explore", "People browse crops and open batches, compare options, and choose what fits their needs."],
                ["03", "Details stay visible", "Each batch shows origin, quantity, price, and status so decisions are based on real information."],
                ["04", "Local food moves", "The result is a more direct path between the people who grow food and the people who bring it home."],
              ].map(([num, title, desc]) => (
                <li key={num} className="border-t border-[#c9c4b3] pt-4">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#82947a]">{num}</p>
                  <h3 className="mt-2 text-base font-semibold text-[#14251d]">{title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[#586657]">{desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="rounded-[1.25rem] bg-[#14251d] px-7 py-10 text-[#f3f0e6] sm:px-10 sm:py-12 lg:flex lg:items-end lg:justify-between lg:gap-8">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#c5d0bd] uppercase">
                  <Leaf size={14} aria-hidden="true" /> The KrishiHaat promise
                </p>
                <h2 className="mt-4 font-serif text-3xl tracking-[-0.03em] sm:text-4xl">Freshness you can trace, value you can understand.</h2>
                <p className="mt-4 text-sm leading-7 text-[#d0d7ca] sm:text-base">
                  Whether you are here to buy or to grow, KrishiHaat is designed to make the local harvest feel open, fair, and human.
                </p>
              </div>
              <Link href="/batches" className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#f3f0e6] px-6 text-sm font-medium text-[#14251d] hover:bg-[#eae6d9] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a] lg:mt-0">
                See open harvests <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
