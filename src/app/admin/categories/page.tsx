import type { Metadata } from "next";
import { AdminCategoryManager } from "@/features/admin/components/admin-category-manager";

export const metadata: Metadata = {
  title: "Categories",
  description: "Manage KrishiHaat crop and harvest categories.",
};

export default function AdminCategoriesPage() {
  return <AdminCategoryManager />;
}
