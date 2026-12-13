"use client";

import { useRef, useState } from "react";
import type { ChatMessage } from "@/lib/chat";
import { MAX_CHAT_MESSAGES, MAX_QUESTION_LENGTH } from "@/lib/chat-limits";
import type { Itinerary, ItineraryChoices } from "@/lib/itinerary";
import type { TripPlan } from "@/lib/trip-plan";
import { card, errorBox, input, primaryButton, secondaryButton, sectionTitle } from "@/components/ui";

const STARTER_QUESTIONS = [
  "What will the weather be like on our dates?",
  "What is our budget in US dollars?",
  "What should we do if it rains?",
];

// Only Google Maps addresses become links; any other address in an answer stays plain text.
const MAPS_LINK = /(https:\/\/www\.google\.com\/maps\/[^\s<>"]+)/;

/** Shows an answer, with each Google Maps address as a tappable "Open in Google Maps" link. */
function AnswerText({ text }: { text: string }) {
  return text.split(MAPS_LINK).map((part, i) => {
    if (i % 2 === 0) return part;
    const href = part.replace(/[.,;:!?)\]]+$/, ""); // drop punctuation the sentence put after the link
    return (
      <a
        key={i}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-amber-800 underline underline-offset-2 hover:text-amber-900"
      >
        📍 Open in Google Maps<span className="sr-only"> (new tab)</span>
      </a>
    );
  });
}

const FRIENDLY_ERROR = "The chat couldn't answer this time. Your question is still in the box, so you can send it again.";

/**
 * "Ask about my trip": shown as soon as the trip is planned. Answers stream in
 * word by word from /api/chat. Once the day-by-day plan is made, the chat
 * knows it too. Nothing is saved; it clears when a new trip is planned.
 */
export function TripChat({
  plan,
  choices,
  itinerary,
}: {
  plan: TripPlan;
  choices: ItineraryChoices;
  itinerary: Itinerary | null;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stopper = useRef<AbortController | null>(null);

  /** Sets the text of the answer being written (always the last message). */
  function showAnswer(text: string) {
    setMessages((m) => [...m.slice(0, -1), { role: "assistant", text }]);
  }

  async function ask(text: string) {
    const asked = text.trim();
    if (!asked || streaming) return;

    // Only send messages with words in them (a stopped answer may be empty).
    const history: ChatMessage[] = [...messages.filter((m) => m.text.trim()), { role: "user", text: asked }];
    setMessages([...history, { role: "assistant", text: "" }]);
    setQuestion("");
    setError(null);
    setStreaming(true);

    const controller = new AbortController();
    stopper.current = controller;
    let answer = "";

    function giveUp(message: string) {
      // Take the question back off the list and put it in the box again.
      setMessages(history.slice(0, -1));
      setQuestion(asked);
      setError(message);
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trip: plan.trip,
          choices,
          itinerary,
          messages: history.slice(-MAX_CHAT_MESSAGES),
        }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        giveUp(data.error ?? FRIENDLY_ERROR);
        return;
      }

      // Read the answer piece by piece as it arrives.
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        showAnswer(answer);
      }
      if (!answer.trim()) giveUp(FRIENDLY_ERROR);
    } catch {
      if (controller.signal.aborted) {
        // The family pressed Stop: keep whatever arrived.
        if (!answer.trim()) setMessages(history);
      } else {
        giveUp(answer ? FRIENDLY_ERROR : "Couldn't reach the server. Check your connection and try again.");
      }
    } finally {
      setStreaming(false);
      stopper.current = null;
    }
  }

  return (
    <section aria-labelledby="chat-title" className={`${card} flex flex-col text-left lg:max-h-[calc(100vh-2rem)]`}>
      <h2 id="chat-title" className={sectionTitle}>
        💬 Ask about my trip
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Answers come from your trip and choices{itinerary ? " and your day-by-day plan" : ""}. It can&apos;t change bookings.
      </p>

      <div aria-live="polite" className="mt-4 min-h-24 flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-slate-600">Try asking:</p>
            {STARTER_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => ask(q)}
                className="block w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-sm text-slate-800 transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-amber-700"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <p
            key={i}
            className={
              m.role === "user"
                ? "ml-6 whitespace-pre-wrap rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-950"
                : "mr-6 whitespace-pre-wrap rounded-lg bg-white/85 px-3 py-2 text-sm text-slate-800"
            }
          >
            <span className="sr-only">{m.role === "user" ? "You: " : "Answer: "}</span>
            {m.role === "assistant" && m.text ? (
              <AnswerText text={m.text} />
            ) : (
              m.text || (streaming && i === messages.length - 1 ? "Thinking…" : "")
            )}
          </p>
        ))}
      </div>

      {error && <p className={`${errorBox} mt-3`}>{error}</p>}

      <form
        className="mt-3 space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <label htmlFor="chat-question" className="sr-only">
          Your question
        </label>
        <textarea
          id="chat-question"
          rows={2}
          maxLength={MAX_QUESTION_LENGTH}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends; Shift+Enter starts a new line.
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ask(question);
            }
          }}
          placeholder="Ask about your days, stay, tours or packing…"
          className={`${input} resize-none`}
        />
        <div className="flex justify-end gap-2">
          {streaming ? (
            <button type="button" onClick={() => stopper.current?.abort()} className={secondaryButton}>
              Stop
            </button>
          ) : (
            <button type="submit" disabled={!question.trim()} className={primaryButton}>
              Send
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
