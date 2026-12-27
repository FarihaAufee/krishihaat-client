"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Leaf, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/features/admin/admin-auth";

export function AdminSignIn() {
  const { signIn, notice, clearNotice } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    if (!email.trim() || !password) {
      setError("Enter both your email address and password.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    clearNotice();

    try {
      await signIn(email.trim(), password);
      setPassword("");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to sign in right now. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="bg-[#14251d] px-4 py-2 text-center text-xs tracking-wide text-[#f3f0e6]">
        KrishiHaat administration
      </div>
      <main className="flex flex-1 items-center justify-center px-5 py-14 sm:px-8">
        <div className="w-full max-w-md rounded-xl border border-border bg-background p-7 shadow-[0_24px_70px_-40px_rgba(20,37,29,0.45)] sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#14251d] text-[#f3f0e6]">
              <Leaf size={20} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="leading-none">
              <p className="font-serif text-2xl tracking-[-0.04em] text-foreground">
                KrishiHaat
              </p>
              <p className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Admin console
              </p>
            </div>
          </div>

          <h1 className="mt-8 font-serif text-3xl tracking-[-0.03em] text-foreground">
            Sign in to your dashboard.
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Administrator credentials are required to view the overview and
            manage the marketplace catalog.
          </p>

          {notice && (
            <div
              role="status"
              className="mt-6 flex gap-2.5 rounded-lg border border-border bg-muted px-4 py-3 text-sm leading-6 text-foreground"
            >
              <Lock size={16} className="mt-1 shrink-0" aria-hidden="true" />
              <p>{notice}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase"
              >
                Email address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
                className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isSubmitting}
                className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm leading-6 text-destructive"
              >
                <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full rounded-full"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
