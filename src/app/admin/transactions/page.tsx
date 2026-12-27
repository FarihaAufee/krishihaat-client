import type { Metadata } from "next";
import { AdminTransactionManager } from "@/features/admin/components/admin-transaction-manager";

export const metadata: Metadata = {
  title: "Transactions",
  description: "Monitor KrishiHaat payment transactions.",
};

export default function AdminTransactionsPage() {
  return <AdminTransactionManager />;
}
