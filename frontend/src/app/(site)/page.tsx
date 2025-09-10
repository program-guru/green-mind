import HeroSection from "@/components/Home/HeroSection";
import FeatureSection from "@/components/Home/FeatureSection";
import BenefitsSection from "@/components/Home/BenefitsSection";
import GamesSection from "@/components/Home/GamesSection";
const Page = () => {
  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <HeroSection />
      <FeatureSection />
      <GamesSection />
      <BenefitsSection />
    </main>
  );
};

export default Page;
