import { formatTime } from "@/functions/formatTime";
import type { Card } from "@/types/card";

export function compareCardsByTime(firstCard: Card, secondCard: Card): number {
  return (
    new Date(firstCard.preferred_time).getTime() -
    new Date(secondCard.preferred_time).getTime()
  );
}

export function matchesCardSearch(card: Card, searchText: string): boolean {
  const searchTerm = searchText.toLowerCase();

  if (searchTerm === "") {
    return true;
  }

  return (
    card.title.toLowerCase().includes(searchTerm) ||
    card.category.toLowerCase().includes(searchTerm) ||
    card.description.toLowerCase().includes(searchTerm) ||
    card.location.toLowerCase().includes(searchTerm) ||
    formatTime(card.preferred_time).toLowerCase().includes(searchTerm)
  );
}

export function matchesTimeFilter(
  cardTime: string,
  filter: string,
  customTimeFilter: string
): boolean {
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
