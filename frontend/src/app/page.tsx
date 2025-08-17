import HeroSection from "@/components/Home/HeroSection";
import FeatureSection from "@/components/Home/FeatureSection";
import TestCTA from "@/components/Home/TestCTA";
import BenefitsSection from "@/components/Home/BenefitsSection";

const Page = () => {
  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <HeroSection />
      <TestCTA />
      <FeatureSection />
      <BenefitsSection />
    </main>
  );
};

export default Page;
