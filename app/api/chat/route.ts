import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { ChatRequest, buildChatSystemPrompt } from "@/lib/chat";
import { MISSING_KEY_MESSAGE, describeGeminiError, hasGeminiKey } from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";
import { buildTripPlan, checkTrip, findChoices } from "@/lib/trip-plan";

/**
 * POST /api/chat
 *
 * Answers a family's question about their trip, streaming the reply as
 * plain text so it appears word by word. The trip and choices are looked up
 * again in the data files; the model gets only those facts.
 */

export async function POST(request: Request) {
  const parsed = ChatRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: "We couldn't read that question. Keep it short and try again." },
      { status: 400 },
    );
  }

  const checked = checkTrip(parsed.data.trip);
  if (!checked.ok) {
    return Response.json({ error: "Please check the trip form and try again." }, { status: 400 });
  }
  const plan = buildTripPlan(checked.trip, checked.start, checked.destination);
  const { choices, itinerary, messages } = parsed.data;
  const lookup = findChoices(plan, choices);
  if (!lookup.ok) return Response.json({ error: lookup.error }, { status: 400 });

  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  const result = streamText({
    model: google(GEMINI_MODEL),
    system: buildChatSystemPrompt(plan, choices.rooms, lookup.found, itinerary),
    messages: messages.map((m) => ({ role: m.role, content: m.text })),
    maxOutputTokens: 500,
    temperature: 0.3,
    // Stop if the family presses Stop (the browser cancels the request) or after 30 seconds.
    abortSignal: AbortSignal.any([request.signal, AbortSignal.timeout(30_000)]),
    // Log only a safe summary, never the raw error.
    onError: ({ error }) => console.error(`Chat: ${describeGeminiError(error)}`),
  });

  return result.toTextStreamResponse();
}
