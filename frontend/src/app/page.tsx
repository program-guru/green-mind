import HeroSection from "@/components/Home/HeroSection";
import FeatureSection from "@/components/Home/FeatureSection";
import TestCTA from "@/components/Home/TestCTA";
import BenefitsSection from "@/components/Home/BenefitsSection";
import Footer from "@/components/Layout/Footer";

const Page = () => {
  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <HeroSection />
      <TestCTA />
      <FeatureSection />
      <BenefitsSection />
      <Footer />
    </main>
  );
};

export default Page;
