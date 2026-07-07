"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

type Card = {
  id: string;
  title: string;
  category: string;
  description: string;
  preferred_time: string;
  location: string;
};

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

function formatTime(time: string) {
  return new Date(time).toLocaleString("en-SG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function SavedCardsPage() {
  const [savedCards, setSavedCards] = useState<Card[]>([]);
  const [searchcard, setSearchCard] = useState("");
  const [timeFilter, setTimeFilter] = useState("");
  const [customTimeFilter, setCustomTimeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  function matchesTimeFilter(cardTime: string, filter: string) {
    const now = new Date();
    const cardDate = new Date(cardTime);

    if (filter === "today") {
      return cardDate.toDateString() === now.toDateString();
    } else if (filter === "tomorrow") {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return cardDate.toDateString() === tomorrow.toDateString();
    } else if (filter === "this_week") {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      return cardDate >= weekStart && cardDate < weekEnd;
    } else if (filter === "this_month") {
      return cardDate.getMonth() === now.getMonth() && cardDate.getFullYear() === now.getFullYear();
    } else if (filter === "custom") {
      if (customTimeFilter === "") {
        return true;
      }
      const customDate = new Date(customTimeFilter);
      return cardDate.toDateString() === customDate.toDateString();
    }
    return true;
  }


  const searchTerm = searchcard.toLowerCase();
  const filteredSavedCards = savedCards.filter((card) =>
    card.title.toLowerCase().includes(searchTerm) ||
    card.category.toLowerCase().includes(searchTerm) ||
    card.description.toLowerCase().includes(searchTerm) ||
    card.location.toLowerCase().includes(searchTerm) ||
    formatTime(card.preferred_time).toLowerCase().includes(searchTerm)
  ).filter((card) => matchesTimeFilter(card.preferred_time, timeFilter)).filter((card) => {
    if (categoryFilter === "") {
      return true;
    }
    return card.category === categoryFilter;
  });

  async function loadSavedCards() {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to view saved cards.");
      return;
    }

    //first we get the card ids of the user's saved cards from the "saved_cards" table
    //then we get the full data for each of these card id from the"cards" table
    const { data: savedRows, error: savedError } = await supabase 
    .from("saved_cards")
    .select("card_id")
    .eq("user_id", user.id);

    if (savedError) {
      alert(savedError.message);
      return;
    }

    
    //mapping savedRows to get an array of ids; if it's empty we set savedCards to empty.
    let cardIds: string[] = [];
    if (savedRows) {
      cardIds = savedRows.map((row) => row.card_id);
    }

    if (cardIds.length === 0) {
      setSavedCards([]);
      return;
    }

    const { data: cards, error: cardsError } = await supabase
    .from("cards")
    .select("id, title, category, description, preferred_time, location")
    .in("id", cardIds);

    if (cardsError) {
      alert(cardsError.message);
      return;
    }
    
    if (cards) {
      setSavedCards(cards);
    } else {
      setSavedCards([]);
    }
  }

  useEffect(() => {
      loadSavedCards();
  }, []);

  //to handle unsave card
  async function handleUnsaveCard(cardId: string) {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to perform this action.");
      return;
    }

    const { error } = await supabase
    .from("saved_cards")
    .delete()
    .eq("user_id", user.id)
    .eq("card_id", cardId);

    if (error) {
      alert(error.message);
      return;
    }

    setSavedCards(savedCards.filter((card) => card.id !== cardId));
  }

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <input
        type="text"
        placeholder="Search for saved cards"
        value={searchcard}
        onChange={(event) => setSearchCard(event.target.value)}
        className="mb-4 p-2 border rounded-2xl w-full max-w-md bg-white outline-none focus:border-red-800 hover:shadow-xl"
      />
      <h1 className="text-5xl font-bold mb-5 mt-5 text-red-800 [font-family:var(--font-baloo-bhai-2)]">Saved Cards</h1>
      <button className="mb-8 mr-6 px-6 py-3 bg-red-800 text-white text-base font-bold rounded"
        onClick={() => {
        const sortedCards = [...savedCards].sort((firstcard, secondcard) => new Date(firstcard.preferred_time).getTime() - new Date(secondcard.preferred_time).getTime());
        setSavedCards(sortedCards);
        }}>
        Upcoming
      </button>

      <select
        className="mb-8 bg-white text-black mr-4 border rounded"
        value={categoryFilter}
        onChange={(event) => setCategoryFilter(event.target.value)}
      >
        <option value="">All Categories</option>
          {categoryOptions.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
        ))}
      </select>


      <select
        className="mb-8 bg-white text-black border rounded"
        value={timeFilter}
        onChange={(event) => setTimeFilter(event.target.value)}
      >
        <option value="">All Times</option>
        <option value="today">Today</option>
        <option value="tomorrow">Tomorrow</option>
        <option value="this_week">This Week</option>
        <option value="this_month">This Month</option>
        <option value="custom">Custom</option>
      </select>
      {timeFilter === "custom" && (
        <input
          type="date"
          value={customTimeFilter}
          onChange={(event) => setCustomTimeFilter(event.target.value)}
          className="mb-8 ml-4 p-2 border rounded"
        />
      )}

      {savedCards.length === 0 && (
        <p className="mb-6 text-2xl font-bold">You have not saved any cards yet!</p>
      )}

      {savedCards.length > 0 && filteredSavedCards.length === 0 && (
        <p className="mb-6 text-2xl font-bold">No saved card found</p>
      )}

      <section className="space-y-4">
        {filteredSavedCards.map((card) => ( //mapping cards to display, each card with its details
          <div key={card.id} className="border rounded-s bg-white p-4">
            <h2 className="text-2xl font-bold [font-family:var(--font-baloo-bhai-2)]">{card.title}</h2>
            <div className="mt-2">
              <p>Category: {card.category} </p>
              <p>Description: {card.description} </p>
              <p>Preferred time: {formatTime(card.preferred_time)} </p>
              <p>Location: {card.location} </p>
            </div>

            <button
              type="button"
              onClick={() => handleUnsaveCard(card.id)}
              className="mt-4 rounded-md bg-red-800 px-4 py-2 text-white"
            >
              Unsave Card 
            </button>
          </div>
        ))}
      </section>
      
      <div className="flex gap-4">
        <Link //return to dashboard button
        href="/dashboard"
        className="mt-4 rounded-lg bg-red-800 px-6 py-3 text-white inline-block"
        >
          Return to dashboard
        </Link>

        <Link //return to browse cards button
        href="/cards"
        className="mt-4 rounded-lg bg-red-800 px-6 py-3 text-white inline-block"
        >
          Browse Cards
        </Link>
      </div>
    </main>
  );
}