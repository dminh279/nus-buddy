"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import type { Card } from "@/types/card";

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

  const [isLoading, setIsLoading] = useState(true);

  async function loadRequestedCards() {
    try {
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
          const matchingCard = cards.find(
            (card) => card.id === request.card_id
          );

          if (matchingCard) {
            combinedItems.push({
              request: request,
              card: matchingCard,
            });
          }
        }
      }

      setRequestedItems(combinedItems);
    } finally {
      setIsLoading(false);
    }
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
      <h1 className="mb-8 mt-5 text-5xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
        Requested Cards
      </h1>

      {/*loading state*/}
      {isLoading ? (
        <p className="flex gap-4 flex-col text-5xl [font-family:var(--font-baloo-bhai-2)] text-gray-700">
          Loading requested cards...
        </p>
      ) : (
        <>
          {requestedItems.length === 0 && (
            <p className="mb-6 text-2xl font-bold">
              You have not requested any cards yet!
            </p>
          )}

          <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {requestedItems.map((item) => (
              <div
                key={item.request.id}
                className="flex min-h-[340px] flex-col rounded-2xl border border-gray-300 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-4">
                  <h2 className="line-clamp-2 text-3xl font-bold text-gray-900 [font-family:var(--font-baloo-bhai-2)]">
                    {item.card.title}
                  </h2>

                  <span className="shrink-0 rounded-full bg-red-50 px-4 py-1.5 text-base font-semibold text-red-800">
                    {item.card.category}
                  </span>
                </div>

                <div className="mt-5 space-y-4 text-lg leading-8 text-gray-700">
                  <p className="line-clamp-3">
                    <span className="font-bold text-gray-900">
                      Description:
                    </span>{" "}
                    {item.card.description || "No description"}
                  </p>

                  <p>
                    <span className="font-bold text-gray-900">
                      Preferred time:
                    </span>{" "}
                    {formatTime(item.card.preferred_time)}
                  </p>

                  <p className="line-clamp-1">
                    <span className="font-bold text-gray-900">Location:</span>{" "}
                    {item.card.location || "Not specified"}
                  </p>
                </div>

                <div className="mt-auto border-t border-gray-200 pt-5">
                  {item.request.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => handleUnrequestCard(item.request)}
                      className="w-full rounded-lg bg-red-800 px-4 py-3 text-base font-semibold text-white transition hover:bg-red-900"
                    >
                      Unrequest Card
                    </button>
                  )}

                  {item.request.status === "rejected" && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-base font-bold text-red-800">
                      Your request has been rejected
                    </div>
                  )}

                  {item.request.status === "accepted" && (
                    <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-center text-base font-bold text-green-800">
                      Your request has been accepted
                    </div>
                  )}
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
