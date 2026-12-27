import {
  HeartHandshake,
  Leaf,
  MapPinned,
} from "lucide-react";
import { Reveal } from "@/components/marketing/reveal";
import { SectionHeading } from "@/components/marketing/section-heading";

const reasons = [
  {
    title: "The grower is never far away",
    description:
      "Know the hands and the place behind what you bring home. Good food has a story worth sharing.",
    icon: HeartHandshake,
  },
  {
    title: "In season means at its best",
    description:
      "We follow nature's calendar, making room for the flavor and care that only comes with the right time.",
    icon: Leaf,
  },
  {
    title: "Closer fields, fresher tables",
    description:
      "Choosing from nearby harvests keeps the journey simple and supports the people who grow around us.",
    icon: MapPinned,
  },
];

export function WhyKrishiHaat() {
  return (
    <section className="bg-[#14251d] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 lg:px-14">
        <Reveal className="lg:sticky lg:top-12 lg:self-start">
          <SectionHeading
            eyebrow="A market with meaning"
            title="Good food should do good, too."
            description="We believe the way food is grown and shared can bring us closer to the land, our neighbors and the seasons."
            inverse
          />
        </Reveal>
        <div className="divide-y divide-[#f3f0e6]/20">
          {reasons.map((reason, index) => {
            const Icon = reason.icon;

            return (
              <Reveal key={reason.title} delay={index * 0.08}>
                <article className="grid gap-4 py-6 first:pt-0 last:pb-0 sm:grid-cols-[3.5rem_1fr] sm:gap-6 sm:py-8">
                  <span className="flex size-12 items-center justify-center rounded-full border border-[#82947a]/60 text-[#c5d0bd]">
                    <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl leading-tight text-[#f3f0e6] sm:text-[1.8rem]">
                      {reason.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-[#d0d7ca] sm:text-base">
                      {reason.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
