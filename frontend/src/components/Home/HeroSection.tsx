import Image from "next/image";
import Link from "next/link";

const HeroSection = () => {
  return (
    <section className="relative min-h-[70vh] py-26 bg-gradient-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-950 transition-colors duration-300 flex flex-col justify-center items-center">
      <div className="container mx-auto max-w-4xl md:px-0 px-5">
        <div className="flex flex-col md:flex-row justify-center items-center gap-12">
          {/* Left Content */}
          <div className="md:w-1/2 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-bold leading-tight bg-gradient-to-r from-green-700 to-emerald-500 dark:from-green-400 dark:to-emerald-300 bg-clip-text text-transparent mb-5">
              Your Personal Mental Wellness Companion
            </h1>
            <p className="text-base md:text-lg text-gray-700 dark:text-gray-300 mb-8 max-w-md mx-auto md:mx-0">
              GreenMind offers accessible, stigma-free, and personalized mental
              wellness support powered by AI — keeping your privacy and comfort
              at the forefront.
            </p>

            <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
              <Link
                href="#test-info"
                className="px-6 py-2.5 rounded-lg font-medium bg-green-600 hover:bg-green-700 text-white dark:bg-green-500 dark:hover:bg-green-600 transition-colors shadow-md"
              >
                Learn About Our Test
              </Link>
              <Link
                href="#features"
                className="px-6 py-2.5 rounded-lg font-medium border border-green-600 dark:border-green-400 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-gray-800 transition-colors"
              >
                Explore Features
              </Link>
            </div>
          </div>

          {/* Right Content - Image with Animated Gradient Border */}
          <div className="flex justify-center relative">
            {/* Image */}
            <Image
              src="/images/hero-illustration.png"
              alt="Mental Wellness Illustration"
              width={250}
              height={250}
              className="object-cover rounded-2xl relative z-10"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
