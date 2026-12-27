import type { Metadata } from "next";
import { AdminCropManager } from "@/features/admin/components/admin-crop-manager";

export const metadata: Metadata = {
  title: "Crops",
  description: "Manage KrishiHaat crops.",
};

export default function AdminCropsPage() {
  return <AdminCropManager />;
}
