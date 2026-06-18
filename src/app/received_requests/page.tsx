/*"use client";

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
  user_id: string;
};

type Request = {
  id: string;
  card_id: string;
  sender_id: string;
  receiver_id: string;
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

export default function ReceivedCardsPage() {
  const [receivedCards, setReceivedCards] = useState<Card[]>([]);

  async function handleMatchCard(request: Request) {
    //function to handle accepting a card request, which creates a match in the "matches" table and deletes the request from the "card_requests" table
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to accept card requests.");
      return;
    }

    //first we insert a new match into the "matches" table with the card id and the user id as the receiver
    const { error: matchError } = await supabase
    .from("matches")
    .insert({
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
    const { error: deleteError } = await supabase
    .from("card_requests")
    .delete()
    .eq("receiver_id", user.id)
    .eq("card_id", request.card_id);

    if (deleteError) {
      alert(deleteError.message);
      return;
    }

    alert("You have accepted the card request! A match has been created.");
    loadReceivedCards(); //refresh the list of received cards after accepting
  }

  async function handleDeclineCard(request: Request) {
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
    .delete()
    .eq("id", request.id)
    .eq("receiver_id", user.id);

    if (error) {
      alert(error.message);
      return;
    }

    alert("You have declined the card request.");
    loadReceivedCards(); //refresh the list of received cards after declining
  }

  async function loadReceivedCards() {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to view received cards.");
      return;
    }

    //first we get the card ids of the user's received cards from the "card_requests" table
    //then we get the full data for each of these card id from the"cards" table
    const { data: receivedRows, error: receivedError } = await supabase 
    .from("card_requests")
    .select("card_id")
    .eq("receiver_id", user.id);

    if (receivedError) {
      alert(receivedError.message);
      return;
    }

    
    //mapping receivedRows to get an array of ids; if it's empty we set receivedCards to empty.
    let cardIds: string[] = [];
    if (receivedRows) {
      cardIds = receivedRows.map((row) => row.card_id);
    }

    if (cardIds.length === 0) {
      setReceivedCards([]);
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
      setReceivedCards(cards);
    } else {
      setReceivedCards([]);
    }
  }

  useEffect(() => {
      loadReceivedCards();
  }, []);

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <h1 className="text-5xl font-bold mb-5 mt-5 text-red-800 [font-family:var(--font-baloo-bhai-2)]">Received Cards</h1>

      {receivedCards.length === 0 && (
        <p className="mb-6 text-2xl font-bold">You have not received any cards yet!</p>
      )}

      <section className="space-y-4">
        {receivedCards.map((card) => ( //mapping cards to display, each card with its details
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
            onClick={() => handleMatchCard(card)}
            className="mt-4 rounded-md bg-red-800 px-4 py-2 text-white"
          >
            Match
          </button>

          <button
            type="button"
            onClick={() => handleDeclineCard(card.id)}
            className="mt-4 rounded-md bg-red-800 px-4 py-2 text-white"
          >
            Decline 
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
  */