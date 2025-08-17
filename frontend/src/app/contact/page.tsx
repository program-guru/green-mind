const devs = [
  {
    name: "Aaditya Mall",
    email: "aadityarmall@gmail.com",
    github: "https://github.com/AadityaMall",
    linkedin: "https://linkedin.com/in/AadityaMall",
    instagram: "https://instagram.com/aaditya.mall",
    avatar: "https://placehold.co/64x64",
  },
  {
    name: "Shivam Kulkarni",
    email: "shivam.suyash@gmail.com",
    github: "https://github.com/program-gurus",
    linkedin: "https://linkedin.com/in/shivam-kulkarni",
    instagram: "https://instagram.com/shivamkulkarni",
    avatar: "https://placehold.co/64x64",
  },
  {
    name: "Mansi Chudasama",
    email: "mansi@gmail.com",
    github: "https://github.com/mansi",
    linkedin: "https://linkedin.com/in/mansi",
    instagram: "https://instagram.com/mansi",
    avatar: "https://placehold.co/64x64",
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen pb-50 mt-15 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 px-4 py-12 flex flex-col items-center">
      <h1 className="text-2xl font-semibold mb-10">Contact Us</h1>

      <div className="grid lg:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* Developer Info */}
        <section className="space-y-4">
          <h2 className="text-lg font-medium mb-2">Our Team</h2>
          {devs.map((dev, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/50 backdrop-blur-sm"
            >
              <img
                src={dev.avatar}
                alt={dev.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h3 className="font-medium text-sm">{dev.name}</h3>
                <p className="text-xs mt-1">📧 {dev.email}</p>
                <div className="flex gap-3 mt-1 text-xs">
                  <a href={dev.github} className="text-emerald-500 hover:underline">GitHub</a>
                  <a href={dev.linkedin} className="text-emerald-500 hover:underline">LinkedIn</a>
                  <a href={dev.instagram} className="text-emerald-500 hover:underline">Instagram</a>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Contact Form */}
        <section>
          <h2 className="text-lg font-medium mb-3">Send us a message</h2>
          <form className="space-y-3 bg-white dark:bg-gray-900 p-5 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm">
            <div>
              <label className="block text-xs mb-1">Name</label>
              <input
                type="text"
                className="w-full px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-emerald-400 outline-none text-sm"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-xs mb-1">Email</label>
              <input
                type="email"
                className="w-full px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-emerald-400 outline-none text-sm"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-xs mb-1">Message</label>
              <textarea
                rows={3}
                className="w-full px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-emerald-400 outline-none text-sm resize-none"
                placeholder="Write your message..."
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 rounded-md bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition"
            >
              Send
            </button>
          </form>
        </section>
      </div>

      {/* Map Section */}
      <div className="mt-12 w-full max-w-4xl rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d241317.1160960076!2d72.74109989012272!3d19.0821978393534!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7b63c9b9a6d07%3A0x40f0b8b1c7!2sMumbai!5e0!3m2!1sen!2sin!4v1693244321!5m2!1sen!2sin"
          width="100%"
          height="280"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
        ></iframe>
      </div>
    </main>
  );
}
