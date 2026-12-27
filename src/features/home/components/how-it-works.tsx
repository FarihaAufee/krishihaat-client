import Link from "next/link";
import { ArrowRight, HandCoins, PackageCheck, Sprout } from "lucide-react";
import { Reveal } from "@/components/marketing/reveal";
import { SectionHeading } from "@/components/marketing/section-heading";

const steps = [
  {
    number: "01",
    title: "Find what's in season",
    description:
      "Browse real harvests from growers around you. Each batch tells you where it began.",
    icon: Sprout,
  },
  {
    number: "02",
    title: "Choose your batch",
    description:
      "Pick the crops and quantities that suit your home, with clear details and no guesswork.",
    icon: HandCoins,
  },
  {
    number: "03",
    title: "Welcome it home",
    description:
      "Your order is gathered with care and brought to your door, ready for the table.",
    icon: PackageCheck,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-[#e4e6dc] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal>
            <SectionHeading
              eyebrow="Good food, made simple"
              title="From our fields to your table."
              description="A more direct connection between the people who grow your food and the people who love to eat it."
            />
            <Link
              href="/about"
              className="mt-7 inline-flex items-center gap-2 border-b border-[#82947a] pb-1 text-sm font-semibold text-[#14251d] transition-colors hover:border-[#14251d] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]"
            >
              Get to know us
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </Reveal>
          <div className="grid gap-0 sm:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <Reveal
                  key={step.number}
                  delay={index * 0.08}
                  className="h-full"
                >
                  <article className="flex h-full flex-col border-t border-[#82947a]/60 py-6 sm:mr-5 sm:py-5 lg:mr-7">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-3xl text-[#82947a]">
                        {step.number}
                      </span>
                      <Icon
                        size={21}
                        strokeWidth={1.5}
                        className="text-[#64745f]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-7 font-serif text-[1.45rem] leading-tight text-[#14251d]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-[#586657]">
                      {step.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
