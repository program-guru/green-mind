import Link from "next/link";
import { FaLungs, FaBrain, FaGamepad } from "react-icons/fa";

const GAMES = [
  {
    id: "breathing-companion",
    name: "Breathing Buddy",
    description: "Guided breathing exercises to calm anxiety and boost focus.",
    icon: <FaLungs size={36} />,
    href: "/games/breathing-companion",
  },
  // {
  //   id: "focus-maze",
  //   name: "Focus Maze",
  //   description: "Train your attention and relax your mind with an interactive maze.",
  //   icon: <FaGamepad size={36} />,
  //   href: "/games/focus-maze",
  // },
  // {
  //   id: "mind-trainer",
  //   name: "Mind Trainer",
  //   description: "Cognitive challenges designed to reduce stress and improve clarity.",
  //   icon: <FaBrain size={36} />,
  //   href: "/games/mind-trainer",
  // },
];

const GamesSection = () => {
  return (
    <section
      id="games"
      className="py-16 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950"
    >
      {/* Heading */}
      <div className="max-w-3xl mx-auto text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-teal-600 dark:text-teal-400 mb-4">
          Explore Our Mental Wellness Games
        </h2>
        <p className="text-lg text-gray-700 dark:text-gray-300 max-w-2xl mx-auto">
          Engage with fun, science-backed exercises designed to reduce anxiety,
          improve focus, and boost mindfulness.
        </p>
      </div>

      {/* Games Grid */}
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-1 gap-8">
          {GAMES.map((game) => (
            <div
              key={game.id}
              className="group rounded-2xl p-8 shadow-lg
                        bg-white/80 dark:bg-gray-800 border border-gray-200 dark:border-gray-700
                        transition-all duration-300 hover:scale-[1.03] hover:shadow-teal-400/30"
            >
              {/* Icon */}
              <div className="mb-6 flex items-center justify-center w-16 h-16 mx-auto rounded-full
                              bg-gradient-to-tr from-teal-400 to-teal-600 dark:from-teal-500 dark:to-teal-400
                              shadow-md group-hover:shadow-lg text-white">
                {game.icon}
              </div>

              {/* Title */}
              <h3 className="text-xl font-semibold text-teal-600 dark:text-teal-400 text-center mb-3">
                {game.name}
              </h3>

              {/* Description */}
              <p className="text-gray-700 dark:text-gray-300 text-center mb-4">{game.description}</p>

              {/* Play button */}
              <Link
                href={game.href}
                className="block text-center px-4 py-2 rounded-lg bg-teal-500 text-white
                           hover:bg-teal-400 dark:hover:bg-teal-600 transition"
              >
                Play
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GamesSection;
