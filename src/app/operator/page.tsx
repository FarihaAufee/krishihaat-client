import type { Metadata } from "next";
import { OperatorPortal } from "@/features/operator/components/operator-portal";

export const metadata: Metadata = {
  title: "Operator Portal",
  description: "Manage your KrishiHaat harvest batches and buyer orders.",
};

export default function OperatorPage() {
  return <OperatorPortal />;
}
