"use client";

import { useState } from "react";

type TipState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; tip: string; model: string }
  | { status: "error"; message: string };

/**
 * "Give me a safety tip" button: checks the Gemini connection end to end.
 * The browser only talks to our own /api/safety-tip route; the API key
 * stays on the server.
 */
export function SafetyTipButton() {
  const [state, setState] = useState<TipState>({ status: "idle" });

  async function getTip() {
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/safety-tip", { method: "POST" });
      const data = await res.json();
      if (!res.ok || typeof data.tip !== "string") {
        setState({
          status: "error",
          message: data.error ?? "Something went wrong. Try again.",
        });
        return;
      }
      setState({ status: "done", tip: data.tip, model: data.model });
    } catch {
      setState({
        status: "error",
        message: "Couldn't reach the server. Is it running?",
      });
    }
  }

  return (
    <div className="mt-8 flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={getTip}
        disabled={state.status === "loading"}
        className="rounded-full bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 disabled:cursor-wait disabled:opacity-70"
      >
        {state.status === "loading" ? "Thinking…" : "🛡️ Give me a safety tip"}
      </button>

      <div aria-live="polite" className="w-full">
        {state.status === "done" && (
          <figure className="rounded-xl border border-slate-200 bg-white/85 p-4 text-left backdrop-blur-sm">
            <blockquote className="text-slate-800">{state.tip}</blockquote>
            <figcaption className="mt-2 text-xs text-emerald-700">
              ✓ Gemini is connected · {state.model}
            </figcaption>
          </figure>
        )}
        {state.status === "error" && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-left text-sm text-rose-900 backdrop-blur-sm">
            {state.message}
          </p>
        )}
      </div>
    </div>
  );
}
