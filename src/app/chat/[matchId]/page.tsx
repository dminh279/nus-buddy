"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatTime } from "@/functions/formatTime";
import type { PublicProfile } from "@/types/profile";

type Message = {
  id: number;
  match_id: number;
  sender_id: string;
  content: string;
  created_at: string;
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const [otherUserProfile, setOtherUserProfile] =
    useState<PublicProfile | null>(null);
  const [accessError, setAccessError] = useState("");

  const [isLoading, setIsLoading] = useState(true);

  const params = useParams();
  let matchId = 0;

  if (typeof params.matchId === "string") {
    matchId = Number(params.matchId);
  }

  //checks if the user has access to the chat; fixing the bug that users can access /chat/anything
  const checkChatAccess = useCallback(async () => {
    if (!Number.isInteger(matchId) || matchId <= 0) {
      setAccessError("Invalid chat link");
      return false;
    }

    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      setAccessError("You must be logged in to view this chat");
      return false;
    }

    setCurrentUserId(user.id);

    const { data: matchRows, error: matchError } = await supabase
      .from("matches")
      .select("id, user_a_id, user_b_id")
      .eq("id", matchId)
      .or("user_a_id.eq." + user.id + ",user_b_id.eq." + user.id);

    if (matchError) {
      setAccessError(matchError.message);
      return false;
    }

    if (!matchRows || matchRows.length === 0) {
      setAccessError(
        "This chat either does not exist or you do not have access to it"
      );
      return false;
    }

    const match = matchRows[0];
    let otherUserId = match.user_a_id;

    if (match.user_a_id === user.id) {
      otherUserId = match.user_b_id;
    }

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select(
        "user_id, name, major, year_of_study, student_type, interests, bio"
      )
      .eq("user_id", otherUserId)
      .maybeSingle();

    if (profileError) {
      console.error(
        "Unable to load matched user's profile:",
        profileError.message
      );
      setOtherUserProfile(null);
    } else {
      setOtherUserProfile(profileData);
    }

    return true;
  }, [matchId]);

  const loadMessages = useCallback(async () => {
    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to view chat.");
      return;
    }

    setCurrentUserId(user.id);

    const { data, error } = await supabase
      .from("messages")
      .select("id, match_id, sender_id, content, created_at")
      .eq("match_id", matchId)
      .order("created_at", { ascending: true });

    if (error) {
      alert(error.message);
      return;
    }

    if (data) {
      setMessages(data);
    } else {
      setMessages([]);
    }
  }, [matchId]);

  async function sendMessage() {
    const trimmedMessage = newMessage.trim();

    if (trimmedMessage === "") {
      return;
    }

    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to send messages.");
      return;
    }

    const { error } = await supabase.from("messages").insert({
      match_id: matchId,
      sender_id: user.id,
      content: trimmedMessage,
    });

    if (error) {
      alert(error.message);
      return;
    }

    setNewMessage("");
  }

  //loads old messages first and then starts listening for new messages in realtimee
  useEffect(() => {
    let isCancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function setupChat() {
      //setIsLoading(true);

      setAccessError("");
      setOtherUserProfile(null);

      try {
        const hasAccess = await checkChatAccess();

        //stops if user has left the page while access checking is still running.
        if (isCancelled) {
          return;
        }

        if (!hasAccess) {
          return;
        }

        await loadMessages();

        //stops if user has left the page while messages are still loading.
        if (isCancelled) {
          return;
        }
        /*
        // creates a unique real-time channel for this specific chat 
        // remarks: date.now() is used to make sure that the channel name is unique
        // every time the user leaves chat page and comes back again, a new channel is created and the old one is removed.
        */
        const channelName = "match-messages-for-" + matchId + "-" + Date.now();
        channel = supabase.channel(channelName);

        //real-time update for newly sent messages
        channel.on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: "match_id=eq." + matchId,
          },
          (payload) => {
            const insertedMessage = payload.new as Message;

            setMessages((currentMessages) => [
              ...currentMessages,
              insertedMessage,
            ]);
          }
        );

        channel.subscribe();
      } finally {
        //remarks: slightly different from other loading states to make sure all messages are loaded before setting isLoading to false.
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    setupChat();

    //removes the realtime channel when leaving the chat page.
    return () => {
      isCancelled = true;

      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [checkChatAccess, loadMessages, matchId]);

  return (
    <main className="min-h-screen bg-orange-50 p-8 text-gray-900">
      <h1 className="mb-5 mt-5 text-5xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
        Chat
      </h1>

      {/*loading state*/}
      {isLoading && (
        <p className="flex gap-4 flex-col text-5xl [font-family:var(--font-baloo-bhai-2)] text-gray-700">
          Loading chat...
        </p>
      )}

      {!isLoading && accessError !== "" && (
        <div className="rounded border bg-white p-4">
          <p className="text-xl font-bold text-red-800">{accessError}</p>
          <Link
            href="/matches"
            className="inline-block rounded-lg bg-red-800 px-6 py-3 text-white mt-6 flex gap-4"
          >
            Back to matches
          </Link>
        </div>
      )}

      {!isLoading && accessError === "" && (
        <>
          <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-wide text-red-800">
              You are currently chatting with
            </p>

            {otherUserProfile ? (
              <div className="mt-2">
                <h2 className="text-3xl font-bold text-gray-900 [font-family:var(--font-baloo-bhai-2)]">
                  {otherUserProfile.name}
                </h2>

                <p className="mt-1 text-lg text-gray-700">
                  {otherUserProfile.major || "Major not specified"}
                  {otherUserProfile.year_of_study !== "" &&
                    " · " + otherUserProfile.year_of_study}
                </p>

                {otherUserProfile.student_type !== "" && (
                  <p className="text-gray-600">
                    {otherUserProfile.student_type}
                  </p>
                )}

                {otherUserProfile.interests && (
                  <p className="mt-3 text-gray-700">
                    <span className="font-semibold">Interests:</span>{" "}
                    {otherUserProfile.interests}
                  </p>
                )}

                {otherUserProfile.bio && (
                  <p className="mt-2 text-gray-700">
                    <span className="font-semibold">Bio:</span>{" "}
                    {otherUserProfile.bio}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-gray-500">
                Matched user&apos;s profile is unavailable.
              </p>
            )}
          </section>

          <section className="mb-6 min-h-[400px] space-y-3 rounded border bg-white p-4">
            {messages.length === 0 && (
              <p className="text-gray-500">
                No messages yet. Start the conversation!
              </p>
            )}

            {messages.map((message) => {
              const isCurrentUser = message.sender_id === currentUserId;

              return (
                <div
                  key={message.id}
                  className={
                    /*
                  //remarks: đang muốn là box tin nhắn của user hiện tại sẽ hiện bên phải, còn của người kia thì là bên trái. hiện tại anh chưa làm được nên để đấy
                  //also một bug nữa là nếu tin nhắn quá dài thì chưa xuống dòng được mà bị mất, hiện tại anh để đây fix sau.
                  */
                    isCurrentUser
                      ? "ml-auto max-w-md rounded-lg border bg-red-800 p-3 text-white"
                      : "mr-auto max-w-md rounded-lg border bg-orange-50 p-3 text-gray-900"
                  }
                >
                  <p>{message.content}</p>

                  <p className="mt-1 text-xs opacity-70">
                    {formatTime(message.created_at)}
                  </p>
                </div>
              );
            })}
          </section>

          <div className="flex gap-3">
            <input
              type="text"
              value={newMessage}
              onChange={(event) => setNewMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  sendMessage();
                }
              }}
              placeholder="Type a message..."
              className="w-full rounded border bg-white p-3 outline-none focus:border-red-800"
            />

            <button
              type="button"
              onClick={sendMessage}
              className="rounded bg-red-800 px-6 py-3 text-white"
            >
              Send
            </button>
          </div>
        </>
      )}
      <div className="mt-6 flex gap-4">
        <Link
          href="/matches"
          className="inline-block rounded-lg bg-red-800 px-6 py-3 text-white"
        >
          Back to matches
        </Link>
        <Link
          href="/dashboard"
          className="inline-block rounded-lg bg-red-800 px-6 py-3 text-white"
        >
          Return to dashboard
        </Link>
      </div>
    </main>
  );
}
