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

type CardRequest = {
  id: string;
  card_id: string;
  sender_id: string;
  receiver_id: string;
  status: string;
};

type RequestWithCard = {
  request: CardRequest;
  card: Card;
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
  const [requestedItems, setRequestedItems] = useState<RequestWithCard[]>([]);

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
      .select("id, card_id, sender_id, receiver_id, status")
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
      setRequestedItems([]);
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

    const combinedItems: RequestWithCard[] = [];

    if (requestedRows && cards) {
      for (let i = 0; i < requestedRows.length; i++) {
        const request = requestedRows[i];
        const matchingCard = cards.find((card) => card.id === request.card_id);

        if (matchingCard) {
          combinedItems.push({
            request: request,
            card: matchingCard,
          });
        }
      }
    }

    setRequestedItems(combinedItems);
  }

  useEffect(() => {
    loadRequestedCards();
  }, []);

  //to handle unrequest card
  async function handleUnrequestCard(request: CardRequest) {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to perform this action.");
      return;
    }

    if (request.status !== "pending") {
      alert("You can only unrequest pending requests.");
      return;
    }

    const { data: deletedRows, error } = await supabase
      .from("card_requests")
      .delete()
      .eq("id", request.id)
      .eq("sender_id", user.id)
      .eq("status", "pending")
      .select();

    if (error) {
      alert(error.message);
      return;
    }

    if (!deletedRows || deletedRows.length === 0) {
      alert("No pending request was removed.");
      return;
    }

    setRequestedItems(
      requestedItems.filter((item) => item.card.id !== request.card_id)
    );
  }

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <h1 className="text-5xl font-bold mb-5 mt-5 text-red-800 [font-family:var(--font-baloo-bhai-2)]">
        Requested Cards
      </h1>

      {requestedItems.length === 0 && (
        <p className="mb-6 text-2xl font-bold">
          You have not requested any cards yet!
        </p>
      )}

      <section className="space-y-4">
        {requestedItems.map((item) => (
          //mapping cards to display, each card with its details
          <div key={item.request.id} className="border rounded-s bg-white p-4">
            <h2 className="text-2xl font-bold [font-family:var(--font-baloo-bhai-2)]">
              {item.card.title}
            </h2>
            <div className="mt-2">
              <p>Category: {item.card.category} </p>
              <p>Description: {item.card.description} </p>
              <p>Preferred time: {formatTime(item.card.preferred_time)} </p>
              <p>Location: {item.card.location} </p>
            </div>

            {item.request.status === "pending" && (
              <button
                type="button"
                onClick={() => handleUnrequestCard(item.request)}
                className="mt-4 rounded-md bg-red-800 px-4 py-2 text-white hover:bg-red-900"
              >
                Unrequest Card
              </button>
            )}

            {item.request.status === "rejected" && (
              <p className="font-bold mt-4 text-red-800 text-lg">
                Your request has been rejected.
              </p>
            )}

            {item.request.status === "accepted" && (
              <p className="font-bold mt-4 text-green-800 text-lg">
                Your request has been accepted.
              </p>
            )}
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
