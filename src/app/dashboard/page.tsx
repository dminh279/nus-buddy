"use client";
import Link from "next/link";

export default function DashboardPage() {
  //dashboard
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-5xl font-bold mb-10">Dashboard</h1>
      <Link
      href="/create_card"
      className="mt-8 rounded-lg bg-blue-600 px-6 py-3 text-white">
        Create Card
      </Link>
    </main>
  );
}