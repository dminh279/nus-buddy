"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Profile = {
  name: string;
  major: string;
};

const actions = [
  {
    title: "Saved Cards",
    description: "Return to the profiles you saved.",
    href: "/saved",
    icon: "♥",
    background: "bg-white",
  },
  {
    title: "My Requests",
    description: "Review connection requests you have sent.",
    href: "/requests",
    icon: "↗",
    background: "bg-[#fff3e7]",
  },
  {
    title: "Requests Received",
    description: "Check who wants to connect with you.",
    href: "/received_requests",
    icon: "↙",
    background: "bg-white",
  },
  {
    title: "Matches",
    description: "View your successful connections.",
    href: "/matches",
    icon: "✓",
    background: "bg-[#fff3e7]",
  },
];

function BellIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
      />
      <path strokeLinecap="round" d="M10 21h4" />
    </svg>
  );
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  async function loadProfile() {
    try {
      const getUser = await supabase.auth.getUser();
      const user = getUser.data.user;
      const userError = getUser.error;

      if (userError || user == null) {
        alert("You must be logged in to view the dashboard.");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("name, major")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        alert(error.message);
        return;
      }

      setProfile(data);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Error logging out. Please try again.");
      return;
    }

    router.push("/login");
    router.refresh();
  }
  useEffect(() => {
    loadProfile();
  }, []);

  let profileInitial = "N";
  let profileName = "NUSBuddy User";
  let profileMajor = "Major not provided";

  if (profile) {
    if (profile.name.trim() !== "") {
      profileName = profile.name;
      profileInitial = profile.name.trim().charAt(0).toUpperCase();
    }

    if (profile.major.trim() !== "") {
      profileMajor = profile.major;
    }
  }

  return (
    <main className="min-h-screen w-full bg-[#fff8ef] text-[#241b1b]">
      {/* Header */}
      <header className="w-full border-b border-[#efd8c7] bg-[#fff8ef]">
        <div className="flex w-full items-center justify-between px-8 py-6 lg:px-12 xl:px-16">
          <div>
            <h1 className="text-4xl font-extrabold text-[#9f1239] md:text-5xl [font-family:var(--font-baloo-bhai-2)]">
              Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#e8b8b8] bg-white text-[#a9112c] shadow-sm transition hover:-translate-y-1 hover:bg-red-50 hover:shadow-md"
            >
              <BellIcon />
            </Link>

            <Link
              href="/my_profile"
              aria-label="View profile"
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[#9f1239] text-xl font-extrabold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#881337]"
            >
              {isLoading ? "..." : profileInitial}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border-2 border-[#9f1239] bg-white px-6 py-3 font-bold text-[#9f1239] transition hover:bg-red-50 hover:-translate-y-1"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      <div className="w-full px-8 py-8 lg:px-12 xl:px-16">
        {/* Hero */}
        <section className="grid min-h-[400px] w-full overflow-hidden rounded-[38px] border border-[#efcdb7] bg-white shadow-[0_18px_45px_rgba(90,45,30,0.12)] lg:grid-cols-[1fr_420px]">
          {/* Main hero area */}
          <div className="relative flex flex-col justify-center overflow-hidden p-10 md:p-14 xl:p-16">
            <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-[#fff0e4]" />
            <div className="absolute -bottom-28 right-16 h-72 w-72 rounded-full bg-[#fce7df]" />

            <div className="relative z-10">
              <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-[#b91c1c]">
                Welcome back
              </p>

              <h2 className="mt-5 max-w-4xl text-5xl font-extrabold leading-[1.05] text-[#7f1026] md:text-6xl xl:text-7xl [font-family:var(--font-baloo-bhai-2)]">
                What would you like to do today?
              </h2>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/create_card"
                  className="rounded-full bg-[#9f1239] px-9 py-4 text-lg font-extrabold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#881337] hover:shadow-lg"
                >
                  Create Card
                </Link>

                <Link
                  href="/cards"
                  className="rounded-full border-2 border-[#d9a7a7] bg-white px-9 py-4 text-lg font-bold text-[#9f1239] transition hover:-translate-y-1 hover:bg-red-50"
                >
                  Browse Cards
                </Link>
              </div>
            </div>
          </div>

          {/* Profile panel */}
          <div className="flex flex-col justify-between border-t border-[#bd4057] bg-gradient-to-br from-[#97142e] to-[#b42332] p-10 text-white lg:border-l lg:border-t-0 xl:p-12">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-red-100">
                Your profile
              </p>

              <div className="mt-9 flex items-center gap-6">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white text-4xl font-extrabold text-[#9f1239] shadow-lg">
                  {isLoading ? "..." : profileInitial}
                </div>

                <div className="min-w-0">
                  {isLoading ? (
                    <p className="text-lg text-red-100">Loading profile...</p>
                  ) : (
                    <>
                      <p className="truncate text-3xl font-extrabold">
                        {profileName}
                      </p>

                      <p className="mt-2 text-lg text-red-100">
                        {profileMajor}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <Link
              href="/my_profile"
              className="group mt-12 flex items-center justify-between border-t border-white/25 pt-7 text-xl font-bold"
            >
              View Profile
              <span className="text-3xl transition-transform group-hover:translate-x-2">
                →
              </span>
            </Link>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mt-12 w-full">
          <div className="mb-7">
            <h2 className="text-4xl font-extrabold text-[#9f1239] md:text-5xl [font-family:var(--font-baloo-bhai-2)]">
              Quick Actions
            </h2>

            <p className="mt-2 text-lg font-medium text-[#756767]">
              Manage your saved cards and connections.
            </p>
          </div>

          <div className="grid w-full gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {actions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className={`group flex min-h-[230px] flex-col justify-between rounded-[32px] border-2 border-[#efcdb7] p-8 shadow-sm transition duration-200 hover:-translate-y-2 hover:border-[#d99f9f] hover:shadow-xl ${action.background}`}
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#9f1239] text-3xl font-extrabold text-white shadow-sm">
                    {action.icon}
                  </span>

                  <span className="text-3xl font-bold text-[#9f1239] transition-transform group-hover:translate-x-2">
                    →
                  </span>
                </div>

                <div className="mt-8">
                  <h3 className="text-2xl font-extrabold text-[#241b1b]">
                    {action.title}
                  </h3>

                  <p className="mt-3 text-base leading-7 text-[#706464]">
                    {action.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
