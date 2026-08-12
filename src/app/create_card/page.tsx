"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { categoryOptions } from "@/consts/cardCategories";
import Link from "next/link";

export default function CreateCardPage() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [location, setLocation] = useState("");
  const router = useRouter();

  async function handleSaveCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to set up a profile.");
      return;
    }

    const chosenTime = new Date(preferredTime); //quick check to not set a card's time in the past. that doesnt make sense.
    const currentTime = new Date();
    if (chosenTime < currentTime) {
      alert("Preferred time cannot be in the past.");
      return;
    }

    const result = await supabase.from("cards").insert({
      //inserting card data into Supabase's cards table.
      user_id: user.id,
      title: title,
      category: category,
      description: description,
      preferred_time: new Date(preferredTime).toISOString(),
      location: location,
    });
    const error = result.error;

    if (error) {
      alert(error.message);
      return;
    }

    alert("Card created successfully~");
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900 flex justify-center pt-32">
      <div className="w-full max-w-md">
        <form
          onSubmit={handleSaveCard}
          className="space-y-4 rounded-3xl bg-white p-6 shadow-sm"
        >
          <h1 className="text-center text-4xl font-bold mb-6 text-red-800 [font-family:var(--font-baloo-bhai-2)]">
            Create your card
          </h1>

          <div>
            <input
              type="text"
              placeholder="Title"
              value={title}
              //max-length=40
              onChange={(event) => setTitle(event.target.value)}
              required
              className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
            />

            {title.length > 40 && (
              <p className="mt-1 text-right text-sm text-red-600">
                Title cannot exceed 40 characters.
              </p>
            )}
            <p className="mt-1 text-right text-sm text-gray-500">
              {title.length}/40
            </p>
          </div>
          <select
            className="block w-full rounded-2xl border border-black bg-white px-4 py-3 text-gray-900 outline-none focus:border-red-800"
            value={category}
            onChange={(event) => setCategory(event.target.value)} //mapping each category in the array to an option in the selection
            required
          >
            <option value="">Category</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <textarea
            className="block min-h-32 w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
            placeholder="Description"
            //limit = 100 characters
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          {description.length > 100 && (
            <p className="mt-1 text-right text-sm text-red-600">
              Description cannot exceed 100 characters.
            </p>
          )}
          <p className="mt-1 text-right text-sm text-gray-500">
            {description.length}/100
          </p>

          <div>
            <label className="block mb-1 font-semibold text-gray-700">
              Preferred time
            </label>
            <input
              type="datetime-local"
              value={preferredTime}
              onChange={(event) => setPreferredTime(event.target.value)}
              required
              className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
            />
          </div>

          <div>
            <input
              type="text"
              placeholder="Location"
              value={location}
              //limit = 20 characters
              onChange={(event) => setLocation(event.target.value)}
              className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
            />

            {location.length > 20 && (
              <p className="mt-1 text-right text-sm text-red-600">
                Location cannot exceed 20 characters.
              </p>
            )}
            <p className="mt-1 text-right text-sm text-gray-500">
              {location.length}/20
            </p>
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900"
          >
            Save Card
          </button>
        </form>
        <Link
          href="/dashboard"
          className="fixed bottom-8 left-8 inline-block rounded-lg bg-red-800 px-6 py-3 text-base font-semibold text-white hover:bg-red-900"
        >
          Return to dashboard
        </Link>
      </div>
    </main>
  );
}
