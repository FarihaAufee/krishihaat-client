import type { Metadata } from "next";
import { PaymentResultClient } from "../result-client";

export const metadata: Metadata = {
  title: "Payment not completed",
  description: "Review your KrishiHaat order payment status.",
};

export default function PaymentFailPage() {
  return <PaymentResultClient kind="fail" />;
}
