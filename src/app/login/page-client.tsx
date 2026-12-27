"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { AlertCircle, Leaf, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearStoredPublicToken, getStoredPublicSession, signInPublic, signOutPublic, storePublicToken } from "@/lib/krishihaat-api";

const getSafeNext = (value: string | null): string => {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNext(searchParams.get("next"));
  const [existing] = useState(() => getStoredPublicSession());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOutPublic();
    } finally {
      clearStoredPublicToken();
    }
    window.location.reload();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!email.trim() || !password) {
      setError("Enter both your email address and password.");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const session = await signInPublic(email.trim(), password);
      storePublicToken(session.token);
      router.push(session.role === "admin" ? "/admin" : nextPath);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-140px)] bg-background px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-start">
        <section className="rounded-2xl border border-border bg-[#efe8d7] p-7 sm:p-9">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Welcome back</p>
          <h1 className="mt-4 max-w-[10ch] font-serif text-5xl leading-[0.95] tracking-[-0.04em] text-foreground sm:text-6xl">
            Back to the harvest.
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
            Sign in to manage your KrishiHaat account. Administrators will be taken to the admin console.
          </p>
          <div className="mt-8 space-y-3 text-sm text-foreground/80">
            <p className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#82947a]" />Fresh batches from verified farms.</p>
            <p className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#82947a]" />Clear pricing and delivery details.</p>
            <p className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#82947a]" />Your session stays on this device.</p>
          </div>
        </section>

        <div className="rounded-xl border border-border bg-background p-7 shadow-[0_24px_70px_-40px_rgba(20,37,29,0.45)] sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#14251d] text-[#f3f0e6]">
              <Leaf size={20} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="leading-none">
              <p className="font-serif text-2xl tracking-[-0.04em] text-foreground">KrishiHaat</p>
              <p className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Account sign in</p>
            </div>
          </div>

          {existing && (
            <div role="status" className="mt-6 flex gap-2.5 rounded-lg border border-border bg-muted px-4 py-3 text-sm leading-6 text-foreground">
              <Lock size={16} className="mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p>Signed in as <span className="font-medium">{existing.email ?? "your account"}</span>.</p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <Link href={existing.role === "admin" ? "/admin" : "/"} className="font-medium text-[#4f6a56] underline underline-offset-4">Continue</Link>
                  <button type="button" onClick={() => void handleSignOut()} className="font-medium text-muted-foreground underline underline-offset-4">Sign out</button>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Email address</label>
              <input id="login-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting}
                className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                placeholder="you@example.com" />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Password</label>
              <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isSubmitting}
                className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                placeholder="Enter your password" />
            </div>
            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm leading-6 text-destructive">
                <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}
            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full rounded-full">
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground">
            New to KrishiHaat?{" "}
            <Link href={nextPath !== "/" ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"} className="font-medium text-foreground underline decoration-[#82947a] underline-offset-4">Create an account</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function LoginPageClient() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-140px)] bg-background" />}>
      <LoginForm />
    </Suspense>
  );
}
