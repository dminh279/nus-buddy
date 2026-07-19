"use client";

import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  // login logic
  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const lowerCaseEmail = email.trim().toLowerCase(); // standardizing email input to lowercase & removing whitespace

    if (!lowerCaseEmail.endsWith("@u.nus.edu")) {
      // checks if email ends with u.nus.edu
      alert("Please use your NUS email ending with @u.nus.edu to log in.");
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: lowerCaseEmail,
      password,
    });

    if (error) {
      alert(
        "Your login attempt was unsuccessful. Please check your email and password and try again."
      );
      return;
    }

    console.log(data);

    const userId = data.user.id;

    // if profile has been setup -> dashboard, otherwise redirect to profile setup
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (profileError) {
      alert(profileError.message);
      return;
    }

    if (profile) {
      router.push("/dashboard");
    } else {
      alert("Please set up your profile!");
      router.push("/profile");
    }
  }

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900 flex justify-center pt-32">
      <div className="w-full max-w-md">
        <form
          onSubmit={handleLogin}
          className="space-y-4 rounded-3xl bg-white p-6 shadow-sm"
        >
          <h1 className="text-center text-4xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
            Log in to your account
          </h1>
          <div>
            <input
              type="email"
              placeholder="Your NUS email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
            />
          </div>
          <button className="w-full rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900">
            Submit
          </button>
          <p className="text-center text-sm font-semibold text-gray-500">
            Not a user yet?{" "}
            <Link
              className="font-bold text-red-800 hover:underline"
              href="/register"
            >
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
