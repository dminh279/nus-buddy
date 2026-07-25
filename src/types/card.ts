export type Card = {
  id: string;
  title: string;
  category: string;
  description: string;
  preferred_time: string;
  location: string;
};

export type CardWithOwnerId = Card & {
  user_id: string;
};
