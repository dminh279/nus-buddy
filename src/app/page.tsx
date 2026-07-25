import Link from "next/link";

const categories = [
  { emoji: "📚", title: "Study Buddy" },
  { emoji: "🏋️", title: "Gym Partner" },
  { emoji: "🍜", title: "Lunch Mate" },
  { emoji: "🎯", title: "Activities" },
];

const steps = [
  {
    number: "1",
    title: "Browse cards",
    description: "Explore students who are looking for similar buddies.",
  },
  {
    number: "2",
    title: "Find same interests",
    description: "Find people whose activities are similar.",
  },
  {
    number: "3",
    title: "Connect and meet",
    description: "Start chatting and build new connections around the campus.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen w-full bg-[#fff8ef] text-gray-900">
      {/* Navigation */}
      <nav className="flex w-full items-center justify-between border-b border-orange-200 px-8 py-7 md:px-12 xl:px-16">
        <Link
          href="/"
          className="text-4xl font-extrabold text-red-800 md:text-5xl [font-family:var(--font-baloo-bhai-2)]"
        >
          NUSBuddy
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="rounded-full px-6 py-3 text-lg font-bold text-gray-700 transition hover:bg-red-50 hover:text-red-800"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="rounded-full bg-red-800 px-8 py-4 text-lg font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-red-900 hover:shadow-md"
          >
            Sign up
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative w-full overflow-hidden px-8 py-24 text-center md:px-12 md:py-28 xl:px-16 xl:py-32">
        <div className="absolute -left-24 top-8 h-72 w-72 rounded-full bg-orange-100/70" />
        <div className="absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-red-100/60" />

        <div className="relative z-10 w-full">
          <p className="text-base font-extrabold uppercase tracking-[0.28em] text-red-700 md:text-lg">
            Find your people at NUS
          </p>

          <h1 className="mx-auto mt-7 max-w-[1200px] text-6xl font-extrabold leading-[1.02] text-yellow-600 md:text-8xl xl:text-[108px] [font-family:var(--font-baloo-bhai-2)]">
            Your campus
            <br />
            Your people.
            <br />
            One card away.
          </h1>

          <div className="mt-12 flex flex-wrap justify-center gap-5">
            <Link
              href="/login"
              className="rounded-full bg-red-800 px-12 py-5 text-xl font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-red-900 hover:shadow-lg"
            >
              Get Started
            </Link>

            <Link
              href="/register"
              className="rounded-full border-2 border-red-200 bg-white px-12 py-5 text-xl font-bold text-red-800 transition hover:-translate-y-1 hover:bg-red-50"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="w-full px-8 py-16 md:px-12 xl:px-16">
        <div className="w-full">
          <div className="text-center">
            <p className="text-base font-extrabold uppercase tracking-[0.24em] text-red-700 md:text-lg">
              Explore
            </p>

            <h2 className="mt-4 text-4xl font-extrabold text-gray-900 md:text-6xl [font-family:var(--font-baloo-bhai-2)]">
              Explore different categories
            </h2>

            <p className="mx-auto mt-4 max-w-3xl text-lg leading-8 text-gray-500 md:text-xl">
              Find the kind of buddy that suits your campus life.
            </p>
          </div>

          <div className="mt-10 grid w-full gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {categories.map((category, index) => (
              <Link
                key={category.title}
                href="/login"
                className={`group flex min-h-[240px] flex-col justify-between rounded-[30px] border border-orange-200 p-8 shadow-sm transition duration-200 hover:-translate-y-2 hover:shadow-lg ${
                  index % 2 === 0 ? "bg-white" : "bg-orange-50"
                }`}
              >
                <div className="flex items-start justify-between">
                  <p className="text-5xl md:text-6xl">{category.emoji}</p>

                  <span className="text-3xl text-red-700 transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>

                <div className="mt-10">
                  <h3 className="text-2xl font-extrabold text-gray-900 md:text-3xl">
                    {category.title}
                  </h3>

                  <p className="mt-3 text-base leading-7 text-gray-500 md:text-lg">
                    Find students looking for the same thing.
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="w-full px-8 py-18 md:px-12 xl:px-16">
        <div className="w-full">
          <div className="text-center">
            <p className="text-base font-extrabold uppercase tracking-[0.24em] text-red-700 md:text-lg">
              Simple steps
            </p>

            <h2 className="mt-4 text-4xl font-extrabold text-gray-900 md:text-6xl [font-family:var(--font-baloo-bhai-2)]">
              How NUSBuddy works
            </h2>

            <p className="mx-auto mt-4 max-w-3xl text-lg leading-8 text-gray-500 md:text-xl">
              Find and connect with the right people in three simple steps.
            </p>
          </div>

          <div className="mt-10 grid w-full gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.title}
                className="min-h-[280px] rounded-[30px] border border-orange-200 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-800 text-2xl font-extrabold text-white">
                  {step.number}
                </div>

                <h3 className="mt-7 text-2xl font-extrabold text-red-800 md:text-3xl">
                  {step.title}
                </h3>

                <p className="mt-4 text-lg leading-8 text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="w-full px-8 pb-16 pt-10 md:px-12 xl:px-16">
        <div className="flex w-full flex-col items-center justify-between gap-8 rounded-[34px] bg-red-800 px-10 py-12 text-center text-white md:flex-row md:px-14 md:text-left">
          <div>
            <h2 className="text-4xl font-extrabold md:text-5xl [font-family:var(--font-baloo-bhai-2)]">
              Ready to find your buddy?
            </h2>

            <p className="mt-3 text-lg text-red-100 md:text-xl">
              Join NUSBuddy and start connecting with students around campus.
            </p>
          </div>

          <Link
            href="/register"
            className="shrink-0 rounded-full bg-white px-10 py-5 text-xl font-extrabold text-red-800 transition hover:-translate-y-1 hover:bg-orange-50"
          >
            Sign up now
          </Link>
        </div>
      </section>
    </main>
  );
}
