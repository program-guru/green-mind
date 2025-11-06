const FeatureSection = () => {
  const features = [
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
      ),
      title: "Privacy-Focused",
      description: "Your data stays private and secure on your device.",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      ),
      title: "Personalized Support",
      description: "AI-powered recommendations tailored to your needs.",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      title: "Stigma-Free",
      description: "Get support anytime, without judgment.",
    },
  ];

  return (
    <>
      <section
        id="features"
        className="py-16 bg-gradient-to-b from-emerald-50 to-white dark:from-gray-900 dark:to-gray-950"
      >
        <div className="max-w-3xl mx-auto text-center py-8 mb-12">
          {/* Heading */}
          <h3 className="text-xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-6">
            <span>
              Take the basic{" "}
              <span className="text-green-600 dark:text-green-400">
                Anxiety + Depression{" "}
              </span>
              Test
            </span>
          </h3>

          {/* Description */}
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-10">
            Our quick, science-backed PHQ-9 and GAD-7 assessment helps you
            understand your mental wellness in just a few minutes. Immediate
            results, no sign-up, 100% confidential.
          </p>

          {/* CTA Button */}
          <a
            href="/test"
            className="relative inline-block px-8 py-4 rounded-xl font-semibold text-lg bg-green-600 text-white dark:bg-green-500 dark:text-gray-900 shadow-lg overflow-hidden group"
          >
            <span className="relative z-10">Start Assessment</span>
            <span className="absolute -inset-1 rounded-xl bg-green-400/30 blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
          </a>
        </div>

        <div className="container mx-auto px-6">
          {/* Heading */}
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-emerald-700 dark:text-emerald-400 mb-4">
              How GreenMind Works
            </h2>
            <p className="text-lg text-gray-700 dark:text-gray-300 max-w-2xl mx-auto">
              Combining AI with proven mental wellness approaches to give you
              personalized, continuous support.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group rounded-2xl p-8 shadow-lg bg-white dark:bg-gray-800
                        border border-gray-100 dark:border-gray-700
                        transition-all duration-300 hover:scale-[1.03]
                        hover:shadow-emerald-300/40 dark:hover:shadow-emerald-500/20"
              >
                {/* Icon */}
                <div
                  className="mb-6 flex items-center justify-center w-16 h-16 mx-auto rounded-full
                              bg-gradient-to-tr from-emerald-400 to-teal-400 dark:from-emerald-500 dark:to-green-500
                              shadow-md group-hover:shadow-lg group-hover:shadow-emerald-400/30
                              text-white"
                >
                  {feature.icon}
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold text-gray-900 dark:text-emerald-400 text-center mb-3">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-gray-600 dark:text-gray-300 text-center">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default FeatureSection;
