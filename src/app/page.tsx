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
    description: "Find people whose activities are similar."  ,
  },
  {
    number: "3",
    title: "Connect and meet",
    description: "Start chatting and build new connections around the campus.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-orange-50 text-gray-900">
      <nav className="flex items-center justify-between px-10 py-6">
        <Link
          href="/"
          className="text-3xl font-extrabold text-red-800 [font-family:var(--font-baloo-bhai-2)]"
        >
          NUSBuddy
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/login" className="font-semibold hover:text-red-800">
            Log in
          </Link>

          <Link
            href="/register"
            className="rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900"
          >
            Sign up
          </Link>
        </div>
      </nav>

      <section className="px-8 py-24 text-center">
        <h1 className="mx-auto max-w-5xl text-5xl font-extrabold leading-tight text-yellow-600 md:text-7xl [font-family:var(--font-baloo-bhai-2)]">
          Your campus
          <br />
          Your people.
          <br />
          One card away.
        </h1>

        <p className="mx-auto mt-8 max-w-3xl text-xl leading-relaxed text-gray-600">
          Connect with NUS students who share your goals, schedules, and
          interests. Find students who share the same goals and interests. Make campus life more vibrant and meaningful!
        </p>

        <div className="mt-10">
          <Link href="/login"
          className="rounded-full bg-red-800 px-10 py-4 text-lg font-bold text-white hover:bg-red-900">
            Get Started
          </Link>
        </div>
        
      </section>

      <section className="px-8 py-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold text-gray-900 [font-family:var(--font-baloo-bhai-2)]">
            Explore different categories
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.title}
                href="/login"
                className="rounded-2xl bg-white p-5 shadow-sm hover:shadow-md"
              >
                <p className="text-3xl">{category.emoji}</p>

                <h3 className="mt-4 text-lg font-bold text-gray-900">
                  {category.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-8 py-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold text-gray-900 [font-family:var(--font-baloo-bhai-2)]">
            How NUSBuddy works
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl bg-white p-5 shadow-sm"
              >
                <p className="text-xl font-bold text-red-800">
                  {step.number}
                </p>

                <h3 className="mt-3 text-lg font-bold text-red-800">
                  {step.title}
                </h3>

                <p className="mt-2 text-sm text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}