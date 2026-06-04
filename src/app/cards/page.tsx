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
      <h1 className="text-3xl font-bold mb-8">Browse Cards</h1>
      <button className="mb-8 mr-20 px-6 py-3 bg-blue-600 text-white text-base font-bold rounded"
      onClick={() => {
        const sortedCards = [...cards].sort((a, b) => new Date(a.preferred_time).getTime() - new Date(b.preferred_time).getTime());
        setCards(sortedCards);
        }}>
        Recent
      </button>

      <section className="space-y-4">
        {cards.map((card) => ( //mapping cards to display, each card with its details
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