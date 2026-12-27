"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowUpRight, Leaf, LogOut, Menu, UserRound } from "lucide-react";
import {
  clearStoredPublicToken,
  getStoredPublicSession,
  getStoredPublicToken,
  signOutPublic,
  subscribeAdminAuth,
} from "@/lib/krishihaat-api";

const navigation = [
  { label: "The harvest", href: "/batches" },
  { label: "Our story", href: "/about" },
];

export function Navbar() {
  const token = useSyncExternalStore(subscribeAdminAuth, getStoredPublicToken, () => null);
  const session = useMemo(
    () => (token ? getStoredPublicSession() : null),
    [token],
  );

  const handleSignOut = async () => {
    clearStoredPublicToken();
    await signOutPublic();
  };

  const accountHref =
    session?.role === "admin"
      ? "/admin"
      : session?.role === "user"
        ? "/orders"
        : session?.role === "operator" && session.isVerified
          ? "/operator"
          : "/";
  const accountLabel =
    session?.role === "admin"
      ? "Admin"
      : session?.role === "user"
        ? "My Orders"
        : session?.role === "operator" && session.isVerified
          ? "Operator Portal"
        : "Account";

  return (
    <>
      <div className="bg-[#14251d] px-4 py-2 text-center text-xs tracking-wide text-[#f3f0e6] sm:text-sm">
        A better kind of daily market - grown close, brought home with care.
      </div>
      <header className="relative z-30 border-b border-[#d6c7a6]/70 bg-[#f3f0e6]">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-14">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]"
            aria-label="KrishiHaat home"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-[#14251d] text-[#f3f0e6] transition-colors group-hover:bg-[#82947a] group-hover:text-[#14251d]">
              <Leaf size={19} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-serif text-[1.7rem] tracking-[-0.055em] text-[#14251d]">
                KrishiHaat
              </span>
              <span className="mt-1 text-[9px] font-semibold tracking-[0.2em] text-[#687764] uppercase">
                The harvest market
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-9 md:flex" aria-label="Main navigation">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm font-medium text-[#36463a] transition-colors hover:text-[#82947a] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]">
                {item.label}
              </Link>
            ))}
            <a href="#how-it-works" className="text-sm font-medium text-[#36463a] transition-colors hover:text-[#82947a] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]">
              How it works
            </a>
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            {session ? (
              <>
                <Link href={accountHref} className="inline-flex items-center gap-2 text-sm font-medium text-[#36463a] transition-colors hover:text-[#82947a] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]">
                  <UserRound size={15} aria-hidden="true" />
                  <span className="max-w-[160px] truncate">{session.name || session.email || accountLabel}</span>
                </Link>
                <button type="button" onClick={() => void handleSignOut()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#cfc2a3] px-5 text-sm font-medium text-[#14251d] transition-colors hover:bg-[#eae6d9] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                  <LogOut size={15} aria-hidden="true" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-[#36463a] transition-colors hover:text-[#82947a] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]">
                  Log in
                </Link>
                <Link href="/register" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#14251d] px-5 text-sm font-medium text-[#f3f0e6] transition-colors hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
                  Join KrishiHaat
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          <details className="group relative md:hidden">
            <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-[#d6c7a6] text-[#14251d] transition-colors hover:bg-[#eae6d9] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a] [&::-webkit-details-marker]:hidden">
              <Menu size={21} aria-hidden="true" />
              <span className="sr-only">Toggle navigation</span>
            </summary>
            <nav className="absolute right-0 top-[calc(100%+0.75rem)] z-50 flex w-64 flex-col gap-1 rounded-xl border border-[#d6c7a6] bg-[#f3f0e6] p-3 shadow-[0_16px_50px_-24px_rgba(20,37,29,0.45)]" aria-label="Mobile navigation">
              {[...navigation, { label: "How it works", href: "/#how-it-works" }].map((item) => (
                <Link key={item.label} href={item.href} className="rounded-lg px-3 py-3 text-sm font-medium text-[#14251d] hover:bg-[#eae6d9] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]">
                  {item.label}
                </Link>
              ))}
              <div className="my-1 border-t border-[#d6c7a6]" />
              {session ? (
                <>
                  <Link href={accountHref} className="rounded-lg px-3 py-3 text-sm font-medium text-[#14251d] hover:bg-[#eae6d9] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]">
                    {session.name || session.email || accountLabel}
                  </Link>
                  <button type="button" onClick={() => void handleSignOut()} className="mt-1 rounded-lg border border-[#d6c7a6] px-3 py-3 text-left text-sm font-medium text-[#14251d] hover:bg-[#eae6d9] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]">
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="rounded-lg px-3 py-3 text-sm font-medium text-[#14251d] hover:bg-[#eae6d9] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]">
                    Log in
                  </Link>
                  <Link href="/register" className="mt-1 rounded-lg bg-[#14251d] px-3 py-3 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#82947a]">
                    Join KrishiHaat
                  </Link>
                </>
              )}
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}
