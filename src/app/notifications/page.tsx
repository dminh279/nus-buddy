"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { formatTime } from "@/functions/formatTime";

type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  async function loadNotifications() {
    try {
      const getUser = await supabase.auth.getUser();
      const user = getUser.data.user;
      const userError = getUser.error;

      if (userError || user == null) {
        alert("You must be logged in to view notifications.");
        return;
      }

      const { data: notificationRows, error: notificationError } =
        await supabase
          .from("notifications")
          .select("*")
          .eq("recipient_id", user.id)
          .eq("is_read", false)
          .order("created_at", { ascending: false });

      if (notificationError) {
        alert(notificationError.message);
        return;
      }

      setNotifications((notificationRows ?? []) as Notification[]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleViewNotification(notification: Notification) {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notification.id);

    if (error) {
      alert(error.message);
      return;
    }

    setNotifications((currentNotifications) =>
      currentNotifications.filter(
        (currentNotification) => currentNotification.id !== notification.id
      )
    );

    if (notification.link) {
      router.push(notification.link);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      {/*loading state*/}
      {isLoading ? (
        <div className="flex min-h-screen items-center justify-center bg-orange-50">
          <p className="text-2xl font-bold text-gray-900">
            Loading notifications...
          </p>
        </div>
      ) : (
        <>
          <h1 className="mb-5 mt-5 text-5xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
            Notifications
          </h1>
          {notifications.length === 0 && (
            <p className="mb-6 text-2xl font-bold">No notifications found</p>
          )}

          <section className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className="rounded-s border bg-white p-4"
              >
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <h2 className="text-2xl font-bold [font-family:var(--font-baloo-bhai-2)]">
                      {notification.title}
                    </h2>

                    <div className="mt-2">
                      <p>{notification.message}</p>

                      <p className="mt-1 text-sm text-gray-500">
                        {formatTime(notification.created_at)}
                      </p>
                    </div>

                    {notification.link && (
                      <button
                        type="button"
                        onClick={() => handleViewNotification(notification)}
                        className="mt-4 rounded-md bg-red-800 px-4 py-2 text-white hover:bg-red-900"
                      >
                        View
                      </button>
                    )}
                  </div>

                  <span className="rounded-md bg-red-800 px-3 py-1 text-sm text-white">
                    New
                  </span>
                </div>
              </div>
            ))}
          </section>

          <div className="flex gap-4">
            <Link
              href="/dashboard"
              className="mt-4 inline-block rounded-lg bg-red-800 px-6 py-3 text-white"
            >
              Return to dashboard
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
