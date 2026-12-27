import type { Metadata } from "next";
import { AdminUserManager } from "@/features/admin/components/admin-user-manager";

export const metadata: Metadata = {
  title: "Users",
  description: "Manage KrishiHaat users and operator access.",
};

export default function AdminUsersPage() {
  return <AdminUserManager />;
}
