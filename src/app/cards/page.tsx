"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { categoryOptions } from "@/consts/cardCategories";
import type { CardWithOwnerId } from "@/types/card";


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

export default function CardsPage() {
  const [cards, setCards] = useState<CardWithOwnerId[]>([]);
  const [searchcard, setSearchCard] = useState("");
  const [timeFilter, setTimeFilter] = useState("");
  const [customTimeFilter, setCustomTimeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [savedCardIds, setSavedCardIds] = useState<string[]>([]);
  const [requestCardIds, setRequestCardIds] = useState<string[]>([]);
  const [matchedCardIds, setMatchedCardIds] = useState<string[]>([]);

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
  const filteredCards = cards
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
    })
    .filter((card) => !requestCardIds.includes(card.id))
    .filter((card) => !matchedCardIds.includes(card.id));

  async function loadSavedCardIds() {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      return;
    }

    const { data: savedRows, error: savedError } = await supabase
      .from("saved_cards")
      .select("card_id")
      .eq("user_id", user.id);

    if (savedError) {
      return;
    }

    if (savedRows) {
      setSavedCardIds(savedRows.map((row) => row.card_id)); //set the saved card ids to the state
    }
  }

  async function loadRequestCardIds() {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      return;
    }

    const { data: savedRows, error: savedError } = await supabase
      .from("card_requests")
      .select("card_id")
      .eq("sender_id", user.id);

    if (savedError) {
      return;
    }

    if (savedRows) {
      setRequestCardIds(savedRows.map((row) => row.card_id)); //set the requested card ids to the state
    }
  }

  async function loadMatchedCardIds() {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;
    if (userError || user == null) {
      return;
    }
    const { data: matchRows, error: matchError } = await supabase
      .from("matches")
      .select("card_id")
      .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`);
    if (matchError) {
      alert("Unable to load matched cards.");
      return;
    }
    setMatchedCardIds((matchRows ?? []).map((match) => match.card_id));
  }

  async function handleRequestCard(card: CardWithOwnerId) {
    //to handle the interest card button
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    const isAlreadyInterested = requestCardIds.includes(card.id);

    if (isAlreadyInterested) {
      const { error } = await supabase
        .from("card_requests")
        .delete()
        .eq("sender_id", user?.id)
        .eq("card_id", card.id);
      if (error) {
        alert(error.message);
        return;
      }
      setRequestCardIds(requestCardIds.filter((id) => id !== card.id));
      return;
    }

    if (userError || user == null) {
      alert("You must be logged in to request a card.");
      return;
    }

    if (user.id === card.user_id) {
      alert("You cannot request your own card.");
      return;
    }

    const { error } = await supabase.from("card_requests").insert({
      sender_id: user.id,
      card_id: card.id,
      receiver_id: card.user_id,
      status: "pending",
    });

    if (error) {
      alert(error.message); //Supabase error message(có nên show không bởi có thể bị expose cách implement database ra..?)
      return;
    }

    setRequestCardIds([...requestCardIds, card.id]);
  }

  async function handleSaveCard(cardId: string) {
    //to handle the save card button
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    const isAlreadySaved = savedCardIds.includes(cardId);

    if (isAlreadySaved) {
      const { error } = await supabase
        .from("saved_cards")
        .delete()
        .eq("user_id", user?.id)
        .eq("card_id", cardId);
      if (error) {
        alert(error.message);
        return;
      }
      setSavedCardIds(savedCardIds.filter((id) => id !== cardId));
      return;
    }

    if (userError || user == null) {
      alert("You must be logged in to save a card.");
      return;
    }

    const { error } = await supabase.from("saved_cards").insert({
      user_id: user.id,
      card_id: cardId,
    });

    if (error) {
      alert(error.message);
      return;
    }

    setSavedCardIds([...savedCardIds, cardId]);
  }

  async function loadCards() {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("cards")
      .select(
        "id, title, category, description, preferred_time, location, user_id"
      )
      .gte("preferred_time", now); //only show cards with preferred time in the future

    if (error) {
      alert(error.message);
      return;
    }

    if (data) {
      setCards(data);
    } else {
      setCards([]);
    }
  }

  useEffect(() => {
    async function loadPage() {
      setIsLoading(true);

      try {
        await Promise.all([
          loadCards(),
          loadSavedCardIds(),
          loadRequestCardIds(),
          loadMatchedCardIds(),
        ]);
      } finally {
        setIsLoading(false);
      }
    }

    loadPage();
  }, []);

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <input
        type="text"
        placeholder="Search for cards"
        value={searchcard}
        onChange={(event) => setSearchCard(event.target.value)}
        className="mb-4 w-full max-w-md rounded-2xl border bg-white p-3 text-base outline-none hover:shadow-xl focus:border-red-800"
      />

      <h1 className="mb-5 mt-5 text-5xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
        Browse Cards
      </h1>

      <button
        type="button"
        className="mb-8 mr-6 rounded-lg bg-red-800 px-6 py-3 text-base font-bold text-white hover:bg-red-900"
        onClick={() => {
          const sortedCards = [...cards].sort(
            (firstCard, secondCard) =>
              new Date(firstCard.preferred_time).getTime() -
              new Date(secondCard.preferred_time).getTime()
          );

          setCards(sortedCards);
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

      {/*loading state*/}
      {isLoading ? (
        <p className="flex gap-4 flex-col text-5xl [font-family:var(--font-baloo-bhai-2)] text-gray-700">
          Loading cards...
        </p>
      ) : (
        <>
          {cards.length === 0 && (
            <p className="mb-6 text-2xl font-bold">
              No upcoming cards available for now
            </p>
          )}

          {cards.length > 0 && filteredCards.length === 0 && (
            <p className="mb-6 text-2xl font-bold">No cards found</p>
          )}
        </>
      )}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredCards.map((card) => (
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
                <span className="font-bold text-gray-900">Description:</span>{" "}
                {card.description || "No description"}
              </p>

              <p>
                <span className="font-bold text-gray-900">Preferred time:</span>{" "}
                {formatTime(card.preferred_time)}
              </p>

              <p className="line-clamp-1">
                <span className="font-bold text-gray-900">Location:</span>{" "}
                {card.location || "Not specified"}
              </p>
            </div>

            <div className="mt-auto flex gap-3 border-t border-gray-200 pt-5">
              <button
                type="button"
                onClick={() => handleSaveCard(card.id)}
                className={
                  savedCardIds.includes(card.id)
                    ? "flex-1 rounded-lg bg-red-800 px-4 py-3 text-base font-semibold text-white hover:bg-red-900"
                    : "flex-1 rounded-lg border border-red-800 bg-white px-4 py-3 text-base font-semibold text-red-800 hover:bg-red-50"
                }
              >
                {savedCardIds.includes(card.id) ? "Unsave Card" : "Save Card"}
              </button>

              <button
                type="button"
                onClick={() => handleRequestCard(card)}
                className={
                  requestCardIds.includes(card.id)
                    ? "flex-1 rounded-lg bg-red-800 px-4 py-3 text-base font-semibold text-white hover:bg-red-900"
                    : "flex-1 rounded-lg border border-red-800 bg-white px-4 py-3 text-base font-semibold text-red-800 hover:bg-red-50"
                }
              >
                {requestCardIds.includes(card.id) ? "Interested" : "Interest"}
              </button>
            </div>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap gap-4">
        <Link
          href="/dashboard"
          className="mt-6 inline-block rounded-lg bg-red-800 px-6 py-3 text-base font-semibold text-white hover:bg-red-900"
        >
          Return to dashboard
        </Link>

        <Link
          href="/saved"
          className="mt-6 inline-block rounded-lg bg-red-800 px-6 py-3 text-base font-semibold text-white hover:bg-red-900"
        >
          View Saved Cards
        </Link>

        <Link
          href="/requests"
          className="mt-6 inline-block rounded-lg bg-red-800 px-6 py-3 text-base font-semibold text-white hover:bg-red-900"
        >
          View Requested Cards
        </Link>
      </div>
    </main>
  );
}
