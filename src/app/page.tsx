import { Footer } from "@/components/marketing/footer";
import { Hero } from "@/components/marketing/hero";
import { Navbar } from "@/components/marketing/navbar";
import { FinalCta } from "@/features/home/components/final-cta";
import { HomeInventory } from "@/features/home/components/home-inventory";
import { HowItWorks } from "@/features/home/components/how-it-works";
import { WhyKrishiHaat } from "@/features/home/components/why-krishihaat";

export default function Home() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content">
        <Hero />
        <HomeInventory />
        <HowItWorks />
        <WhyKrishiHaat />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
