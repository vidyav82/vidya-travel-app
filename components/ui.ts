/** Shared Tailwind class names, so every card and button looks the same. */

export const card = "rounded-xl border border-slate-200 bg-white/85 p-5 backdrop-blur-sm";

export const sectionTitle = "text-lg font-semibold text-slate-900";

export const muted = "text-sm text-slate-600";

export const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-amber-700 [color-scheme:light]";

export const label = "mb-1 block text-sm font-medium text-slate-700";

export const fieldError = "mt-1 text-sm text-rose-700";

export const primaryButton =
  "rounded-full bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButton =
  "rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-900 transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-amber-700 disabled:cursor-not-allowed disabled:opacity-50";

export const linkButton =
  "inline-flex items-center rounded-full border border-amber-700/50 px-4 py-1.5 text-sm font-medium text-amber-800 transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-amber-700";

export const tagStyles: Record<"budget" | "standard" | "comfort", string> = {
  budget: "bg-emerald-100 text-emerald-800",
  standard: "bg-sky-100 text-sky-800",
  comfort: "bg-fuchsia-100 text-fuchsia-800",
};

export const tagLabels: Record<"budget" | "standard" | "comfort", string> = {
  budget: "Budget",
  standard: "Standard",
  comfort: "Comfort",
};

export const notice = "rounded-xl border border-slate-200 bg-amber-50/80 p-4 text-sm text-slate-700";

export const errorBox =
  "rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 backdrop-blur-sm";
