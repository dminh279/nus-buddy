"use client";
import Link from "next/link";

export default function DashboardPage() {
  //dashboard
  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <h1 className="text-5xl font-bold mb-2 text-red-800 [font-family:var(--font-baloo-bhai-2)]">
        Dashboard
      </h1>
      <div className="flex gap-4">
        <Link
          href="/create_card"
          className="mt-8 rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900"
        >
          Create Card
        </Link>
        <Link
          href="/cards"
          className="mt-8 rounded-full bg-white px-6 py-3 font-bold text-red-800 shadow-sm hover:shadow-md"
        >
          Browse Cards
        </Link>
        <Link
          href="/saved"
          className="mt-8 rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900"
        >
          Saved Cards
        </Link>
      </div>

      <div className="flex gap-4">
        <Link
          href="/requests"
          className="mt-8 rounded-full bg-white px-6 py-3 font-bold text-red-800 shadow-sm hover:shadow-md"
        >
          My Requests
        </Link>
        <Link
          href="/received_requests"
          className="mt-8 rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900"
        >
          Requests Received
        </Link>
        <Link
          href="/matches"
          className="mt-8 rounded-full bg-white px-6 py-3 font-bold text-red-800 shadow-sm hover:shadow-md"
        >
          Matches
        </Link>
        <Link
          href="/notifications"
          className="mt-8 rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900"
        >
          Notifications
        </Link>
        <Link
          href="/profile"
          className="mt-8 rounded-full bg-white px-6 py-3 font-bold text-red-800 shadow-sm hover:shadow-md"
        >
          Profile
        </Link>
      </div>
    </main>
  );
}
