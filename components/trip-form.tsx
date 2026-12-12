"use client";

import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { todayInIndia } from "@/lib/dates";
import { MAX_TRIP_DAYS, checkTripRequest, type FieldErrors, type TripRequest } from "@/lib/trip-request";
import { card, fieldError, input, label, primaryButton } from "@/components/ui";

export type CityOption = { name: string; state: string };

type Props = {
  cities: CityOption[];
  loading: boolean;
  serverErrors: FieldErrors;
  onSubmit: (trip: TripRequest) => void;
};

/** Today in India, read only in the browser (empty while pre-rendering). */
function useToday() {
  return useSyncExternalStore(
    () => () => {},
    todayInIndia,
    () => "",
  );
}

/** Turns "5, 9" into [5, 9]; returns null if any part isn't a whole number. */
function parseAges(text: string): number[] | null {
  const parts = text.split(/[,\s]+/).filter(Boolean);
  const ages = parts.map(Number);
  return ages.every((age) => Number.isInteger(age)) ? ages : null;
}

/** Turns "₹40,000" or "40000" into 40000. */
function parseRupees(text: string) {
  const digits = text.replace(/[₹,\s]/g, "");
  return digits === "" ? Number.NaN : Number(digits);
}

export function TripForm({ cities, loading, serverErrors, onSubmit }: Props) {
  const today = useToday();
  const [values, setValues] = useState({
    startCity: "",
    destination: "",
    startDate: "",
    endDate: "",
    adults: "2",
    childrenAges: "",
    seniors: "0",
    limitedMobility: false,
    totalBudget: "",
  });
  const [errors, setErrors] = useState<FieldErrors & { childrenAges?: string }>({});
  const shown = { ...serverErrors, ...errors };

  function set(field: keyof typeof values, value: string | boolean) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const ages = parseAges(values.childrenAges);
    if (ages === null) {
      setErrors({ childrenAges: "Enter ages as whole numbers, for example: 5, 9" });
      return;
    }
    const checked = checkTripRequest(
      {
        startCity: values.startCity,
        destination: values.destination,
        startDate: values.startDate,
        endDate: values.endDate,
        adults: Number(values.adults),
        children: ages,
        seniors: Number(values.seniors),
        limitedMobility: values.limitedMobility,
        totalBudget: parseRupees(values.totalBudget),
      },
      todayInIndia(),
    );
    if (!checked.ok) {
      const { children, ...rest } = checked.errors;
      setErrors({ ...rest, childrenAges: children });
      return;
    }
    setErrors({});
    onSubmit(checked.trip);
  }

  return (
    <form onSubmit={submit} noValidate className={`${card} text-left`} aria-label="Plan a family trip">
      <datalist id="indian-cities">
        {cities.map((city) => (
          <option key={`${city.name}-${city.state}`} value={city.name}>
            {city.state}
          </option>
        ))}
      </datalist>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="startCity" text="Start city" error={shown.startCity}>
          <input
            id="startCity"
            className={input}
            list="indian-cities"
            autoComplete="off"
            placeholder="e.g. Bengaluru"
            value={values.startCity}
            onChange={(e) => set("startCity", e.target.value)}
            aria-invalid={Boolean(shown.startCity)}
            aria-describedby={shown.startCity ? "startCity-error" : undefined}
          />
        </Field>
        <Field id="destination" text="Destination" error={shown.destination}>
          <input
            id="destination"
            className={input}
            list="indian-cities"
            autoComplete="off"
            placeholder="e.g. Mysuru"
            value={values.destination}
            onChange={(e) => set("destination", e.target.value)}
            aria-invalid={Boolean(shown.destination)}
            aria-describedby={shown.destination ? "destination-error" : undefined}
          />
        </Field>

        <Field id="startDate" text="Start date" error={shown.startDate}>
          <input
            id="startDate"
            type="date"
            className={input}
            min={today || undefined}
            value={values.startDate}
            onChange={(e) => set("startDate", e.target.value)}
            aria-invalid={Boolean(shown.startDate)}
            aria-describedby={shown.startDate ? "startDate-error" : undefined}
          />
        </Field>
        <Field id="endDate" text={`End date (up to ${MAX_TRIP_DAYS} days)`} error={shown.endDate}>
          <input
            id="endDate"
            type="date"
            className={input}
            min={values.startDate || today || undefined}
            value={values.endDate}
            onChange={(e) => set("endDate", e.target.value)}
            aria-invalid={Boolean(shown.endDate)}
            aria-describedby={shown.endDate ? "endDate-error" : undefined}
          />
        </Field>

        <Field id="adults" text="Adults (18–59)" error={shown.adults}>
          <input
            id="adults"
            type="number"
            inputMode="numeric"
            min={0}
            max={10}
            className={input}
            value={values.adults}
            onChange={(e) => set("adults", e.target.value)}
            aria-invalid={Boolean(shown.adults)}
            aria-describedby={shown.adults ? "adults-error" : undefined}
          />
        </Field>
        <Field id="seniors" text="Seniors (60+)" error={shown.seniors}>
          <input
            id="seniors"
            type="number"
            inputMode="numeric"
            min={0}
            max={10}
            className={input}
            value={values.seniors}
            onChange={(e) => set("seniors", e.target.value)}
            aria-invalid={Boolean(shown.seniors)}
            aria-describedby={shown.seniors ? "seniors-error" : undefined}
          />
        </Field>

        <Field id="childrenAges" text="Children's ages (leave empty if none)" error={shown.childrenAges}>
          <input
            id="childrenAges"
            className={input}
            inputMode="numeric"
            placeholder="e.g. 5, 9"
            value={values.childrenAges}
            onChange={(e) => set("childrenAges", e.target.value)}
            aria-invalid={Boolean(shown.childrenAges)}
            aria-describedby={shown.childrenAges ? "childrenAges-error" : undefined}
          />
        </Field>
        <Field id="totalBudget" text="Total trip budget (₹)" error={shown.totalBudget}>
          <input
            id="totalBudget"
            className={input}
            inputMode="numeric"
            placeholder="e.g. 40000"
            value={values.totalBudget}
            onChange={(e) => set("totalBudget", e.target.value)}
            aria-invalid={Boolean(shown.totalBudget)}
            aria-describedby={shown.totalBudget ? "totalBudget-error" : undefined}
          />
        </Field>
      </div>

      <label className="mt-4 flex items-center gap-3 text-sm text-white/85">
        <input
          type="checkbox"
          className="size-5 accent-amber-300"
          checked={values.limitedMobility}
          onChange={(e) => set("limitedMobility", e.target.checked)}
        />
        Someone in our group has limited mobility
      </label>

      <button type="submit" disabled={loading} className={`${primaryButton} mt-5 w-full sm:w-auto`}>
        {loading ? "Finding options…" : "Plan our trip"}
      </button>
    </form>
  );
}

function Field({ id, text, error, children }: { id: string; text: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className={fieldError}>
          {error}
        </p>
      )}
    </div>
  );
}
