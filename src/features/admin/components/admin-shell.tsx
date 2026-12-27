"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, LayoutDashboard, Leaf, LogOut, Package, ShoppingBag, Sprout, Tags, Users } from "lucide-react";
import { Toaster } from "sonner";
import "sonner/dist/styles.css";
import { Button } from "@/components/ui/button";
import { AdminAuthProvider, useAdminAuth } from "@/features/admin/admin-auth";
import { AdminSignIn } from "@/features/admin/components/admin-sign-in";

const navigation = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Categories", href: "/admin/categories", icon: Tags },
  { label: "Crops", href: "/admin/crops", icon: Sprout },
  { label: "Batches", href: "/admin/batches", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Transactions", href: "/admin/transactions", icon: CreditCard },
  { label: "Users", href: "/admin/users", icon: Users },
];

function AdminShellContent({ children }: { children: React.ReactNode }) {
  const { status, session, signOut } = useAdminAuth();
  const pathname = usePathname();

  if (status === "loading") {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-background"
        aria-busy="true"
        aria-live="polite"
      >
        <span className="sr-only">Loading administrator console</span>
        <div className="w-full max-w-4xl space-y-4 px-6">
          <div className="h-14 w-full animate-pulse rounded-lg bg-muted" />
          <div className="h-64 w-full animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <AdminSignIn />;
  }

  return (
    <div className="min-h-full bg-background">
      <div className="bg-[#14251d] px-4 py-2 text-center text-xs tracking-wide text-[#f3f0e6]">
        A better kind of daily market - grown close, brought home with care.
      </div>

      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82947a]"
              aria-label="KrishiHaat home"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-[#14251d] text-[#f3f0e6] transition-colors group-hover:bg-[#82947a] group-hover:text-[#14251d]">
                <Leaf size={18} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className="font-serif text-2xl tracking-[-0.05em] text-foreground">
                KrishiHaat
              </span>
            </Link>
            <span className="hidden rounded-full border border-border bg-muted px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase sm:inline-block">
              Admin console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-[200px] truncate text-xs text-muted-foreground md:inline">
              {session?.email ?? "Administrator"}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void signOut()}
              className="rounded-full"
            >
              <LogOut size={14} aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] flex-col md:flex-row">
        <aside className="border-b border-border bg-[#ebe9df]/60 px-5 py-3 md:w-60 md:shrink-0 md:border-r md:border-b-0 md:px-4 md:py-8">
          <p className="hidden px-3 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase md:block">
            Administration
          </p>
          <nav
            aria-label="Administrator navigation"
            className="flex gap-2 md:mt-4 md:flex-col"
          >
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] ${
                    active
                      ? "bg-[#14251d] text-[#f3f0e6]"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main id="main-content" className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
          {children}
        </main>
      </div>

      <Toaster position="bottom-right" richColors />
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminShellContent>{children}</AdminShellContent>
    </AdminAuthProvider>
  );
}
