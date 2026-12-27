import type { Metadata } from "next";
import { PaymentResultClient } from "../result-client";

export const metadata: Metadata = {
  title: "Payment cancelled",
  description: "Review your KrishiHaat order status after cancelling payment.",
};

export default function PaymentCancelPage() {
  return <PaymentResultClient kind="cancel" />;
}
