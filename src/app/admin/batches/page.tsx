import type { Metadata } from "next";
import { AdminBatchManager } from "@/features/admin/components/admin-batch-manager";

export const metadata: Metadata = {
  title: "Batches",
  description: "Monitor KrishiHaat harvest batches.",
};

export default function AdminBatchesPage() {
  return <AdminBatchManager />;
}
