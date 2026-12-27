import type { Metadata } from "next";
import { OrdersPageClient } from "./page-client";

export const metadata: Metadata = {
  title: "My Orders",
  description: "Review your KrishiHaat orders and payment status.",
};

export default function OrdersPage() {
  return <OrdersPageClient />;
}
