"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

type Match = {
  id: number;
  created_at: string;
  card_id: string;
  user_a_id: string;
  user_b_id: string;
  request_id: number;
};

type Card = {
  id: string;
  title: string;
  category: string;
  description: string;
  preferred_time: string;
  location: string;
};

type MatchWithCard = {
  match: Match;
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

export default function MatchesPage() {
  const [matchItems, setMatchItems] = useState<MatchWithCard[]>([]);

  async function loadMatches() {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to view matches.");
      return;
    }

    //load matches that involve the user
    const { data: matchRows, error: matchError } = await supabase
      .from("matches")
      .select("id, created_at, card_id, user_a_id, user_b_id, request_id")
      .or("user_a_id.eq." + user.id + ",user_b_id.eq." + user.id)
      .order("created_at", { ascending: false });

    if (matchError) {
      alert(matchError.message);
      return;
    }

    if (!matchRows || matchRows.length === 0) {
      setMatchItems([]);
      return;
    }

    //get request ids from matches
    const requestIds = matchRows.map((match) => match.request_id);

    //only keep requests whose status is accepted
    const { data: acceptedRequests, error: acceptedRequestsError } =
      await supabase
        .from("card_requests")
        .select("id, status")
        .in("id", requestIds)
        .eq("status", "accepted");

    if (acceptedRequestsError) {
      alert(acceptedRequestsError.message);
      return;
    }

    if (!acceptedRequests || acceptedRequests.length === 0) {
      setMatchItems([]);
      return;
    }

    const acceptedRequestIds = acceptedRequests.map((request) => request.id);

    const acceptedMatchRows = matchRows.filter((match) =>
      acceptedRequestIds.includes(match.request_id)
    );

    if (acceptedMatchRows.length === 0) {
      setMatchItems([]);
      return;
    }

    //get cards for accepted matches only
    const cardIds = acceptedMatchRows.map((match) => match.card_id);

    const { data: cards, error: cardsError } = await supabase
      .from("cards")
      .select("id, title, category, description, preferred_time, location")
      .in("id", cardIds);

    if (cardsError) {
      alert(cardsError.message);
      return;
    }

    const combinedItems: MatchWithCard[] = [];

    if (cards) {
      for (let i = 0; i < acceptedMatchRows.length; i++) {
        const match = acceptedMatchRows[i];
        const matchingCard = cards.find((card) => card.id === match.card_id);

        if (matchingCard) {
          combinedItems.push({
            match: match,
            card: matchingCard,
          });
        }
      }
    }

    setMatchItems(combinedItems);
  }

  useEffect(() => {
    loadMatches();
  }, []);

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <h1 className="mb-5 mt-5 text-5xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
        Matches
      </h1>

      {matchItems.length === 0 && (
        <p className="mb-6 text-2xl font-bold">
          You do not have any matches yet.
        </p>
      )}

      <section className="space-y-4">
        {matchItems.map((item) => (
          //mapping cards to display, each card with its details
          <div key={item.match.id} className="border rounded-s bg-white p-4">
            <h2 className="text-2xl font-bold [font-family:var(--font-baloo-bhai-2)]">
              {item.card.title}
            </h2>
            <div className="mt-2">
              <p>Category: {item.card.category} </p>
              <p>Description: {item.card.description} </p>
              <p>Preferred time: {formatTime(item.card.preferred_time)} </p>
              <p>Location: {item.card.location} </p>
              <p className="text-sm text-gray-600">
                Matched at:{" "}
                {new Date(item.match.created_at).toLocaleString("en-SG")}{" "}
              </p>
            </div>

            <Link
              href={"/chat/" + item.match.id}
              className="mt-4 inline-block rounded-md bg-red-800 px-4 py-2 text-white"
            >
              Open Chat
            </Link>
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
      </div>
    </main>
  );
}
