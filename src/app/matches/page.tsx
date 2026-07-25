"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import type { Card } from "@/types/card";
import { formatTime } from "@/functions/formatTime";
import type { PublicProfile } from "@/types/profile";

type Match = {
  id: number;
  created_at: string;
  card_id: string;
  user_a_id: string;
  user_b_id: string;
  request_id: number;
};

type MatchWithDetails = {
  match: Match;
  card: Card;
  otherUser: PublicProfile | null;
};

export default function MatchesPage() {
  const [matchItems, setMatchItems] = useState<MatchWithDetails[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  async function loadMatches() {
    try {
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

      //determine the other user for each match
      const otherUserIds = acceptedMatchRows.map((match) => {
        if (match.user_a_id === user.id) {
          return match.user_b_id;
        }

        return match.user_a_id;
      });

      const uniqueOtherUserIds = Array.from(new Set(otherUserIds));

      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select(
          "user_id, name, major, year_of_study, student_type, interests, bio"
        )
        .in("user_id", uniqueOtherUserIds);

      if (profilesError) {
        alert(profilesError.message);
        return;
      }

      const combinedItems: MatchWithDetails[] = [];

      if (cards) {
        for (let i = 0; i < acceptedMatchRows.length; i++) {
          const match = acceptedMatchRows[i];
          const matchingCard = cards.find((card) => card.id === match.card_id);

          let otherUserId = match.user_a_id;

          if (match.user_a_id === user.id) {
            otherUserId = match.user_b_id;
          }

          let matchingProfile: PublicProfile | null = null;

          if (profiles) {
            const foundProfile = profiles.find(
              (profile) => profile.user_id === otherUserId
            );

            if (foundProfile) {
              matchingProfile = foundProfile;
            }
          }

          if (matchingCard) {
            combinedItems.push({
              match: match,
              card: matchingCard,
              otherUser: matchingProfile,
            });
          }
        }
      }

      setMatchItems(combinedItems);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadMatches();
  }, []);

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <h1 className="mb-8 mt-5 text-5xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
        Matches
      </h1>

      {/*loading state*/}
      {isLoading ? (
        <p className="flex gap-4 flex-col text-5xl [font-family:var(--font-baloo-bhai-2)] text-gray-700">
          Loading matches...
        </p>
      ) : (
        <>
          {matchItems.length === 0 && (
            <p className="mb-6 text-2xl font-bold">
              You do not have any matches yet.
            </p>
          )}
        </>
      )}

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {matchItems.map((item) => (
          <div
            key={item.match.id}
            className="flex min-h-[380px] flex-col rounded-2xl border border-gray-300 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="line-clamp-2 text-3xl font-bold text-gray-900 [font-family:var(--font-baloo-bhai-2)]">
                {item.card.title}
              </h2>

              <span className="shrink-0 rounded-full bg-red-50 px-4 py-1.5 text-base font-semibold text-red-800">
                {item.card.category}
              </span>
            </div>

            <div className="mt-5 rounded-xl bg-orange-50 p-4">
              <p className="text-sm font-bold uppercase tracking-wide text-red-800">
                Matched with
              </p>

              {item.otherUser ? (
                <div className="mt-2">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {item.otherUser.name}
                  </h3>

                  <p className="mt-1 text-gray-700">
                    {item.otherUser.major || "Major not specified"}
                    {item.otherUser.year_of_study !== "" &&
                      " · " + item.otherUser.year_of_study}
                  </p>

                  {item.otherUser.student_type !== "" && (
                    <p className="text-gray-600">
                      {item.otherUser.student_type}
                    </p>
                  )}

                  {item.otherUser.interests && (
                    <p className="mt-2 line-clamp-2 text-gray-700">
                      <span className="font-semibold">Interests:</span>{" "}
                      {item.otherUser.interests}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-gray-500">
                  Profile information is unavailable.
                </p>
              )}
            </div>

            <div className="mt-5 space-y-4 text-lg leading-8 text-gray-700">
              <p className="line-clamp-3">
                <span className="font-bold text-gray-900">Description:</span>{" "}
                {item.card.description || "No description"}
              </p>

              <p>
                <span className="font-bold text-gray-900">Preferred time:</span>{" "}
                {formatTime(item.card.preferred_time)}
              </p>

              <p className="line-clamp-1">
                <span className="font-bold text-gray-900">Location:</span>{" "}
                {item.card.location || "Not specified"}
              </p>

              <p className="text-base text-gray-500">
                <span className="font-semibold text-gray-700">Matched at:</span>{" "}
                {formatTime(item.match.created_at)}
              </p>
            </div>

            <div className="mt-auto border-t border-gray-200 pt-5">
              <Link
                href={`/chat/${item.match.id}`}
                className="block w-full rounded-lg bg-red-800 px-4 py-3 text-center text-base font-semibold text-white transition hover:bg-red-900"
              >
                Open Chat
              </Link>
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
          href="/cards"
          className="mt-6 inline-block rounded-lg bg-red-800 px-6 py-3 text-base font-semibold text-white hover:bg-red-900"
        >
          Browse Cards
        </Link>
      </div>
    </main>
  );
}
