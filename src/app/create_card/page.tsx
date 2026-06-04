"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const categoryOptions = [ //all catagories offered for the select options
  "Study",
  "Project",
  "Gym",
  "Sports",
  "Food",
  "Event",
  "Hangout",
  "Language Exchange",
  "Career/Networking",
  "Gaming",
  "Music/Arts",
  "Volunteering",
  "Travel/Explore Singapore",
  "New Friends",
  "Others",
];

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



    const result = await supabase.from("cards").insert({ //inserting card data into Supabase's cards table.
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
    <main className="p-8">
      <h1 className="text-lg font-bold mb-8">Create your card</h1>

      <form onSubmit={handleSaveCard} className="space-y-3">
        <div>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </div>
        <select
          className="block bg-white text-black"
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
          className="block"
          placeholder="Description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />

        <div>
          <label className="block mb-1">Preferred time</label>
          <input
          type="datetime-local"
          value={preferredTime}
          onChange={(event) => setPreferredTime(event.target.value)}
          required
          />
        </div>

        <div>
          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />
        </div>
        <button type="submit">Save Card</button>
      </form>
    </main>
  );
}