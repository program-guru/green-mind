const BenefitsSection = () => {
  return (
    <section className="py-16 pb-50 bg-white dark:bg-gray-900 transition-colors duration-300">
      <div className="container mx-auto px-4">
        {/* Heading */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-green-700 dark:text-green-400 mb-4">
            Why Choose GreenMind
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Designed with your mental wellbeing as the top priority
          </p>
        </div>

        {/* 2x2 Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {[
            {
              title: "Accessible Anywhere",
              desc: "Use GreenMind whenever and wherever you need it—no appointment necessary.",
            },
            {
              title: "Completely Free",
              desc: "Mental wellness support should be available to everyone, regardless of financial situation.",
            },
            {
              title: "Evidence-Based",
              desc: "Our assessments use clinically validated tools like PHQ-9 and GAD-7 to ensure accurate results.",
            },
            {
              title: "Continuous Support",
              desc: "Your digital twin adapts and learns over time, providing increasingly personalized support.",
            },
          ].map((item, index) => (
            <div
              key={index}
              className="flex items-start bg-gray-50 dark:bg-gray-800 rounded-xl p-5 shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <div className="flex-shrink-0 mr-4">
                <div className="bg-green-100 dark:bg-green-900 rounded-full p-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-600 dark:text-green-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">
                  {item.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
