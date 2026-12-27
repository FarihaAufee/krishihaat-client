import type {
  AdminCategoryRecord,
  AdminOverviewResponse,
  AdminUserListResponse,
  CropApiRecord,
} from "@/lib/krishihaat-api";

export type CategoryListState =
  | { status: "loading" }
  | { status: "error"; message: string; unauthorized: boolean }
  | { status: "success"; data: AdminCategoryRecord[] };

export type OverviewState =
  | { status: "loading" }
  | { status: "error"; message: string; unauthorized: boolean }
  | { status: "success"; data: AdminOverviewResponse };

export type CategoryFilter = "all" | "active" | "inactive";

export type CropListState =
  | { status: "loading" }
  | { status: "error"; message: string; unauthorized: boolean }
  | { status: "success"; data: CropApiRecord[] };

export type CropFilter = "all" | "active" | "inactive";

export type UserListState =
  | { status: "loading" }
  | { status: "error"; message: string; unauthorized: boolean }
  | { status: "success"; data: AdminUserListResponse };

export type UserRoleFilter = "all" | "user" | "operator" | "admin";

export type BatchListState =
  | { status: "loading" }
  | { status: "error"; message: string; unauthorized: boolean }
  | { status: "success"; data: import("@/lib/krishihaat-api").BatchApiRecord[] };

export type BatchStatusFilter = "all" | "open" | "dispatched" | "delivered" | "cancelled";

export type OrderListState =
  | { status: "loading" }
  | { status: "error"; message: string; unauthorized: boolean }
  | { status: "success"; data: import("@/lib/krishihaat-api").AdminOrderRecord[] };

export type OrderStatusFilter = "all" | "pending" | "confirmed" | "dispatched" | "delivered" | "failed" | "cancelled";
export type OrderPaymentFilter = "all" | "unpaid" | "paid" | "refund_pending";

export type PaymentListState =
  | { status: "loading" }
  | { status: "error"; message: string; unauthorized: boolean }
  | { status: "success"; data: import("@/lib/krishihaat-api").AdminPaymentRecord[] };

export type PaymentStatusFilter = "all" | "VALID" | "FAILED" | "CANCELLED";
