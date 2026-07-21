"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { categoryOptions } from "@/consts/cardCategories";
import type { Card } from "@/types/card";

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

  const [isLoading, setIsLoading] = useState(true);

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
      return (
        cardDate.getMonth() === now.getMonth() &&
        cardDate.getFullYear() === now.getFullYear()
      );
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
  const filteredSavedCards = savedCards
    .filter(
      (card) =>
        card.title.toLowerCase().includes(searchTerm) ||
        card.category.toLowerCase().includes(searchTerm) ||
        card.description.toLowerCase().includes(searchTerm) ||
        card.location.toLowerCase().includes(searchTerm) ||
        formatTime(card.preferred_time).toLowerCase().includes(searchTerm)
    )
    .filter((card) => matchesTimeFilter(card.preferred_time, timeFilter))
    .filter((card) => {
      if (categoryFilter === "") {
        return true;
      }
      return card.category === categoryFilter;
    });

  async function loadSavedCards() {
    try {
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
    } finally {
      setIsLoading(false);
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
        className="mb-4 w-full max-w-md rounded-2xl border bg-white p-3 text-base outline-none hover:shadow-xl focus:border-red-800"
      />

      <h1 className="mb-5 mt-5 text-5xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
        Saved Cards
      </h1>

      {/*loading state*/}
      {isLoading ? (
        <p className="flex gap-4 flex-col text-5xl [font-family:var(--font-baloo-bhai-2)] text-gray-700">
          Loading saved cards...
        </p>
      ) : (
        <>
          <button
            type="button"
            className="mb-8 mr-6 rounded-lg bg-red-800 px-6 py-3 text-base font-bold text-white hover:bg-red-900"
            onClick={() => {
              const sortedCards = [...savedCards].sort(
                (firstCard, secondCard) =>
                  new Date(firstCard.preferred_time).getTime() -
                  new Date(secondCard.preferred_time).getTime()
              );

              setSavedCards(sortedCards);
            }}
          >
            Upcoming
          </button>

          <select
            className="mb-8 mr-4 rounded border bg-white px-3 py-2 text-base text-black"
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
            className="mb-8 rounded border bg-white px-3 py-2 text-base text-black"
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
              className="mb-8 ml-4 rounded border bg-white p-2 text-base"
            />
          )}

          {savedCards.length === 0 && (
            <p className="mb-6 text-2xl font-bold">
              You have not saved any cards yet!
            </p>
          )}

          {savedCards.length > 0 && filteredSavedCards.length === 0 && (
            <p className="mb-6 text-2xl font-bold">No saved cards found</p>
          )}

          <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredSavedCards.map((card) => (
              <div
                key={card.id}
                className="flex min-h-[340px] flex-col rounded-2xl border border-gray-300 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-4">
                  <h2 className="line-clamp-2 text-3xl font-bold text-gray-900 [font-family:var(--font-baloo-bhai-2)]">
                    {card.title}
                  </h2>

                  <span className="shrink-0 rounded-full bg-red-50 px-4 py-1.5 text-base font-semibold text-red-800">
                    {card.category}
                  </span>
                </div>

                <div className="mt-5 space-y-4 text-lg leading-8 text-gray-700">
                  <p className="line-clamp-3">
                    <span className="font-bold text-gray-900">
                      Description:
                    </span>{" "}
                    {card.description || "No description"}
                  </p>

                  <p>
                    <span className="font-bold text-gray-900">
                      Preferred time:
                    </span>{" "}
                    {formatTime(card.preferred_time)}
                  </p>

                  <p className="line-clamp-1">
                    <span className="font-bold text-gray-900">Location:</span>{" "}
                    {card.location || "Not specified"}
                  </p>
                </div>

                <div className="mt-auto border-t border-gray-200 pt-5">
                  <button
                    type="button"
                    onClick={() => handleUnsaveCard(card.id)}
                    className="w-full rounded-lg bg-red-800 px-4 py-3 text-base font-semibold text-white hover:bg-red-900"
                  >
                    Unsave Card
                  </button>
                </div>
              </div>
            ))}
          </section>
        </>
      )}

      <div className="flex flex-wrap gap-4">
        <Link
          href="/dashboard"
          className="mt-6 inline-block rounded-lg bg-red-800 px-6 py-3 text-base font-semibold text-white hover:bg-red-900"
        >
          Return to dashboard
        </Link>

        <Link
          href="/cards"
          className="mt-6 inline-block rounded-lg bg-red-800 px-6 py-3 text-base font-semibold text-white hover:bg-red-900"
        >
          Browse Cards
        </Link>
      </div>
    </main>
  );
}
