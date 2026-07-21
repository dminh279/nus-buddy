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

export default function ReceivedRequestsPage() {
  const [receivedRequests, setReceivedRequests] = useState<RequestWithCard[]>(
    []
  );

  const [isLoading, setIsLoading] = useState(true);

  async function handleMatchCard(request: CardRequest) {
    //function to handle accepting a card request, which creates a match in the "matches" table and deletes the request from the "card_requests" table
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to accept card requests.");
      return;
    }

    //checks if request has already been matched to avoid duplicates
    const { data: existingMatches, error: existingMatchError } = await supabase
      .from("matches")
      .select("id")
      .eq("request_id", request.id);

    if (existingMatchError) {
      alert(existingMatchError.message);
      return;
    }

    if (existingMatches && existingMatches.length > 0) {
      alert("This request has already been matched.");
      loadReceivedRequests();
      return;
    }

    //first we insert a new match into the "matches" table with the card id and the user id as the receiver
    const { error: matchError } = await supabase.from("matches").insert({
      card_id: request.card_id,
      user_a_id: request.receiver_id,
      user_b_id: request.sender_id,
      request_id: request.id,
    });

    if (matchError) {
      alert(matchError.message);
      return;
    }

    //then we delete the corresponding request from the "card_requests" table
    const { error: updateError } = await supabase
      .from("card_requests")
      .update({
        status: "accepted",
      })
      .eq("receiver_id", user.id)
      .eq("id", request.id); //card_id->id

    if (updateError) {
      alert(updateError.message);
      return;
    }

    alert("You have accepted the card request! A match has been created.");
    loadReceivedRequests(); //refresh the list of received requests after accepting
  }

  //updates status of request to "rejected" on sender's and removes the request form receiver's list of received requests

  /*
   ** note: request still exists in database with a "rejected" status(giữ lại hay là xóa?)
   ** một bug nhỏ là ở bên sender khi mà request bị reject rồi thì nút interest ở browse cards vẫn còn;
   ** cho nên mình có thể thêm 1 condition là nếu status của request === "rejected" -> bỏ nút interest ở bên sender đi?
   */
  async function handleDeclineCard(request: CardRequest) {
    //function to handle declining a card request, which simply deletes the request from the "card_requests" table
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to decline card requests.");
      return;
    }

    const { error } = await supabase
      .from("card_requests")
      .update({
        status: "rejected",
      })
      .eq("id", request.id)
      .eq("receiver_id", user.id);

    if (error) {
      alert(error.message);
      return;
    }

    loadReceivedRequests(); //refresh the list of received requests after declining
  }

  async function loadReceivedRequests() {
    try {
      const getUser = await supabase.auth.getUser();
      const user = getUser.data.user;
      const userError = getUser.error;

      if (userError || user == null) {
        alert("You must be logged in to view received requests.");
        return;
      }

      //first we get the card ids of the user's received cards from the "card_requests" table
      //then we get the full data for each of these card id from the"cards" table
      const { data: requestRows, error: requestError } = await supabase
        .from("card_requests")
        .select("id, card_id, sender_id, receiver_id, status")
        .eq("receiver_id", user.id)
        .eq("status", "pending"); //only shows pending requestss

      if (requestError) {
        alert(requestError.message);
        return;
      }

      //mapping requestRows to get an array of ids; if it's empty we set receivedRequests to empty.
      let cardIds: string[] = [];
      if (requestRows) {
        cardIds = requestRows.map((row) => row.card_id);
      }

      if (cardIds.length === 0) {
        setReceivedRequests([]);
        return;
      }

      const { data: cards, error: cardsError } = await supabase
        .from("cards")
        .select(
          "id, title, category, description, preferred_time, location, user_id"
        )
        .in("id", cardIds);

      if (cardsError) {
        alert(cardsError.message);
        return;
      }

      const combinedRequests: RequestWithCard[] = [];

      if (requestRows && cards) {
        for (let i = 0; i < requestRows.length; i++) {
          const request = requestRows[i];
          const matchingCard = cards.find(
            (card) => card.id === request.card_id
          );

          if (matchingCard) {
            combinedRequests.push({
              request: request,
              card: matchingCard,
            });
          }
        }
      }

      setReceivedRequests(combinedRequests);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadReceivedRequests();
  }, []);

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <h1 className="mb-8 mt-5 text-5xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
        Received Requests
      </h1>

      {/*loading state*/}
      {isLoading ? (
        <p className="flex gap-4 flex-col text-5xl [font-family:var(--font-baloo-bhai-2)] text-gray-700">
          Loading received requests...
        </p>
      ) : (
        <>
          {receivedRequests.length === 0 && (
            <p className="mb-6 text-2xl font-bold">
              You have not received any requests yet!
            </p>
          )}

          <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {receivedRequests.map((item) => (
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

                <div className="mt-auto flex gap-3 border-t border-gray-200 pt-5">
                  <button
                    type="button"
                    onClick={() => handleMatchCard(item.request)}
                    className="flex-1 rounded-lg bg-red-800 px-4 py-3 text-base font-semibold text-white transition hover:bg-red-900"
                  >
                    Match
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeclineCard(item.request)}
                    className="flex-1 rounded-lg border border-red-800 bg-white px-4 py-3 text-base font-semibold text-red-800 transition hover:bg-red-50"
                  >
                    Decline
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
