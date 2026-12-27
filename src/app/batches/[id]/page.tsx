"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { BatchDetailClient } from "./batch-detail-client";

function BatchDetailRoute() {
  const params = useParams<{ id: string }>();
  const rawId = params?.id;
  const id = typeof rawId === "string" ? rawId : Array.isArray(rawId) ? rawId[0] ?? "" : "";
  return <BatchDetailClient id={id} />;
}

export default function BatchDetailPage() {
  return (
    <Suspense fallback={null}>
      <BatchDetailRoute />
    </Suspense>
  );
}
