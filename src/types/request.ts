import type { Card } from "@/types/card";

export type CardRequest = {
  id: string;
  card_id: string;
  sender_id: string;
  receiver_id: string;
  status: string;
};

export type RequestWithCard = {
  request: CardRequest;
  card: Card;
};
