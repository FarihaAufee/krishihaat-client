import type { Metadata } from "next";
import { PaymentResultClient } from "../result-client";

export const metadata: Metadata = {
  title: "Payment status",
  description: "Check your KrishiHaat payment status.",
};

export default function PaymentSuccessPage() {
  return <PaymentResultClient kind="success" />;
}
