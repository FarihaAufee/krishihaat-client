"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Mail,
  RefreshCw,
  Search,
  Shield,
  UserRound,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/features/admin/admin-auth";
import type { UserListState, UserRoleFilter } from "@/features/admin/types";
import {
  ApiRequestError,
  getAdminUsers,
  updateAdminOperatorVerification,
  updateAdminUserRole,
  type AdminUserRecord,
} from "@/lib/krishihaat-api";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message.trim()
    ? error.message
    : "The request could not be completed. Please try again.";

const ROLE_LABELS: Record<AdminUserRecord["role"], string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

const formatDate = (value?: string): string => {
  if (!value) return "�";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "�";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const displayName = (user: AdminUserRecord): string =>
  user.name?.trim() || user.email?.trim() || "Unnamed account";

export function AdminUserManager() {
  const { token, handleUnauthorized } = useAdminAuth();
  const [state, setState] = useState<UserListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [roleFilter, setRoleFilter] = useState<UserRoleFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const pendingRef = useRef<string | null>(null);
  const requestKey = `${token ?? ""}|${attempt}|${roleFilter}|${appliedSearch}|${page}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  const runExclusive = useCallback(async <T,>(id: string, action: () => Promise<T>): Promise<T> => {
    if (pendingRef.current) throw new Error("Another user update is already in progress.");
    pendingRef.current = id;
    setPendingAction(id);
    try {
      return await action();
    } finally {
      pendingRef.current = null;
      setPendingAction(null);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    void getAdminUsers(
      token,
      {
        page,
        limit: 20,
        ...(roleFilter === "all" ? {} : { role: roleFilter }),
        ...(appliedSearch ? { search: appliedSearch } : {}),
      },
      controller.signal,
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", data });
          setLoadedKey(requestKey);
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const unauthorized =
          error instanceof ApiRequestError && (error.status === 401 || error.status === 403);
        if (unauthorized) handleUnauthorized(getErrorMessage(error));
        setState({ status: "error", message: getErrorMessage(error), unauthorized });
        setLoadedKey(requestKey);
      });
    return () => controller.abort();
  }, [token, attempt, roleFilter, appliedSearch, page, handleUnauthorized, requestKey]);

  const retry = useCallback(() => setAttempt((c) => c + 1), []);
  const busy = pendingAction !== null;
  const viewState: UserListState = loadedKey === requestKey ? state : { status: "loading" };

  const handleMutationError = useCallback((error: unknown) => {
    const message = getErrorMessage(error);
    if (error instanceof ApiRequestError && (error.status === 401 || error.status === 403)) {
      handleUnauthorized(message);
    } else {
      toast.error(message);
    }
  }, [handleUnauthorized]);

  const replaceUser = (updated: AdminUserRecord) => {
    setState((current) =>
      current.status === "success"
        ? { ...current, data: { ...current.data, users: current.data.users.map((u) => (u.id === updated.id ? updated : u)) } }
        : current,
    );
  };

  const handleRoleChange = async (user: AdminUserRecord, role: "user" | "operator") => {
    if (!token || busy || user.role === role || user.role === "admin") return;
    try {
      const updated = await runExclusive(`role:${user.id}`, () => updateAdminUserRole(token, user.id, role));
      replaceUser(updated);
      toast.success("User role updated", { description: `${displayName(updated)} is now ${ROLE_LABELS[updated.role].toLowerCase()}.` });
    } catch (error) {
      handleMutationError(error);
    }
  };

  const handleVerificationToggle = async (user: AdminUserRecord) => {
    if (!token || busy || user.role !== "operator") return;
    const next = !user.isVerified;
    try {
      const updated = await runExclusive(`verify:${user.id}`, () =>
        updateAdminOperatorVerification(token, user.id, next),
      );
      replaceUser(updated);
      toast.success(next ? "Operator verified" : "Operator verification revoked", {
        description: displayName(updated),
      });
    } catch (error) {
      handleMutationError(error);
    }
  };

  const applySearch = () => {
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const users = viewState.status === "success" ? viewState.data.users : [];
  const summary = {
    verifiedOperators: users.filter((u) => u.role === "operator" && u.isVerified).length,
    operators: users.filter((u) => u.role === "operator").length,
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Account management</p>
          <h1 className="font-serif text-4xl leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl">Users.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Review registered accounts and manage operator access using supported admin actions.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={busy || viewState.status === "loading"} onClick={retry} className="w-fit rounded-full">
          <RefreshCw size={14} aria-hidden="true" />Refresh
        </Button>
      </div>

      {viewState.status === "success" && (
        <div className="flex flex-wrap items-center gap-3" role="status">
          <span className="rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-medium text-foreground">Total: {viewState.data.total}</span>
          <span className="rounded-full border border-[#82947a]/50 bg-[#82947a]/15 px-3.5 py-1.5 text-xs font-medium text-foreground">Operators on page: {summary.operators}</span>
          <span className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground">Verified operators on page: {summary.verifiedOperators}</span>
        </div>
      )}

      <section className="rounded-xl border border-border bg-[#ebe9df]/60 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <label className="block flex-1">
              <span className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Search name or email</span>
              <div className="relative mt-2">
                <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applySearch(); } }}
                  placeholder="e.g. farmer@example.com"
                  className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>
            </label>
            <div className="flex items-end gap-2">
              <Button type="button" size="lg" onClick={applySearch} disabled={busy || viewState.status === "loading"} className="rounded-full">Search</Button>
              {(appliedSearch || searchInput) && (
                <Button type="button" variant="outline" size="lg" disabled={busy || viewState.status === "loading"} onClick={() => { setSearchInput(""); setAppliedSearch(""); setPage(1); }} className="rounded-full">Clear</Button>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2" aria-label="Filter users by role">
            {(["all", "user", "operator", "admin"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={roleFilter === value}
                disabled={busy || viewState.status === "loading"}
                onClick={() => { setRoleFilter(value); setPage(1); }}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82947a] disabled:opacity-50 ${roleFilter === value ? "border-[#14251d] bg-[#14251d] text-[#f3f0e6]" : "border-border bg-background text-foreground hover:bg-muted"}}`}
              >
                {value === "all" ? "All roles" : ROLE_LABELS[value]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {viewState.status === "loading" && (
        <div aria-busy="true" aria-live="polite" className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
          <span className="sr-only">Loading users</span>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} aria-hidden="true" className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex gap-4">
                <div className="size-11 animate-pulse rounded-full bg-muted" />
                <div className="space-y-2">
                  <div className="h-5 w-44 animate-pulse rounded bg-muted" />
                  <div className="h-3.5 w-64 animate-pulse rounded bg-muted/70" />
                  <div className="h-3.5 w-40 animate-pulse rounded bg-muted/70" />
                </div>
              </div>
              <div className="h-9 w-48 animate-pulse rounded-full bg-muted" />
            </div>
          ))}
        </div>
      )}

      {viewState.status === "error" && (
        <div role="alert" className="rounded-xl border border-border bg-background px-6 py-8">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 shrink-0 text-destructive" aria-hidden="true" />
            <div>
              <p className="font-serif text-2xl text-foreground">Users could not be loaded.</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{viewState.message}</p>
              {viewState.unauthorized && <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in with an administrator account to continue.</p>}
              <Button type="button" size="lg" disabled={busy} onClick={retry} className="mt-5 rounded-full"><RefreshCw size={14} aria-hidden="true" />Try again</Button>
            </div>
          </div>
        </div>
      )}

      {viewState.status === "success" && users.length === 0 && (
        <div role="status" className="flex flex-col items-start rounded-xl border border-border bg-[#ebe9df]/70 px-6 py-10">
          <span className="flex size-11 items-center justify-center rounded-full bg-background text-foreground"><Users size={19} aria-hidden="true" /></span>
          <p className="mt-5 font-serif text-2xl text-foreground">No users found.</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {appliedSearch || roleFilter !== "all" ? "Try a different search or role filter." : "Registered accounts will appear here."}
          </p>
        </div>
      )}

      {viewState.status === "success" && users.length > 0 && (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
          {users.map((user) => {
            const name = displayName(user);
            const initial = (name[0] ?? "U").toUpperCase();
            const roleBusy = pendingAction === `role:${user.id}`;
            const verifyBusy = pendingAction === `verify:${user.id}`;
            return (
              <li key={user.id} className="px-5 py-5 sm:px-6">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="flex min-w-0 gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#14251d] text-sm font-semibold text-[#f3f0e6]" aria-hidden="true">
                      {initial}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <p className="truncate text-sm font-semibold text-foreground">{name}</p>
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          user.role === "admin" ? "border-[#14251d]/30 bg-[#14251d]/10 text-foreground" : user.role === "operator" ? "border-[#82947a]/50 bg-[#82947a]/15 text-foreground" : "border-border bg-muted text-muted-foreground"
                        }`}>
                          {user.role === "admin" ? <Shield size={11} aria-hidden="true" /> : <UserRound size={11} aria-hidden="true" />}
                          {ROLE_LABELS[user.role]}
                        </span>
                        {user.role === "operator" && (
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${user.isVerified ? "border-[#82947a]/50 bg-[#82947a]/15 text-foreground" : "border-amber-300 bg-amber-50 text-amber-900"}`}>
                            <BadgeCheck size={11} aria-hidden="true" />
                            {user.isVerified ? "Verified operator" : "Verification pending"}
                          </span>
                        )}
                        {user.emailVerified && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                            <Mail size={11} aria-hidden="true" />Email verified
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-muted-foreground">{user.email ?? "No email"}</p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {user.phone && <span>Phone: <span className="text-foreground/80">{user.phone}</span></span>}
                        {user.district && <span>District: <span className="text-foreground/80">{user.district}</span></span>}
                        {user.farmName && <span>Farm: <span className="text-foreground/80">{user.farmName}</span></span>}
                        <span>Joined: <span className="text-foreground/80">{formatDate(user.createdAt)}</span></span>
                      </div>
                      <p className="mt-2 truncate font-mono text-[11px] text-muted-foreground" title={user.id}>ID: {user.id}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:flex-wrap xl:justify-end">
                    {user.role === "admin" ? (
                      <span className="text-xs text-muted-foreground">Administrator accounts are protected.</span>
                    ) : (
                      <>
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-medium">Role</span>
                          <select
                            value={user.role}
                            disabled={busy}
                            onChange={(e) => {
                              const next = e.target.value;
                              if (next === "user" || next === "operator") void handleRoleChange(user, next);
                            }}
                            className="h-9 rounded-full border border-input bg-background px-3 text-xs font-medium text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                            aria-label={`Change role for ${name}`}
                          >
                            <option value="user">User</option>
                            <option value="operator">Operator</option>
                          </select>
                          {roleBusy && <span className="text-[11px]">Saving...</span>}
                        </label>
                        {user.role === "operator" && (
                          <Button type="button" variant={user.isVerified ? "outline" : "default"} size="sm" disabled={busy} onClick={() => void handleVerificationToggle(user)} className="rounded-full">
                            <BadgeCheck size={14} aria-hidden="true" />
                            {verifyBusy ? "Saving..." : user.isVerified ? "Revoke verification" : "Verify operator"}
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {viewState.status === "success" && viewState.data.pages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            Page {viewState.data.page} of {viewState.data.pages} ({viewState.data.total} users)
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" className="rounded-full" disabled={busy || viewState.data.page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
            <Button type="button" variant="outline" size="sm" className="rounded-full" disabled={busy || viewState.data.page >= viewState.data.pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
