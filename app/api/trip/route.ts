import { buildTripPlan, checkTrip } from "@/lib/trip-plan";

/**
 * POST /api/trip
 *
 * Checks the family's trip request (including that both cities are in
 * India) and returns everything the planner shows: the budget split, the
 * season and packing list, and the ticket, stay and tour options from the
 * data files. No model call, so no API key needed.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ errors: { startCity: "Something went wrong. Try again." } }, { status: 400 });
  }

  const checked = checkTrip(body);
  if (!checked.ok) {
    return Response.json({ errors: checked.errors }, { status: 400 });
  }
  return Response.json(buildTripPlan(checked.trip, checked.start, checked.destination));
}
