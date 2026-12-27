import Link from "next/link";
import { ArrowUpRight, Leaf } from "lucide-react";

const footerLinks = [
  { label: "The harvest", href: "/batches" },
  { label: "Our story", href: "/about" },
  { label: "Log in", href: "/login" },
  { label: "Create an account", href: "/register" },
];

export function Footer() {
  return (
    <footer className="bg-[#14251d] text-[#f3f0e6]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="grid gap-12 py-14 sm:grid-cols-2 sm:py-16 lg:grid-cols-[1.3fr_0.7fr_0.8fr] lg:gap-20 lg:py-20">
          <div className="max-w-md">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-[#82947a] text-[#14251d]">
                <Leaf size={19} aria-hidden="true" />
              </span>
              <span className="font-serif text-3xl tracking-[-0.05em]">
                KrishiHaat
              </span>
            </Link>
            <p className="mt-5 text-sm leading-7 text-[#d0d7ca]">
              A more considered way to bring good food home - with local
              growers at the heart of every harvest.
            </p>
          </div>
          <div>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-[#c5d0bd] uppercase">
              Find your way
            </h2>
            <ul className="mt-5 space-y-3">
              {footerLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-sm text-[#f3f0e6] transition-colors hover:text-[#c5d0bd] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]"
                  >
                    {item.label}
                    {item.href === "/register" && (
                      <ArrowUpRight size={13} aria-hidden="true" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-[#c5d0bd] uppercase">
              A note from the field
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-7 text-[#d0d7ca]">
              Seasonal food changes with the weather. Our harvest does too - and that is part of what makes it good.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-[#f3f0e6]/20 py-5 text-xs text-[#c5d0bd] sm:flex-row sm:items-center sm:justify-between">
          <p>� KrishiHaat. Good things, grown close.</p>
          <p>Made for a more thoughtful table.</p>
        </div>
      </div>
    </footer>
  );
}
