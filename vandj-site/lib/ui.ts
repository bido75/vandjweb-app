// Shared class strings so buttons and fields look identical everywhere.
export const btn = {
  base: "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold text-[15px] leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 disabled:cursor-not-allowed",
  primary: "bg-spec text-white hover:bg-spec-dark focus-visible:outline-spec",
  blue: "bg-navy text-white hover:bg-navy-700 focus-visible:outline-navy",
  gold: "bg-signal text-navy hover:bg-signal-dark focus-visible:outline-signal",
  ghost: "border-[1.5px] border-ink/80 bg-transparent text-ink hover:border-spec hover:text-spec focus-visible:outline-spec",
  ghostDark: "border border-white/25 text-white hover:border-white hover:bg-white/5 focus-visible:outline-white",
};
export const b = (kind: keyof typeof btn = "primary", extra = "") => `${btn.base} ${btn[kind]} ${extra}`;

export const field =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-slate/70 focus:border-spec focus:outline-none focus:ring-2 focus:ring-spec/25 aria-[invalid=true]:border-danger";
export const label = "mb-1.5 block text-sm font-semibold text-ink";
