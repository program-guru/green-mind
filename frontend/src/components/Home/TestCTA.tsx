export default function TestSection() {
  return (
    <section className="w-full py-20 px-6 bg-gradient-to-b from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 transition-colors duration-500">
      <div className="max-w-3xl mx-auto text-center">
        {/* Heading */}
        <h3 className="text-xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-6">
          <span>
            Take the {" "}
            <span className="text-green-600 dark:text-green-400">
              Anxiety + Depression {" "}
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
    </section>
  );
}
