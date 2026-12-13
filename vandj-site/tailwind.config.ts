import type { Config } from "tailwindcss";

// Brand tokens. When the final logo arrives, adjust these values (and the matching
// --accent tokens in quote-platform/frontend/src/styles.css) to match it.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./content/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1.25rem", lg: "2rem" }, screens: { "2xl": "1240px" } },
    extend: {
      colors: {
        // Deep teal-ink (dark sections), logo teal (primary), gold (highlights only).
        navy: { DEFAULT: "#0C2A30", 700: "#1A4750", 800: "#10353C", 900: "#081E23" },
        spec: { DEFAULT: "#16707B", dark: "#0F5760", soft: "#E4F1F1", line: "#9FCDD1" },
        signal: { DEFAULT: "#F0B93A", dark: "#D69E1C", soft: "#FCF1D6" },
        paper: "#F3F6F6",
        ink: "#0D1F24",
        slate: "#4B5E63",
        line: "#D6E1E2",
        ok: { DEFAULT: "#1E7A50", soft: "#E7F6EE" },
        danger: { DEFAULT: "#B42318", soft: "#FDECEA" },
      },
      fontFamily: {
        display: ['"Schibsted Grotesk Variable"', '"Schibsted Grotesk"', "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"],
        sans: ['"Schibsted Grotesk Variable"', '"Schibsted Grotesk"', "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Helvetica", "Arial", "sans-serif"],
      },
      maxWidth: { prose: "68ch" },
      boxShadow: {
        lift: "0 1px 0 rgba(12,42,48,.04), 0 16px 36px -18px rgba(12,42,48,.28)",
        sheet: "0 40px 80px -30px rgba(4,16,19,.7)",
      },
    },
  },
  plugins: [],
};
export default config;
