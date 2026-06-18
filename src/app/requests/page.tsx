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
  return new Date(time).toLocaleString("en-SG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function RequestedCardsPage() {
  const [requestedCards, setRequestedCards] = useState<Card[]>([]);

  async function loadRequestedCards() {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to view requested cards.");
      return;
    }

    //first we get the card ids of the user's requested cards from the "card_requests" table
    //then we get the full data for each of these card id from the"cards" table
    const { data: requestedRows, error: requestedError } = await supabase 
    .from("card_requests")
    .select("card_id")
    .eq("sender_id", user.id);

    if (requestedError) {
      alert(requestedError.message);
      return;
    }

    
    //mapping requestedRows to get an array of ids; if it's empty we set requestedCards to empty.
    let cardIds: string[] = [];
    if (requestedRows) {
      cardIds = requestedRows.map((row) => row.card_id);
    }

    if (cardIds.length === 0) {
      setRequestedCards([]);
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
      setRequestedCards(cards);
    } else {
      setRequestedCards([]);
    }
  }

  useEffect(() => {
      loadRequestedCards();
  }, []);

  //to handle unrequest card
  async function handleUnrequestCard(cardId: string) {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to perform this action.");
      return;
    }

    const { error } = await supabase
    .from("card_requests")
    .delete()
    .eq("sender_id", user.id)
    .eq("card_id", cardId);

    if (error) {
      alert(error.message);
      return;
    }

    setRequestedCards(requestedCards.filter((card) => card.id !== cardId));
  }

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <h1 className="text-5xl font-bold mb-5 mt-5 text-red-800 [font-family:var(--font-baloo-bhai-2)]">Requested Cards</h1>

      {requestedCards.length === 0 && (
        <p className="mb-6 text-2xl font-bold">You have not requested any cards yet!</p>
      )}

      <section className="space-y-4">
        {requestedCards.map((card) => ( //mapping cards to display, each card with its details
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
            onClick={() => handleUnrequestCard(card.id)}
            className="mt-4 rounded-md bg-red-800 px-4 py-2 text-white"
          >
            Unrequest Card 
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