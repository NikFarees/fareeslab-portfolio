import type { Config } from "tailwindcss";

/**
 * Design tokens live here — edit these to re-theme the whole site.
 * Matches the passport home page: cream paper, oxblood ink, wine accent.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F6EEDD",
        surface: "#FAF4E8",
        ink: {
          DEFAULT: "#2A0E15",
          soft: "#6E5552",
        },
        line: {
          DEFAULT: "#E6D6C2",
          strong: "#D4BFA8",
        },
        accent: {
          DEFAULT: "#7E1F33",
          dark: "#561020",
          wash: "#F3E2DD",
        },
      },
      fontFamily: {
        sans: ["var(--font-hanken)", "system-ui", "sans-serif"],
        display: ["var(--font-gloock)", "Georgia", "serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        content: "1120px",
      },
      boxShadow: {
        card: "0 26px 50px -26px rgba(60,20,25,0.32)",
        primary: "0 6px 18px -6px rgba(126,31,51,0.55)",
        term: "0 24px 60px -22px rgba(60,20,25,0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
