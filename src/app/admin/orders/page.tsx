import type { Metadata } from "next";
import { AdminOrderManager } from "@/features/admin/components/admin-order-manager";

export const metadata: Metadata = {
  title: "Orders",
  description: "Monitor KrishiHaat orders and payment status.",
};

export default function AdminOrdersPage() {
  return <AdminOrderManager />;
}
