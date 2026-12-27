"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchPublicList,
  isBatchApiRecord,
  isCropApiRecord,
  type BatchApiRecord,
  type CropApiRecord,
} from "@/lib/krishihaat-api";
import type { ResourceState } from "@/features/home/types";
import { FeaturedBatches } from "@/features/home/components/featured-batches";
import { FeaturedCrops } from "@/features/home/components/featured-crops";

function usePublicList<T>(
  path: string,
  isItem: (value: unknown) => value is T,
): [ResourceState<T>, () => void] {
  const [state, setState] = useState<ResourceState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((currentAttempt) => currentAttempt + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    void fetchPublicList(path, isItem, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", data });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "An unexpected error occurred while loading this list.",
        });
      });

    return () => controller.abort();
  }, [attempt, isItem, path]);

  return [state, retry];
}

export function HomeInventory() {
  const [crops, retryCrops] = usePublicList<CropApiRecord>(
    "/api/crops",
    isCropApiRecord,
  );
  const [batches, retryBatches] = usePublicList<BatchApiRecord>(
    "/api/batches",
    isBatchApiRecord,
  );

  return (
    <>
      <FeaturedCrops state={crops} onRetry={retryCrops} />
      <FeaturedBatches state={batches} onRetry={retryBatches} />
    </>
  );
}
