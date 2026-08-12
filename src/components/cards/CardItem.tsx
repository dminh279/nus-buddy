import type { ReactNode } from "react";
import type { Card } from "@/types/card";
import { formatTime } from "@/functions/formatTime";

type CardItemProps = {
  card: Card;
  extraContent?: ReactNode;
  afterDetails?: ReactNode;
  children?: ReactNode;
  minimumHeight?: string;
};

export function CardItem({
  card,
  extraContent,
  afterDetails,
  children,
  minimumHeight = "min-h-[340px]",
}: CardItemProps) {
  return (
    <article
      className={`flex ${minimumHeight} flex-col rounded-2xl border border-gray-300 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg`}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="break-words min-w-0 text-3xl font-bold text-gray-900 [font-family:var(--font-baloo-bhai-2)]">
          {card.title}
        </h2>

        <span className="shrink-0 rounded-full bg-red-50 px-4 py-1.5 text-base font-semibold text-red-800">
          {card.category}
        </span>
      </div>

      {extraContent}

      <div className="mt-5 space-y-4 text-lg leading-8 text-gray-700">
        <p className="break-words min-w-0 flex-1 ">
          <span className="font-bold text-gray-900">Description:</span>{" "}
          {card.description || "No description"}
        </p>

        <p>
          <span className="font-bold text-gray-900">Preferred time:</span>{" "}
          {formatTime(card.preferred_time)}
        </p>

        <p className="break-words min-w-0">
          <span className="font-bold text-gray-900">Location:</span>{" "}
          {card.location || "Not specified"}
        </p>

        {afterDetails}
      </div>

      {children && (
        <div className="mt-auto border-t border-gray-200 pt-5">{children}</div>
      )}
    </article>
  );
}
