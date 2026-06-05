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

function formatTime(time: string) {
  return new Date(time).toLocaleString("en-SG", {day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,});
}

export default function CardsPage() {
  const [cards, setCards] = useState<Card[]>([]);

  const [searchcard, setSearchCard] = useState("");

  const [timeFilter, setTimeFilter] = useState("");

  const [customTimeFilter, setCustomTimeFilter] = useState("");

  function matchesTimeFilter(cardTime: string, filter: string) {
    const now = new Date();
    const cardDate = new Date(cardTime);
    if (filter === "today") {
      return cardDate.toDateString() === now.toDateString();
    }
    else if (filter === "tomorrow") {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return cardDate.toDateString() === tomorrow.toDateString();
    }
    else if (filter === "this_week") {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      return cardDate >= weekStart && cardDate < weekEnd;
    }
    else if (filter === "this_month") {
      return cardDate.getMonth() === now.getMonth() && cardDate.getFullYear() === now.getFullYear();
    }
    else if (filter === "custom") {
      if (customTimeFilter === "") {
        return true;
      }
      const customDate = new Date(customTimeFilter);
      return cardDate.toDateString() === customDate.toDateString();
    }
    return true;
  }

  const filteredCards = cards.filter((card) =>
    card.title.toLowerCase().includes(searchcard.toLowerCase()) ||
    card.category.toLowerCase().includes(searchcard.toLowerCase()) ||
    card.description.toLowerCase().includes(searchcard.toLowerCase()) ||
    card.location.toLowerCase().includes(searchcard.toLowerCase()) ||
    formatTime(card.preferred_time).toLowerCase().includes(searchcard.toLowerCase())
  ).filter((card) => matchesTimeFilter(card.preferred_time, timeFilter));

  useEffect(() => {
    async function loadCards() {
      const now = new Date().toISOString();
      const { data, error } = await supabase
      .from("cards")
      .select("id, title, category, description, preferred_time, location")
      .gte("preferred_time", now) //only show cards with preferred time in the future

      if (error) {
        alert(error.message);
        return;
      }
      
      if (data) {
        setCards(data);
      }else {
        setCards([]);
      }
    }
    loadCards();
  }, []);

  return (
    <main className="p-8">
      <input
        type="text"
        placeholder="Search cards..."
        value={searchcard}
        onChange={(event) => setSearchCard(event.target.value)}
        className="mb-4 p-2 border rounded w-full max-w-md"
      />
      <h1 className="text-3xl font-bold mb-8">Browse Cards</h1>
      <button className="mb-8 mr-20 px-6 py-3 bg-blue-600 text-white text-base font-bold rounded"
      onClick={() => {
        const sortedCards = [...cards].sort((firstcard, secondcard) => new Date(firstcard.preferred_time).getTime() - new Date(secondcard.preferred_time).getTime());
        setCards(sortedCards);
        }}>
        Upcoming
      </button>

      <select
        className="mb-8 bg-white text-black"
        placeholder="Filter by time"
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

      <section className="space-y-4">
        {filteredCards.map((card) => ( //mapping cards to display, each card with its details
          <div key={card.id} className="border rounded p-4">
            <h2 className="text-2xl font-bold">{card.title}</h2>
            <div className="mt-2">
              <p>Category: {card.category} </p>
              <p>Description: {card.description} </p>
              <p>Preferred time: {formatTime(card.preferred_time)} </p>
              <p>Location: {card.location} </p>
            </div>
          </div>
        ))}
      </section>

      <Link //return to dashboard button
      href="/dashboard"
      className="mt-4 rounded-lg bg-blue-600 px-6 py-3 text-white inline-block"
      >
        Return to dashboard
      </Link>
    </main>
  );
}