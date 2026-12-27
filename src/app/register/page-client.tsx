"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { registerPublic, signInPublic, storePublicToken } from "@/lib/krishihaat-api";

const getSafeNext = (value: string | null): string => {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
};

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNext(searchParams.get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !password) {
      setError("Name, email, and password are required.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await registerPublic({
        name: trimmedName,
        email: trimmedEmail,
        password,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(district.trim() ? { district: district.trim() } : {}),
      });
      try {
        const session = await signInPublic(trimmedEmail, password);
        storePublicToken(session.token);
        router.push(nextPath);
        router.refresh();
      } catch {
        router.push(`/login?next=${encodeURIComponent(nextPath)}`);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create your account right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-140px)] bg-background px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:items-start">
        <section className="rounded-2xl border border-border bg-[#efe8d7] p-7 sm:p-9">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Join the market</p>
          <h1 className="mt-4 max-w-[11ch] font-serif text-5xl leading-[0.95] tracking-[-0.04em] text-foreground sm:text-6xl">
            Fresh food, closer to home.
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
            Create a customer account to shop harvest batches from local growers with clear prices and real availability.
          </p>
          <div className="mt-8 space-y-3 text-sm text-foreground/80">
            <p className="flex items-center gap-2"><CheckCircle2 size={16} className="text-[#5f7a63]" aria-hidden="true" />One account for browsing and ordering.</p>
            <p className="flex items-center gap-2"><CheckCircle2 size={16} className="text-[#5f7a63]" aria-hidden="true" />No hidden role or operator signup.</p>
            <p className="flex items-center gap-2"><CheckCircle2 size={16} className="text-[#5f7a63]" aria-hidden="true" />Your password is handled by secure sign-in.</p>
          </div>
        </section>

        <div className="rounded-xl border border-border bg-background p-7 shadow-[0_24px_70px_-40px_rgba(20,37,29,0.45)] sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#14251d] text-[#f3f0e6]">
              <Leaf size={20} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="leading-none">
              <p className="font-serif text-2xl tracking-[-0.04em] text-foreground">KrishiHaat</p>
              <p className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Create account</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Full name</label>
              <input id="reg-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} disabled={isSubmitting}
                className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                placeholder="Your name" />
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Email address</label>
              <input id="reg-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting}
                className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                placeholder="you@example.com" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-phone" className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Phone <span className="font-normal normal-case tracking-normal">(optional)</span></label>
                <input id="reg-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={isSubmitting}
                  className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                  placeholder="01XXXXXXXXX" />
              </div>
              <div>
                <label htmlFor="reg-district" className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">District <span className="font-normal normal-case tracking-normal">(optional)</span></label>
                <input id="reg-district" type="text" autoComplete="address-level2" value={district} onChange={(e) => setDistrict(e.target.value)} disabled={isSubmitting}
                  className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                  placeholder="Your district" />
              </div>
            </div>
            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Password</label>
              <input id="reg-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isSubmitting}
                className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                placeholder="At least 8 characters" />
            </div>
            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Confirm password</label>
              <input id="reg-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={isSubmitting}
                className="mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                placeholder="Re-enter password" />
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm leading-6 text-destructive">
                <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full rounded-full">
              {isSubmitting ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href={nextPath !== "/" ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"} className="font-medium text-foreground underline decoration-[#82947a] underline-offset-4">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPageClient() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-140px)] bg-background" />}>
      <RegisterForm />
    </Suspense>
  );
}
