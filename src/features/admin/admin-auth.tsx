"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  clearStoredAdminToken,
  getStoredAdminSession,
  signInAdmin,
  signOutAdmin,
  storeAdminToken,
  subscribeAdminAuth,
  type AdminSession,
} from "@/lib/krishihaat-api";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AdminAuthContextValue = {
  status: AuthStatus;
  session: AdminSession | null;
  token: string | null;
  notice: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  handleUnauthorized: (message?: string) => void;
  clearNotice: () => void;
};

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(
    subscribeAdminAuth,
    getStoredAdminSession,
    () => null,
  );
  const [notice, setNotice] = useState<string | null>(null);
  const status: AuthStatus = session ? "authenticated" : "unauthenticated";

  const handleUnauthorized = useCallback((message?: string) => {
    clearStoredAdminToken();
    setNotice(
      message ?? "Your administrator session has expired. Please sign in again.",
    );
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const nextSession = await signInAdmin(email, password);
    storeAdminToken(nextSession.token);
    setNotice(null);
  }, []);

  const signOut = useCallback(async () => {
    await signOutAdmin();
    clearStoredAdminToken();
    setNotice(null);
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      status,
      session,
      token: session?.token ?? null,
      notice,
      signIn,
      signOut,
      handleUnauthorized,
      clearNotice,
    }),
    [status, session, notice, signIn, signOut, handleUnauthorized, clearNotice],
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider.");
  }

  return context;
}
