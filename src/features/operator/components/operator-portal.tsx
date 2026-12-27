"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AlertCircle, Boxes, CircleAlert, Leaf, Package, RefreshCw, ShoppingBag, Sprout } from "lucide-react";
import { Footer } from "@/components/marketing/footer";
import { Navbar } from "@/components/marketing/navbar";
import { Button } from "@/components/ui/button";
import { OperatorBatchCard } from "@/features/operator/components/operator-batch-card";
import { OperatorBatchForm } from "@/features/operator/components/operator-batch-form";
import {
  ApiRequestError,
  createOperatorBatch,
  fetchPublicList,
  getOperatorBatches,
  getStoredPublicSession,
  getStoredPublicToken,
  isCropApiRecord,
  subscribeAdminAuth,
  updateOperatorBatch,
  type CropApiRecord,
  type OperatorBatchRecord,
  type UpdateOperatorBatchInput,
} from "@/lib/krishihaat-api";

type DataState<T> =
  | { status: "loading" }
  | { status: "error"; message: string; forbidden: boolean }
  | { status: "success"; data: T };

const numberFormat = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message.trim() ? error.message : fallback;

const isForbiddenError = (error: unknown): boolean =>
  error instanceof ApiRequestError && (error.status === 401 || error.status === 403);

function StatCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <article className="rounded-sm border border-[#d6c7a6]/80 bg-[#ebe9df] p-5">
      <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] text-[#64745f] uppercase">
        {icon}{label}
      </p>
      <p className="mt-3 font-serif text-3xl tracking-[-0.03em] text-[#14251d]">{value}</p>
      <p className="mt-1 text-xs text-[#586657]">{detail}</p>
    </article>
  );
}

