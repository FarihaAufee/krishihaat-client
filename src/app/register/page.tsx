import type { Metadata } from "next";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import RegisterPageClient from "./page-client";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your KrishiHaat customer account.",
};

export default function RegisterPage() {
  return (
    <>
      <Navbar />
      <RegisterPageClient />
      <Footer />
    </>
  );
}
