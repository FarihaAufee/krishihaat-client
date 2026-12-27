import type {
  AdminBatchStatus,
  AdminGatewayPaymentStatus,
  AdminOrderPaymentStatus,
  AdminOrderStatus,
} from "@/lib/krishihaat-api";

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const chartDayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export const formatNumber = (value: number): string =>
  numberFormatter.format(value);

export const formatCurrency = (value: number, currency = "BDT"): string => {
  const formatted = formatNumber(value);
  const code = currency.trim().toUpperCase();
  return code === "BDT" ? `BDT ${formatted}` : `${formatted} ${code || "BDT"}`;
};

export const formatDateTime = (value: string): string =>
  dateTimeFormatter.format(new Date(value));

export const formatChartDay = (date: string): string =>
  chartDayFormatter.format(new Date(`${date}T00:00:00Z`));

export const ORDER_STATUS_LABELS: Record<AdminOrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  failed: "Failed",
  cancelled: "Cancelled",
};

export const ORDER_PAYMENT_LABELS: Record<AdminOrderPaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund pending",
};

export const GATEWAY_PAYMENT_LABELS: Record<AdminGatewayPaymentStatus, string> =
  {
    VALID: "Valid",
    FAILED: "Failed",
    CANCELLED: "Cancelled",
  };

export const BATCH_STATUS_LABELS: Record<AdminBatchStatus, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_BAR_COLOR: Record<AdminOrderStatus, string> = {
  pending: "bg-[#d6c7a6]",
  confirmed: "bg-[#82947a]",
  dispatched: "bg-[#5c7c6b]",
  delivered: "bg-[#14251d]",
  failed: "bg-[#9d4b3b]",
  cancelled: "bg-muted-foreground",
};

export const STATUS_PILL_CLASS =
  "inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground";

export const STATUS_PILL_MUTED_CLASS =
  "inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground";

export const STATUS_PILL_ALERT_CLASS =
  "inline-flex items-center rounded-full border border-[#9d4b3b]/40 bg-[#9d4b3b]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#9d4b3b]";