export function OperatorPortal() {
  const token = useSyncExternalStore(
    subscribeAdminAuth,
    getStoredPublicToken,
    () => null,
  );
  const session = useMemo(
    () => (token ? getStoredPublicSession() : null),
    [token],
  );
  const verifiedOperator =
    session?.role === "operator" && session.isVerified === true;

  const [batchState, setBatchState] = useState<DataState<OperatorBatchRecord[]>>({
    status: "loading",
  });
  const [batchAttempt, setBatchAttempt] = useState(0);
  const [loadedBatchKey, setLoadedBatchKey] = useState<string | null>(null);
  const [cropState, setCropState] = useState<DataState<CropApiRecord[]>>({
    status: "loading",
  });
  const [cropAttempt, setCropAttempt] = useState(0);
  const [loadedCropKey, setLoadedCropKey] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);

  const batchRequestKey = `${token ?? ""}|${batchAttempt}`;
  const cropRequestKey = `${cropAttempt}`;

  useEffect(() => {
    if (!verifiedOperator || !token) return;

    const controller = new AbortController();
    void getOperatorBatches(token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setBatchState({ status: "success", data });
          setLoadedBatchKey(batchRequestKey);
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setBatchState({
            status: "error",
            message: getErrorMessage(error, "Unable to load your batches."),
            forbidden: isForbiddenError(error),
          });
          setLoadedBatchKey(batchRequestKey);
        }
      });

    return () => controller.abort();
  }, [verifiedOperator, token, batchRequestKey]);

  useEffect(() => {
    if (!verifiedOperator) return;

    const controller = new AbortController();
    void fetchPublicList("/api/crops", isCropApiRecord, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setCropState({ status: "success", data: data.filter((crop) => crop.isActive) });
          setLoadedCropKey(cropRequestKey);
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setCropState({
            status: "error",
            message: getErrorMessage(error, "Unable to load active crops."),
            forbidden: false,
          });
          setLoadedCropKey(cropRequestKey);
        }
      });

    return () => controller.abort();
  }, [verifiedOperator, cropRequestKey]);

  const retryBatches = useCallback(
    () => setBatchAttempt((current) => current + 1),
    [],
  );
  const retryCrops = useCallback(
    () => setCropAttempt((current) => current + 1),
    [],
  );

  const batchesView: DataState<OperatorBatchRecord[]> =
    loadedBatchKey === batchRequestKey ? batchState : { status: "loading" };
  const cropsView: DataState<CropApiRecord[]> =
    loadedCropKey === cropRequestKey ? cropState : { status: "loading" };
  const batches = batchesView.status === "success" ? batchesView.data : [];
  const openCount = batches.filter((batch) => batch.status === "open").length;
  const dispatchedCount = batches.filter((batch) => batch.status === "dispatched").length;
  const availableKg = batches
    .filter((batch) => batch.status === "open")
    .reduce((total, batch) => total + batch.availableKg, 0);

  const onSaved = (saved: OperatorBatchRecord) => {
    setBatchState((current) =>
      current.status === "success"
        ? {
            ...current,
            data: current.data.some((batch) => batch.id === saved.id)
              ? current.data.map((batch) => (batch.id === saved.id ? saved : batch))
              : [saved, ...current.data],
          }
        : current,
    );
    setCreateOpen(false);
    setEditingBatchId(null);
  };

  const onDeleted = (batchId: string) => {
    setBatchState((current) =>
      current.status === "success"
        ? { ...current, data: current.data.filter((batch) => batch.id !== batchId) }
        : current,
    );
  };

  const accessDenied =
    batchesView.status === "error" && batchesView.forbidden;

  return (
    <div className="min-h-screen bg-[#f3f0e6] text-[#14251d]">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14 lg:px-14">
        <p className="text-xs font-semibold tracking-[0.18em] text-[#687764] uppercase">Grower workspace</p>
        <h1 className="mt-3 font-serif text-4xl tracking-[-0.035em] sm:text-5xl">Operator Portal.</h1>

        {!token && (
          <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] p-6" role="status">
            <h2 className="font-serif text-2xl">Sign in with a verified operator account</h2>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              Batch management and buyer delivery details are available only to verified operators.
            </p>
            <Link href={`/login?next=${encodeURIComponent("/operator")}`} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#14251d] px-5 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
              Sign in
            </Link>
          </section>
        )}

        {token && session?.role !== "operator" && (
          <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] p-6" role="status">
            <h2 className="font-serif text-2xl">Operator tools are not available for this account</h2>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              This workspace is restricted to verified operator accounts.
            </p>
            <Link href="/" className="mt-5 inline-flex min-h-11 items-center rounded-full border border-[#c9c4b3] px-5 text-sm font-medium text-[#14251d] hover:bg-[#f3f0e6] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
              Return home
            </Link>
          </section>
        )}

        {token && session?.role === "operator" && !session.isVerified && (
          <section className="mt-8 rounded-sm border border-amber-300 bg-amber-50 p-6" role="status">
            <CircleAlert size={20} className="text-amber-800" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-2xl text-[#14251d]">Verification pending</h2>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              An administrator must verify your operator account before batch and order tools become available.
            </p>
          </section>
        )}

        {verifiedOperator && accessDenied && (
          <section className="mt-8 rounded-sm border border-amber-300 bg-amber-50 p-6" role="alert">
            <CircleAlert size={20} className="text-amber-800" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-2xl text-[#14251d]">Operator access could not be verified</h2>
            <p className="mt-2 text-sm leading-6 text-[#586657]">
              {batchesView.message} Sign in again or contact an administrator if verification has changed.
            </p>
            <Link href="/login?next=%2Foperator" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#14251d] px-5 text-sm font-medium text-[#f3f0e6] hover:bg-[#294235] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#82947a]">
              Sign in again
            </Link>
          </section>
        )}

        {verifiedOperator && !accessDenied && (
          <>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <p className="max-w-2xl text-sm leading-6 text-[#586657] sm:text-base">
                Manage your harvest listings and review fulfillment details for orders placed against your batches.
              </p>
              <Button
                type="button"
                onClick={() => {
                  setEditingBatchId(null);
                  setCreateOpen((open) => !open);
                }}
                disabled={batchesView.status !== "success"}
                className="rounded-full"
              >
                <Sprout size={15} aria-hidden="true" />
                {createOpen ? "Close batch form" : "Create a batch"}
              </Button>
            </div>

            {batchesView.status === "loading" && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-live="polite">
                <span className="sr-only">Loading operator dashboard</span>
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={index} aria-hidden="true" className="h-28 animate-pulse rounded-sm bg-[#e5e1d5]" />
                ))}
              </div>
            )}

            {batchesView.status === "error" && (
              <section className="mt-8 rounded-sm border border-[#d6c7a6] bg-[#ebe9df] p-6" role="alert">
                <div className="flex items-start gap-3">
                  <AlertCircle size={19} className="mt-1 shrink-0 text-[#8a3c2f]" aria-hidden="true" />
                  <div>
                    <h2 className="font-serif text-2xl">Your batches could not be loaded</h2>
                    <p className="mt-2 text-sm leading-6 text-[#586657]">{batchesView.message}</p>
                    <Button type="button" onClick={retryBatches} className="mt-5 rounded-full">
                      <RefreshCw size={14} aria-hidden="true" /> Try again
                    </Button>
                  </div>
                </div>
              </section>
            )}

            {batchesView.status === "success" && (
              <>
                <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Operator statistics">
                  <StatCard icon={<Boxes size={14} aria-hidden="true" />} label="Your batches" value={String(batches.length)} detail="All harvest listings" />
                  <StatCard icon={<Package size={14} aria-hidden="true" />} label="Open listings" value={String(openCount)} detail="Currently visible to buyers" />
                  <StatCard icon={<Leaf size={14} aria-hidden="true" />} label="Available produce" value={`${numberFormat.format(availableKg)} kg`} detail="Across open batches" />
                  <StatCard icon={<ShoppingBag size={14} aria-hidden="true" />} label="In delivery" value={String(dispatchedCount)} detail="Batches marked dispatched" />
                </section>

                {createOpen && (
                  <section className="mt-8 rounded-sm border border-[#d6c7a6]/80 bg-[#ebe9df] p-5 sm:p-6">
                    <div className="mb-4">
                      <h2 className="font-serif text-2xl text-[#14251d]">Create a harvest batch</h2>
                      <p className="mt-1 text-sm leading-6 text-[#586657]">
                        The server sets the initial availability to your total quantity and assigns the batch to your operator account.
                      </p>
                    </div>
                    {cropsView.status === "loading" && (
                      <p className="text-sm text-[#586657]" aria-live="polite">Loading active crops…</p>
                    )}
                    {cropsView.status === "error" && (
                      <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-[#8a3c2f]">{cropsView.message}</p>
                        <Button type="button" variant="outline" onClick={retryCrops} className="rounded-full">
                          <RefreshCw size={14} aria-hidden="true" /> Retry
                        </Button>
                      </div>
                    )}
                    {cropsView.status === "success" && (
                      <OperatorBatchForm
                        key="create"
                        crops={cropsView.data}
                        onCreate={(input) => {
                          if (!token) throw new Error("Sign in again to continue.");
                          return createOperatorBatch(token, input);
                        }}
                        onUpdate={async () => {
                          throw new Error("Batch update is unavailable in create mode.");
                        }}
                        onSaved={onSaved}
                        onCancel={() => setCreateOpen(false)}
                      />
                    )}
                  </section>
                )}

                <section className="mt-10">
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.16em] text-[#64745f] uppercase">Your inventory</p>
                      <h2 className="mt-2 font-serif text-3xl tracking-[-0.03em] text-[#14251d]">Harvest batches</h2>
                    </div>
                    <Button type="button" variant="outline" onClick={retryBatches} className="rounded-full">
                      <RefreshCw size={14} aria-hidden="true" /> Refresh
                    </Button>
                  </div>

                  {batches.length === 0 && (
                    <div className="rounded-sm border border-[#d6c7a6] bg-[#ebe9df] px-6 py-10" role="status">
                      <Sprout size={22} className="text-[#64745f]" aria-hidden="true" />
                      <h3 className="mt-4 font-serif text-2xl text-[#14251d]">No batches yet</h3>
                      <p className="mt-2 max-w-xl text-sm leading-6 text-[#586657]">
                        Create a harvest batch to make it available to buyers.
                      </p>
                    </div>
                  )}

                  {batches.length > 0 && (
                    <div className="space-y-5">
                      {batches.map((batch) => (
                        <div key={batch.id}>
                          {editingBatchId === batch.id ? (
                            <section className="rounded-sm border border-[#d6c7a6]/80 bg-[#ebe9df] p-5 sm:p-6">
                              <h3 className="mb-4 font-serif text-2xl">Edit {batch.title}</h3>
                              <OperatorBatchForm
                                key={batch.id}
                                batch={batch}
                                crops={cropsView.status === "success" ? cropsView.data : []}
                                onCreate={async () => {
                                  throw new Error("Batch creation is unavailable in edit mode.");
                                }}
                                onUpdate={(id, input: UpdateOperatorBatchInput) => {
                                  if (!token) throw new Error("Sign in again to continue.");
                                  return updateOperatorBatch(token, id, input);
                                }}
                                onSaved={onSaved}
                                onCancel={() => setEditingBatchId(null)}
                              />
                            </section>
                          ) : (
                            <OperatorBatchCard
                              batch={batch}
                              token={token ?? ""}
                              onEdit={() => {
                                setCreateOpen(false);
                                setEditingBatchId(batch.id);
                              }}
                              onUpdated={onSaved}
                              onDeleted={onDeleted}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
