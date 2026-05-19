import Link from "next/link";
//homepage of NUSBuddy: 

const features = [ //features of NUSBuddy
  {
    icon: "📚",
    title: "Find a Study Buddy",
    description: "Find people taking the same modules or studying for similar goals.",
  },
  {
    icon: "🏋️",
    title: "Find a Gym Partner",
    description: "Connect with someone with similar fitness goals and schedule.",
  },
  {
    icon: "🤝",
    title: "Make New Friends",
    description: "Meet NUS students through shared interests and activities.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <section className="px-8 py-20 text-center">
        <h1 className="text-4xl font-bold">NUSBuddy</h1>
        <p className="mt-4 text-lg mb-8">
          Find study buddies, gym partners, and activity partners in NUS.
        </p>
        <Link
          href="/login"
          className="mt-8 rounded-lg bg-blue-600 px-6 py-3 text-white"
        >   
          Get Started!
        </Link>
      </section>

      <section className="grid gap-4 px-8 md:grid-cols-3"> {/* mapping each feature in the array for easier readability */}
        {features.map((feature) => (
          <div key={feature.title} className="rounded-lg border p-6">
            <div className="text-3xl">{feature.icon}</div>
            <h2 className="mt-4 text-xl font-semibold">{feature.title}</h2>
            <p className="mt-2 text-gray-600">{feature.description}</p>
          </div>
        ))}
      </section>
    </main>
  );  
}