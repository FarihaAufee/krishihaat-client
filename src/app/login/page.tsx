import type { Metadata } from "next";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import LoginPageClient from "./page-client";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your KrishiHaat account.",
};

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <LoginPageClient />
      <Footer />
    </>
  );
}
