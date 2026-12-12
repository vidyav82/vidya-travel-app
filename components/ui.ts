/** Shared Tailwind class names, so every card and button looks the same. */

export const card = "rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm";

export const sectionTitle = "text-lg font-semibold text-white";

export const muted = "text-sm text-white/60";

export const input =
  "w-full rounded-lg border border-white/20 bg-slate-950/60 px-3 py-2 text-base text-white placeholder:text-white/40 focus-visible:outline-2 focus-visible:outline-amber-200 [color-scheme:dark]";

export const label = "mb-1 block text-sm font-medium text-white/80";

export const fieldError = "mt-1 text-sm text-rose-300";

export const primaryButton =
  "rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButton =
  "rounded-full border border-white/25 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-200 disabled:cursor-not-allowed disabled:opacity-50";

export const linkButton =
  "inline-flex items-center rounded-full border border-amber-300/50 px-4 py-1.5 text-sm font-medium text-amber-200 transition hover:bg-amber-300/10 focus-visible:outline-2 focus-visible:outline-amber-200";

export const tagStyles: Record<"budget" | "standard" | "comfort", string> = {
  budget: "bg-emerald-400/15 text-emerald-200",
  standard: "bg-sky-400/15 text-sky-200",
  comfort: "bg-fuchsia-400/15 text-fuchsia-200",
};

export const tagLabels: Record<"budget" | "standard" | "comfort", string> = {
  budget: "Budget",
  standard: "Standard",
  comfort: "Comfort",
};

export const notice = "rounded-xl border border-white/15 bg-white/5 p-4 text-sm text-white/80";

export const errorBox =
  "rounded-xl border border-rose-300/30 bg-rose-950/50 p-4 text-sm text-rose-100 backdrop-blur-sm";
